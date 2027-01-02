"""Generate temporary local-model voice clips (ChatterboxMultilingualTTS on CUDA) for any pending lines in v_all.

Clips are saved into audio/rubicon/local_tmp/ and linked in audio/rubicon/manifest.json so the game
plays them immediately, while sync_voice_queue.mjs and gen_rubicon_ch1_v2_voices.py still treat
/local_tmp/ entries as PENDING so Gemini TTS overwrites them automatically on the next run.

Run: C:/Users/maste/.venv-chatterbox/Scripts/python.exe v_all/tools/voice/gen_rubicon_local_tmp.py
"""
import hashlib
import json
import os
import re
import tempfile
import time
from pathlib import Path

os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

import librosa
import numpy as np
import soundfile as sf
import torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

ROOT = Path(__file__).resolve().parents[2]
PENDING_PATH = ROOT / "tools" / "voice" / "pending_lines.json"
OUT_ROOT = ROOT / "audio" / "rubicon"
TMP_DIR = OUT_ROOT / "local_tmp"
MANIFEST_PATH = OUT_ROOT / "manifest.json"
AUDIO_JS_PATH = ROOT / "js" / "audio.js"

# Voice-cloning references taken from clean Gemini clips of the exact same characters
REFS = {
    "miller": (OUT_ROOT / "miller_19722366f526.ogg", dict(exaggeration=0.42, cfg_weight=0.55, temperature=0.68)),
    "mind":   (OUT_ROOT / "mind_a5d622438af7.ogg",   dict(exaggeration=0.35, cfg_weight=0.55, temperature=0.65)),
    "vance":  (OUT_ROOT / "vance_c6c53cd9a731.ogg",  dict(exaggeration=0.34, cfg_weight=0.58, temperature=0.62)),
    "kevin":  (OUT_ROOT / "kevin_643bab1bb4cf.ogg",  dict(exaggeration=0.45, cfg_weight=0.55, temperature=0.68)),
    "guard":  (OUT_ROOT / "guard_2a237b338abf.ogg",  dict(exaggeration=0.36, cfg_weight=0.58, temperature=0.64)),
}


def norm_key(text: str) -> str:
    return re.sub(r"\s+", " ", str(text or "")).strip().lower()


def prep_text(text: str, lang: str) -> str:
    t = str(text or "").strip()
    t = t.replace("«", '"').replace("»", '"').replace("…", "... ").replace("—", ", ")
    if lang == "ru":
        # Expand English brand/term tokens gently for clearer Russian TTS
        t = t.replace("AI Security", "Эй-Ай Секьюрити")
    t = re.sub(r"\s+", " ", t).strip()
    if t and t[-1] not in ".!?":
        t += "."
    return t


