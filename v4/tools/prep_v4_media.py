"""Prepare all v4 media: crop ID headshot, copy caper music, and synthesize 100% studio voices for v4."""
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
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
V3_DIR = ROOT / "v3"
V4_DIR = ROOT / "v4"
VOICES_DIR = V4_DIR / "audio" / "voices"
VOICES_DIR.mkdir(parents=True, exist_ok=True)

MODELS = [
    "gemini-3.8-flash-lite-tts",
]
EXHAUSTED_MODELS = set()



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


def trim_and_normalize(arr: np.ndarray, sr: int, peak_target: float = 0.82, radio_eq: bool = False) -> np.ndarray:
    arr = np.asarray(arr, dtype=np.float32)
    if arr.ndim > 1:
        arr = arr.mean(axis=1)
    thr = 10 ** (-42.0 / 20.0)
    idx = np.where(np.abs(arr) > thr)[0]
    if idx.size > 0:
        s = max(0, int(idx[0]) - int(sr * 0.025))
        e = min(arr.size, int(idx[-1]) + int(sr * 0.055))
        arr = arr[s:e]
    if radio_eq and arr.size > 256:
        # Authentic patrol-radio bandpass (360..3100 Hz) + mild soft saturation
        freqs = np.fft.rfftfreq(arr.size, d=1.0 / sr)
        spec = np.fft.rfft(arr)
        mask = ((freqs >= 340.0) & (freqs <= 3200.0)).astype(np.float32)
        arr = np.fft.irfft(spec * mask, n=arr.size).astype(np.float32)
        arr = np.tanh(arr * 2.2)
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
    for rms_thr, min_sil in [(0.008, 0.34), (0.012, 0.24), (0.018, 0.16), (0.026, 0.12)]:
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
        raise RuntimeError(f"Only {len(cands)} pauses found for {n} items")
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
    cuts = [0.0] + [0.5 * (c[0] + c[1]) for c in chosen] + [total_dur]
    return [arr_mono[int(cuts[k] * sr): int(cuts[k + 1] * sr)] for k in range(n)]


def decode_inline_audio(part_inline: dict) -> tuple[np.ndarray, int]:
    mime = part_inline.get("mimeType", "audio/L16;rate=24000")
    raw = base64.b64decode(part_inline["data"])
    if "L16" in mime or "pcm" in mime.lower():
        m = re.search(r"rate=(\d+)", mime)
        sr = int(m.group(1)) if m else 24000
        pcm = np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32768.0
        return pcm, sr
    arr, sr = sf.read(io.BytesIO(raw), dtype="float32")
    return arr, sr


EDGE_VOICES = {
    "Kore": "en-US-AvaMultilingualNeural",
    "Charon": "en-US-ChristopherNeural",
    "Enceladus": "en-US-AndrewMultilingualNeural",
    "Zephyr": "en-US-JennyNeural",
    "Puck": "en-US-GuyNeural",
    "Fenrir": "ru-RU-DmitryNeural",
}


def synth_edge_fallback(text: str, voice_name: str) -> tuple[np.ndarray, int]:
    import asyncio
    import tempfile
    import edge_tts

    ev = EDGE_VOICES.get(voice_name, "en-US-AndrewMultilingualNeural")
    rate = "-4%" if voice_name in ("Charon", "Fenrir") else "+0%"
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
        tmp_mp3 = tf.name
    try:
        async def _run():
            comm = edge_tts.Communicate(text, ev, rate=rate)
            await comm.save(tmp_mp3)
        asyncio.run(_run())
        arr, sr = sf.read(tmp_mp3, dtype="float32")
        return arr, sr
    finally:
        try:
            os.remove(tmp_mp3)
        except OSError:
            pass


