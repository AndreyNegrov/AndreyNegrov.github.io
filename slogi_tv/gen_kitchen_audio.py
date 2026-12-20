"""Generate complete comedy SFX & expressive Russian actor voice lines for 'Шкодная Кухня Мишки' (v23)."""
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


def build_kitchen_sfx():
    sr = 44100
    rng = np.random.default_rng(123)

    # 1. slurp_gulp.ogg: Playful cartoon swoop-gulp!
    n = int(0.55 * sr)
    t = np.arange(n) / sr
    f_sw = 180 + 520 * np.sin(np.pi * t / 0.55) ** 2
    gulp = np.sin(2 * np.pi * np.cumsum(f_sw) / sr) * np.exp(-t * 5.5)
    gulp = gulp / (np.max(np.abs(gulp)) + 1e-9) * 0.85
    sf.write(str(SFX_DIR / "slurp_gulp.ogg"), gulp.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 2. fire_breath.ogg: Cartoon dragon flame roar + sizzle!
    n2 = int(1.25 * sr)
    t2 = np.arange(n2) / sr
    w = rng.standard_normal(n2)
    b_lo, a_lo = sig.butter(3, [120 / (sr / 2), 950 / (sr / 2)], btype="bandpass")
    b_hi, a_hi = sig.butter(2, [1800 / (sr / 2), 6500 / (sr / 2)], btype="bandpass")
    env2 = np.sin(np.pi * np.minimum(1.0, t2 / 1.15)) ** 0.6 * np.exp(-t2 * 1.1)
    flame = (0.75 * sig.lfilter(b_lo, a_lo, w) + 0.35 * sig.lfilter(b_hi, a_hi, w)) * env2
    flame = flame / (np.max(np.abs(flame)) + 1e-9) * 0.88
    sf.write(str(SFX_DIR / "fire_breath.ogg"), flame.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 3. wind_blow.ogg: Refreshing cool breeze whoosh + magical relief chimes!
    n3 = int(1.35 * sr)
    t3 = np.arange(n3) / sr
    w3 = rng.standard_normal(n3)
    b_w, a_w = sig.butter(3, [500 / (sr / 2), 3400 / (sr / 2)], btype="bandpass")
    breeze = sig.lfilter(b_w, a_w, w3) * np.sin(np.pi * t3 / 1.35) ** 1.3 * 0.55
    for k, freq in enumerate([587.33, 783.99, 987.77, 1174.66, 1567.98]):
        st = int((0.25 + k * 0.14) * sr)
        ln = int(0.45 * sr)
        tt = np.arange(ln) / sr
        ch = np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 7.0) * 0.32
        e = min(n3, st + ln)
        breeze[st:e] += ch[:e - st]
    breeze = breeze / (np.max(np.abs(breeze)) + 1e-9) * 0.88
    sf.write(str(SFX_DIR / "wind_blow.ogg"), breeze.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 4. ice_freeze.ogg: High crystalline freeze ring!
    n4 = int(0.95 * sr)
    frz = np.zeros(n4)
    for k, freq in enumerate([1318.5, 1760.0, 2349.3, 3136.0, 3951.1]):
        st = int(k * 0.045 * sr)
        ln = n4 - st
        tt = np.arange(ln) / sr
        frz[st:] += np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 5.2) * 0.3
    frz = frz / (np.max(np.abs(frz)) + 1e-9) * 0.85
    sf.write(str(SFX_DIR / "ice_freeze.ogg"), frz.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 5. ice_shatter.ogg: Crisp ice crack + sparkling shards!
    n5 = int(0.90 * sr)
    shat = np.zeros(n5)
    b_cr, a_cr = sig.butter(3, 2400 / (sr / 2), btype="highpass")
    for ct in [0.02, 0.09, 0.16]:
        st = int(ct * sr)
        ln = int(0.08 * sr)
        tt = np.arange(ln) / sr
        shat[st:st + ln] += sig.lfilter(b_cr, a_cr, rng.standard_normal(ln)) * np.exp(-tt * 45)
    for k, freq in enumerate([1046.5, 1318.5, 1567.98, 2093.0]):
        st = int((0.14 + k * 0.05) * sr)
        ln = int(0.35 * sr)
        tt = np.arange(ln) / sr
        e = min(n5, st + ln)
        shat[st:e] += (np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 9.0) * 0.3)[:e - st]
    shat = shat / (np.max(np.abs(shat)) + 1e-9) * 0.88
    sf.write(str(SFX_DIR / "ice_shatter.ogg"), shat.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 6. sour_twang.ogg: Boingy cartoon jaw-pucker vibrato twang!
    n6 = int(0.85 * sr)
    t6 = np.arange(n6) / sr
    f6 = 340 + 190 * np.sin(2 * np.pi * 19 * t6) + 280 * t6
    twang = (np.sin(2 * np.pi * np.cumsum(f6) / sr) + 0.4 * np.sin(4 * np.pi * np.cumsum(f6) / sr)) * np.exp(-t6 * 3.8)
    twang = twang / (np.max(np.abs(twang)) + 1e-9) * 0.84
    sf.write(str(SFX_DIR / "sour_twang.ogg"), twang.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 7. gross_bleh.ogg: Descending comical trombone 'wah-wah-waaah'!
    n7 = int(1.15 * sr)
    bleh = np.zeros(n7)
    for st_s, dur_s, f0, f1 in [(0.02, 0.24, 246.9, 233.1), (0.29, 0.24, 233.1, 220.0), (0.56, 0.54, 207.6, 155.5)]:
        st = int(st_s * sr)
        ln = int(dur_s * sr)
        tt = np.arange(ln) / sr
        ff = np.linspace(f0, f1, ln) * (1 + 0.02 * np.sin(2 * np.pi * 8 * tt))
        ph = 2 * np.pi * np.cumsum(ff) / sr
        brass = (np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * np.sin(np.pi * tt / dur_s) ** 0.45
        bleh[st:st + ln] += brass
    bleh = bleh / (np.max(np.abs(bleh)) + 1e-9) * 0.86
    sf.write(str(SFX_DIR / "gross_bleh.ogg"), bleh.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 8. hiccup_bubble.ogg: Cute cartoon 'Hic!' + bubble bloop!
    n8 = int(0.55 * sr)
    t8 = np.arange(n8) / sr
    f8 = 280 + 950 * np.minimum(1.0, t8 / 0.14) ** 2
    hic = np.sin(2 * np.pi * np.cumsum(f8) / sr) * np.exp(-t8 * 11.0)
    hic = hic / (np.max(np.abs(hic)) + 1e-9) * 0.86
    sf.write(str(SFX_DIR / "hiccup_bubble.ogg"), hic.astype(np.float32), sr, format="OGG", subtype="VORBIS")

    # 9. pot_blend.ogg: Bubbling cauldron + rising magic spin + pop!
    n9 = int(1.35 * sr)
    pot = np.zeros(n9)
    for k in range(11):
        st = int((0.04 + k * 0.095) * sr)
        ln = int(0.085 * sr)
        tt = np.arange(ln) / sr
        f_b = (220 + k * 55) + 420 * (tt / 0.085)
        e = min(n9, st + ln)
        pot[st:e] += (np.sin(2 * np.pi * np.cumsum(f_b) / sr) * np.exp(-tt * 24))[:e - st]
    pot = pot / (np.max(np.abs(pot)) + 1e-9) * 0.88
    sf.write(str(SFX_DIR / "pot_blend.ogg"), pot.astype(np.float32), sr, format="OGG", subtype="VORBIS")
    print("[ok] All 9 Kitchen comedy SFX built!", flush=True)


KITCHEN_LINES = {
    "kitchen_welcome": "+Ух т+ы, м+ы на к+ухне М+ишки! У мен+я т+ак урч+ит в жив+отике! Покаж+и п+альчиком, ч+ем мен+я нак+ормишь — вкусн+яшкой +или ч+ем-ниб+удь смешн+ым! . . .",
    "kitchen_pot_start": "Ог+о, в+арим волш+ебный ч+удо-с+уп! В+ыбери дв+а люб+ых прод+укта и зак+инь их в кастр+юлю! . . .",
    "kitchen_pot_one": "Б+ульк! П+ервый пош+ёл в кастр+юлю! А чт+о зак+инем втор+ым? Покаж+и п+альчиком! . . .",
    "kitchen_pot_mix": "Перем+ешиваем: б+уль-б+уль-б+уль! Н+у-ка, пр+обую тво+ё секр+етное бл+юдо! . . .",

    "react_pizza": "Ммм, гор+ячая п+ицца с тян+учим с+ыром! П+альчики обл+ижешь! Спас+ибо, ш+еф-п+овар! . . .",
    "react_cake": "Ур+а, сл+адкий пр+аздничный т+ортик с клубн+ичкой! Обож+аю! Ам-н+ям-н+ям! . . .",
    "react_banana": "У-а, у-+а! Сл+адкий ж+ёлтый бан+анчик, пр+ямо к+ак у вес+ёлой обезь+янки! Очень вк+усно! . . .",
    "react_soup_yummy": "В+ау, в+от +это корол+евский с+уп из вкусн+яшек! Т+ы с+амый л+учший п+овар на св+ете! . . .",

    "react_chili_help": "+Ай-яй-яй, +огненный п+ерец! Во рт+у пож+ар, горяч+о! Бег+и скор+ее к телев+изору и под+уй на мен+я с+ильно-с+ильно, потуш+и ог+онь! . . .",
    "react_chili_saved": "Ф+ух, потуш+ил! Как+ой у теб+я с+ильный прохл+адный ветер+ок! Спас+ибо, друж+ок, сп+ас М+ишку! . . .",

    "react_lemon": "Бррр! +Ой, как+ая кисл+ятина +этот лим+он! У мен+я +аж щ+ёчки свел+о и +уши сверн+улись! Потряс+и голов+ой вм+есте со мн+ой! . . .",

    "react_ice_help": "+Ой-ой-ой, ледян+ое мор+оженое! Я зам+ёрз и преврат+ился в сос+ульку! Скор+ее похл+опай гр+омко в лад+оши и попр+ыгай, разб+ей л+ёд! . . .",
    "react_ice_saved": "Хр+усь! Ур+а, л+ёд разлет+елся на кус+очки, мн+е сн+ова тепл+о! В+от +это т+ы молод+ец! . . .",

    "react_boot": "Тьф+у-тьф+у-тьф+у! Ст+арый дыр+явый бот+инок с носк+ом?! Ф+у, г+адость как+ая! Н+у т+ы и п+овар-шутн+ик, рассмеш+ил М+ишку! . . .",

    "react_potion_help": "+Ой, +ик! Волш+ебная шип+учка! Я над+улся пузыр+ями к+ак ш+арик и улет+аю под потол+ок! Скор+ее подпр+ыгни высок+о и пойм+ай мен+я за л+апки! . . .",
    "react_potion_saved": "+Оп-па, пойм+ал! Верн+ул М+ишку на п+ол! +Ух, ч+уть в к+осмос не улет+ел! Ч+ем ещ+ё нак+ормишь? . . .",
}


def main():
    build_kitchen_sfx()

    accentor = load_accentor()
    ref_stressed = accentor(VET_RAW)
    ckpt = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base_v2/model_last_inference.safetensors")
    vocab = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base/vocab.txt")
    f5 = F5TTS(model="F5TTS_v1_Base", ckpt_file=ckpt, vocab_file=vocab, device="cuda")

    pad = np.zeros(int(0.05 * SR_OUT), dtype=np.float32)
    for key, stressed_txt in KITCHEN_LINES.items():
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
        trimmed, _ = librosa.effects.trim(y, top_db=40, frame_length=1024, hop_length=256)
        if trimmed.size > int(0.2 * sr):
            y = trimmed
        y48 = master_voice(librosa.resample(y, orig_sr=sr, target_sr=SR_OUT), SR_OUT)
        nf = int(0.02 * SR_OUT)
        y48[:nf] *= np.linspace(0.0, 1.0, nf, dtype=np.float32)
        y48[-nf:] *= np.linspace(1.0, 0.0, nf, dtype=np.float32)
        save_ogg(out_p, np.concatenate([pad, y48, pad]))
        print(f"[ok] {key}.ogg ({len(y48)/SR_OUT:.2f}s)", flush=True)

    print("ALL KITCHEN VOICES & SFX READY!", flush=True)


if __name__ == "__main__":
    main()
