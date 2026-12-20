"""Generate grounded, composed adult thriller voices for Iney v2 (Orus, Kore, Charon, Enceladus, Zephyr — zero cartoon hype)."""
import base64
import hashlib
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "v2" / "audio" / "voices_v3"
MANIFEST_PATH = OUT_DIR / "manifest.json"
CACHE_PATH = OUT_DIR / ".tts_cache.json"

# Put currently active models first to avoid wasted 429 checks
MODELS = [
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
    "gemini-3.8-flash-tts",
    "gemini-3.8-flash-lite-tts",
]

VOICES = {
    "mind": "Orus",           # Deep, calm, composed male baritone (Bourne / Khabensky grounded inner voice)
    "alex_whisper": "Orus",   # Same voice in quiet 03:14 AM hush
    "claire": "Kore",         # Grounded, perceptive 36-year-old female physician
    "vance": "Charon",        # Cold, authoritative counterintelligence chief
    "aura": "Zephyr",         # Clean clinical terminal OS
    "alex_en": "Enceladus",   # Composed, natural 34-year-old American male voice
}

LINES = [
    # ─── Grounded Russian Inner Thoughts (mind — calm periods, zero cheerful hype!) ───
    ("mind", "Тихо. Пульс ровный, руки целы. Частная палата при корпорации. В голове ни имени, ни вчерашнего вечера… но думаю я почему-то по-русски."),
    ("mind", "Алекс Фрост. Тридцать два года, руководитель защиты ИИ в Рубикон. Место рождения — Колумбус, штат Огайо. Пока держимся за эти три строчки."),
    ("mind", "Ночной чек с девятого шоссе, алкоголь по нулям — и пустая ячейка подъязычной капсулы без маркировки. Это не сотрясение. Память я отключил себе сам."),
    ("mind", "К утренней выписке прикреплена запись ночного микрофона палаты. Отчёт уходит директору безопасности Артуру Вэнсу. Надо убрать этот файл до отправки."),
    ("mind", "Главный корпус Рубикон через двор. Внизу у входа уже дежурит чёрный внедорожник службы безопасности. Времени в обрез."),
    ("mind", "Пульс сто шестнадцать. Спокойнее. Выдохнуть — и дать самую скучную бытовую причину, откуда американец знает пару русских фраз."),
    ("mind", "Сейчас она отправит карту Вэнсу вместе с аудиофайлом. Нужно попросить воды или таблетку от головы — чтобы она вышла хотя бы на полминуты."),
    ("mind", "У меня сорок секунд, пока она у поста. Остановить синхронизацию и сбросить звуковой файл голосовой командой палаты."),
    ("mind", "Запись стёрта. Через двадцать минут — полиграф у бывшего контрразведчика. Похоже, пустая голова сегодня мой главный козырь."),

    # ─── 03:14 AM Past-Self Recording (alex_whisper) ───
    ("alex_whisper", "Слушай внимательно. Память я заблокировал сам — иначе в девять утра полиграф Вэнса не пройти. Удали эту запись из медкарты и ничему не удивляйся."),

    # ─── Dr. Claire Bennett (claire) ───
    ("claire", "Room two-oh-four is awake. I'm heading in now."),
    ("claire", "Morning, Alex. Highway patrol brought you in around two AM after your car clipped a guardrail. How are you feeling?"),
    ("claire", "Barely a dent on the bumper. Good to see your dry humor is intact."),
    ("claire", "That's expected after a mild concussion. Your vitals look steady."),
    ("claire", "No, empty stretch of Highway 9. Just you and the guardrail."),
    ("claire", "Good. Speech is clear, pupils look normal."),
    ("claire", "Tell me in plain English, Alex — how does your head feel right now?"),
    ("claire", "Standard protocol before I sign your work clearance. Give me your full name, your position at Rubicon, and where you're from."),
    ("claire", "Clean across the board. Alex Frost, AI security, Ohio."),
    ("claire", "Start with your full name on the wristband, Alex."),
    ("claire", "And your role here at Rubicon?"),
    ("claire", "And where did you grow up?"),
    ("claire", "One unusual note on the night monitor, though. Around three AM, you spoke in your sleep. Sounded like fluent Russian."),
    ("claire", "Hold on — your heart rate just jumped to one-sixteen. Where did a guy from Ohio pick up Russian like that?"),
    ("claire", "Fair point — monitors make everyone nervous. Old movies do stick with you."),
    ("claire", "Brains do strange things after a bump. Two semesters explains plenty."),
    ("claire", "Okay, I've actually heard that one from half the engineers on campus."),
    ("claire", "Give me something to put on the chart, Alex — college classes, movies, or games?"),
    ("claire", "That doesn't sound like a joke, Alex. Your clearance file says Ohio. Should I call Arthur Vance in here?"),
    ("claire", "Alright, I'm syncing your chart and night monitor log over to Arthur Vance in Security right now."),
    ("claire", "Sure, don't stand up yet. I'll grab water and an ibuprofen from the station down the hall. Back in forty seconds."),
    ("claire", "Before I hit send — did you need water or something for that headache?"),
    ("claire", "Here's your water. Looks like the discharge packet already went through. Take it slow today, Alex."),
    ("claire", "Sorry? Speak English with me, Alex."),

    # ─── AURA Terminal (aura) ───
    ("aura", "Session locked. Attending physician credentials required."),
    ("aura", "Voice privacy override. State command, target log, and room number."),
    ("aura", "Override rejected. Confirm room two-oh-four and cancel or delete command."),
    ("aura", "Night audio log purged from security packet. Transfer clean."),

    # ─── Arthur Vance (vance) ───
    ("vance", "Alex. Glad you're awake. Someone breached our internal AI network at midnight — from inside the perimeter. My car is downstairs. Every senior lead goes on the polygraph at nine. Don't keep me waiting."),
    ("vance", "Nine sharp, Floor eight. Vance out."),

    # ─── Alex Frost English Lines (alex_en) ───
    ("alex_en", "Still in one piece, Doc. How bad is the car?"),
    ("alex_en", "I'm alright, thanks. Just a slight headache."),
    ("alex_en", "Clear enough. Did anyone else get hurt on that road?"),
    ("alex_en", "Alex Frost. Lead AI security at Rubicon. Columbus, Ohio."),
    ("alex_en", "I'm Alex Frost. I run AI security here, born in Ohio."),
    ("alex_en", "Still Alex Frost from Ohio, and still in charge of AI security."),
    ("alex_en", "Hospitals make me jumpy. The Russian is just lines from old Cold War movies."),
    ("alex_en", "Took two semesters in college. Guess the concussion shook it loose."),
    ("alex_en", "Years of late-night online games with Eastern European servers, Doc."),
    ("alex_en", "Wait, Doc — my mouth is completely dry. Could I get some cold water first?"),
    ("alex_en", "Hold on. Could you grab me something for this headache before you send that?"),
    ("alex_en", "Give me a second — I feel a bit dizzy. Any chance of a glass of water?"),
    ("alex_en", "Cancel audio upload, Room 204."),
    ("alex_en", "Delete night audio, Room 204."),
    ("alex_en", "Understood, Arthur. I'm heading downstairs now."),
    ("alex_en", "On my way, Mr. Vance. See you at nine."),
    ("alex_en", "Copy that. Give me ten minutes."),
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
    if arr.size == 0:
        return arr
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
        lead = max(0, int(nz[0]) - int(sr * 0.04))
        tail = min(arr_mono.size, int(nz[-1]) + int(sr * 0.05))
        arr_mono = arr_mono[lead:tail]

    total_dur = len(arr_mono) / sr
    step = 0.015
    win = max(1, int(sr * step))
    rms = np.array([
        float(np.sqrt(np.mean(arr_mono[i:i + win] ** 2)))
        for i in range(0, len(arr_mono) - win + 1, win)
    ])

    cands = []
    for rms_thr, min_sil in [(0.008, 0.34), (0.012, 0.24), (0.018, 0.15), (0.026, 0.11)]:
        silent = rms < rms_thr
        runs = []
        i = 0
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
        raise RuntimeError(f"Found only {len(cands)} pauses for {n} items")

    cands.sort(key=lambda x: x[0])
    m = len(cands)
    weights = [len(re.sub(r"<[^>]+>", "", t).strip()) + 10.0 for t in texts]
    w_sum = sum(weights)
    fracs = [w / w_sum for w in weights]
    top_pauses = sum(sorted([c[2] for c in cands], reverse=True)[: n - 1])
    est_speech = max(1.0, total_dur - top_pauses)

    INF = 1e18
    dp = [[INF] * m for _ in range(n - 1)]
    parent = [[-1] * m for _ in range(n - 1)]

    for i in range(m):
        seg_speech = max(0.05, cands[i][0])
        exp_speech = fracs[0] * est_speech
        rel_err = (seg_speech - exp_speech) / max(exp_speech, 0.6)
        dp[0][i] = (rel_err ** 2) - 0.45 * min(cands[i][2], 2.2)

    for k in range(1, n - 1):
        exp_speech = fracs[k] * est_speech
        for i in range(k, m):
            bonus = 0.45 * min(cands[i][2], 2.2)
            best_val, best_j = INF, -1
            for j in range(k - 1, i):
                seg_speech = cands[i][0] - cands[j][1]
                if seg_speech < 0.20:
                    continue
                rel_err = (seg_speech - exp_speech) / max(exp_speech, 0.6)
                val = dp[k - 1][j] + (rel_err ** 2) - bonus
                if val < best_val:
                    best_val, best_j = val, j
            dp[k][i] = best_val
            parent[k][i] = best_j

    exp_last = fracs[n - 1] * est_speech
    best_total, last_idx = INF, -1
    for i in range(n - 2, m):
        seg_speech = total_dur - cands[i][1]
        if seg_speech < 0.20:
            continue
        rel_err = (seg_speech - exp_last) / max(exp_last, 0.6)
        val = dp[n - 2][i] + (rel_err ** 2)
        if val < best_total:
            best_total, last_idx = val, i

    if last_idx < 0:
        raise RuntimeError("DP pause alignment failed")

    chosen = []
    cur = last_idx
    for k in range(n - 2, -1, -1):
        chosen.append(cands[cur])
        cur = parent[k][cur]
    chosen.reverse()

    segs = []
    prev_end = 0
    for s_t, e_t, _ in chosen:
        cut_end = min(len(arr_mono), int(((s_t + min(e_t, s_t + 0.08)) * 0.5) * sr))
        segs.append(arr_mono[prev_end:cut_end])
        prev_end = max(cut_end, int(((max(s_t, e_t - 0.08) + e_t) * 0.5) * sr))
    segs.append(arr_mono[prev_end:])
    return segs


class QuotaRouter:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.exhausted: set[str] = set()

    def synth(self, voice_name: str, text: str) -> tuple[np.ndarray, int, str]:
        for model in MODELS:
            if model in self.exhausted:
                continue
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={self.api_key}"
            payload = {
                "contents": [{"role": "user", "parts": [{"text": text}]}],
                "generationConfig": {
                    "responseModalities": ["AUDIO"],
                    "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice_name}}},
                },
            }
            body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            for attempt in range(1, 5):
                try:
                    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
                    with urllib.request.urlopen(req, timeout=75) as r:
                        res = json.loads(r.read().decode("utf-8"))
                    part = res["candidates"][0]["content"]["parts"][0]["inlineData"]
                    raw = base64.b64decode(part["data"])
                    mime = part.get("mimeType", "")
                    if raw[:4] != b"RIFF" or "L16" in mime or "pcm" in mime.lower():
                        pcm = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
                        return pcm, 24000, model
                    data, sr = sf.read(io.BytesIO(raw), dtype="float32")
                    return data, sr, model
                except urllib.error.HTTPError as e:
                    err_txt = e.read().decode("utf-8", "replace")
                    if e.code == 429:
                        m = re.search(r'"retryDelay"\s*:\s*"(\d+)s"', err_txt)
                        delay = float(m.group(1)) if m else 18.0
                        if delay > 90.0 or "PerDay" in err_txt:
                            print(f"  [{model}] quota full, switching...", flush=True)
                            self.exhausted.add(model)
                            break
                        time.sleep(delay + 1.5)
                        continue
                    if e.code in (500, 503) and attempt < 4:
                        time.sleep(3.5 * attempt)
                        continue
                    raise RuntimeError(f"[{model}] HTTP {e.code}: {err_txt[:280]}") from e
        raise RuntimeError("All TTS models exhausted")


def main():
    api_key = load_api_key()
    router = QuotaRouter(api_key)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {}
    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {}

    pending = []
    for who, text in LINES:
        voice = VOICES[who]
        nk = norm_key(text)
        mkey = f"{who}|{nk}"
        sig = hashlib.sha1(f"v3|{voice}|{text}".encode("utf-8")).hexdigest()[:12]
        fname = f"{who}_{hashlib.sha1(mkey.encode('utf-8')).hexdigest()[:10]}.ogg"
        fpath = OUT_DIR / fname
        rel_url = f"audio/voices_v3/{fname}"
        if fpath.exists() and fpath.stat().st_size > 800 and cache.get(mkey) == sig:
            manifest[mkey] = rel_url
            if who == "alex_en":
                manifest[f"*|{nk}"] = rel_url
            continue
        pending.append({
            "who": who, "voice": voice, "text": text, "nk": nk,
            "mkey": mkey, "sig": sig, "fpath": fpath, "rel_url": rel_url,
        })

    by_who: dict[str, list[dict]] = {}
    for it in pending:
        by_who.setdefault(it["who"], []).append(it)

    batches = []
    for who, items in by_who.items():
        if who in ("alex_whisper", "vance"):
            for it in items:
                batches.append([it])
            continue
        cur, chars = [], 0
        for it in items:
            if cur and (len(cur) >= 6 or chars + len(it["text"]) > 780):
                batches.append(cur)
                cur, chars = [], 0
            cur.append(it)
            chars += len(it["text"])
        if cur:
            batches.append(cur)

    print(f"Pending: {len(pending)} lines in {len(batches)} batches", flush=True)
    for b_idx, batch in enumerate(batches, 1):
        who = batch[0]["who"]
        voice = batch[0]["voice"]
        texts = [it["text"] for it in batch]
        # Pure transcript separated by <long pause> so Gemini 3.1/2.5 NEVER reads prompt headers aloud!
        prompt = "\n\n<long pause>\n<long pause>\n\n".join(texts)
        print(f"[{b_idx}/{len(batches)}] {who} ({voice}) x{len(batch)}...", flush=True)
        try:
            arr, sr, used_model = router.synth(voice, prompt)
            segs = split_batch_audio(arr, sr, texts)
        except Exception as err:
            print(f"  Split fallback ({err}) — running individually...", flush=True)
            segs = []
            used_model = "single"
            for it in batch:
                s_arr, sr, used_model = router.synth(voice, it["text"])
                segs.append(s_arr)
                time.sleep(1.0)

        peak = 0.76 if who in ("mind", "alex_whisper") else 0.83
        for it, seg in zip(batch, segs):
            clean = trim_and_normalize(seg, sr, peak_target=peak)
            # Subtle warm low-shelf / high-cut on inner voice so it sounds intimate & calm, never bright/shouty
            if who in ("mind", "alex_whisper"):
                n = len(clean)
                freqs = np.fft.rfftfreq(n, d=1.0 / sr)
                X = np.fft.rfft(clean)
                cutoff = 3800.0 if who == "alex_whisper" else 5600.0
                X *= 1.0 / (1.0 + (freqs / cutoff) ** 4)
                clean = np.fft.irfft(X, n=n).astype(np.float32)
            tmp = it["fpath"].with_suffix(".tmp.ogg")
            write_ogg_mono(tmp, clean, sr)
            tmp.replace(it["fpath"])
            manifest[it["mkey"]] = it["rel_url"]
            if who == "alex_en":
                manifest[f"*|{it['nk']}"] = it["rel_url"]
            cache[it["mkey"]] = it["sig"]
            print(f"  ✓ {it['fpath'].name} ({len(clean)/sr:.1f}s, {used_model}) | {it['text'][:52]}", flush=True)

        MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        if b_idx < len(batches):
            time.sleep(1.8)

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Done! Manifest entries: {len(manifest)}", flush=True)


if __name__ == "__main__":
    main()
