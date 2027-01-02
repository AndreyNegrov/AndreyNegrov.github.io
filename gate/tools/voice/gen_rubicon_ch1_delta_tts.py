"""Генерация озвучки для новых/обновлённых реплик Главы 1 (лифт Кевина, чек на 2 кофе, полиграф Вэнса).
Поддерживает два режима:
  - По умолчанию: Gemini TTS (как в gen_rubicon_gemini_tts.py), при исчерпании дневного лимита
    переключается на нейросетевой Edge TTS (если передан флаг --allow-edge).
  - --edge: сразу нейросетевой Edge TTS (быстро и без лимитов).
  - --force: перегенерировать файлы поверх существующих (удобно завтра прогнать через Gemini TTS).

Синхронизирует .ogg и manifest.json сразу в audio/rubicon/ и v1_pro/audio/rubicon/.
"""
import argparse
import asyncio
import hashlib
import json
import os
import shutil
import sys
import tempfile
import time
from pathlib import Path

import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools" / "voice"))
import gen_rubicon_gemini_tts as g

OUT_DIRS = [
    ROOT / "audio" / "rubicon",
]

GEMINI_VOICES = {
    "kevin": "Puck",
    "vance": "Sadaltager",
    "mind": "Algenib",
    "guest": "Enceladus",
}

EDGE_VOICES = {
    "kevin": ("en-US-BrianNeural", "+0%", "+0Hz"),
    "vance": ("en-US-ChristopherNeural", "-6%", "-4Hz"),
    "mind": ("ru-RU-DmitryNeural", "-3%", "-2Hz"),
    "guest": ("en-US-GuyNeural", "+0%", "+0Hz"),
}

KEVIN_DIRECTOR_HEADER = """# AUDIO PROFILE
Kevin Brooks — 29-year-old friendly, grounded American AI security engineer at a defense tech company. Clear, natural, warm everyday American male voice, slightly tense after just finishing a stressful polygraph.

## SCENE
Talking quietly and naturally to his team lead Alex inside an office elevator riding from Floor 1 to Floor 7, sharing quick heads-up warnings before Alex enters the Security Director's polygraph on Floor 8.

### DIRECTOR'S NOTES
Speak in crisp, clear, natural American English at a steady conversational pace — friendly coworker tone, helpful and urgent, never cartoonish or announcer-like. Strictly pause completely at every <long pause> marker.

#### TRANSCRIPT
"""

VANCE_POLY_HEADER = """# AUDIO PROFILE
Arthur Vance — 54-year-old corporate Security Director and former counterintelligence officer. Deep, resonant, gravel-edged American baritone with effortless authority and quiet menace beneath polite restraint.

## SCENE
Conducting a high-stakes corporate polygraph interrogation on Floor 8 right after a midnight internal test-server breach, three days before a defense contract review with Washington.

### DIRECTOR'S NOTES
Speak at a measured, deliberate, unhurried pace — calm, razor-sharp, composed, and quietly intimidating. Never cheerful or announcer-like.

#### TRANSCRIPT
"""