def call_gemini_tts(api_key: str, prompt_text: str, voice_name: str, allow_edge: bool = False) -> tuple[np.ndarray, int]:
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt_text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice_name}}
            },
        },
    }
    data_bytes = json.dumps(body, ensure_ascii=False).encode("utf-8")
    last_err = None
    for model in MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        for attempt in range(5):
            try:
                req = urllib.request.Request(url, data=data_bytes, headers={"Content-Type": "application/json"}, method="POST")
                with urllib.request.urlopen(req, timeout=95) as resp:
                    payload = json.loads(resp.read().decode("utf-8"))
                parts = payload["candidates"][0]["content"]["parts"]
                for p in parts:
                    if "inlineData" in p:
                        return decode_inline_audio(p["inlineData"])
            except urllib.error.HTTPError as e:
                err_txt = e.read().decode("utf-8", errors="ignore")
                last_err = f"{model} HTTP {e.code}: {err_txt[:140]}"
                if e.code == 429:
                    wait_s = 18 * (attempt + 1)
                    print(f"  [RPM 429] waiting {wait_s}s and retrying {model}...", flush=True)
                    time.sleep(wait_s)
                    continue
                break
            except Exception as e:
                last_err = f"{model} err: {e}"
                time.sleep(3.0)
    raise RuntimeError(f"Gemini TTS failed: {last_err}")


