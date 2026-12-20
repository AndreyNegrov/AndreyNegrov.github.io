"""Generate complete Train SFX, 16 crisp open-syllable wagon clips & 28 Russian actor voice lines for '🚂 Паровозик Слов!' (v24)."""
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
from gen_game_voices import SR_OUT, VET_RAW, VET_REF, master_voice, save_ogg

ROOT = Path(__file__).resolve().parent
VOICE_DIR = ROOT / "game" / "audio" / "voice"
SFX_DIR = ROOT / "game" / "audio" / "sfx"
VOICE_DIR.mkdir(parents=True, exist_ok=True)
SFX_DIR.mkdir(parents=True, exist_ok=True)


def build_train_sfx():
    sr = 44100
    rng = np.random.default_rng(777)

    # 1. train_whistle.ogg: Warm cheerful wooden two-toot steam train whistle ('Toot-toooot!')
    n1 = int(1.35 * sr)
    whistle = np.zeros(n1)
    for st_s, dur_s in [(0.02, 0.34), (0.43, 0.84)]:
        st = int(st_s * sr)
        ln = int(dur_s * sr)
        tt = np.arange(ln) / sr
        bend = 1.0 - 0.03 * np.exp(-tt * 16.0)
        env = np.sin(np.pi * np.minimum(1.0, tt / 0.06) * 0.5) * np.ones(ln)
        rel = int(0.14 * sr)
        env[-rel:] *= np.cos(np.linspace(0, np.pi / 2, rel)) ** 1.3
        chord = np.zeros(ln)
        for freq, amp in [(349.23, 0.48), (440.0, 0.42), (523.25, 0.34), (698.46, 0.16)]:
            ph = 2 * np.pi * np.cumsum(np.full(ln, freq) * bend * (1 + 0.008 * np.sin(2 * np.pi * 5.5 * tt))) / sr
            chord += amp * (np.sin(ph) + 0.22 * np.sin(2 * ph))
        # Gentle airy steam breath
        b_st, a_st = sig.butter(2, [1600 / (sr / 2), 5200 / (sr / 2)], btype="bandpass")
        steam = sig.lfilter(b_st, a_st, rng.standard_normal(ln)) * 0.10
        whistle[st:st + ln] += (chord + steam) * env
    whistle = whistle / (np.max(np.abs(whistle)) + 1e-9) * 0.86
    sf.write(str(SFX_DIR / "train_whistle.ogg"), whistle.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 2. train_chug.ogg: Rhythmic accelerating cartoon steam train chugs ('chug-a-chug-a-chug-a!') + station bell!
    n2 = int(2.1 * sr)
    chug = np.zeros(n2)
    b_ch, a_ch = sig.butter(3, [280 / (sr / 2), 3800 / (sr / 2)], btype="bandpass")
    chug_times = [0.03, 0.27, 0.49, 0.69, 0.87, 1.03, 1.18, 1.32, 1.45, 1.58, 1.71, 1.84]
    for i, ct in enumerate(chug_times):
        st = int(ct * sr)
        ln = int(0.13 * sr)
        tt = np.arange(ln) / sr
        accent = 1.0 if (i % 2 == 0) else 0.65
        puff = sig.lfilter(b_ch, a_ch, rng.standard_normal(ln)) * np.exp(-tt * 24.0) * accent
        e = min(n2, st + ln)
        chug[st:e] += puff[:e - st]
    # Cheerful brass station bell dings at 0.05s and 0.50s
    for bt in [0.05, 0.50]:
        st = int(bt * sr)
        ln = int(0.42 * sr)
        tt = np.arange(ln) / sr
        bell = (np.sin(2 * np.pi * 1046.5 * tt) + 0.45 * np.sin(2 * np.pi * 2093.0 * tt)) * np.exp(-tt * 9.5) * 0.28
        e = min(n2, st + ln)
        chug[st:e] += bell[:e - st]
    chug = chug / (np.max(np.abs(chug)) + 1e-9) * 0.86
    sf.write(str(SFX_DIR / "train_chug.ogg"), chug.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 3. wagon_couple.ogg: Crisp magnetic mechanical latch + joyful harmonic chime!
    n3 = int(0.65 * sr)
    cpl = np.zeros(n3)
    t_cl = np.arange(int(0.09 * sr)) / sr
    clack = np.sin(2 * np.pi * np.cumsum(np.linspace(290, 110, len(t_cl))) / sr) * np.exp(-t_cl * 42.0) * 0.9
    cpl[:len(t_cl)] += clack
    for k, freq in enumerate([523.25, 659.25, 783.99, 1046.5]):
        st = int((0.05 + k * 0.045) * sr)
        ln = int(0.36 * sr)
        tt = np.arange(ln) / sr
        e = min(n3, st + ln)
        cpl[st:e] += (np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 8.5) * 0.34)[:e - st]
    cpl = cpl / (np.max(np.abs(cpl)) + 1e-9) * 0.88
    sf.write(str(SFX_DIR / "wagon_couple.ogg"), cpl.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 4. wagon_boing.ogg: Gentle playful cartoon spring wobble (stress-free wrong pick!)
    n4 = int(0.55 * sr)
    t4 = np.arange(n4) / sr
    f4 = 240 + 95 * np.sin(2 * np.pi * 13 * t4) * np.exp(-t4 * 3.5)
    boing = np.sin(2 * np.pi * np.cumsum(f4) / sr) * np.exp(-t4 * 5.2)
    boing = boing / (np.max(np.abs(boing)) + 1e-9) * 0.80
    sf.write(str(SFX_DIR / "wagon_boing.ogg"), boing.astype(np.float32), sr, format="OGG", subtype="VORBIS")
    print("[ok] All 4 Train SFX built!", flush=True)


# Crisp open-syllable wagon pronunciations (strictly pure syllables, ZERO consonant letter names!)
WAGON_SYLLABLES = {
    "wagon_ma": "М+аа! . . .",
    "wagon_pa": "П+аа! . . .",
    "wagon_mi": "М+ии! . . .",
    "wagon_my": "М+ыы! . . .",
    "wagon_ka": "К+аа! . . .",
    "wagon_lu": "Л+уу! . . .",
    "wagon_mu": "М+уу! . . .",
    "wagon_li": "Л+ии! . . .",
    "wagon_sha": "Ш+аа! . . .",
    "wagon_shi": "Ш+ии! . . .",
    "wagon_zha": "Ж+аа! . . .",
    "wagon_kha": "Х+аа! . . .",
    "wagon_sa": "С+аа! . . .",
    "wagon_su": "С+уу! . . .",
    "wagon_so": "С+оо! . . .",
    "wagon_zhu": "Ж+уу! . . .",
}

TRAIN_LINES = {
    "train_welcome": "Ту-т+ууу! Добр+о пож+аловать на Паров+озик Сл+ов! Прицепл+яй ваг+ончики со слог+ами, собир+ай насто+ящие слов+а и отправл+яй п+оезд в п+уть! . . .",
    "train_secret_intro": "Ог+о, при+ехал секр+етный п+оезд! Прочит+ай п+ервый ваг+ончик, пот+ом втор+ой — и угад+ай, кт+о спр+ятался в волш+ебном под+арке! . . .",
    "train_read_whole": "Ваг+ончики сцеп+ились! А теп+ерь прочит+ай вс+ё сл+ово целик+ом! Чт+о получ+илось? . . .",
    "train_wrong_wagon": "+Ой, +это друг+ой ваг+ончик! Посмотр+и вним+ательно на б+уквы и попр+обуй ещ+ё р+аз! . . .",

    # Step 1 prompts (Find 1st syllable wagon)
    "train_ask1_mama": "Соберём сл+ово: м+аа, м+аа! Найд+и п+ервый ваг+ончик: м+аа! Покаж+и п+альчиком! . . .",
    "train_ask1_papa": "Соберём сл+ово: п+аа, п+аа! Найд+и п+ервый ваг+ончик: п+аа! Покаж+и п+альчиком! . . .",
    "train_ask1_misha": "Соберём сл+ово: м+ии, ш+аа! Найд+и п+ервый ваг+ончик: м+ии! Покаж+и п+альчиком! . . .",
    "train_ask1_myshi": "Соберём сл+ово: м+ыы, ш+ии! Найд+и п+ервый ваг+ончик: м+ыы! Покаж+и п+альчиком! . . .",
    "train_ask1_kasha": "Соберём сл+ово: к+аа, ш+аа! Найд+и п+ервый ваг+ончик: к+аа! Покаж+и п+альчиком! . . .",
    "train_ask1_luzha": "Соберём сл+ово: л+уу, ж+аа! Найд+и п+ервый ваг+ончик: л+уу! Покаж+и п+альчиком! . . .",
    "train_ask1_mukha": "Соберём сл+ово: м+уу, х+аа! Найд+и п+ервый ваг+ончик: м+уу! Покаж+и п+альчиком! . . .",
    "train_ask1_lisa": "Соберём сл+ово: л+ии, с+аа! Найд+и п+ервый ваг+ончик: л+ии! Покаж+и п+альчиком! . . .",

    # Step 2 prompts (Find 2nd syllable wagon)
    "train_ask2_mama": "Отл+ично, п+ервый ваг+он м+аа! А теп+ерь прицеп+и втор+ой ваг+ончик: м+аа! . . .",
    "train_ask2_papa": "Зд+орово, п+ервый ваг+он п+аа! А теп+ерь прицеп+и втор+ой ваг+ончик: п+аа! . . .",
    "train_ask2_misha": "Молод+ец, п+ервый ваг+он м+ии! А теп+ерь найд+и втор+ой ваг+ончик: ш+аа! . . .",
    "train_ask2_myshi": "Кр+уто, п+ервый ваг+он м+ыы! А теп+ерь найд+и втор+ой ваг+ончик: ш+ии! . . .",
    "train_ask2_kasha": "С+упер, п+ервый ваг+он к+аа! А теп+ерь прицеп+и втор+ой ваг+ончик: ш+аа! . . .",
    "train_ask2_luzha": "+Умница, п+ервый ваг+он л+уу! А теп+ерь найд+и втор+ой ваг+ончик: ж+аа! . . .",
    "train_ask2_mukha": "Отл+ично, п+ервый ваг+он м+уу! А теп+ерь прицеп+и втор+ой ваг+ончик: х+аа! . . .",
    "train_ask2_lisa": "Молод+ец, п+ервый ваг+он л+ии! А теп+ерь найд+и втор+ой ваг+ончик: с+аа! . . .",

    # Word victory & departure celebrations
    "train_win_mama": "Ур+ааа! Получ+илось с+амое люб+имое сл+ово — м+ама! Помаш+и м+аме р+учкой! П+оезд отправл+яется: ч+ух-ч+ух, ту-т+ууу! . . .",
    "train_win_papa": "Ур+ааа! Т+ы с+ам прочит+ал сл+ово — п+апа! Д+ай скор+ее п+ять п+апе! По+ехали: ч+ух-ч+ух, ту-т+ууу! . . .",
    "train_win_misha": "Ог+о! М+и-ша — да +это же моё +имя, М+иша! Ур+а, я +еду в паров+озике! Ту-т+ууу! . . .",
    "train_win_myshi": "Блест+яще! М+ы-ши — везём весёлых м+ышек с с+ыром! Сл+ово м+ыши! По+ехали, ту-т+ууу! . . .",
    "train_win_kasha": "Вкусн+ятина! Получ+илось сл+ово — к+аша! Сл+адкая к+аша с +ягодками +едет в п+оезде! Ч+ух-ч+ух! . . .",
    "train_win_luzha": "В+от +это д+а! Получ+илось сл+ово — л+ужа! Попр+ыгай к+ак по весёлой л+уже: пл+юх-пл+юх! По+ехали! . . .",
    "train_win_mukha": "Ха-х+а, зд+орово! Получ+илось сл+ово — м+уха! Смешн+ая м+уха жужж+ит: жжж! П+оезд мч+ится вперёд! . . .",
    "train_win_lisa": "Крас+авец! Т+ы прочит+ал насто+ящее сл+ово — лис+а! Р+ыжая лис+ичка м+ашет хв+остиком! Ту-т+ууу! . . .",
}


def main():
    build_train_sfx()

    accentor = load_accentor()
    ref_stressed = accentor(VET_RAW)
    ckpt = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base_v2/model_last_inference.safetensors")
    vocab = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base/vocab.txt")
    f5 = F5TTS(model="F5TTS_v1_Base", ckpt_file=ckpt, vocab_file=vocab, device="cuda")

    pad = np.zeros(int(0.04 * SR_OUT), dtype=np.float32)

    all_items = list(WAGON_SYLLABLES.items()) + list(TRAIN_LINES.items())
    for key, stressed_txt in all_items:
        out_p = VOICE_DIR / f"{key}.ogg"
        if out_p.exists() and out_p.stat().st_size > 4_000:
            print(f"[skip] {key}.ogg")
            continue
        is_short_syl = key.startswith("wagon_")
        wav, sr, _ = f5.infer(
            ref_file=str(VET_REF),
            ref_text=ref_stressed,
            gen_text=stressed_txt,
            speed=0.90 if is_short_syl else 0.93,
            nfe_step=32,
            cfg_strength=2.0,
        )
        y = np.asarray(wav, dtype=np.float32).reshape(-1)
        trimmed, _ = librosa.effects.trim(y, top_db=40, frame_length=1024, hop_length=256)
        if trimmed.size > int(0.15 * sr):
            y = trimmed
        # Guard short syllables against trailing breath artifact (>1.15s)
        if is_short_syl and len(y) > int(1.15 * sr):
            y = y[:int(1.05 * sr)]
        y48 = master_voice(librosa.resample(y, orig_sr=sr, target_sr=SR_OUT), SR_OUT)
        nf = int(0.02 * SR_OUT)
        y48[:nf] *= np.linspace(0.0, 1.0, nf, dtype=np.float32)
        y48[-nf:] *= np.linspace(1.0, 0.0, nf, dtype=np.float32)
        save_ogg(out_p, np.concatenate([pad, y48, pad]))
        print(f"[ok] {key}.ogg ({len(y48)/SR_OUT:.2f}s)", flush=True)

    print("ALL TRAIN VOICES & SFX READY!", flush=True)


if __name__ == "__main__":
    main()
