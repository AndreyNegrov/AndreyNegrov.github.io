"""Studio voice generator for Rubicon Chapter 1 'Alien Voice' (156 clips: 153 from rubicon_ch1_v2_lines.json + 3 sting variants).

Features:
  - Obeys Section 5 Director's Notes & every per-line 'note' from tools/voice/rubicon_ch1_v2_lines.json
  - Officer Cole (guard) cast as 'Charon' (low, flat, earthy timbre — strongly distinct from Vance's Sadaltager)
  - A2-B1 friendly pacing with explicit internal pauses inside key dramatic lines
  - Active-speech RMS loudness normalization (-18.8 dBFS) + soft peak limiting (-1.2 dBFS)
  - Zero leading silence (<15 ms), exact 200 ms clean trailing tail (spec: 150-250 ms)
  - Multi-model Gemini TTS QuotaRouter with DP silence splitting & automatic bisection on split anomalies
  - Updates audio/rubicon/manifest.json and marks has_clip: true in tools/voice/rubicon_ch1_v2_lines.json

Run: python tools/voice/gen_rubicon_ch1_v2_voices.py [--force]
"""
import argparse
import base64
import hashlib
import io
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
LINES_JSON = ROOT / "tools" / "voice" / "rubicon_ch1_v2_lines.json"
REGISTRY_PATH = ROOT / "tools" / "voice" / "rubicon_voice_registry.json"
SYNC_SCRIPT = ROOT / "tools" / "voice" / "sync_voice_queue.mjs"
AUDIO_JS_PATH = ROOT / "js" / "audio.js"
OUT_DIR = ROOT / "audio" / "rubicon"
MANIFEST_PATH = OUT_DIR / "manifest.json"
CACHE_PATH = OUT_DIR / ".v2_tts_cache.json"

MODELS = [
    "gemini-3.8-flash-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-pro-preview-tts",
    "gemini-2.5-flash-preview-tts",
    "gemini-3.8-flash-lite-tts",
]

VOICES = {
    "miller": "Achird",
    "vance": "Sadaltager",
    "kevin": "Puck",
    "mind": "Algenib",
    "guard": "Umbriel",
}

DIRECTOR_HEADERS_25 = {
    "vance": (
        "# AUDIO PROFILE\n"
        "Arthur Vance — 54-year-old Security Director, former counterintelligence officer. Low calm American baritone, polite and composed.\n"
        "### DIRECTOR'S NOTES\n"
        "Speak natural conversational American English at a normal steady pace with crisp word endings, never dragging words and never shouting. "
        "Most dangerous lines are quietest. Strictly insert a long silent pause at every <long pause> marker and never speak any markup.\n"
        "#### TRANSCRIPT\n"
    ),
    "guard": (
        "# AUDIO PROFILE\n"
        "Officer Cole — 40-year-old Black American corporate security officer at an 8th-floor lobby desk. "
        "Warm, grounded, relaxed American baritone — a calm, solid everyday professional working his morning shift, easygoing during small talk and calmly firm on security rules.\n"
        "### DIRECTOR'S NOTES\n"
        "Speak natural, relaxed conversational American English at a normal everyday pace with clear articulation and natural warmth. "
        "Sound like a real person talking across a desk — never theatrical, never breathy or creepy-whispery, never robotic or monotone, never dragging words and never shouting. "
        "Strictly insert a long silent pause at every <long pause> marker and never speak any markup.\n"
        "#### TRANSCRIPT\n"
    ),
    "miller": (
        "# AUDIO PROFILE\n"
        "Dr. David Miller — warm, grounded American clinic doctor, honest and observant, becoming quietly wary.\n"
        "### DIRECTOR'S NOTES\n"
        "Speak clear natural conversational American English at a normal everyday pace with crisp endings, never dragging words, never announcer-like or shouting. "
        "Strictly insert a long silent pause at every <long pause> marker and never speak any markup.\n"
        "#### TRANSCRIPT\n"
    ),
    "kevin": (
        "# AUDIO PROFILE\n"
        "Kevin Brooks — 29-year-old American AI engineer, friend and colleague speaking quietly inside an elevator with a security camera.\n"
        "### DIRECTOR'S NOTES\n"
        "Speak natural American English at a normal brisk conversational pace in a hushed, quiet, slightly tense voice, clear endings, never shouting. "
        "Strictly insert a long silent pause at every <long pause> marker and never speak any markup.\n"
        "#### TRANSCRIPT\n"
    ),
    "mind": (
        "# AUDIO PROFILE\n"
        "32-year-old Russian man — close, dry, intimate inner thought in the middle of danger.\n"
        "### DIRECTOR'S NOTES\n"
        "Speak natural conversational Russian at a normal crisp pace, quietly and closely on an exhale — short restrained inner monologue, never dragging words, never audiobook announcer tone. "
        "Strictly insert a long silent pause at every <long pause> marker and never speak any markup.\n"
        "#### TRANSCRIPT\n"
    ),
}