LINES_BY_ROLE = {
    "dispatch": ("Puck", True, [
        "Unit four on Highway Nine, half a mile from the Rubicon campus. Single black sedan into the guardrail. Driver unconscious — corporate badge reads Alex Frost. Medics taking him to Rubicon MedBay now.",
    ]),
    "aura": ("Zephyr", False, [
        "Audio attachment removed. Clean discharge packet transmitted to Rubicon Security.",
    ]),
    "vance": ("Charon", False, [
        "Alex. Glad you're finally awake. Someone breached our internal firewall at midnight from inside the perimeter — using a Level 4 access window. Every senior lead goes on my polygraph at nine sharp on Floor 8. My SUV is right outside.",
        "Good. Keep your badge handy at the checkpoint — Officer Cole checks all pockets before the polygraph. See you in twenty minutes.",
        "Nobody enjoys a polygraph, Alex, least of all after an inside breach. Don't make my car wait. Floor 8 in twenty minutes.",
    ]),
    "claire": ("Kore", False, [
        "Room two-oh-four is awake. Let me grab my tablet and head right in.",
        "Morning, Alex. Highway Patrol brought you in around two AM after your car clipped a guardrail on Highway 9. How is your head feeling right now?",
        "Whoa, hold on — don't joke like that after a head impact. If you have severe amnesia, I have to cancel your work clearance and call security. Take a breath — how does your head really feel?",
        "Good — speech is steady and pupils look normal. That's a relief after a late-night crash.",
        "Standard protocol before I sign your Rubicon clearance. State your full name, which project you lead there, and the city where you grew up.",
        "Wait a second — that doesn't match your Rubicon file at all. Glance at your chart if you're still foggy, Alex: full name, your Floor 5 project, and your hometown.",
        "Clean across the board. Alex Frost, Project Aurora, Columbus, Ohio.",
        "One question for the incident log. Security says someone hit Rubicon's network at midnight, and patrol found your car at 1:40 AM. What time did you leave the office yesterday, and why were you on Highway 9?",
        "Hold on — your heart rate is climbing, and saying you were at the lab at midnight puts you right inside a security breach. Think carefully, Alex: when did you actually leave work?",
        "Eight PM matches the gate log, and a late drive explains Highway 9. Almost done here.",
        "One unusual flag on the night monitor, though. At 3:14 AM, you spoke in your sleep — fluent Russian. Wait, your pulse just jumped past one-twenty! Where did a guy from Ohio pick up Russian like that?",
        "Alex, I heard the recording myself, and your security clearance says zero foreign ties. Steady your breathing and give me the real reason before I call Arthur Vance in here.",
        "Fair point — monitors make everyone nervous, and two college semesters plus old movies stick in your head after a concussion.",
        "Alright, I just unlocked your MedOS terminal with my badge. Let me sync your chart and night audio file straight over to Arthur Vance in Security.",
        "Excuse me? Why are you suddenly worried about Arthur Vance seeing your chart? Relax, Alex — did you just need water or something for your head?",
        "Sure, you do sound a little hoarse. Don't get up — I'll grab ice water from the nurse station down the hall. Back in forty seconds.",
        "Here's your cold water. Looks like the discharge sync already went through — you're cleared to leave, Alex. Mr. Vance's car is downstairs.",
        "Here's your water… wait, why is my tablet open on the audio deletion log? Did you touch the terminal? Never mind, Vance's car is already waiting downstairs.",
        "I'm back — oh, the full packet with your night audio already auto-synced to Arthur Vance. Wait… security is calling my pager right now.",
    ]),
    "mind": ("Fenrir", False, [
        "Голова почти не болит — просто внутри абсолютная пустота. За дверью уже слышен голос врача. У меня есть пара минут, чтобы пошарить в планшете, карманах и телефоне и понять, чью жизнь я сейчас должен изображать.",
        "Алекс Фрост, тридцать два года. Руководитель защиты ИИ в корпорации Рубикон, уроженец Колумбуса, штат Огайо. И ни единого родственника в графе экстренной связи — чистая бумага.",
        "Алкоголь по нулям, а в крови — след селективного блокатора памяти на семьдесят два часа. Значит, память отшибло не об отбойник. Я стёр её себе сам перед аварией.",
        "Вот это уже паршиво. В три четырнадцать ночи микрофон палаты записал мой русский голос и поставил файл в очередь шефу безопасности Вэнсу. Удаление закрыто под ключ врача — придётся дождаться её сессии и выманить её за дверь.",
        "Пропуск четвёртого уровня: пятый этаж, проект Аврора. На обороте выбит личный номер ноль-четыре-один-девять — наверняка подойдёт как пин-код к телефону.",
        "Подошёл. Посмотрим, с кем общался Алекс Фрост вчера вечером — пока ещё помнил, кто он такой.",
        "Напарник Кевин пишет, что вчера мы ушли из лаборатории вместе ровно в восемь вечера. А в кармане куртки лежит мокрый чек с трассы на час двадцать восемь ночи — эту бумажку лучше уничтожить.",
        "Отлично: в заметках сохранена анкета для коллег. Окончил университет штата Огайо, брал два семестра русского и любит старые фильмы про Холодную войну. Готовая отмазка, если спросят про акцент или сны.",
        "Снято вчера в девятнадцать сорок восемь — за двенадцать минут до ухода с работы. Слепая зона камер в подвале, открытый шкаф и чужой радио-модем в порту сети… И снял это я сам.",
        "Минус ночной чек с девятого шоссе. Теперь моё вечернее алиби на восемь часов никто не оспорит.",
        "Пустой блистер ушёл в утиль. Лишние вопросы про химию на досмотре мне ни к чему.",
    ]),
    "alex_en": ("Enceladus", False, [
        "My name is Alex Frost.",
        "I was born in Columbus, Ohio.",
        "I lead Project Aurora in AI security.",
        "I clocked out at eight PM with Kevin.",
        "I took two semesters at Ohio State and love old Cold War movies.",
        "Blind spot in Sector B.",
        "I'm alright, doc — just a mild headache.",
        "Still in one piece — my vision is clear.",
        "Alex Frost. I lead Project Aurora in AI security. Born in Columbus, Ohio.",
        "I clocked out at eight PM with Kevin. Couldn't sleep, so I went for a night drive.",
        "Hospitals just make me jumpy — I took two semesters at Ohio State and love old Cold War movies.",
        "Wait, doc — my throat is completely dry. Could you grab me some cold water from the hall?",
        "One second, doc — my head is throbbing. Could you grab me some cold water from the hall?",
        "Understood, Arthur — I'm walking out to your car right now.",
    ]),
}