def postprocess(arr: np.ndarray, sr: int) -> np.ndarray:
    arr = np.asarray(arr, dtype=np.float32).reshape(-1)
    if arr.size == 0:
        return arr
    trimmed, _ = librosa.effects.trim(arr, top_db=34, frame_length=1024, hop_length=256)
    if trimmed.size > int(sr * 0.14):
        arr = trimmed
    # Active-speech RMS loudness normalization (-18.8 dBFS) + soft peak limiting (-1.2 dBFS)
    active = arr[np.abs(arr) > 0.012]
    rms = float(np.sqrt(np.mean(active ** 2))) if active.size > 120 else float(np.sqrt(np.mean(arr ** 2)))
    if rms > 1e-6:
        want = 10.0 ** (-18.8 / 20.0)
        gain = min(10.0, want / rms)
        arr = arr * gain
    max_pk = 10.0 ** (-1.2 / 20.0)
    pk = float(np.max(np.abs(arr)))
    if pk > max_pk:
        arr = np.tanh(arr * (max_pk / pk) * 1.08) / np.tanh(1.08) * max_pk
    # Crisp 10ms lead-in + 180ms clean trailing tail
    lead = np.zeros(int(sr * 0.010), dtype=np.float32)
    tail = np.zeros(int(sr * 0.180), dtype=np.float32)
    arr = np.concatenate([lead, arr, tail]).astype(np.float32)
    # 5ms edge fades
    fi = min(len(arr) // 4, int(sr * 0.005))
    arr[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
    return arr


def write_ogg_chunked(path: Path, samples: np.ndarray, sr: int) -> None:
    arr = np.ascontiguousarray(samples, dtype=np.float32)
    tmp = path.with_suffix(".tmp.ogg")
    with sf.SoundFile(str(tmp), mode="w", samplerate=sr, channels=1, format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(arr), 16384):
            f.write(arr[i:i + 16384])
    tmp.replace(path)


def looks_bad(arr: np.ndarray, sr: int, text: str) -> bool:
    dur = len(arr) / sr
    words = max(1, len(text.split()))
    active = arr[np.abs(arr) > 0.01]
    if active.size < int(sr * 0.08):
        return True
    pk = float(np.max(np.abs(arr)))
    if pk < 0.08 or dur < 0.30:
        return True
    max_ok = max(3.5, words * 0.95 + 3.0)
    return dur > max_ok


def bump_audio_manifest_version() -> None:
    if not AUDIO_JS_PATH.exists():
        return
    src = AUDIO_JS_PATH.read_text(encoding="utf-8")
    m = re.search(r"audio/rubicon/manifest\.json\?v=(\d+)", src)
    if not m:
        return
    cur_v = int(m.group(1))
    nxt_v = cur_v + 1
    AUDIO_JS_PATH.write_text(src[:m.start(1)] + str(nxt_v) + src[m.end(1):], encoding="utf-8")
    print(f"Bumped manifest version in js/audio.js: ?v={cur_v} -> ?v={nxt_v}", flush=True)


def main() -> None:
    pend_doc = json.loads(PENDING_PATH.read_text(encoding="utf-8"))
    lines = list(pend_doc.get("lines", []))
    if not lines:
        print("No pending lines to generate.")
        return

    TMP_DIR.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {}

    t0 = time.time()
    print(f"Loading ChatterboxMultilingualTTS on CUDA ({torch.cuda.get_device_name(0)})...", flush=True)
    model = ChatterboxMultilingualTTS.from_pretrained(device="cuda")
    sr = model.sr
    print(f"Model loaded in {time.time() - t0:.1f}s. Generating {len(lines)} temporary local lines...", flush=True)

    # Sort by speaker so conditionals only prepare once per speaker
    lines.sort(key=lambda x: (x.get("who", ""), x.get("scene", ""), x.get("text", "")))

    with tempfile.TemporaryDirectory() as tdir:
        wav_refs = {}
        for who, (ogg_p, cfg) in REFS.items():
            if ogg_p.exists():
                d, r_sr = sf.read(str(ogg_p), dtype="float32")
                if d.ndim > 1:
                    d = d.mean(axis=1)
                wp = Path(tdir) / f"ref_{who}.wav"
                sf.write(str(wp), d, r_sr)
                wav_refs[who] = (wp, cfg)

        cur_who = None
        saved = 0
        for idx, item in enumerate(lines, 1):
            who = item["who"]
            lang = item.get("lang") or ("ru" if who == "mind" else "en")
            text = item["text"]
            mkey = f"{who}|{norm_key(text)}"
            h = hashlib.sha1(mkey.encode("utf-8")).hexdigest()[:12]
            fname = f"{who}_{h}.ogg"
            fpath = TMP_DIR / fname
            rel_url = f"audio/rubicon/local_tmp/{fname}"

            if who != cur_who:
                wp, cfg = wav_refs[who]
                model.prepare_conditionals(str(wp), exaggeration=cfg["exaggeration"])
                cur_who = who
            else:
                _, cfg = wav_refs[who]

            tts_text = prep_text(text, lang)
            best_arr = None
            for attempt in range(3):
                with torch.inference_mode():
                    wav = model.generate(
                        tts_text,
                        language_id=lang,
                        exaggeration=cfg["exaggeration"],
                        cfg_weight=min(0.8, cfg["cfg_weight"] + 0.05 * attempt),
                        temperature=max(0.50, cfg["temperature"] - 0.06 * attempt),
                        repetition_penalty=1.85,
                    )
                arr = postprocess(wav.squeeze(0).detach().cpu().numpy(), sr)
                best_arr = arr
                if not looks_bad(arr, sr, tts_text):
                    break

            write_ogg_chunked(fpath, best_arr, sr)
            manifest[mkey] = rel_url
            saved += 1
            print(f"  [{idx:02d}/{len(lines)}] ✓ {who:6s} ({lang}, {len(best_arr)/sr:4.2f}s) | {text[:58]}", flush=True)

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if saved > 0:
        bump_audio_manifest_version()
    print(f"\nDONE! Saved {saved} local_tmp clips in {time.time() - t0:.1f}s (NOT marked as Gemini-ready).", flush=True)


if __name__ == "__main__":
    main()
