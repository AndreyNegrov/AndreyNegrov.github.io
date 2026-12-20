"""Generate studio Gemini TTS voice pack for Iney v2 (Menu + VIP Clinic Suite Episode 1.1)."""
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
OUT_DIR = ROOT / "v2" / "audio" / "voices"
MANIFEST_PATH = OUT_DIR / "manifest.json"
CACHE_PATH = OUT_DIR / ".tts_cache.json"

MODELS = [
    "gemini-3.8-flash-tts",
    "gemini-3.8-flash-lite-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
]

VOICES = {
    "maya": "Aoede",          # Warm, witty, sharp 31-year-old female physician
    "vance": "Charon",        # Deep, razor-sharp counterintelligence chief
    "aura": "Zephyr",         # Crisp futuristic glass MedOS AI voice
    "mind": "Algenib",        # Charismatic, dryly ironic 32-year-old Russian spy inner voice
    "alex_whisper": "Algenib",# Past-self urgent 03:14 AM whisper
    "alex_en": "Puck",        # Alex Frost smooth American cover voice
}

HEADERS = {
    "maya": """# AUDIO PROFILE
Dr. Maya Lin — charismatic, quick-witted, warm 31-year-old American attending physician at a sunlit luxury tech campus clinic.

## DIRECTOR'S NOTES
Speak natural, conversational, lively American English with genuine human warmth, subtle humor, and sharp intelligence. Never robotic or textbook-slow. Strictly pause completely at every <long pause> marker.

#### TRANSCRIPT
""",
    "mind": """# AUDIO PROFILE
Charismatic 32-year-old Russian undercover agent (like Lupin or Ocean's Eleven protagonist). Sharp wit, lively energy, dry irony, cool composure.

## DIRECTOR'S NOTES
Speak natural, expressive, energetic modern Russian with a wry half-smile and sharp spy confidence — NEVER gloomy, depressed, or audiobook-announcer stiff! Strictly pause completely at every <long pause> marker.

#### TRANSCRIPT
""",
    "alex_whisper": """# AUDIO PROFILE
32-year-old Russian undercover operative recording a covert 3:14 AM message to his future amnesiac self before anesthesia kicks in.

## DIRECTOR'S NOTES
Speak in an urgent, focused, intimate low hush — tense, razor-sharp, conspiracy thriller adrenaline.

#### TRANSCRIPT
""",
    "vance": """# AUDIO PROFILE
Arthur Vance — 54-year-old corporate Security Director and former counterintelligence chief. Deep, composed, quietly formidable American baritone.

## DIRECTOR'S NOTES
Measured, razor-sharp, polite yet unmistakably authoritative. Strictly pause completely at every <long pause> marker.

#### TRANSCRIPT
""",
    "aura": """# AUDIO PROFILE
AURA MedOS — sleek futuristic medical tablet voice interface. Crisp, calm, clean American female voice.

## DIRECTOR'S NOTES
Concise, modern, smooth high-tech UI cadence. Strictly pause completely at every <long pause> marker.

#### TRANSCRIPT
""",
    "alex_en": """# AUDIO PROFILE
Alex Frost — 32-year-old charismatic American cybersecurity lead. Smooth, confident, natural American English.

## DIRECTOR'S NOTES
Clear, natural, effortless everyday American delivery. Strictly pause completely at every <long pause> marker.

#### TRANSCRIPT
""",
}

