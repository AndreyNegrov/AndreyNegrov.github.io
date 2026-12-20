"""Copy verified studio English voices and synthesize 10 dry-ironic conversational Russian inner-monologue lines for v3."""
import base64
import hashlib
import io
import json
import os
import re
import shutil
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
V2_VOICES = ROOT / "v2" / "audio" / "voices_v3"
OUT_DIR = ROOT / "v3" / "audio" / "voices"

MODELS = [
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
    "gemini-3.8-flash-tts",
    "gemini-3.8-flash-lite-tts",
]

RU_LINES = [
    ("mind", "Так. Потолок дорогой, руки-ноги целы, голова почти не гудит. Не хватает ровно двух мелочей: я не помню, как меня зовут… и почему-то думаю об этом по-русски."),
    ("mind", "Алекс Фрост, тридцать два года. Руководитель защиты ИИ в компании Рубикон, родом из Колумбуса, штат Огайо. Что ж — будем знакомы, Алекс."),
    ("mind", "Ночной чек с девятого шоссе, ноль алкоголя в крови — и пустая упаковка от одной капсулы под язык. Значит, память отшибло не бампером. Я выключил её сам."),
    ("mind", "А вот и привет от ночного меня: в три часа ночи я заговорил во сне по-русски, и умная палата аккуратно подшила запись к отчёту для шефа безопасности. Надо убирать."),
    ("mind", "Через двор — главный корпус Рубикон, а у входа уже греет мотор чёрный внедорожник охраны. Ждут явно меня."),
    ("mind", "Пульс сто шестнадцать — датчик меня сейчас сдаст. Выдыхаем и спокойно выдаём самую банальную американскую байку про кино или колледж."),
    ("mind", "Сейчас она одним касанием отправит карту и мою запись прямиком Вэнсу. Надо выпроводить её из палаты секунд на сорок — попросить воды или таблетку от головы."),
    ("mind", "Сорок секунд, пока она идёт до поста. Тормозим отправку и сбрасываем звуковой файл голосовой командой палаты."),
    ("mind", "Хвост в клинике зачищен. А через двадцать минут — детектор лжи у бывшего контрразведчика. Похоже, пустая голова сегодня очень кстати."),
    ("alex_whisper", "Если ты это слушаешь — препарат сработал и память чистая. В девять утра Вэнс прогонит всех через полиграф. Удали эту запись до выписки… и не дёргайся."),
]


def load_api_key() -> str:
    k = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if k:
        return k.strip()
    env_file = ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                name, val = line.split("=", 1)
                if name.strip() in ("GEMINI_API_KEY", "GOOGLE_API_KEY") and val.strip():
                    return val.strip()
    sys.exit("GEMINI_API_KEY not found")


def norm_key(text: str) -> str:
    return re.sub(r"\s+", " ", str(text or "")).strip().lower()


def write_ogg_mono(path: Path, arr: np.ndarray, sr: int):
    data = np.ascontiguousarray(arr, dtype=np.float32)
    with sf.SoundFile(str(path), mode="w", samplerate=sr, channels=1, format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(data), 4096):
            f.write(data[i:i + 4096])


def trim_and_normalize(arr: np.ndarray, sr: int, peak_target: float = 0.80) -> np.ndarray:
    arr = np.asarray(arr, dtype=np.float32)
    if arr.ndim > 1:
        arr = arr.mean(axis=1)
    thr = 10 ** (-42.0 / 20.0)
    idx = np.where(np.abs(arr) > thr)[0]
    if idx.size > 0:
        s = max(0, int(idx[0]) - int(sr * 0.025))
        e = min(arr.size, int(idx[-1]) + int(sr * 0.055))
        arr = arr[s:e]
    arr = np.concatenate([
        np.zeros(int(sr * 0.025), dtype=np.float32),
        arr,
        np.zeros(int(sr * 0.05), dtype=np.float32),
    ])
    peak = float(np.max(np.abs(arr)))
    if peak > 1e-6:
        arr = arr * (peak_target / peak)
    return arr