NEW_LINES = [
    # ─── Kevin Brooks (Split-screen Golden Idol elevator — all spoken lines & 3-choice reactions) ───
    ("kevin", "Hey Alex! Glad you're okay after the crash. Vance is furious — someone hacked our test server at midnight from inside, right before Friday's deal. At least the Main Core is offline.", None),
    ("kevin", "Same code! Both servers have the same hole, and Washington signs the defense contract on Friday. Vance already pulled Core access from three leads — including me.", None),
    ("kevin", "Yeah, my pulse jumped — he pulled my Core access, same with two others! Both servers share the same code right before Friday's defense contract with Washington.", None),
    ("kevin", "Whoa, keep your voice down! Both servers share the same code before Friday's Washington deal — he already suspended three leads, don't refuse him!", None),
    ("kevin", "Whoa, slow down! The Main Core is offline — they hit our test server at midnight! Man, that concussion really rattled you.", None),
    ("kevin", "Vance grilled me for twenty minutes about yesterday. He thinks someone left it open, but you and I worked on the test server, locked the session, and walked out together at eight PM — four hours before midnight.", None),
    ("kevin", "Exactly! Both badges logged out at eight PM, so our alibi is solid. What wrecked my pulse was his surprise trap question.", None),
    ("kevin", "First Officer Cole rattled me at the door, then Vance hit me with a surprise trap question out of nowhere!", None),
    ("kevin", "I've got your back, boss! Both badges logged out at eight — just watch out for his surprise trap question.", None),
    ("kevin", "Hey, keep your voice down! Don't say that to Vance — we locked the session and walked out together at eight PM, remember?", None),
    ("kevin", "Watch yourself up there. Vance suspended three leads when their pulse jumped, so you're the last lead left with Core access. Before his trap question, don't rush your answer — take a slow deep breath.", None),
    ("kevin", "Yeah, boss. Everything rides on you now before Friday's Washington review.", None),
    ("kevin", "Every single one! Friday's Washington review has Vance on edge — so stay calm and take that slow deep breath.", None),
    ("kevin", "He doesn't — you're the last lead he still trusts before Friday's Washington review. Just keep your pulse steady!", None),
    ("kevin", "No, man — don't rush your answer! Take a slow deep breath. The other three are out, you're the last lead left!", None),
    ("kevin", "Floor 7 — my stop, back to our AI Security lab. Quick warning: Officer Cole at the door checks every pocket — he even read my old receipt from last night! Put your badge and keys in the tray, and ditch anything from last night.", None),
    ("kevin", "Anytime, boss! Ditch any weird receipt before the tray — good luck on Floor 8!", None),
    ("kevin", "Everyone's timeline after eight PM! Ditch anything weird from last night before the tray — good luck up there, boss!", None),
    ("kevin", "Easy, man! Badge and keys go in the tray — don't fight Cole or you're done. Ditch anything weird and good luck!", None),
    ("kevin", "No, badge and keys go in the tray! He reads old receipts — ditch anything weird from last night before you step up!", None),

    # ─── Arthur Vance (New 6 realistic polygraph lines & re-asks) ───
    ("vance", "Sit down, Alex. Finger on the sensor. Standard protocol before we start: did you take any alcohol, drugs, or unprescribed medication in the last twenty-four hours?", None),
    ("vance", "Standard protocol, Alex — did you take any alcohol or unprescribed medication in the last twenty-four hours?", None),
    ("vance", "Baseline locked. Pulse is steady at seventy-four.", None),
    ("vance", "Let's verify your timeline from yesterday. What time did you clock out, and who walked out with you?", None),
    ("vance", "Check your timeline, Alex. What time did you clock out yesterday, and who walked out with you?", None),
    ("vance", "Eight PM with Kevin. Matches his statement and the main gate log.", None),
    ("vance", "Yesterday evening, before leaving — did you work on the test server, and did you lock the session?", None),
    ("vance", "Answer carefully, Alex. Did you work on the test server yesterday, and did you lock the session before leaving?", None),
    ("vance", "Session locked, badges out at eight. Four hours before the midnight breach.", None),
    ("vance", "One more thing about last night. Between eight PM and the crash — did you meet anyone from outside Rubicon?", None),
    ("vance", "Answer for the sensor, Alex. Between eight PM and the crash, did you meet anyone from outside Rubicon?", None),
    ("vance", "Alone all night. Seventy-three beats per minute.", None),
    ("vance", "Final question, Alex. Look at me. At midnight, someone breached our test server from inside this building. Did you help anyone break in — or are you working for any outside group?", None),
    ("vance", "Answer yes or no for the sensor, Alex. Did you help anyone break in, or work for an outside group?", None),
    ("vance", "Seventy-two beats per minute. Not even a flicker. I suspended the other three from the Core — you're the only lead I can trust. We have three days until Friday's Washington review. Find how they breached the test server and prepare the patch for the Main Core.", None),

    # ─── Mind (updated Russian inner voice lines) ───
    (
        "mind",
        "Главный корпус Rubicon. Никто не знает, что я потерял память — коллега рядом уверен, что я помню вчерашний вечер. Не спрашиваю в лоб: выхватываю ключевые английские слова из его речи и собираю картину до 8-го этажа.",
        "Главный корпус Рубикон. Никто не знает, что я потерял память — коллега рядом уверен, что я помню вчерашний вечер. Не спрашиваю в лоб: выхватываю ключевые английские слова из его речи и собираю картину до восьмого этажа."
    ),
    (
        "mind",
        "Картина сложилась: ночью изнутри взломали тестовый сервер, а вчера мы работали на нём, закрыли сессию и ушли с Кевином в восемь вечера. Трое остальных лидов отстранены — допуск к Ядру остался только у меня. Стоп… если Коул на входе читает даже старые чеки — мокрый чек на два кофе с девятого шоссе в час ночи меня похоронит!",
        None
    ),
    (
        "mind",
        "Стандартный вопрос перед любым полиграфом. Ничего запрещённого я не помню — отвечаю спокойно и прямо.",
        None
    ),
    (
        "mind",
        "Стоп… в кармане был чек на два кофе с Шоссе 9 в час ночи! Хорошо, что я сбросил его на посту Коула. Я никого не помню — значит, смогу ответить чисто.",
        None
    ),
    (
        "mind",
        "Вот и лоток досмотра. Пропуск, телефон и ключи можно смело класть на стол — а вот мокрый чек на два кофе с девятого шоссе надо незаметно скинуть в урну, ведь по карте в машине я был один.",
        None
    ),
    (
        "mind",
        "Главный вопрос — про ночной взлом и работу на чужую разведку. Я действительно ничего этого не помню… поэтому могу сказать «нет» абсолютно спокойно.",
        None
    ),
    (
        "mind",
        "Удаление закрыто сессией врача — обычному пациенту файл не стереть… Погоди. По карте я тимлид безопасности ИИ, четвёртый уровень допуска. Может, система пропустит меня по служебному доступу? Надо проверить.",
        "Удаление закрыто сессией врача — обычному пациенту файл не стереть… Погоди. По карте я тим-лид безопасности ИИ, четвёртый уровень допуска. Может, система пропустит меня по служебному доступу? Надо проверить."
    ),
    (
        "mind",
        "Сработало — допуск прошёл! Быстрее: номер палаты с браслета и команда на удаление, пока врач не вернулся.",
        None
    ),
    (
        "mind",
        "Пустая голова обманула даже полиграф Артура Вэнса. Остальных троих отстранили, а у меня — три дня до комиссии в пятницу и единственный допуск к Главному ядру. Пора выяснить, как взломали тестовый сервер и что мой ночной «сменщик» спрятал в слепой зоне.",
        None
    ),

    # ─── Guest phrasebook & model answers ───
    ("guest", "I am Alex Frost, Lead AI Security, Level 4.", None),
    ("guest", "No, nothing at all.", None),
    ("guest", "I left at eight PM with Kevin.", None),
    ("guest", "Yes, we worked on the test server and locked the session.", None),
    ("guest", "We locked the session and left at eight PM.", None),
    ("guest", "No, I was alone all night.", None),
    ("guest", "No, I did not help anyone break in.", None),
]