LINES = [
    # ─── Alex Russian Witty Inner Thoughts (mind) ───
    ("mind", "Окей. Палата солнечная, кофе настоящий, голова почти не гудит. Одна мелочь: я понятия не имею, кто я… и какого чёрта я думаю об этом по-русски?"),
    ("mind", "Алекс Фрост из Огайо, глава защиты ИИ в Рубикон. Красивая легенда! Запомнили три опоры: Алекс Фрост, Рубикон, Огайо."),
    ("mind", "Чек с ночной трассы и пустой блистер спецпрепарата под язык? Никакое это не сотрясение — память я вырубил себе сам!"),
    ("mind", "Гениально, прошлый я! Оставил компромат прямо в очереди шефу безопасности. Ладно — сейчас зайдёт врач, выкрутимся на чистом шарме."),
    ("mind", "За окном сияет главное ядро Рубикон, а у входа уже дежурит чёрный внедорожник охраны. День обещает быть бодрым."),
    ("mind", "Пульс сто восемнадцать — тише, сердце! Улыбаемся и выдаём самую невинную американскую отмазку."),
    ("mind", "Стоп! Если она сейчас нажмёт отправку — Вэнс услышит мой ночной русский! Надо выпроводить её из палаты хотя бы на полминуты: попросить воды или таблетку от головы!"),
    ("mind", "Сорок пять секунд! Планшет разблокирован прямо передо мной — тормозим загрузку Вэнсу и сносим звуковой файл голосом!"),
    ("mind", "Улика стёрта, врач очарована, а через двадцать минут у меня детектор лжи против бывшего контрразведчика. Посмотрим, на что способен этот Алекс Фрост!"),

    # ─── 03:14 AM Past-Self Urgent Whisper (alex_whisper) ───
    ("alex_whisper", "Слышишь меня? Память я стёр сам, чтобы в девять утра ты честно прошёл полиграф Вэнса. Удали эту запись до отправки отчёта — и ничему не удивляйся!"),

    # ─── Dr. Maya Lin (maya) ───
    ("maya", "Suite two-oh-four is awake. Give me one minute, I'm heading in now."),
    ("maya", "Morning, Alex! That coastal guardrail hit your bumper pretty hard last night. How are you feeling?"),
    ("maya", "Haha, barely a scratch on the bumper! Your sense of humor survived too."),
    ("maya", "Glad to hear it. That mild headache is totally normal after a bump."),
    ("maya", "About six hours. Highway patrol brought you in around two AM."),
    ("maya", "Good — your voice sounds clear and steady."),
    ("maya", "Just tell me in English — do you feel okay, or does your head hurt?"),
    ("maya", "Quick concussion check before I clear you for work. Tell me your full name, what you do at Rubicon, and where you're from."),
    ("maya", "Spot on — Alex Frost, AI security, Ohio native. Sharp as ever."),
    ("maya", "Start with your name on the wristband — who are you?"),
    ("maya", "And what is your job here at Rubicon, Alex?"),
    ("maya", "One last detail — which state are you from?"),
    ("maya", "One funny thing on the night monitor, though. Around three AM, you were talking in your sleep… in fluent Russian."),
    ("maya", "Whoa — your pulse just jumped to one-sixteen. Where did a guy from Ohio pick up Russian like that?"),
    ("maya", "Haha, smooth save, Mr. Frost! Old spy movies really stick in your head."),
    ("maya", "Fair enough! College electives show up at the weirdest times."),
    ("maya", "Haha, okay, that actually explains a lot!"),
    ("maya", "Come on, Alex — was it college classes, movies, or online games?"),
    ("maya", "Wait… you're serious? Your clearance file says Ohio. I may need to call Arthur Vance right now."),
    ("maya", "Alright, my tablet is ready to sync your full chart and night audio straight to Arthur Vance in Security."),
    ("maya", "Oh, of course! Don't move — I'll grab cold water and painkillers from the nurse station. Back in forty seconds!"),
    ("maya", "Before I tap send — did you need water or something for your headache?"),
    ("maya", "Here's your cold water! Looks like your discharge file already finished syncing. You're good to go, Alex."),
    ("maya", "Sorry? English only in the clinic, Alex."),

    # ─── AURA MedOS Tablet (aura) ───
    ("aura", "Access locked. Attending physician voice or proximity required."),
    ("aura", "Voice privacy override. State action, target file, and suite number."),
    ("aura", "Override denied. Confirm suite two-oh-four and delete command."),
    ("aura", "Audio log purged from security transfer. Queue clean."),

    # ─── Arthur Vance (vance) ───
    ("vance", "Alex. Glad you're awake. Someone breached our internal AI network at midnight — from inside the building. My car is downstairs. Every senior lead goes on the polygraph at nine. Don't keep me waiting."),
    ("vance", "Nine sharp, Floor eight. Vance out."),

    # ─── Alex English Cover Samples (alex_en) ───
    ("alex_en", "Much better now, Doc. Did my car survive?"),
    ("alex_en", "I feel fine, thanks. Just a small headache."),
    ("alex_en", "Not bad at all. How long was I asleep?"),
    ("alex_en", "Alex Frost. Lead AI security at Rubicon, born and raised in Ohio."),
    ("alex_en", "I'm Alex Frost. I work in security at Rubicon, from Columbus, Ohio."),
    ("alex_en", "Still Alex Frost from Ohio — and still running AI security here."),
    ("alex_en", "Pretty doctors make me nervous. The Russian is just from old spy movies."),
    ("alex_en", "I watched a lot of Russian movies in college."),
    ("alex_en", "Too many late-night online games with Russian teammates, Doc."),
    ("alex_en", "Wait, Doc — I feel a little dizzy. Could I get some cold water first?"),
    ("alex_en", "Hold on — could you grab me something for this headache before you send that?"),
    ("alex_en", "Actually, my throat is super dry. Any chance I could get a cup of water?"),
    ("alex_en", "Cancel audio upload, Suite 204."),
    ("alex_en", "Delete my sleep audio, Room 204."),
    ("alex_en", "Understood, Arthur. I'm coming downstairs right now."),
    ("alex_en", "On my way, Mr. Vance. See you at nine."),
    ("alex_en", "I'm on my way. Keep the coffee hot on floor eight."),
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
    sys.exit("GEMINI_API_KEY not found in env or .env")


def norm_key(text: str) -> str:
    return re.sub(r"\s+", " ", str(text or "")).strip().lower()


def write_ogg_mono(path: Path, arr: np.ndarray, sr: int):
    data = np.ascontiguousarray(arr, dtype=np.float32)
    with sf.SoundFile(str(path), mode="w", samplerate=sr, channels=1, format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(data), 4096):
            f.write(data[i:i + 4096])


def trim_and_normalize(arr: np.ndarray, sr: int, peak_target: float = 0.84) -> np.ndarray:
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
    for rms_thr, min_sil in [(0.008, 0.34), (0.012, 0.24), (0.018, 0.15), (0.025, 0.11)]:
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
        raise RuntimeError(f"Found only {len(cands)} pauses for {n} items (dur={total_dur:.2f}s)")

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
                            print(f"  [{model}] quota full, switching model...", flush=True)
                            self.exhausted.add(model)
                            break
                        time.sleep(delay + 1.5)
                        continue
                    if e.code in (500, 503) and attempt < 4:
                        time.sleep(3.5 * attempt)
                        continue
                    raise RuntimeError(f"[{model}] HTTP {e.code}: {err_txt[:300]}") from e
        raise RuntimeError("All Gemini TTS models exhausted")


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
        sig = hashlib.sha1(f"v2|{voice}|{text}".encode("utf-8")).hexdigest()[:12]
        fname = f"{who}_{hashlib.sha1(mkey.encode('utf-8')).hexdigest()[:10]}.ogg"
        fpath = OUT_DIR / fname
        rel_url = f"audio/voices/{fname}"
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
            if cur and (len(cur) >= 7 or chars + len(it["text"]) > 820):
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
        prompt = HEADERS.get(who, "") + "\n\n<long pause>\n<long pause>\n\n".join(texts)
        print(f"[{b_idx}/{len(batches)}] {who} ({voice}) x{len(batch)}...", flush=True)
        try:
            arr, sr, used_model = router.synth(voice, prompt)
            segs = split_batch_audio(arr, sr, texts)
        except Exception as err:
            print(f"  Batch split fallback ({err}) — synthesizing individually...", flush=True)
            segs = []
            used_model = "single"
            for it in batch:
                s_arr, sr, used_model = router.synth(voice, HEADERS.get(who, "") + it["text"])
                segs.append(s_arr)
                time.sleep(1.0)

        peak = 0.80 if who in ("mind", "alex_whisper") else 0.85
        for it, seg in zip(batch, segs):
            clean = trim_and_normalize(seg, sr, peak_target=peak)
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
