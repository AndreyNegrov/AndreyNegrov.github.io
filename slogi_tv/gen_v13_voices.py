"""Generate v13 audio pack:
1. Pure voiced Russian retroflex phoneme [ж-ж-ж] (sound_zh.ogg — zero 'жэ'!)
2. 4 syllable blends for Ж: blend_zha, blend_zhu, blend_zho, blend_zhi
3. World intros, container prompts (eggs, gifts, flower buds), Ж prize reveals, Find-Ж lines,
   Bubble Pop mini-game lines, Disco Hype & Jump Challenge lines!
4. New SFX: bubble_pop.ogg, egg_crack.ogg, flower_bloom.ogg"""
import os
from pathlib import Path

import librosa
import numpy as np
import scipy.signal as sig
import soundfile as sf

os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

from huggingface_hub import hf_hub_download
from silero_stress import load_accentor
from f5_tts.api import F5TTS
from gen_game_voices import SR_OUT, VET_RAW, VET_REF, build_psola_m, make_blend, master_voice, save_ogg

ROOT = Path(__file__).resolve().parent
VOICE_DIR = ROOT / "game" / "audio" / "voice"
SFX_DIR = ROOT / "game" / "audio" / "sfx"
VOICE_DIR.mkdir(parents=True, exist_ok=True)
SFX_DIR.mkdir(parents=True, exist_ok=True)