def format_for_gemini25(who_id: str, joined_v3: str) -> str:
    parts = joined_v3.split("\n\n[long pause]\n[long pause]\n\n")
    cleaned = []
    for p in parts:
        s = re.sub(r"\[short pause\]", "... ", p, flags=re.IGNORECASE)
        s = re.sub(r"\[[^\]]*\]", "", s)
        s = re.sub(r"\s+", " ", s).strip()
        cleaned.append(s)
    header = DIRECTOR_HEADERS_25.get(who_id, "")
    return header + "\n\n<long pause>\n<long pause>\n\n".join(cleaned)

CACHE_VER = "ch1-v2-director-v1"

# Extra sting variant lines from js/rubicon-poly.js (used in ?fresh=1 mode)
EXTRA_LINES = [
    {
        "scene": "r1-polygraph",
        "who": "vance",
        "lang": "en",
        "text": "Dr. Miller says you talk in your sleep. In fluent Russian. He wanted to send me the recording. It's gone.",
        "note": "как основная реплика; «In fluent Russian» — отдельной ступенькой, чуть медленнее, глядя в глаза",
    },
    {
        "scene": "r1-polygraph",
        "who": "vance",
        "lang": "en",
        "text": "Dr. Miller says you talk in your sleep. To someone. He wanted to send me the recording. It's gone.",
        "note": "как основная реплика; «To someone» — тихо, почти с любопытством",
    },
    {
        "scene": "r1-polygraph",
        "who": "vance",
        "lang": "en",
        "text": "Dr. Miller says you talk in your sleep. In fluent Russian. To someone. He wanted to send me the recording. It's gone.",
        "note": "четыре ступеньки вниз; каждая короче предыдущей, после «To someone» — пауза в полсекунды",
    },
]