def load_manifests():
    res = []
    for d in OUT_DIRS:
        d.mkdir(parents=True, exist_ok=True)
        mp = d / "manifest.json"
        m = json.loads(mp.read_text(encoding="utf-8")) if mp.exists() else {}
        res.append((d, mp, m))
    return res


def save_manifests(entries):
    for _, mp, m in entries:
        mp.write_text(json.dumps(m, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def save_clip(manifests, it, arr, sr, model_label):
    peak = 0.82 if it["who"] == "mind" else 0.85
    clean = g.trim_and_normalize(arr, sr, peak_target=peak)
    dur = len(clean) / sr
    first_path = manifests[0][0] / it["fname"]
    tmp = first_path.with_suffix(".tmp.ogg")
    ch = clean.shape[1] if clean.ndim > 1 else 1
    with sf.SoundFile(str(tmp), mode="w", samplerate=sr, channels=ch, format="OGG", subtype="VORBIS") as f:
        for i in range(0, len(clean), 65536):
            f.write(clean[i:i + 65536])
    tmp.replace(first_path)
    for d, _, m in manifests:
        dst = d / it["fname"]
        if dst != first_path:
            shutil.copy2(first_path, dst)
        m[it["mkey"]] = it["rel_url"]
        if it["who"] == "guest":
            m[f"*|{it['nk']}"] = it["rel_url"]
    print(f"  ✓ {it['fname']:26s} ({dur:4.2f}s, {model_label}) | {it['key_text'][:58]}", flush=True)


async def synth_edge_one(text: str, who: str):
    import edge_tts
    ev, rate, pitch = EDGE_VOICES[who]
    last_err = None
    for attempt in range(1, 5):
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tf:
            tmp_mp3 = tf.name
        try:
            kwargs = {"rate": rate}
            if pitch and pitch != "+0Hz":
                kwargs["pitch"] = pitch
            comm = edge_tts.Communicate(text, ev, **kwargs)
            await comm.save(tmp_mp3)
            arr, sr = sf.read(tmp_mp3, dtype="float32")
            return arr, sr, ev
        except Exception as e:
            last_err = e
            await asyncio.sleep(1.2 * attempt)
        finally:
            try:
                os.remove(tmp_mp3)
            except OSError:
                pass
    raise last_err


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--edge", action="store_true", help="сразу генерировать через Edge Neural TTS")
    ap.add_argument("--allow-edge", action="store_true", help="если Gemini TTS исчерпал лимит, перейти на Edge TTS")
    ap.add_argument("--force", action="store_true", help="перегенерировать существующие файлы")
    args = ap.parse_args()

    manifests = load_manifests()
    pending = []
    for who, key_text, ov in NEW_LINES:
        nk = g.norm_key(key_text)
        mkey = f"{who}|{nk}"
        h = hashlib.sha1(mkey.encode("utf-8")).hexdigest()[:12]
        fname = f"{who}_{h}.ogg"
        rel_url = f"audio/rubicon/{fname}"
        exists_all = all((d / fname).exists() and (d / fname).stat().st_size > 1000 for d, _, _ in manifests)
        if not args.force and exists_all:
            for _, _, m in manifests:
                m[mkey] = rel_url
                if who == "guest":
                    m[f"*|{nk}"] = rel_url
            continue
        pending.append({
            "who": who,
            "voice": GEMINI_VOICES[who],
            "key_text": key_text,
            "spoken": ov or key_text,
            "nk": nk,
            "mkey": mkey,
            "fname": fname,
            "rel_url": rel_url,
        })

    if not pending:
        save_manifests(manifests)
        print("Все 31 реплики уже сгенерированы. Манифесты синхронизированы.")
        return

    use_edge = args.edge
    if not use_edge:
        try:
            api_key = g.load_api_key()
            router = g.QuotaRouter(api_key)
            batches = []
            by_who = {}
            for it in pending:
                by_who.setdefault(it["who"], []).append(it)
            for who, items in by_who.items():
                if who == "vance":
                    for it in items:
                        batches.append([it])
                else:
                    max_n = 6 if who == "kevin" else 5
                    for i in range(0, len(items), max_n):
                        batches.append(items[i:i + max_n])

            print(f"[Gemini TTS] Генерация {len(pending)} реплик в {len(batches)} запросах...", flush=True)
            for b_idx, batch in enumerate(batches, 1):
                who_id = batch[0]["who"]
                voice = batch[0]["voice"]
                texts = [it["spoken"] for it in batch]
                joined = "\n\n<long pause>\n<long pause>\n\n".join(texts)
                if who_id == "kevin":
                    joined = KEVIN_DIRECTOR_HEADER + joined
                elif who_id == "vance":
                    joined = VANCE_POLY_HEADER + joined
                elif who_id == "mind":
                    joined = g.MIND_DIRECTOR_HEADER + joined

                arr, sr, used_model = router.synth(voice, joined)
                segs = g.split_batch_audio(arr, sr, texts)
                for it, seg in zip(batch, segs):
                    save_clip(manifests, it, seg, sr, used_model)
                save_manifests(manifests)
                if b_idx < len(batches):
                    time.sleep(2.2)
            print("\nГотово (Gemini TTS)!", flush=True)
            return
        except RuntimeError as e:
            if not args.allow_edge:
                raise
            print(f"\nGemini TTS недоступен ({e}). Переключаюсь на Edge Neural TTS...", flush=True)
            use_edge = True

    if use_edge:
        print(f"[Edge Neural TTS] Генерация {len(pending)} реплик...", flush=True)

        async def _run_all():
            for it in pending:
                arr, sr, ev = await synth_edge_one(it["spoken"], it["who"])
                save_clip(manifests, it, arr, sr, ev)
                save_manifests(manifests)

        asyncio.run(_run_all())
        print("\nГотово! Все 31 реплики озвучены (Edge Neural TTS) и синхронизированы.", flush=True)


if __name__ == "__main__":
    main()