def build_v13_sfx():
    sr = 44100
    rng = np.random.default_rng(77)

    # 1. bubble_pop.ogg: Juicy cartoon soap bubble bloop-pop + sparkling water droplets!
    n = int(0.65 * sr)
    buf = np.zeros(n)
    m = int(0.11 * sr)
    t = np.arange(m) / sr
    f_sweep = 260 + 1350 * (t / 0.11) ** 1.7
    bloop = np.sin(2 * np.pi * np.cumsum(f_sweep) / sr) * np.sin(np.pi * t / 0.11) ** 0.7
    snap = rng.standard_normal(int(0.018 * sr)) * np.exp(-np.arange(int(0.018 * sr)) / (0.004 * sr)) * 0.55
    buf[:m] += bloop
    buf[m - len(snap):m] += snap
    for k, freq in enumerate([880, 1174.66, 1567.98, 2093.0]):
        st = int((0.10 + k * 0.04) * sr)
        ln = int(0.22 * sr)
        tt = np.arange(ln) / sr
        drop = np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 14) * 0.28
        e = min(n, st + ln)
        buf[st:e] += drop[:e - st]
    buf = buf / (np.max(np.abs(buf)) + 1e-9) * 0.88
    sf.write(str(SFX_DIR / "bubble_pop.ogg"), buf.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 2. egg_crack.ogg: Crisp playful eggshell tap-crack-pop!
    n2 = int(0.75 * sr)
    egg = np.zeros(n2)
    b_hp, a_hp = sig.butter(3, 1800.0 / (sr / 2.0), btype="highpass")
    for ct, amp in [(0.04, 0.55), (0.19, 0.75), (0.34, 1.0)]:
        st = int(ct * sr)
        ln = int(0.055 * sr)
        tt = np.arange(ln) / sr
        crk = sig.lfilter(b_hp, a_hp, rng.standard_normal(ln)) * np.exp(-tt * 65)
        tone = np.sin(2 * np.pi * 620 * tt) * np.exp(-tt * 55) * 0.4
        egg[st:st + ln] += (crk + tone) * amp
    egg = egg / (np.max(np.abs(egg)) + 1e-9) * 0.86
    sf.write(str(SFX_DIR / "egg_crack.ogg"), egg.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 3. flower_bloom.ogg: Warm magical harp glissando shimmer!
    n3 = int(0.95 * sr)
    flw = np.zeros(n3)
    notes = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66, 1567.98]
    for k, freq in enumerate(notes):
        st = int((0.03 + k * 0.065) * sr)
        ln = int(0.45 * sr)
        tt = np.arange(ln) / sr
        bell = (np.sin(2 * np.pi * freq * tt) + 0.35 * np.sin(4 * np.pi * freq * tt)) * np.exp(-tt * 7.5)
        e = min(n3, st + ln)
        flw[st:e] += bell[:e - st] * 0.32
    flw = flw / (np.max(np.abs(flw)) + 1e-9) * 0.85
    sf.write(str(SFX_DIR / "flower_bloom.ogg"), flw.astype(np.float32), sr, format="OGG", subtype="VORBIS")
    print("[ok] V13 SFX: bubble_pop.ogg, egg_crack.ogg, flower_bloom.ogg", flush=True)


def build_pure_voiced_zh(f5: F5TTS, ref_file: str, ref_stressed: str, accentor, dur_s: float = 0.88) -> np.ndarray:
    """
    Synthesize crystal-clear pure Russian voiced retroflex [ʐːː] ('ж-ж-ж-ж') with ZERO vowel ('жэ'/'жы'):
    Combines warm natural vocal-fold buzz extracted from actor voice (< 520 Hz, zero vowel formants)
    with pitch-synchronously modulated postalveolar retroflex frication (1750-4500 Hz).
    """
    hum_raw = build_psola_m(f5, ref_file, ref_stressed, accentor, dur_s=dur_s)
    n = len(hum_raw)
    b_voicing, a_voicing = sig.butter(3, [85.0 / (SR_OUT / 2.0), 480.0 / (SR_OUT / 2.0)], btype="bandpass")
    voicing = sig.filtfilt(b_voicing, a_voicing, hum_raw.astype(np.float64))
    voicing = voicing / (np.max(np.abs(voicing)) + 1e-8)

    rng = np.random.default_rng(303)
    white = rng.standard_normal(n).astype(np.float64)
    b1, a1 = sig.butter(4, [1650.0 / (SR_OUT / 2.0), 4300.0 / (SR_OUT / 2.0)], btype="bandpass")
    b2, a2 = sig.butter(2, [3800.0 / (SR_OUT / 2.0), 6800.0 / (SR_OUT / 2.0)], btype="bandpass")
    retroflex_noise = 0.84 * sig.lfilter(b1, a1, white) + 0.20 * sig.lfilter(b2, a2, white)
    retroflex_noise = retroflex_noise / (np.max(np.abs(retroflex_noise)) + 1e-8)

    # Pitch-synchronous buzz modulation of the retroflex turbulence!
    mod = 0.55 + 0.45 * np.clip(voicing * 1.6, -1.0, 1.0)
    zh = 0.48 * voicing + 0.62 * retroflex_noise * mod

    env = np.ones(n, dtype=np.float64)
    na, nr = int(0.08 * SR_OUT), int(0.13 * SR_OUT)
    env[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 1.25
    env[-nr:] = np.cos(np.linspace(0, np.pi / 2, nr)) ** 1.25
    zh = zh * env
    zh = zh * (0.72 / (float(np.max(np.abs(zh))) + 1e-8))
    return zh.astype(np.float32)


V13_LINES = {
    # Letter Ж World Intro & Unique Container Prompts
    "world_zh": "Жужж+ащий л+уг! Секр+етный зв+ук: включ+и мот+орчик в г+орлышке и пожужж+и зв+онко, к+ак добрый ж+ук: , , . . .",
    "choose_egg": "Ух т+ы, чуд+есные сюрпр+из-яйц+а на берег+у! Как+ое яичко разобь+ём п+ервым? Покаж+и п+альчиком! , , . . .",
    "choose_gift": "Смотр+и, пр+аздничные кор+обки с бант+ами! Как+ой под+арок распак+уем п+ервым? Покаж+и п+альчиком! , , . . .",
    "choose_flower": "Ог+о, сказ+очные цвет+ы-бут+оны! Как+ой бут+он раскро+ем п+ервым? Покаж+и п+альчиком на экр+ане! , , . . .",

    # 4 Prize + Physical Movement Rewards for Ж (ЖА, ЖУ, ЖО, ЖИ)
    "win_zha": "Ур+а, цвет+ок раскр+ылся! Эт+о вес+ёлая зел+ёная ж+аба! Ж+аа — ж+аба! Попр+ыгай выс+око к+ак ляг+ушка: кв+а-кв+а! , , . . .",
    "win_zhu": "Кр+уто! Вылет+ел блест+ящий ж+ук! Ж+уу — ж+ук! Помаш+и скор+ее р+учками, к+ак кр+ылышками! , , . . .",
    "win_zho": "Вкусн+ятина! Рум+яный пирож+ок с ягодкой! Ж+оо — пирож+ок! Скор+ее лет+и в р+от к М+ишке! , , . . .",
    "win_zhi": "В+от +это д+а! Пятн+истый выс+окий жир+аф! Ж+ии — жир+аф! Потян+ись р+учками вв+ерх до с+амого н+еба! , , . . .",

    # 4 Detective "Найди слог" lines for Ж
    "find_zha": "+А н+у-ка, с+ыщик! Гд+е спр+ятался сл+ог Ж+аа? Бег+и к экр+ану и покаж+и п+альчиком! , , . . .",
    "find_zhu": "Заг+адка от М+ишки! Гд+е жужж+ит сл+ог Ж+уу? Найд+и и покаж+и п+альчиком! , , . . .",
    "find_zho": "+А гд+е у н+ас вкусн+ый сл+ог Ж+оо? Покаж+и ег+о п+альчиком на экр+ане! , , . . .",
    "find_zhi": "Пров+ерим глаз+а! Гд+е выс+окий сл+ог Ж+ии? Покаж+и п+альчиком! , , . . .",

    # NEW Mini-Game: Pop Magic Soap Bubbles!
    "bubble_start": "Ог+о, налет+ели волш+ебные пуз+ыри! Хл+опни в лад+оши и гр+омко назов+и золот+ой пуз+ырь, чт+обы он л+опнул! , , . . .",
    "bubble_pop_win": "Бд+ыщ, л+опнул! Молод+ец! А теп+ерь хл+опни и назов+и сл+едующий золот+ой пуз+ырь! , , . . .",

    # NEW Disco Banger Party & Active Jump Mini-Break!
    "disco_hype": "Включ+аем кр+утую дискот+еку! Выход+и на сер+едину к+омнаты и танц+уй с М+ишкой! Р+учки вв+ерх — +оп, +оп, +оп! , , . . .",
    "jump_game": "Вес+ёлая разм+инка! Кт+о подпр+ыгнет в+ыше — т+ы +или М+ишка?! Пригот+овились: р+аз, дв+а, тр+и — пр+ыг! , , . . .",
}


def main():
    build_v13_sfx()

    accentor = load_accentor()
    ref_stressed = accentor(VET_RAW)
    ckpt = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base_v2/model_last_inference.safetensors")
    vocab = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base/vocab.txt")
    f5 = F5TTS(model="F5TTS_v1_Base", ckpt_file=ckpt, vocab_file=vocab, device="cuda")

    pad = np.zeros(int(0.05 * SR_OUT), dtype=np.float32)

    # 1. Pure [ж-ж-ж] phoneme
    zh_sound = build_pure_voiced_zh(f5, str(VET_REF), ref_stressed, accentor, dur_s=0.88)
    save_ogg(VOICE_DIR / "sound_zh.ogg", np.concatenate([pad, zh_sound, pad]))
    print("[ok] sound_zh.ogg", flush=True)

    # 2. 4 smooth blends for Ж (ЖА, ЖУ, ЖО, ЖИ)
    zh_blends = [
        ("blend_zha", "жа+аа! Ж+аа! , , . . ."),
        ("blend_zhu", "ж+ууу! Ж+уу! , , . . ."),
        ("blend_zho", "жо+оо! Ж+оо! , , . . ."),
        ("blend_zhi", "ж+иии! Ж+ии! , , . . ."),
    ]
    for bname, phrase in zh_blends:
        arr = make_blend(f5, str(VET_REF), ref_stressed, accentor, zh_sound, phrase, pre_gain=0.72)
        save_ogg(VOICE_DIR / f"{bname}.ogg", arr)
        print(f"[ok] {bname}.ogg ({len(arr)/SR_OUT:.2f}s)", flush=True)

    # 3. All v13 spoken lines
    for key, stressed_txt in V13_LINES.items():
        out_p = VOICE_DIR / f"{key}.ogg"
        if out_p.exists() and out_p.stat().st_size > 8_000:
            print(f"[skip] {key}.ogg")
            continue
        wav, sr, _ = f5.infer(
            ref_file=str(VET_REF),
            ref_text=ref_stressed,
            gen_text=stressed_txt,
            speed=0.92,
            nfe_step=32,
            cfg_strength=2.0,
        )
        y = np.asarray(wav, dtype=np.float32).reshape(-1)
        trimmed, _ = librosa.effects.trim(y, top_db=44, frame_length=1024, hop_length=256)
        if trimmed.size > int(0.2 * sr):
            y = trimmed
        y48 = master_voice(librosa.resample(y, orig_sr=sr, target_sr=SR_OUT), SR_OUT)
        nf = int(0.02 * SR_OUT)
        y48[:nf] *= np.linspace(0.0, 1.0, nf, dtype=np.float32)
        y48[-nf:] *= np.linspace(1.0, 0.0, nf, dtype=np.float32)
        save_ogg(out_p, np.concatenate([pad, y48, pad]))
        print(f"[ok] {key}.ogg ({len(y48)/SR_OUT:.2f}s)", flush=True)

    print("ALL V13 VOICES & SFX DONE!", flush=True)


if __name__ == "__main__":
    main()
