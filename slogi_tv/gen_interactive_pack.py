"""Synthesize all interactive Russian actor lines + knock & yummy chomp SFX for the 5-feature engagement pack."""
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


def build_extra_sfx():
    sr = 44100
    rng = np.random.default_rng(55)

    # 1. knock_chest.ogg: 3 crisp hollow wooden knocks from inside the treasure chest ("Тук-тук-тук!")
    n = int(0.85 * sr)
    knock_buf = np.zeros(n)
    for kt in [0.05, 0.24, 0.43]:
        st = int(kt * sr)
        m = int(0.09 * sr)
        t = np.arange(m) / sr
        wood = (
            np.sin(2 * np.pi * 195 * t) * np.exp(-t * 42)
            + 0.75 * np.sin(2 * np.pi * 390 * t) * np.exp(-t * 58)
            + 0.35 * np.sin(2 * np.pi * 820 * t) * np.exp(-t * 95)
        )
        knock_buf[st:st + m] += wood
    knock_buf = knock_buf / (np.max(np.abs(knock_buf)) + 1e-9) * 0.85
    sf.write(str(SFX_DIR / "knock_chest.ogg"), knock_buf.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 2. yummy_chomp.ogg: 3 playful cartoon munch pops + happy sparkle chime!
    n2 = int(1.05 * sr)
    chomp = np.zeros(n2)
    for idx, ct in enumerate([0.04, 0.26, 0.48]):
        st = int(ct * sr)
        m = int(0.12 * sr)
        t = np.arange(m) / sr
        f_sweep = 160 + 480 * (t / 0.12) ** 1.3
        pop = np.sin(2 * np.pi * np.cumsum(f_sweep) / sr) * np.exp(-t * 22)
        noise = rng.standard_normal(m) * np.exp(-t * 38) * 0.25
        chomp[st:st + m] += (pop + noise) * (0.8 + 0.1 * idx)
    # Happy tummy chime at 0.68s
    for k, freq in enumerate([523.25, 659.25, 783.99, 1046.5]):
        st = int((0.64 + k * 0.045) * sr)
        m = int(0.28 * sr)
        t = np.arange(m) / sr
        bell = np.sin(2 * np.pi * freq * t) * np.exp(-t * 9) * 0.35
        e = min(n2, st + m)
        chomp[st:e] += bell[:e - st]
    chomp = chomp / (np.max(np.abs(chomp)) + 1e-9) * 0.85
    sf.write(str(SFX_DIR / "yummy_chomp.ogg"), chomp.astype(np.float32), sr, format="OGG", subtype="VORBIS")
    print("[ok] Extra SFX: knock_chest.ogg, yummy_chomp.ogg", flush=True)


NEW_LINES = {
    # 1. Menu & Hub callouts + Idle Knock teasers
    "choose_letter": "В как+ую б+укву поигр+аем? Покаж+и п+апе п+альчиком на экр+ане! . . .",
    "idle_menu": "+Эй, друж+ок, я т+ут! Выбир+ай скор+ее б+укву, сундук+и зажд+ались! . . .",
    "choose_chest": "Смотр+и, чет+ыре волш+ебных сундук+а! Как+ой откр+оем п+ервым? Покаж+и п+альчиком! . . .",
    "idle_chest_knock": "+Ой, сл+ышишь? В сундук+е кт+о-то стуч+ит! Дав+ай скор+ее откр+оем! . . .",

    # 2. Giant vs Whisper voice modes
    "govori_giant": "+Этот зам+ок +очень кр+епкий! Кр+икни сл+ог гр+омко-гр+омко, к+ак велик+ан! . . .",
    "govori_whisper": "Тссс! Т+ам кт+о-то сп+ит! Прошепч+и +этот сл+ог т+ихо-т+ихо, на +ушко! . . .",

    # 3. Feed Mishka & Flying Toy reactions
    "bear_yummy": "Ам-н+ям-н+ям! Ой, к+ак вк+усно! Спас+ибо, друж+ок, хоч+у ещ+ё! . . .",
    "toy_fly": "+Ух т+ы, полет+ела! Кр+уто! Открыв+ай сл+едующий сунд+ук! . . .",

    # 4. Live Puppet buttons for Dad ("Оживить Мишку")
    "tickle_laugh": "Ха-ха-х+а! +Ой, щек+отно, перест+ань! Я сейч+ас упад+у от см+еха! . . .",
    "hey_wave": "Прив+ет, чемпи+он! Я теб+я в+ижу! Готов откр+ыть н+овый секр+ет? . . .",
    "fist_bump": "Н+у т+ы вообщ+е молод+ец! Д+ай скор+ее кулач+ок п+апе! . . .",

    # 5. Mini-game "Найди слог пальчиком!" (12 syllables + win/retry)
    "find_ma": "+А н+у-ка, с+ыщик! Гд+е спр+ятался сл+ог М+аа? Бег+и к экр+ану и покаж+и п+альчиком! . . .",
    "find_mu": "Вним+ание, заг+адка! Гд+е т+ут сл+ог М+уу? Покаж+и ег+о п+альчиком! . . .",
    "find_mo": "+А н+у-ка, найд+и глаз+ами сл+ог М+оо! Покаж+и п+альчиком на экр+ане! . . .",
    "find_my": "С+ыщик, вним+ание! Гд+е спр+ятался сл+ог М+ыы? Покаж+и п+альчиком! . . .",

    "find_sa": "+А н+у-ка, с+ыщик! Гд+е спр+ятался сл+ог С+аа? Бег+и и покаж+и п+альчиком! . . .",
    "find_su": "Заг+адка от М+ишки! Гд+е т+ут сл+ог С+уу? Покаж+и п+альчиком! . . .",
    "find_so": "+А гд+е у н+ас сл+ог С+оо? Найд+и и покаж+и п+альчиком! . . .",
    "find_sy": "Пров+ерим глаз+а! Гд+е спр+ятался сл+ог С+ыы? Покаж+и п+альчиком! . . .",

    "find_sha": "+А н+у-ка, с+ыщик! Гд+е спр+ятался сл+ог Ш+аа? Покаж+и п+альчиком на экр+ане! . . .",
    "find_shu": "Заг+адка! Гд+е т+ут сл+ог Ш+уу? Бег+и и покаж+и п+альчиком! . . .",
    "find_sho": "+А гд+е спр+ятался сл+ог Ш+оо? Покаж+и п+альчиком! . . .",
    "find_shi": "Найд+и скор+ее сл+ог Ш+ии! Покаж+и ег+о п+альчиком! . . .",

    "find_win": "Т+очно в ц+ель! В+от +это глаз+а! Т+ы с+ам наш+ёл пр+авильный сл+ог! . . .",
    "find_retry": "Почт+и угад+ал! Посмотр+и на б+уквы ещ+ё вним+ательнее и попр+обуй сн+ова! . . .",
}


def main():
    build_extra_sfx()

    accentor = load_accentor()
    ref_stressed = accentor(VET_RAW)
    ckpt = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base_v2/model_last_inference.safetensors")
    vocab = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base/vocab.txt")
    f5 = F5TTS(model="F5TTS_v1_Base", ckpt_file=ckpt, vocab_file=vocab, device="cuda")

    pad = np.zeros(int(0.04 * SR_OUT), dtype=np.float32)
    for key, stressed_txt in NEW_LINES.items():
        out_p = VOICE_DIR / f"{key}.ogg"
        if out_p.exists() and out_p.stat().st_size > 8_000:
            print(f"[skip] {key}.ogg")
            continue
        wav, sr, _ = f5.infer(
            ref_file=str(VET_REF),
            ref_text=ref_stressed,
            gen_text=stressed_txt,
            speed=0.95,
            nfe_step=32,
            cfg_strength=2.0,
        )
        y = np.asarray(wav, dtype=np.float32).reshape(-1)
        trimmed, _ = librosa.effects.trim(y, top_db=42, frame_length=1024, hop_length=256)
        if trimmed.size > int(0.2 * sr):
            y = trimmed
        y48 = master_voice(librosa.resample(y, orig_sr=sr, target_sr=SR_OUT), SR_OUT)
        nf = int(0.015 * SR_OUT)
        y48[:nf] *= np.linspace(0.0, 1.0, nf, dtype=np.float32)
        y48[-nf:] *= np.linspace(1.0, 0.0, nf, dtype=np.float32)
        save_ogg(out_p, np.concatenate([pad, y48, pad]))
        print(f"[ok] {key}.ogg ({len(y48)/SR_OUT:.2f}s)", flush=True)

    print("ALL INTERACTIVE VOICES & SFX DONE!", flush=True)


if __name__ == "__main__":
    main()