# Hand-crafted spoken scripts with internal pauses & micro-direction for the signature lines (Section 5)
KEY_SPOKEN_OVERRIDES = {
    # ── Arthur Vance key lines ──
    "vance|is your name alex frost?":
        "[calm, neutral, low baritone, natural pace] Is your name Alex Frost?",
    "vance|one rule. the machine doesn't care what you say. it cares what your pulse does when you say it.":
        "[calm, crisp, low baritone] One rule. The machine doesn't care what you say. [softer, quieter] It cares what your pulse does when you say it.",
    "vance|you didn't stay in the building after eight last night, did you?":
        "[steady, flat, natural pace] You didn't stay in the building after eight last night, did you?",
    "vance|kevin brooks says you two left at nine last night — and that you left the test session open. correct?":
        "[even, matter-of-fact, zero emphasis on numbers] Kevin Brooks says you two left at nine last night — and that you left the test session open. Correct?",
    "vance|you left at eight. your car hit a barrier on highway 9 at one-forty in the morning. five hours, alex. where were you going?":
        "[calm, leaning in] You left at eight. Your car hit a barrier on Highway 9 at one-forty in the morning. [near whisper] Five hours, Alex. [quiet, steady] Where were you going?",
    "vance|russian. interesting choice for a boy from ohio. say something.":
        "[quiet, low baritone] Russian. Interesting choice for a boy from Ohio. [soft, firm] Say something.",
    "vance|last night, at midnight, someone broke into our test server from inside this building. was it you?":
        "[very calm, almost gentle, natural pace] Last night, at midnight, someone broke into our test server from inside this building. [softly] Was it you?",
    "vance|seventy-two. not even a flicker.":
        "[quiet, faint disbelief] Seventy-two. Not even a flicker.",
    "vance|three engineers sat in that chair this morning. all three lit up like christmas trees. you are the only one i can trust.":
        "[warm, almost fatherly, quiet baritone] Three engineers sat in that chair this morning. All three lit up like Christmas trees. You are the only one I can trust.",
    "vance|we're done. oh — one more thing, before you take that off.":
        "[casual, looking down at notes] We're done. Oh — one more thing, before you take that off.",
    "vance|dr. miller says you talk in your sleep. he wanted to send me the recording. it's gone.":
        "[calm, quiet baritone] Dr. Miller says you talk in your sleep. [quieter] He wanted to send me the recording. [flat, quiet, final] It's gone.",
    "vance|dr. miller says you talk in your sleep. in fluent russian. he wanted to send me the recording. it's gone.":
        "[calm, quiet baritone] Dr. Miller says you talk in your sleep. [quieter] In fluent Russian. He wanted to send me the recording. [flat, quiet] It's gone.",
    "vance|dr. miller says you talk in your sleep. to someone. he wanted to send me the recording. it's gone.":
        "[calm, quiet baritone] Dr. Miller says you talk in your sleep. [quiet, curious] To someone. He wanted to send me the recording. [flat, quiet] It's gone.",
    "vance|dr. miller says you talk in your sleep. in fluent russian. to someone. he wanted to send me the recording. it's gone.":
        "[calm, quiet baritone] Dr. Miller says you talk in your sleep. In fluent Russian. [quiet] To someone. He wanted to send me the recording. [flat, quiet] It's gone.",
    "vance|get some rest tonight, alex. you look like a man who has forgotten something.":
        "[soft, quiet, natural pace, zero emphasis] Get some rest tonight, Alex. You look like a man who has forgotten something.",
    "vance|one-twelve. everybody's nervous in that chair. breathe. i need your resting pulse before we start.":
        "[calm, almost caring] One-twelve. Everybody's nervous in that chair. Breathe. I need your resting pulse before we start.",
    "vance|now the one that matters. look at me.":
        "[very quiet, serious] Now the one that matters. Look at me.",
    "vance|the cameras saw nothing last night.":
        "[quiet, flat, dry, distant] The cameras saw nothing last night.",
    "vance|officer cole logged an empty blister from your pocket. one capsule. no label.":
        "[calm, crisp] Officer Cole logged an empty blister from your pocket. One capsule. No label.",
    "vance|three times. that's not a memory problem. that's a strategy.":
        "[very quiet, soft baritone] Three times. That's not a memory problem. That's a strategy.",
    "vance|relax. it's only a doctor's note.":
        "[soft, subtle smile in voice] Relax. It's only a doctor's note.",
    "vance|i asked you a question, alex.":
        "[polite, firm, calm] I asked you a question, Alex.",

    # ── Officer Cole (guard) key lines ──
    "guard|volt and brew. highway 9. one-fifteen in the morning. two coffees.":
        "[calm, steady warm baritone reading from a receipt, natural pace] Volt and Brew. Highway 9. One-fifteen in the morning. Two coffees.",
    "guard|long night, mr. frost?":
        "[calm, conversational, looking up] Long night, Mr. Frost?",
    "guard|open your hands for me, sir.":
        "[calm, steady, firm baritone, clear natural pace] Open your hands for me, sir.",
    "guard|and what's this?":
        "[calm, quiet, serious baritone] And what's this?",
    "guard|then don't tell mr. vance you don't remember. he hates that one.":
        "[warm, quiet, genuine low-key advice] Then don't tell Mr. Vance you don't remember. He hates that one.",
    "guard|one piece of advice. don't lie to him about the small things. he already knows the small things.":
        "[calm, lowered conversational voice, natural pace] One piece of advice. Don't lie to him about the small things. He already knows the small things.",
    "guard|hold it. what did you just drop, sir? hand it over.":
        "[firm, steady, controlled baritone, never shouting] Hold it. What did you just drop, sir? Hand it over.",
    "guard|no label on this one. i'll note it.":
        "[calm, observant, natural pace] No label on this one. I'll note it.",

    # ── Kevin key lines ──
    "kevin|my floor. one thing, boss. last night you said you were going straight home. but your car crashed on highway 9 at one-forty in the morning. vance asked me about it. i told him i didn't know.":
        "[hushed, awkward, uneasy quiet voice, natural pace] My floor. One thing, boss. Last night you said you were going straight home. But your car crashed on Highway 9 at one-forty in the morning. Vance asked me about it. I told him I didn't know.",
    "kevin|do not say that upstairs. \"i don't remember\" is the one answer vance never believes. cole's at the door — pockets out, everything in the tray.":
        "[urgent hushed whisper, brisk] Do NOT say that upstairs. \"I don't remember\" is the one answer Vance never believes. Cole's at the door — pockets out, everything in the tray.",

    # ── Mind key lines ──
    "mind|чёрт!":
        "[sharp startled Russian man, spoken aloud abruptly] Чёрт!",
    "mind|простой вопрос. почему же так страшно ответить «да»?":
        "[quiet, close intimate Russian] Простой вопрос. Почему же так страшно ответить «да»?",
    "mind|час пятнадцать ночи, шоссе 9. за двадцать пять минут до аварии. два кофе. наличными.":
        "[grim, quiet Russian, natural pace] Час пятнадцать ночи, шоссе девять. За двадцать пять минут до аварии. Два кофе. Наличными.",
    "mind|миллер. файл я стёр. а врача — нет.":
        "[sharp, quiet, stunned Russian] Миллер. Файл я стёр. А врача — нет.",
    "mind|ровная линия. я не вру — я просто не помню. а если бы помнил?":
        "[quiet, intimate Russian, natural pace] Ровная линия. Я не вру — я просто не помню. [very quiet] А если бы помнил?",
    "mind|место, куда не смотрит камера. слепая зона.":
        "[quiet, chilling realization, natural pace] Место, куда не смотрит камера. Слепая зона.",
    "mind|вэнс поручил мне найти того, кто знает это здание лучше него. кажется, я знаю, где этот человек проснулся сегодня утром.":
        "[flat, calm, quiet, natural pace] Вэнс поручил мне найти того, кто знает это здание лучше него. Кажется, я знаю, где этот человек проснулся сегодня утром.",
}


