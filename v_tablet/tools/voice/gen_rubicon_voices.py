"""Озвучка Сцены 1 сезона «Слепая зона» локальной нейросетью Chatterbox TTS (GPU CUDA).
Запуск: .venv-chatterbox/Scripts/python.exe tools/voice/gen_rubicon_voices.py
"""
import hashlib
import json
import os
import re
import time
from pathlib import Path

os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

import librosa
import numpy as np
import soundfile as sf
import torch
from chatterbox.tts import ChatterboxTTS

ROOT = Path(__file__).resolve().parents[2]
REFS_DIR = ROOT / "tools" / "voice" / "refs"
OUT_DIR = ROOT / "audio" / "rubicon"
MANIFEST_PATH = OUT_DIR / "manifest.json"

CAST = {
    "miller": dict(ref="dev.wav", exaggeration=0.48, cfg_weight=0.58, temperature=0.68),
    "vance": dict(ref="colonel_clean_1.wav", exaggeration=0.36, cfg_weight=0.64, temperature=0.64),
    "guest": dict(ref="guest.wav", exaggeration=0.38, cfg_weight=0.64, temperature=0.65),
}

LINES = [
    # Dr. David Miller — осмотр в палате 204
    ("miller", "Good morning, Alex! Can you hear me okay?"),
    ("miller", "Don't worry — you're safe in the Rubicon clinic."),
    ("miller", "Great, your voice sounds clear."),
    ("miller", "Alex? Can you hear me? Just say yes if the sound works."),
    ("miller", "Your car hit a road barrier in the rain last night. Mild concussion, nothing broken. Let's check your memory — what is your full name, and where do you work?"),
    ("miller", "Alex Frost — right."),
    ("miller", "Spot on. Alex Frost, Lead Security at Rubicon."),
    ("miller", "Check the top of your chart — what is your name?"),
    ("miller", "And where do you work, Alex? Look at Employer on your chart."),
    ("miller", "And one last check on your file: you were born here in Ohio, right?"),
    ("miller", "Good, memory looks solid."),
    ("miller", "Your chart says Columbus, Ohio. That's right, isn't it?"),
    ("miller", "Funny thing, though. Last night in your sleep… you spoke Russian. For five minutes."),
    ("miller", "Pretty fluent, too! Where did a guy from Ohio learn Russian — college, or movies?"),
    ("miller", "Haha, movies really stick in your head! Give me one minute — I'll grab my stamp at the front desk. Then this full file goes straight to Arthur Vance at Rubicon Security."),
    ("miller", "Come on, was it college classes or old action movies?"),
    ("miller", "Still groggy, huh? Probably old movies. Give me one minute — I'll grab my stamp at the front desk before sending your file to Arthur Vance."),
    ("miller", "All signed, Alex! Mr. Vance's car is waiting downstairs. Good luck today!"),
    ("miller", "Delete my audio file, Room 204."),
    ("miller", "Sorry? In English, please."),
    ("miller", "Sorry, what do you mean?"),
    ("miller", "Okay. Never mind."),
    ("miller", "Wait… born in Russia? Your security clearance file says Columbus, Ohio. Maybe I should note that for Mr. Vance."),
    ("miller", "Alex, that doesn't sound like a joke. Your pulse is jumping on the monitor."),
    ("miller", "Hold on, Alex. Something is really off here — I'm calling Arthur Vance's team to your room right now."),
    # Объяснения слов (What does ... mean?)
    ("miller", "A concussion is a small head injury after a crash. Your head hurts and you can forget recent days."),
    ("miller", "A barrier is a metal wall on the side of the road that stops cars."),
    ("miller", "Your chart is your medical card with your name, age, and doctor's notes."),
    ("miller", "Fluent means you speak a language very well and fast, like a native speaker."),
    ("miller", "A stamp is an official doctor's mark on paper so you can leave the clinic."),
    ("miller", "Discharge means leaving the hospital when the doctor says you are okay."),
    ("miller", "A polygraph is a lie-detector machine. It checks your pulse and voice when you answer questions."),
    ("miller", "A wristband is the plastic hospital tag on your arm with your name and room number."),
    # Arthur Vance — вызов после выписки
    ("vance", "Alex, glad you're awake. Someone hit our internal network last night. My car is outside the clinic. Every senior engineer goes through the polygraph at nine. Don't be late."),
    # Разговорник / легенда (guest)
    ("guest", "Yes, I can hear you."),
    ("guest", "My name is Alex Frost."),
    ("guest", "I work at Rubicon."),
    ("guest", "I learned a little from movies in college."),
    ("guest", "Delete my audio file, Room 204."),
    ("guest", "Sorry, could you repeat that?"),
    ("guest", "I was born in Ohio."),
    ("guest", "I work in security at Rubicon."),
    ("guest", "I watched old Russian movies in college."),
    ("guest", "I was born in Columbus, Ohio."),
]


