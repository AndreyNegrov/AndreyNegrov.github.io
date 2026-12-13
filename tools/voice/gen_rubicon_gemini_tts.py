"""Генерация студийной озвучки Главы 1 сезона «Рубикон» через Gemini 3.8 TTS.
Пакетный режим (несколько реплик одного персонажа за один запрос с разделителями <long pause> и точным
DP-разрезанием по тишине) укладывает все 68 реплик главы всего в ~9 запросов к API.

Ключ берётся из переменной окружения GEMINI_API_KEY или локального файла .env (не хранится в коде).
Запуск: python tools/voice/gen_rubicon_gemini_tts.py [--force]
"""
import argparse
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
OUT_DIR = ROOT / "audio" / "rubicon"
MANIFEST_PATH = OUT_DIR / "manifest.json"
META_PATH = OUT_DIR / ".gemini_tts_cache.json"

# Пул моделей Gemini TTS по приоритету (автопереключение, если у модели исчерпан дневной лимит)
MODELS = [
    "gemini-3.8-flash-tts",
    "gemini-3.8-flash-lite-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
    "gemini-2.5-pro-preview-tts",
]

VOICES = {
    "miller": "Achird",
    "vance": "Charon",
    "mind": "Algenib",
    "guest": "Enceladus",
    "alex_ru": "Algenib",
}

VANCE_DIRECTOR_HEADER = """# AUDIO PROFILE
Arthur Vance — 54-year-old corporate Security Director and former counterintelligence officer. Deep, resonant, gravel-edged American baritone with effortless authority and quiet menace beneath polite restraint.

## SCENE
Calling his lead security engineer early in the morning from a black sedan parked outside the clinic in the rain, right after a midnight cyber-breach inside Rubicon.

### DIRECTOR'S NOTES
Speak at a measured, deliberate, unhurried pace — calm, razor-sharp, composed, and quietly intimidating. Never cheerful or announcer-like.

#### TRANSCRIPT
"""

MIND_DIRECTOR_HEADER = """# AUDIO PROFILE
Charismatic 32-year-old Russian man with a warm, slightly raspy, expressive voice. Raw human emotion, zero audiobook announcer tone.

## SCENE
Lying in a hospital bed after a car crash, nursing a painful concussion and total amnesia, quietly muttering to himself in disbelief and bewilderment.

### DIRECTOR'S NOTES
Sound groggy, slightly aching, disoriented, and genuinely bewildered. Keep delivery intimate, weary, and puzzled, with natural micro-hesitations and quiet breaths. Strictly pause completely at every <long pause> marker.

#### TRANSCRIPT
"""

CACHE_VER = "gemini-tts-v1"