def norm_key(text: str) -> str:
    return re.sub(r"\s+", " ", str(text or "")).strip().lower()


def load_api_keys() -> list[str]:
    keys = []
    for k in (os.environ.get("GEMINI_API_KEY"), os.environ.get("GOOGLE_API_KEY")):
        if k and k.strip() and k.strip() not in keys:
            keys.append(k.strip())
    env_file = ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                name, val = line.split("=", 1)
                if name.strip() in ("GEMINI_API_KEY", "GOOGLE_API_KEY") and val.strip():
                    if val.strip() not in keys:
                        keys.append(val.strip())
    if not keys:
        sys.exit("Не найден GEMINI_API_KEY / GOOGLE_API_KEY")
    return keys


def build_style_tag(who: str, note: str, text: str) -> str:
    """Translate character baseline + Russian per-line director's note into a crisp non-spoken bracket tag."""
    n = (note or "").lower()
    tags = []

    if who == "vance":
        tags.append("low calm American baritone, natural conversational pace, clear endings")
        if "шёпот" in n or "тише" in n or "очень тихо" in n:
            tags.append("very quiet")
        elif "тепло" in n or "дружески" in n or "заботливо" in n:
            tags.append("warm, restrained")
        elif "улыбк" in n or "весело" in n or "смешок" in n:
            tags.append("subtle dry smile")
        elif "метроном" in n or "быстро" in n:
            tags.append("crisp, steady")
        elif "жёстко" in n or "мгновенно" in n:
            tags.append("firm, quiet, zero shouting")
        elif "удивлен" in n:
            tags.append("quiet genuine surprise")
        elif "ирони" in n:
            tags.append("dry irony")
    elif who == "guard":
        tags.append("warm grounded relaxed American baritone, natural everyday conversational pace")
        if "радостн" in n or "смеётся" in n or "обрадованно" in n or "довольный" in n:
            tags.append("warm, amused, casual")
        elif "шёпот" in n or "вполголоса" in n or "тише" in n:
            tags.append("lowered, friendly, natural")
        elif "медленн" in n or "спокойно" in n:
            tags.append("calm, steady, firm")
        elif "резко" in n:
            tags.append("firm, controlled, never shouting")
        elif "ирони" in n or "усмешк" in n:
            tags.append("warm dry humor")
    elif who == "miller":
        tags.append("warm grounded American doctor, natural conversational pace, clear endings")
        if "насторож" in n or "ниже" in n or "медленно" in n or "твёрдо" in n:
            tags.append("serious, wary")
        elif "тише" in n or "вполголоса" in n:
            tags.append("quiet, closer")
        elif "добродуш" in n or "смешок" in n:
            tags.append("gentle, warm")
        elif "устало" in n:
            tags.append("kind, restrained")
    elif who == "kevin":
        tags.append("quiet hushed young American engineer, natural brisk pace, slightly tense")
        if "шёпот" in n:
            tags.append("urgent whisper")
        elif "смешок" in n:
            tags.append("nervous chuckle")
        elif "горечь" in n or "досада" in n or "тревог" in n:
            tags.append("uneasy, frustrated")
        elif "быстро" in n:
            tags.append("quick, hushed")
    elif who == "mind":
        if "вслух" in n:
            tags.append("sharp startled Russian exclamation spoken aloud on an exhale, sudden, crisp")
        else:
            tags.append("close intimate dry Russian inner thought, natural pace, quiet")
            if "шёпот" in n or "губами" in n or "зубы" in n or "без голоса" in n:
                tags.append("whispered, tense")
            elif "быстро" in n:
                tags.append("quick, sharp")
            elif "медленно" in n or "холод" in n:
                tags.append("quiet, chilling")
            elif "облегч" in n or "выдох" in n:
                tags.append("quiet exhale")
            elif "устало" in n or "глухо" in n:
                tags.append("flat, quiet")

    return "[" + ", ".join(tags) + "]"


def prep_spoken_text(who: str, text: str, note: str) -> str:
    mkey = f"{who}|{norm_key(text)}"
    if mkey in KEY_SPOKEN_OVERRIDES:
        return KEY_SPOKEN_OVERRIDES[mkey]

    spoken = text
    if who == "mind":
        # Clean Russian speech readability for digits/English tokens without altering manifest key
        spoken = spoken.replace("Шоссе 9", "шоссе девять")
        spoken = spoken.replace("«No»", "«ноу»")
        spoken = spoken.replace("Rubicon", "Рубикон")

    tag = build_style_tag(who, note, text)
    return f"{tag} {spoken}"