def norm_key(text: str) -> str:
    return re.sub(r"\s+", " ", str(text or "")).strip().lower()


def prep_tts(text: str) -> str:
    t = str(text or "").strip()
    t = t.replace("Room 204", "Room two oh four")
    t = t.replace("…", ", ").replace("...", ", ").replace("—", ", ")
    t = re.sub(r"\s+", " ", t).strip()
    if t and t[-1] not in ".!?":
        t += "."
    return t


def write_ogg_chunked(path: Path, samples: np.ndarray, sr: int) -> None:
    tmp = path.with_suffix(".tmp.ogg")
    with sf.SoundFile(str(tmp), mode="w", samplerate=sr, channels=1, format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(samples), 4096):
            f.write(samples[i:i + 4096])
    tmp.replace(path)


def postprocess(arr: np.ndarray, sr: int) -> np.ndarray:
    arr = np.asarray(arr, dtype=np.float32).reshape(-1)
    if arr.size == 0:
        return arr
    trimmed, _ = librosa.effects.trim(arr, top_db=36, frame_length=1024, hop_length=256)
    if trimmed.size > int(sr * 0.15):
        arr = trimmed
    pad = np.zeros(int(sr * 0.04), dtype=np.float32)
    arr = np.concatenate([pad, arr, pad])
    peak = float(np.max(np.abs(arr)))
    if peak > 1e-6:
        arr = arr * (0.84 / peak)
    return arr


def looks_bad(arr: np.ndarray, sr: int, text: str) -> bool:
    dur = len(arr) / sr
    words = max(1, len(re.findall(r"[a-zA-Z0-9']+", text)))
    rms = float(np.sqrt(np.mean(arr ** 2))) if arr.size else 0.0
    if rms < 0.015 or dur < 0.35:
        return True
    return dur > max(4.5, words * 0.72 + 2.8)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {}

    t0 = time.time()
    print(f"Loading ChatterboxTTS on CUDA ({torch.cuda.get_device_name(0)})...", flush=True)
    model = ChatterboxTTS.from_pretrained(device="cuda")
    sr = model.sr
    print(f"Model ready in {time.time() - t0:.1f}s. Generating {len(LINES)} lines...", flush=True)

    cur_who = None
    for idx, (who, text) in enumerate(LINES, 1):
        nk = norm_key(text)
        h = hashlib.sha1(f"{who}|{nk}".encode("utf-8")).hexdigest()[:12]
        fname = f"{who}_{h}.ogg"
        fpath = OUT_DIR / fname
        rel_url = f"audio/rubicon/{fname}"
        manifest[f"{who}|{nk}"] = rel_url
        if who == "guest":
            manifest[f"*|{nk}"] = rel_url

        if fpath.exists() and fpath.stat().st_size > 1500:
            print(f"[{idx}/{len(LINES)}] skip {who}: {text[:45]}", flush=True)
            continue

        cfg = CAST[who]
        if who != cur_who:
            ref_wav = REFS_DIR / cfg["ref"]
            model.prepare_conditionals(str(ref_wav), exaggeration=cfg["exaggeration"])
            cur_who = who

        tts_text = prep_tts(text)
        best_arr = None
        for attempt in range(3):
            with torch.inference_mode():
                wav = model.generate(
                    tts_text,
                    exaggeration=cfg["exaggeration"],
                    cfg_weight=cfg["cfg_weight"] + (0.04 * attempt),
                    temperature=max(0.55, cfg["temperature"] - 0.06 * attempt),
                    repetition_penalty=1.18,
                )
            arr = postprocess(wav.squeeze(0).detach().cpu().numpy(), sr)
            best_arr = arr
            if not looks_bad(arr, sr, tts_text):
                break
        write_ogg_chunked(fpath, best_arr, sr)
        print(f"[{idx}/{len(LINES)}] ok {who} ({len(best_arr)/sr:.1f}s): {text[:50]}", flush=True)

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"DONE in {(time.time() - t0):.1f}s!", flush=True)


if __name__ == "__main__":
    main()