# (who, manifest_key_text, spoken_tts_text_override_or_None)
LINES = [
    # ─── Dr. David Miller (en-US) ───
    ("miller", "Good morning, Alex! Can you hear me okay?", None),
    ("miller", "Don't worry — you're safe in the Rubicon clinic.", None),
    ("miller", "Great, your voice sounds clear.", None),
    ("miller", "Alex? Can you hear me? Just say yes if the sound works.", None),
    ("miller", "Your car hit a road barrier in the rain last night. Mild concussion, nothing broken. Let's check your memory — what is your full name, and where do you work?", None),
    ("miller", "Alex Frost — right.", None),
    ("miller", "Spot on. Alex Frost, Lead Security at Rubicon.", None),
    ("miller", "Check the top of your chart — what is your name?", None),
    ("miller", "And where do you work, Alex? Look at Employer on your chart.", None),
    ("miller", "And one last check on your file: you were born here in Ohio, right?", None),
    ("miller", "Good, memory looks solid.", None),
    ("miller", "Your chart says Columbus, Ohio. That's right, isn't it?", None),
    ("miller", "Funny thing, though. Last night in your sleep… you spoke Russian. For five minutes.", None),
    ("miller", "Pretty fluent, too! Where did a guy from Ohio learn Russian — college, or movies?", None),
    ("miller", "Haha, movies really stick in your head! Give me one minute — I'll grab my stamp at the front desk. Then this full file goes straight to Arthur Vance at Rubicon Security.", None),
    ("miller", "Come on, was it college classes or old action movies?", None),
    ("miller", "Still groggy, huh? Probably old movies. Give me one minute — I'll grab my stamp at the front desk before sending your file to Arthur Vance.", None),
    ("miller", "All signed, Alex! Mr. Vance's car is waiting downstairs. Good luck today!", None),
    ("miller", "Delete my audio file, Room 204.", None),
    ("miller", "Sorry? In English, please.", None),
    ("miller", "Sorry, what do you mean?", None),
    ("miller", "Okay. Never mind.", None),
    ("miller", "Wait… born in Russia? Your security clearance file says Columbus, Ohio. Maybe I should note that for Mr. Vance.", None),
    ("miller", "Alex, that doesn't sound like a joke. Your pulse is jumping on the monitor.", None),
    ("miller", "Hold on, Alex. Something is really off here — I'm calling Arthur Vance's team to your room right now.", None),
    # Объяснения слов (EXPLAIN)
    ("miller", "A concussion is a small head injury after a crash. Your head hurts and you can forget recent days.", None),
    ("miller", "A barrier is a metal wall on the side of the road that stops cars.", None),
    ("miller", "Your chart is your medical card with your name, age, and doctor's notes.", None),
    ("miller", "Fluent means you speak a language very well and fast, like a native speaker.", None),
    ("miller", "A stamp is an official doctor's mark on paper so you can leave the clinic.", None),
    ("miller", "Discharge means leaving the hospital when the doctor says you are okay.", None),
    ("miller", "A polygraph is a lie-detector machine. It checks your pulse and voice when you answer questions.", None),
    ("miller", "A wristband is the plastic hospital tag on your arm with your name and room number.", None),
    ("miller", "A diagnosis is what the doctor says is wrong with you after a medical check.", None),
    ("miller", "A trace is a tiny amount of some chemical or medicine left in your blood.", None),
    ("miller", "Clearance is your secret security level that lets you enter closed rooms at Rubicon.", None),

    # ─── Arthur Vance (en-US) ───
    ("vance", "Alex, glad you're awake. Someone hit our internal network last night. My car is outside the clinic. Every senior engineer goes through the polygraph at nine. Don't be late.", None),

    # ─── Alex English cover legend & phrasebook (guest, en-US) ───
    ("guest", "My name is Alex Frost. I work in security at Rubicon. I was born in Columbus, Ohio.", None),
    ("guest", "Yes, I can hear you.", None),
    ("guest", "My name is Alex Frost.", None),
    ("guest", "I work at Rubicon.", None),
    ("guest", "I learned a little from movies in college.", None),
    ("guest", "Delete my audio file, Room 204.", None),
    ("guest", "Sorry, could you repeat that?", None),
    ("guest", "I was born in Ohio.", None),
    ("guest", "I work in security at Rubicon.", None),
    ("guest", "I watched old Russian movies in college.", None),
    ("guest", "I was born in Columbus, Ohio.", None),

    # ─── Alex Russian night sleep recording (alex_ru, ru-RU) ───
    (
        "alex_ru",
        "Три четырнадцать… всё, имена уже поплыли… главное — не дёргайся утром… ищи слепую зону… давай, удачи тебе там, сменщик…",
        "[sigh] Три четырнадцать… всё, имена уже поплыли… главное — не дёргайся утром… ищи слепую зону… давай… удачи тебе там, сменщик…"
    ),

    # ─── Внутренние мысли Алекса вслух на русском (mind, ru-RU) ───
    (
        "mind",
        "Не помню ни вчерашнего дня, ни собственного имени — в голове пусто. Ясно одно: я думаю по-русски, а моя больничная карта рядом заполнена по-английски.",
        "Не помню ни вчерашнего дня, ни собственного имени — в голове пусто. Ясно одно: я думаю по-русски, а моя больничная карта рядом заполнена по-английски."
    ),
    (
        "mind",
        "Звонит дежурный врач. Спокойно держим легенду из карты: Alex Frost, Rubicon, Ohio.",
        "Звонит дежурный врач. Спокойно держим легенду из карты: Алекс Фрост, Рубикон, Огайо."
    ),
    (
        "mind",
        "Алекс Фрост, 32 года, ведущий специалист по защите ИИ в Rubicon… Звучит солидно, вот только это лицо на фото мне незнакомо.",
        "Алекс Фрост, тридцать два года, ведущий специалист по защите ИИ в Рубиконе… Звучит солидно, вот только это лицо на фото мне незнакомо."
    ),
    (
        "mind",
        "Колумбус, штат Огайо? Если я коренной американец, почему каждая мысль в моей голове звучит на чистом русском?",
        "Колумбус, штат Огайо? Если я коренной американец, почему каждая мысль в моей голове звучит на чистом русском?"
    ),
    (
        "mind",
        "В графе «Экстренный контакт» — пусто. Ни семьи, ни близких. Будто человека аккуратно собрали на бумаге пару лет назад.",
        "В графе «Экстренный контакт» — пусто. Ни семьи, ни близких. Будто человека аккуратно собрали на бумаге пару лет назад."
    ),
    (
        "mind",
        "Машина ушла в отбойник на Шоссе 9 под ливнем в 01:40 ночи. Что я вообще делал за городом глубокой ночью?",
        "Машина ушла в отбойник на девятом шоссе под ливнем в час сорок ночи. Что я вообще делал за городом глубокой ночью?"
    ),
    (
        "mind",
        "Алкоголь 0.0%, но в крови «неизвестный след вещества»? Неужели память отшибло не от удара головой, а от химии?!",
        "Алкоголь — ноль процентов, но в крови «неизвестный след вещества»? Неужели память отшибло не от удара головой, а от химии?!"
    ),
    (
        "mind",
        "Врач записал, что в машине я был один и что-то бормотал по дороге в клинику. Надеюсь, не по-русски…",
        "Врач записал, что в машине я был один и что-то бормотал по дороге в клинику. Надеюсь, не по-русски…"
    ),
    (
        "mind",
        "В кармане куртки нашли пропуск Rubicon 4-го уровня и размокший чек с Шоссе 9. Значит, ночью я ездил туда не случайно.",
        "В кармане куртки нашли пропуск Рубикона четвёртого уровня и размокший чек с девятого шоссе. Значит, ночью я ездил туда не случайно."
    ),
    (
        "mind",
        "Копия выписки со всеми вложениями автоматически уйдёт шефу безопасности Артуру Вэнсу. Ошибаться сегодня нельзя.",
        "Копия выписки со всеми вложениями автоматически уйдёт шефу безопасности Артуру Вэнсу. Ошибаться сегодня нельзя."
    ),
    (
        "mind",
        "В палате всю ночь писал дежурный микрофон наблюдения. Надо понять, что именно попало в этот утренний отчёт.",
        "В палате всю ночь писал дежурный микрофон наблюдения. Надо понять, что именно попало в этот утренний отчёт."
    ),
    (
        "mind",
        "Камера на прикроватном экране мигает зелёным. Главное — говорить спокойно и по-английски, будто всё в порядке.",
        "Камера на прикроватном экране мигает зелёным. Главное — говорить спокойно и по-английски, будто всё в порядке."
    ),
    (
        "mind",
        "Язык на автомате чеканит чужую анкету: Алекс Фрост, начальник защиты в Rubicon… Но за этими словами в голове — чёрная дыра.",
        "Язык на автомате чеканит чужую анкету: Алекс Фрост, начальник защиты в Рубиконе… Но за этими словами в голове — чёрная дыра."
    ),
    (
        "mind",
        "Стоп. Какой ещё Огайо?! Я ведь и прямо сейчас думаю по-русски! А к моей карте уже прикреплена запись этого сна…",
        "Стоп. Какой ещё Огайо?! Я ведь и прямо сейчас думаю по-русски! А к моей карте уже прикреплена запись этого сна…"
    ),
    (
        "mind",
        "Полный отчёт уйдёт Артуру Вэнсу?! Если безопасник услышит, как «уроженец Огайо» пять минут говорит во сне по-русски — меня расколют за час. Пока врач отошёл за печатью, надо стереть аудиофайл!",
        "Полный отчёт уйдёт Артуру Вэнсу?! Если безопасник услышит, как «уроженец Огайо» пять минут говорит во сне по-русски — меня расколют за час. Пока врач отошёл за печатью, надо стереть аудиофайл!"
    ),
    (
        "mind",
        "Дверь открывается буквально через секунду — доктор Миллер отдаёт чистую выписку без единого слова про русский язык. Но едва я включаю свой телефон у лифта, экран вспыхивает сообщением от шефа безопасности.",
        "Дверь открывается буквально через секунду — доктор Миллер отдаёт чистую выписку без единого слова про русский язык. Но едва я включаю свой телефон у лифта, экран вспыхивает сообщением от шефа безопасности."
    ),
    (
        "mind",
        "Полиграф через полчаса. Они ищут «крота» внутри здания… А я даже не знаю, кто я на самом деле.",
        "Полиграф через полчаса. Они ищут «крота» внутри здания… А я даже не знаю, кто я на самом деле."
    ),
    (
        "mind",
        "Запись сна стёрта за секунды до отправки. Но расслабляться рано: через полчаса директор безопасности Артур Вэнс ждёт меня на полиграф — искать «крота» после ночной атаки на Rubicon.",
        "Запись сна стёрта за секунды до отправки. Но расслабляться рано: через полчаса директор безопасности Артур Вэнс ждёт меня на полиграф — искать «крота» после ночной атаки на Рубикон."
    ),
    (
        "mind",
        "Я не помню ни кто я, ни откуда во мне русский язык, ни что я вчера шептал во сне про «слепую зону». Но может, именно эта пустота в голове — единственное, что сейчас спасёт мне жизнь на полиграфе?",
        "Я не помню ни кто я, ни откуда во мне русский язык, ни что я вчера шептал во сне про «слепую зону». Но может, именно эта пустота в голове — единственное, что сейчас спасёт мне жизнь на полиграфе?"
    ),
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
    sys.exit("Не найден GEMINI_API_KEY (ни в переменных окружения, ни в .env).")


def norm_key(text: str) -> str:
    return re.sub(r"\s+", " ", str(text or "")).strip().lower()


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
    pad_in = np.zeros(int(sr * 0.025), dtype=np.float32)
    pad_out = np.zeros(int(sr * 0.05), dtype=np.float32)
    arr = np.concatenate([pad_in, arr, pad_out])
    peak = float(np.max(np.abs(arr)))
    if peak > 1e-6:
        arr = arr * (peak_target / peak)
    return arr


def split_batch_audio(arr: np.ndarray, sr: int, texts: list[str]) -> list[np.ndarray]:
    """Разрезает общий аудиофайл батча из N реплик по N-1 паузам <long pause> с DP-выравниванием по длине текста."""
    n = len(texts)
    if n == 1:
        return [arr]

    arr_mono = arr.mean(axis=1) if arr.ndim > 1 else arr
    # Обрезаем внешнюю тишину до и после всего батча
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

    # Ищем интервалы тишины (сначала строгий порог, при нехватке кандидатов мягче)
    cands = []
    for rms_thr, min_sil in [(0.008, 0.36), (0.012, 0.25), (0.018, 0.16)]:
        silent = rms < rms_thr
        runs = []
        i = 0
        while i < len(silent):
            if silent[i]:
                j = i
                while j < len(silent) and silent[j]:
                    j += 1
                s_t = i * step
                e_t = j * step
                d_t = e_t - s_t
                if d_t >= min_sil and s_t > 0.25 and e_t < total_dur - 0.25:
                    runs.append((s_t, e_t, d_t))
                i = j
            else:
                i += 1
        if len(runs) >= n - 1:
            cands = runs
            break
    if len(cands) < n - 1:
        raise RuntimeError(f"Найдено только {len(cands)} пауз для {n} реплик (dur={total_dur:.2f}s)")

    cands.sort(key=lambda x: x[0])
    m = len(cands)
    weights = [len(re.sub(r"<[^>]+>", "", t).strip()) + 10.0 for t in texts]
    w_sum = sum(weights)
    fracs = [w / w_sum for w in weights]

    # Оцениваем чистую длительность речи (без N-1 самых длинных пауз)
    top_pauses = sum(sorted([c[2] for c in cands], reverse=True)[: n - 1])
    est_speech = max(1.0, total_dur - top_pauses)

    # DP: выбираем N-1 пауз в хронологическом порядке
    INF = 1e18
    dp = [[INF] * m for _ in range(n - 1)]
    parent = [[-1] * m for _ in range(n - 1)]

    for i in range(m):
        seg_speech = max(0.05, cands[i][0])
        exp_speech = fracs[0] * est_speech
        rel_err = (seg_speech - exp_speech) / max(exp_speech, 0.6)
        bonus = 0.45 * min(cands[i][2], 2.2)
        dp[0][i] = (rel_err ** 2) - bonus

    for k in range(1, n - 1):
        exp_speech = fracs[k] * est_speech
        for i in range(k, m):
            bonus = 0.45 * min(cands[i][2], 2.2)
            best_val = INF
            best_j = -1
            for j in range(k - 1, i):
                seg_speech = cands[i][0] - cands[j][1]
                if seg_speech < 0.22:
                    continue
                rel_err = (seg_speech - exp_speech) / max(exp_speech, 0.6)
                val = dp[k - 1][j] + (rel_err ** 2) - bonus
                if val < best_val:
                    best_val = val
                    best_j = j
            dp[k][i] = best_val
            parent[k][i] = best_j

    # Добавляем оценку последнего сегмента (N-1)
    exp_last = fracs[n - 1] * est_speech
    best_total = INF
    last_idx = -1
    for i in range(n - 2, m):
        seg_speech = total_dur - cands[i][1]
        if seg_speech < 0.22:
            continue
        rel_err = (seg_speech - exp_last) / max(exp_last, 0.6)
        val = dp[n - 2][i] + (rel_err ** 2)
        if val < best_total:
            best_total = val
            last_idx = i

    if last_idx < 0:
        raise RuntimeError("DP не смогло сопоставить паузы репликам")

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
                    "speechConfig": {
                        "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice_name}}
                    },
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
                        delay = float(m.group(1)) if m else 20.0
                        if delay > 120.0 or "PerDay" in err_txt:
                            print(f"    [{model}] дневной лимит исчерпан — переключаюсь на следующую TTS-модель...", flush=True)
                            self.exhausted.add(model)
                            break
                        wait_s = delay + 1.5
                        print(f"    [{model}] минутный RPM-лимит, ждём {wait_s:.1f}с...", flush=True)
                        time.sleep(wait_s)
                        continue
                    if e.code in (500, 503) and attempt < 4:
                        time.sleep(4.0 * attempt)
                        continue
                    raise RuntimeError(f"[{model}] HTTP {e.code}: {err_txt[:350]}") from e
        raise RuntimeError("Все TTS-модели исчерпали дневной лимит запросов.")


def make_batches(pending: list[dict], max_items: int = 8, max_chars: int = 920) -> list[list[dict]]:
    by_who: dict[str, list[dict]] = {}
    for item in pending:
        by_who.setdefault(item["who"], []).append(item)

    batches = []
    for who, items in by_who.items():
        if who in ("alex_ru", "vance"):
            for it in items:
                batches.append([it])
            continue
        cur: list[dict] = []
        cur_chars = 0
        for it in items:
            c = len(it["spoken"])
            if cur and (len(cur) >= max_items or cur_chars + c > max_chars):
                batches.append(cur)
                cur = []
                cur_chars = 0
            cur.append(it)
            cur_chars += c
        if cur:
            batches.append(cur)
    return batches


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true", help="перегенерировать все файлы заново")
    args = ap.parse_args()

    api_key = load_api_key()
    router = QuotaRouter(api_key)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {}
    cache_meta = json.loads(META_PATH.read_text(encoding="utf-8")) if META_PATH.exists() else {}

    pending = []
    skipped = 0

    # Принимаем также уже сгенерированные в прошлом запуске 4 файла Gemini 3.8 Flash TTS
    for who, key_text, spoken_override in LINES:
        voice = VOICES[who]
        spoken = spoken_override or key_text
        nk = norm_key(key_text)
        mkey = f"{who}|{nk}"
        sig = hashlib.sha1(f"{CACHE_VER}|{voice}|{spoken}".encode("utf-8")).hexdigest()[:12]
        legacy_sig = hashlib.sha1(f"gemini-3.8-flash-tts|{voice}|{spoken}".encode("utf-8")).hexdigest()[:12]

        if who == "alex_ru":
            fname = "alex_ru_whisper.ogg"
        else:
            h = hashlib.sha1(mkey.encode("utf-8")).hexdigest()[:12]
            fname = f"{who}_{h}.ogg"

        fpath = OUT_DIR / fname
        rel_url = f"audio/rubicon/{fname}"

        if not args.force and fpath.exists() and fpath.stat().st_size > 1000 and cache_meta.get(mkey) in (sig, legacy_sig):
            cache_meta[mkey] = sig
            manifest[mkey] = rel_url
            if who == "guest":
                manifest[f"*|{nk}"] = rel_url
            skipped += 1
            continue

        pending.append({
            "who": who,
            "voice": voice,
            "key_text": key_text,
            "spoken": spoken,
            "nk": nk,
            "mkey": mkey,
            "sig": sig,
            "fpath": fpath,
            "rel_url": rel_url,
        })

    # Сначала генерируем русские мысли Алекса (mind + alex_ru), затем Вэнса, врача и легенду
    priority = {"mind": 0, "alex_ru": 1, "vance": 2, "miller": 3, "guest": 4}
    pending.sort(key=lambda x: priority.get(x["who"], 9))

    batches = make_batches(pending, max_items=8, max_chars=920)
    print(f"В кэше: {skipped} | К генерации: {len(pending)} реплик в {len(batches)} пакетных запросах.", flush=True)

    generated = 0
    for b_idx, batch in enumerate(batches, 1):
        who = batch[0]["voice"]
        who_id = batch[0]["who"]
        texts = [it["spoken"] for it in batch]
        joined = "\n\n<long pause>\n<long pause>\n\n".join(texts)
        if who_id == "mind":
            joined = MIND_DIRECTOR_HEADER + joined
        elif who_id == "vance":
            joined = VANCE_DIRECTOR_HEADER + joined

        print(f"\n[Пакет {b_idx:02d}/{len(batches)}] {who_id} ({who}) · {len(batch)} реплик ({len(joined)} симв.)...", flush=True)
        arr, sr, used_model = router.synth(who, joined)
        segs = split_batch_audio(arr, sr, texts)

        peak = 0.78 if who_id == "alex_ru" else (0.82 if who_id == "mind" else 0.85)
        for it, seg in zip(batch, segs):
            clean_seg = trim_and_normalize(seg, sr, peak_target=peak)
            dur = len(clean_seg) / sr
            tmp = it["fpath"].with_suffix(".tmp.ogg")
            sf.write(str(tmp), clean_seg, sr, format="OGG", subtype="VORBIS")
            tmp.replace(it["fpath"])

            manifest[it["mkey"]] = it["rel_url"]
            if it["who"] == "guest":
                manifest[f"*|{it['nk']}"] = it["rel_url"]
            cache_meta[it["mkey"]] = it["sig"]
            generated += 1
            print(f"  ✓ {it['fpath'].name:26s} ({dur:4.2f}s, {used_model}) | {it['key_text'][:56]}", flush=True)

        MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        META_PATH.write_text(json.dumps(cache_meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        if b_idx < len(batches):
            time.sleep(2.4)

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    META_PATH.write_text(json.dumps(cache_meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"\nГотово! Сгенерировано: {generated}, из кэша: {skipped}, всего ключей в manifest: {len(manifest)}", flush=True)


if __name__ == "__main__":
    main()