def postprocess_clip(arr: np.ndarray, sr: int, target_rms_db: float = -18.8, max_peak: float = 0.87) -> np.ndarray:
    """Section 5 technical spec:
    - Zero leading silence (<15 ms lead-in + 5 ms smooth fade-in)
    - Clean 200 ms trailing tail (spec: 150-250 ms)
    - Equal perceived loudness via active-speech RMS normalization + soft peak limiter
    """
    x = np.asarray(arr, dtype=np.float32)
    if x.ndim > 1:
        x = x.mean(axis=1)
    if x.size == 0:
        return x

    # Remove DC offset
    x = x - float(np.mean(x))

    # Active envelope detection (-38 dB relative to clip peak, floored at 0.006)
    pk0 = float(np.max(np.abs(x)))
    if pk0 < 1e-5:
        return x
    thr = max(0.006, pk0 * (10.0 ** (-36.0 / 20.0)))
    nz = np.where(np.abs(x) > thr)[0]
    if nz.size > 0:
        lead = max(0, int(nz[0]) - int(sr * 0.012))  # ~12 ms crisp start (no leading silence)
        tail = min(x.size, int(nz[-1]) + int(sr * 0.055))
        x = x[lead:tail]

    # Smooth micro fade-in (5 ms) and micro fade-out (25 ms) before adding exact 200 ms clean tail
    fi = min(len(x) // 4, max(1, int(sr * 0.005)))
    fo = min(len(x) // 4, max(1, int(sr * 0.025)))
    x = x.copy()
    x[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
    x[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)

    # Active-speech RMS normalization (ignores internal pauses so paused dramatic lines stay at equal loudness!)
    win = max(1, int(sr * 0.02))
    frame_rms = np.array([
        float(np.sqrt(np.mean(x[i:i + win] ** 2)))
        for i in range(0, max(1, len(x) - win + 1), win)
    ], dtype=np.float32)
    active = frame_rms[frame_rms > max(0.008, float(np.max(frame_rms)) * 0.14)]
    speech_rms = float(np.sqrt(np.mean(active ** 2))) if active.size > 0 else float(np.sqrt(np.mean(x ** 2)))
    if speech_rms > 1e-6:
        want = 10.0 ** (target_rms_db / 20.0)
        gain = min(5.5, want / speech_rms)
        x = x * gain

    # Gentle soft-knee true-peak limiter at -1.2 dBFS (0.87)
    pk = float(np.max(np.abs(x)))
    if pk > max_peak:
        x = np.tanh(x * (max_peak / pk) * 1.12) / np.tanh(1.12) * max_peak

    # Add exact 200 ms clean tail (Section 5: "хвост 150–250 мс")
    tail_pad = np.zeros(int(sr * 0.200), dtype=np.float32)
    x = np.concatenate([x, tail_pad]).astype(np.float32)
    return x


def split_batch_audio(arr: np.ndarray, sr: int, raw_texts: list[str]) -> list[np.ndarray]:
    """DP silence splitter matching N spoken items separated by [long pause] markers."""
    n = len(raw_texts)
    if n == 1:
        return [arr]

    x = arr.mean(axis=1) if arr.ndim > 1 else arr
    x = np.asarray(x, dtype=np.float32)
    pk0 = float(np.max(np.abs(x)))
    thr_outer = max(0.006, pk0 * (10.0 ** (-38.0 / 20.0)))
    nz = np.where(np.abs(x) > thr_outer)[0]
    if nz.size > 0:
        x = x[max(0, int(nz[0]) - int(sr * 0.03)):min(x.size, int(nz[-1]) + int(sr * 0.04))]

    total_dur = len(x) / sr
    step = 0.015
    win = max(1, int(sr * step))
    rms = np.array([
        float(np.sqrt(np.mean(x[i:i + win] ** 2)))
        for i in range(0, max(1, len(x) - win + 1), win)
    ])

    cands = []
    for rms_thr, min_sil in [(0.008, 0.45), (0.012, 0.32), (0.018, 0.22), (0.025, 0.14)]:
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
                if d_t >= min_sil and s_t > 0.22 and e_t < total_dur - 0.22:
                    runs.append((s_t, e_t, d_t))
                i = j
            else:
                i += 1
        if len(runs) >= n - 1:
            cands = runs
            break

    if len(cands) < n - 1:
        raise RuntimeError(f"Only {len(cands)} pauses found for {n} lines (dur={total_dur:.2f}s)")

    cands.sort(key=lambda c: c[0])
    m = len(cands)
    weights = [len(t.strip()) + 12.0 for t in raw_texts]
    w_sum = sum(weights)
    fracs = [w / w_sum for w in weights]

    top_pauses = sum(sorted([c[2] for c in cands], reverse=True)[: n - 1])
    est_speech = max(0.8, total_dur - top_pauses)

    INF = 1e18
    dp = [[INF] * m for _ in range(n - 1)]
    parent = [[-1] * m for _ in range(n - 1)]

    for i in range(m):
        seg_s = max(0.05, cands[i][0])
        exp_s = fracs[0] * est_speech
        rel_err = (seg_s - exp_s) / max(exp_s, 0.55)
        bonus = 0.65 * min(cands[i][2], 2.5)
        dp[0][i] = (rel_err ** 2) - bonus

    for k in range(1, n - 1):
        exp_s = fracs[k] * est_speech
        for i in range(k, m):
            bonus = 0.65 * min(cands[i][2], 2.5)
            best_val = INF
            best_j = -1
            for j in range(k - 1, i):
                seg_s = cands[i][0] - cands[j][1]
                if seg_s < 0.25:
                    continue
                rel_err = (seg_s - exp_s) / max(exp_s, 0.55)
                val = dp[k - 1][j] + (rel_err ** 2) - bonus
                if val < best_val:
                    best_val = val
                    best_j = j
            dp[k][i] = best_val
            parent[k][i] = best_j

    exp_last = fracs[n - 1] * est_speech
    best_total = INF
    last_idx = -1
    for i in range(n - 2, m):
        seg_s = total_dur - cands[i][1]
        if seg_s < 0.25:
            continue
        rel_err = (seg_s - exp_last) / max(exp_last, 0.55)
        val = dp[n - 2][i] + (rel_err ** 2)
        if val < best_total:
            best_total = val
            last_idx = i

    if last_idx < 0:
        raise RuntimeError("DP failed to align pauses to lines")

    chosen = []
    cur = last_idx
    for k in range(n - 2, -1, -1):
        chosen.append(cands[cur])
        cur = parent[k][cur]
    chosen.reverse()

    segs = []
    prev_end = 0
    for s_t, e_t, _ in chosen:
        cut_end = min(len(x), int((s_t + min(0.06, (e_t - s_t) * 0.4)) * sr))
        segs.append(x[prev_end:cut_end])
        prev_end = max(cut_end, int((e_t - min(0.06, (e_t - s_t) * 0.4)) * sr))
    segs.append(x[prev_end:])

    # Sanity check each segment: must have audible speech & reasonable duration
    for idx, (seg, txt) in enumerate(zip(segs, raw_texts)):
        dur = len(seg) / sr
        pk = float(np.max(np.abs(seg))) if seg.size else 0.0
        min_dur = max(0.32, len(txt) * 0.025)
        max_dur = max(12.0, len(txt) * 0.28)
        if pk < 0.015 or dur < min_dur or dur > max_dur:
            raise RuntimeError(f"Sanity fail on seg {idx} ({dur:.2f}s not in [{min_dur:.2f}..{max_dur:.2f}]s, pk={pk:.3f}) for '{txt[:35]}'")
    return segs


class QuotaRouter:
    def __init__(self, api_keys: list[str]):
        self.api_keys = api_keys
        self.key_idx = 0
        self.exhausted: set[tuple[int, str]] = set()
        self.last_call: dict[tuple[int, str], float] = {}

    def synth(self, voice_name: str, text: str, who_id: str = "") -> tuple[np.ndarray, int, str]:
        for k_off in range(len(self.api_keys)):
            ki = (self.key_idx + k_off) % len(self.api_keys)
            api_key = self.api_keys[ki]
            for model in MODELS:
                pair = (ki, model)
                if pair in self.exhausted:
                    continue
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
                req_text = format_for_gemini25(who_id, text) if model.startswith("gemini-2.5-") else text
                payload = {
                    "contents": [{"role": "user", "parts": [{"text": req_text}]}],
                    "generationConfig": {
                        "responseModalities": ["AUDIO"],
                        "speechConfig": {
                            "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice_name}}
                        },
                    },
                }
                body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
                for attempt in range(1, 5):
                    # Respect gentle spacing per model (prevent RPM spikes)
                    elapsed = time.time() - self.last_call.get(pair, 0.0)
                    if elapsed < 4.5:
                        time.sleep(4.5 - elapsed)
                    self.last_call[pair] = time.time()
                    try:
                        req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
                        with urllib.request.urlopen(req, timeout=150) as r:
                            res = json.loads(r.read().decode("utf-8"))
                        cand = res["candidates"][0]
                        if "content" not in cand:
                            raise RuntimeError(f"empty candidate (finishReason={cand.get('finishReason')})")
                        part = cand["content"]["parts"][0]["inlineData"]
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
                            delay = float(m.group(1)) if m else 25.0
                            if delay > 95.0 or "PerDay" in err_txt or "limit: 0" in err_txt:
                                print(f"    [{model}] дневной лимит исчерпан -> следующая модель...", flush=True)
                                self.exhausted.add(pair)
                                break
                            wait_s = min(65.0, delay + 2.0)
                            print(f"    [{model}] RPM пауза {wait_s:.1f}с...", flush=True)
                            time.sleep(wait_s)
                            continue
                        if e.code in (500, 503) and attempt < 4:
                            time.sleep(4.0 * attempt)
                            continue
                        print(f"    [{model}] HTTP {e.code}: {err_txt[:220]} -> пробую следующую модель", flush=True)
                        self.exhausted.add(pair)
                        break
                    except Exception as e:
                        if attempt < 3:
                            print(f"    [{model}] таймаут/ошибка ({e}), повтор...", flush=True)
                            time.sleep(4.0 * attempt)
                            continue
                        print(f"    [{model}] сбой ({e}) -> следующая модель", flush=True)
                        break
        raise RuntimeError("Все доступные Gemini TTS модели исчерпали дневной лимит.")


def make_batches(pending: list[dict], max_items: int = 8, max_chars: int = 860) -> list[list[dict]]:
    by_who: dict[str, list[dict]] = {}
    for it in pending:
        by_who.setdefault(it["who"], []).append(it)

    batches = []
    # Pack 7-8 lines per batch (counting raw dialogue chars, not style tags) to conserve daily RPD quotas
    priority_order = ["vance", "guard", "mind", "miller", "kevin"]
    all_whos = priority_order + sorted(w for w in by_who if w not in priority_order)
    for who in all_whos:
        items = by_who.get(who, [])
        if not items:
            continue
        cur, cur_c = [], 0
        lim_n = 7 if who in ("vance", "guard") else max_items
        for it in items:
            c = len(it["text"])
            if cur and (len(cur) >= lim_n or cur_c + c > max_chars):
                batches.append(cur)
                cur, cur_c = [], 0
            cur.append(it)
            cur_c += c
        if cur:
            batches.append(cur)
    return batches


def synth_and_save_batch(router: QuotaRouter, batch: list[dict], manifest: dict, cache: dict) -> int:
    who_id = batch[0]["who"]
    voice = batch[0]["voice"]
    spoken_list = [it["spoken"] for it in batch]
    raw_list = [it["text"] for it in batch]
    joined = "\n\n[long pause]\n[long pause]\n\n".join(spoken_list)

    arr, sr, used_model = router.synth(voice, joined, who_id=who_id)
    try:
        segs = split_batch_audio(arr, sr, raw_list)
    except RuntimeError as e:
        if len(batch) == 1:
            segs = [arr]
        else:
            print(f"    ! Переразбиваю батч ({len(batch)} -> пополам): {e}", flush=True)
            mid = len(batch) // 2
            c1 = synth_and_save_batch(router, batch[:mid], manifest, cache)
            c2 = synth_and_save_batch(router, batch[mid:], manifest, cache)
            return c1 + c2

    saved = 0
    for it, seg in zip(batch, segs):
        clean = np.ascontiguousarray(postprocess_clip(seg, sr, target_rms_db=-18.8, max_peak=0.87), dtype=np.float32)
        dur = len(clean) / sr
        tmp = it["fpath"].with_suffix(".tmp.ogg")
        with sf.SoundFile(str(tmp), mode="w", samplerate=sr, channels=1, format="OGG", subtype="VORBIS") as f:
            for i in range(0, len(clean), 16384):
                f.write(clean[i:i + 16384])
        tmp.replace(it["fpath"])
        manifest[it["mkey"]] = it["rel_url"]
        cache[it["mkey"]] = it["sig"]
        MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        saved += 1
        print(f"  ✓ {it['fpath'].name:26s} ({dur:4.2f}s, {used_model:26s}) | {it['text'][:52]}", flush=True)
    return saved


def run_registry_sync(quiet: bool = False) -> None:
    if not SYNC_SCRIPT.exists():
        return
    try:
        res = subprocess.run(
            ["node", str(SYNC_SCRIPT)],
            cwd=str(ROOT),
            capture_output=quiet,
            text=True,
            encoding="utf-8",
            check=False,
        )
        if res.returncode != 0 and not quiet:
            print(f"! sync_voice_queue.mjs завершился с кодом {res.returncode}", flush=True)
    except FileNotFoundError:
        if not quiet:
            print("! node не найден в PATH — пропускаю авто-синхронизацию реестра.", flush=True)


def bump_audio_manifest_version() -> None:
    if not AUDIO_JS_PATH.exists():
        return
    src = AUDIO_JS_PATH.read_text(encoding="utf-8")
    m = re.search(r'audio/rubicon/manifest\.json\?v=(\d+)', src)
    if not m:
        return
    cur_v = int(m.group(1))
    nxt_v = cur_v + 1
    updated = src[:m.start(1)] + str(nxt_v) + src[m.end(1):]
    updated = re.sub(r'(\?\s*v=)(\d+)(" : u\))', rf'\g<1>{nxt_v}\g<3>', updated)
    AUDIO_JS_PATH.write_text(updated, encoding="utf-8")
    print(f"Обновлена версия манифеста в js/audio.js: ?v={cur_v} -> ?v={nxt_v}", flush=True)


def main():
    ap = argparse.ArgumentParser(description="Генерация очереди студийной озвучки сезона «Рубикон» из единого реестра.")
    ap.add_argument("--force", action="store_true", help="перегенерировать выбранные клипы заново")
    ap.add_argument("--dry-run", action="store_true", help="показать очередь и пакеты без запросов к API")
    ap.add_argument("--chapter", help="фильтр по главе (например: ch1, ch2)")
    ap.add_argument("--scene", help="фильтр по сцене (например: r1-pocket, r1-polygraph)")
    ap.add_argument("--who", help="фильтр по персонажам через запятую (например: guard,kevin)")
    ap.add_argument("--include-fresh", action="store_true", help="включить также запасную ветку ?fresh=1 (rubicon-ch1a.js)")
    ap.add_argument("--no-sync", action="store_true", help="не запускать sync_voice_queue.mjs перед генерацией")
    args = ap.parse_args()

    if not args.no_sync:
        run_registry_sync(quiet=False)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {}
    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {}

    use_registry = REGISTRY_PATH.exists()
    if use_registry:
        reg_doc = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
        all_entries = list(reg_doc.get("lines", []))
        voices_map = {**VOICES, **{k: v for k, v in reg_doc.get("voices", {}).items() if v}}
    else:
        data = json.loads(LINES_JSON.read_text(encoding="utf-8"))
        all_entries = list(data["lines"]) + EXTRA_LINES
        voices_map = dict(VOICES)

    who_filter = {w.strip().lower() for w in args.who.split(",") if w.strip()} if args.who else None
    scene_filter = {s.strip().lower() for s in args.scene.split(",") if s.strip()} if args.scene else None
    seen_keys = set()
    pending = []
    skipped = 0
    unassigned = []

    for entry in all_entries:
        mode = entry.get("mode", "main")
        if mode != "main" and not args.include_fresh:
            continue
        if args.chapter and entry.get("chapter", "") != args.chapter:
            continue
        if scene_filter and entry.get("scene", "").lower() not in scene_filter:
            continue
        who = entry["who"]
        if who_filter and who.lower() not in who_filter:
            continue

        text = entry["text"]
        note = entry.get("note", "")
        nk = norm_key(text)
        mkey = f"{who}|{nk}"
        if mkey in seen_keys:
            continue
        seen_keys.add(mkey)

        if not args.force and mkey in manifest and "/local_tmp/" not in str(manifest[mkey]):
            existing_path = ROOT / manifest[mkey]
            if existing_path.exists() and existing_path.stat().st_size > 512:
                skipped += 1
                continue

        voice = entry.get("voice") or voices_map.get(who, "")
        if not voice:
            unassigned.append((who, text[:48]))
            continue

        spoken = entry.get("spoken") or prep_spoken_text(who, text, note)
        h = hashlib.sha1(mkey.encode("utf-8")).hexdigest()[:12]
        fname = "alex_ru_whisper.ogg" if who == "alex_ru" else f"{who}_{h}.ogg"
        fpath = OUT_DIR / fname
        rel_url = f"audio/rubicon/{fname}"
        sig = hashlib.sha1(f"{CACHE_VER}|{voice}|{spoken}".encode("utf-8")).hexdigest()[:12]

        if not args.force and fpath.exists() and fpath.stat().st_size > 1000 and cache.get(mkey) == sig:
            manifest[mkey] = rel_url
            skipped += 1
            continue

        pending.append({
            "who": who,
            "voice": voice,
            "chapter": entry.get("chapter", "ch1"),
            "scene": entry.get("scene", ""),
            "text": text,
            "spoken": spoken,
            "mkey": mkey,
            "sig": sig,
            "fpath": fpath,
            "rel_url": rel_url,
        })

    batches = make_batches(pending)
    src_label = "rubicon_voice_registry.json" if use_registry else "rubicon_ch1_v2_lines.json"
    print(f"Источник: {src_label} | Готово: {skipped} | К генерации: {len(pending)} реплик в {len(batches)} пакетах.", flush=True)
    if unassigned:
        print(f"! Пропущено реплик без назначенного голоса: {len(unassigned)} ({unassigned[0][0]}...)", flush=True)

    if args.dry_run or not pending:
        for b_idx, batch in enumerate(batches, 1):
            print(f"  [Пакет {b_idx:02d}/{len(batches)}] {batch[0]['who']} ({batch[0]['voice']}) · {len(batch)} реплик", flush=True)
        return

    keys = load_api_keys()
    router = QuotaRouter(keys)
    total_saved = 0
    try:
        for b_idx, batch in enumerate(batches, 1):
            who_id = batch[0]["who"]
            voice = batch[0]["voice"]
            print(f"\n[Пакет {b_idx:02d}/{len(batches)}] {who_id} ({voice}) · {len(batch)} реплик...", flush=True)
            total_saved += synth_and_save_batch(router, batch, manifest, cache)
            MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    finally:
        if total_saved > 0:
            bump_audio_manifest_version()
        run_registry_sync(quiet=True)

    print(f"\nГОТОВО! Сгенерировано: {total_saved}, пропущено: {skipped}, всего в manifest: {len(manifest)}", flush=True)


if __name__ == "__main__":
    main()