def split_batch_audio(arr: np.ndarray, sr: int, texts: list[str]) -> list[np.ndarray]:
    n = len(texts)
    if n == 1:
        return [arr]
    arr_mono = arr.mean(axis=1) if arr.ndim > 1 else arr
    thr_outer = 10 ** (-40.0 / 20.0)
    nz = np.where(np.abs(arr_mono) > thr_outer)[0]
    if nz.size > 0:
        arr_mono = arr_mono[max(0, int(nz[0]) - int(sr * 0.04)): min(arr_mono.size, int(nz[-1]) + int(sr * 0.05))]
    total_dur = len(arr_mono) / sr
    step = 0.015
    win = max(1, int(sr * step))
    rms = np.array([float(np.sqrt(np.mean(arr_mono[i:i + win] ** 2))) for i in range(0, len(arr_mono) - win + 1, win)])
    cands = []
    for rms_thr, min_sil in [(0.008, 0.34), (0.012, 0.24), (0.018, 0.15), (0.026, 0.11)]:
        silent = rms < rms_thr
        runs, i = [], 0
        while i < len(silent):
            if silent[i]:
                j = i
                while j < len(silent) and silent[j]:
                    j += 1
                s_t, e_t = i * step, j * step
                if (e_t - s_t) >= min_sil and s_t > 0.22 and e_t < total_dur - 0.22:
                    runs.append((s_t, e_t, e_t - s_t))
                i = j
            else:
                i += 1
        if len(runs) >= n - 1:
            cands = runs
            break
    if len(cands) < n - 1:
        raise RuntimeError(f"Only {len(cands)} pauses")
    cands.sort(key=lambda x: x[0])
    m = len(cands)
    weights = [len(t) + 10.0 for t in texts]
    fracs = [w / sum(weights) for w in weights]
    est_speech = max(1.0, total_dur - sum(sorted([c[2] for c in cands], reverse=True)[: n - 1]))
    INF = 1e18
    dp = [[INF] * m for _ in range(n - 1)]
    parent = [[-1] * m for _ in range(n - 1)]
    for i in range(m):
        rel = (max(0.05, cands[i][0]) - fracs[0] * est_speech) / max(fracs[0] * est_speech, 0.6)
        dp[0][i] = rel ** 2 - 0.45 * min(cands[i][2], 2.2)
    for k in range(1, n - 1):
        exp_s = fracs[k] * est_speech
        for i in range(k, m):
            bon = 0.45 * min(cands[i][2], 2.2)
            bv, bj = INF, -1
            for j in range(k - 1, i):
                seg = cands[i][0] - cands[j][1]
                if seg < 0.20:
                    continue
                v = dp[k - 1][j] + ((seg - exp_s) / max(exp_s, 0.6)) ** 2 - bon
                if v < bv:
                    bv, bj = v, j
            dp[k][i], parent[k][i] = bv, bj
    bt, li = INF, -1
    exp_l = fracs[-1] * est_speech
    for i in range(n - 2, m):
        seg = total_dur - cands[i][1]
        if seg < 0.20:
            continue
        v = dp[n - 2][i] + ((seg - exp_l) / max(exp_l, 0.6)) ** 2
        if v < bt:
            bt, li = v, i
    chosen, cur = [], li
    for k in range(n - 2, -1, -1):
        chosen.append(cands[cur])
        cur = parent[k][cur]
    chosen.reverse()
    segs, prev = [], 0
    for s_t, e_t, _ in chosen:
        ce = min(len(arr_mono), int(((s_t + min(e_t, s_t + 0.08)) * 0.5) * sr))
        segs.append(arr_mono[prev:ce])
        prev = max(ce, int(((max(s_t, e_t - 0.08) + e_t) * 0.5) * sr))
    segs.append(arr_mono[prev:])
    return segs


def synth(api_key: str, voice_name: str, text: str, exhausted: set):
    for model in MODELS:
        if model in exhausted:
            continue
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        payload = {
            "contents": [{"role": "user", "parts": [{"text": text}]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice_name}}},
            },
        }
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        try:
            req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=75) as r:
                res = json.loads(r.read().decode("utf-8"))
            part = res["candidates"][0]["content"]["parts"][0]["inlineData"]
            raw = base64.b64decode(part["data"])
            if raw[:4] != b"RIFF":
                return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0, 24000, model
            data, sr = sf.read(io.BytesIO(raw), dtype="float32")
            return data, sr, model
        except urllib.error.HTTPError as e:
            err = e.read().decode("utf-8", "replace")
            if e.code == 429:
                exhausted.add(model)
                continue
            raise RuntimeError(f"{model}: {e.code} {err[:200]}") from e
    raise RuntimeError("All TTS models busy")


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = {}

    # 1. Copy all English voice clips (claire, vance, aura, alex_en) from v2/audio/voices_v3
    v2_m = json.loads((V2_VOICES / "manifest.json").read_text(encoding="utf-8"))
    for k, rel in v2_m.items():
        if k.startswith(("mind|", "alex_whisper|")):
            continue
        fname = Path(rel).name
        src = V2_VOICES / fname
        dst = OUT_DIR / fname
        if src.exists() and not dst.exists():
            shutil.copy2(src, dst)
        manifest[k] = f"audio/voices/{fname}"

    # 2. Synthesize 10 new dry-ironic conversational Russian lines using Fenrir (warm, natural, dry adult male — not grim, not hyper)
    api_key = load_api_key()
    exhausted = set()
    batches = [RU_LINES[:5], RU_LINES[5:9], [RU_LINES[9]]]
    for b_idx, batch in enumerate(batches, 1):
        texts = [t for _, t in batch]
        joined = "\n\n<long pause>\n<long pause>\n\n".join(texts)
        print(f"Batch {b_idx}/3 x{len(batch)}...", flush=True)
        try:
            arr, sr, m = synth(api_key, "Fenrir", joined, exhausted)
            segs = split_batch_audio(arr, sr, texts)
        except Exception:
            segs = []
            m = "single"
            for _, t in batch:
                a1, sr, m = synth(api_key, "Fenrir", t, exhausted)
                segs.append(a1)
                time.sleep(1.0)
        for (who, txt), seg in zip(batch, segs):
            nk = norm_key(txt)
            mkey = f"{who}|{nk}"
            fname = f"{who}_{hashlib.sha1(mkey.encode('utf-8')).hexdigest()[:10]}.ogg"
            clean = trim_and_normalize(seg, sr, 0.80)
            write_ogg_mono(OUT_DIR / fname, clean, sr)
            manifest[mkey] = f"audio/voices/{fname}"
            print(f"  ✓ {fname} ({len(clean)/sr:.1f}s, {m}) | {txt[:50]}", flush=True)
        time.sleep(1.5)

    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Total manifest keys:", len(manifest))


if __name__ == "__main__":
    main()