def main():
    # 1. Crop white rounded frame off v4-alex-id.jpg if still 640x640
    id_img_path = V4_DIR / "art" / "v4-alex-id.jpg"
    if id_img_path.exists():
        im = Image.open(id_img_path)
        w, h = im.size
        if w == 640 and h == 640:
            inset = int(w * 0.095)
            cropped = im.crop((inset, inset, w - inset, h - inset)).resize((512, 512), Image.Resampling.LANCZOS)
            cropped.save(id_img_path, quality=92)
            print("Cropped v4-alex-id.jpg edge-to-edge (512x512)")

    # 2. Copy music tracks from v3/audio/
    (V4_DIR / "audio").mkdir(parents=True, exist_ok=True)
    for tr in ["caper-menu.ogg", "caper-room.ogg", "caper-heist.ogg"]:
        src = V3_DIR / "audio" / tr
        dst = V4_DIR / "audio" / tr
        if src.exists() and not dst.exists():
            shutil.copy2(src, dst)
            print("Copied music:", tr)

    # 3. Load manifest if partially built, plus copy 03:14 night whisper from v3
    mf_path = VOICES_DIR / "manifest.json"
    manifest = json.loads(mf_path.read_text(encoding="utf-8")) if mf_path.exists() else {}

    v3_mf_path = V3_DIR / "audio" / "voices" / "manifest.json"
    whisper_line = "Если ты это слушаешь — препарат сработал и память чистая. В девять утра Вэнс прогонит всех через полиграф. Удали эту запись до выписки… и не дёргайся."
    if v3_mf_path.exists():
        v3_mf = json.loads(v3_mf_path.read_text(encoding="utf-8"))
        for k_try in [f"alex_whisper|{norm_key(whisper_line)}", norm_key(whisper_line)]:
            if k_try in v3_mf:
                fname = os.path.basename(v3_mf[k_try])
                src_v = V3_DIR / "audio" / "voices" / fname
                if src_v.exists():
                    shutil.copy2(src_v, VOICES_DIR / fname)
                    manifest[f"alex_whisper|{norm_key(whisper_line)}"] = f"audio/voices/{fname}"
                    manifest[norm_key(whisper_line)] = f"audio/voices/{fname}"
                    print("Copied verified 03:14 whisper clip:", fname)
                    break

    api_key = load_api_key()
    BATCH_SIZE = 5

    for role, (voice_name, radio_eq, lines) in LINES_BY_ROLE.items():
        todo = [ln for ln in lines if f"{role}|{norm_key(ln)}" not in manifest]
        if not todo:
            print(f"[{role}] all {len(lines)} lines already in manifest")
            continue
        print(f"[{role}] synthesizing {len(todo)} lines with {voice_name}...")
        for start in range(0, len(todo), BATCH_SIZE):
            chunk = todo[start:start + BATCH_SIZE]
            segs = None
            sr = 24000
            if len(chunk) > 1 and len(EXHAUSTED_MODELS) < len(MODELS):
                prompt = "\n\n<long pause>\n<long pause>\n\n".join(chunk)
                try:
                    arr, sr = call_gemini_tts(api_key, prompt, voice_name, allow_edge=False)
                    segs = split_batch_audio(arr, sr, chunk)
                except Exception as e:
                    print(f"  batch split fallback ({e}) -> single-line mode")
                    segs = None

            if segs is None:
                segs = []
                for ln in chunk:
                    arr1, sr = call_gemini_tts(api_key, ln, voice_name, allow_edge=True)
                    segs.append(arr1)
                    time.sleep(0.3)

            for ln, seg in zip(chunk, segs):
                cleaned = trim_and_normalize(seg, sr, peak_target=0.80, radio_eq=radio_eq)
                h = hashlib.sha1(f"{role}|{norm_key(ln)}".encode("utf-8")).hexdigest()[:10]
                fname = f"{role}-{h}.ogg"
                write_ogg_mono(VOICES_DIR / fname, cleaned, sr)
                rel = f"audio/voices/{fname}"
                manifest[f"{role}|{norm_key(ln)}"] = rel
                manifest[norm_key(ln)] = rel
                print(f"  saved {fname} ({len(cleaned)/sr:.1f}s)")

            mf_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
            time.sleep(0.7)

    mf_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"DONE! Total v4 manifest keys: {len(manifest)}")


if __name__ == "__main__":
    main()
