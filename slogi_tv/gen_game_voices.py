"""Synthesize lively native Russian actor voice lines + pure [м], [с], [ш] phonemes & syllable blends into game/audio/voice/*.ogg."""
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

ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "game" / "audio" / "voice"
SFX_DST = ROOT / "game" / "audio" / "sfx"
OUT_DIR.mkdir(parents=True, exist_ok=True)
SFX_DST.mkdir(parents=True, exist_ok=True)

SR_OUT = 48000
VET_REF = Path(r"c:\Users\maste\Iney\tools\voice\refs\veteran_ref.wav")
VET_RAW = "Короче, слушай сюда! Я тебя вытащил и в благородство играть не буду! Выполнишь пару заданий, и мы в расчёте!"


def master_voice(arr: np.ndarray, sr: int) -> np.ndarray:
    x = np.asarray(arr, dtype=np.float64).reshape(-1)
    if x.size < 64:
        return x.astype(np.float32)
    b, a = sig.butter(2, 70.0 / (sr / 2.0), btype="highpass")
    x = sig.lfilter(b, a, x)
    rms = float(np.sqrt(np.mean(x ** 2))) + 1e-8
    x = x * (0.19 / rms)
    x = np.tanh(x * 1.25) / np.tanh(1.25)
    peak = float(np.max(np.abs(x))) + 1e-8
    x = x * (0.90 / peak)
    return x.astype(np.float32)


def save_ogg(path: Path, samples: np.ndarray, sr: int = SR_OUT):
    sf.write(str(path), samples.astype(np.float32), sr, format="OGG", subtype="VORBIS")


def build_psola_m(f5: F5TTS, ref_file: str, ref_stressed: str, accentor, dur_s: float = 0.85) -> np.ndarray:
    wav, sr, _ = f5.infer(ref_file=ref_file, ref_text=ref_stressed, gen_text=accentor("Мама, мама."), speed=0.88, nfe_step=32, cfg_strength=2.0)
    y = librosa.resample(np.asarray(wav, dtype=np.float32).reshape(-1), orig_sr=sr, target_sr=SR_OUT)
    b_f0, a_f0 = sig.butter(2, [80.0 / (SR_OUT / 2.0), 260.0 / (SR_OUT / 2.0)], btype="bandpass")
    b_hi, a_hi = sig.butter(3, [850.0 / (SR_OUT / 2.0), 2800.0 / (SR_OUT / 2.0)], btype="bandpass")
    y_f0 = sig.filtfilt(b_f0, a_f0, y)
    y_hi = sig.filtfilt(b_hi, a_hi, y)

    win = int(0.045 * SR_OUT)
    hop = int(0.005 * SR_OUT)
    best_sc, best_pos = -1.0, int(0.06 * SR_OUT)
    for pos in range(int(0.05 * SR_OUT), len(y) - win - int(0.05 * SR_OUT), hop):
        e_lo = float(np.mean(y_f0[pos:pos + win] ** 2))
        e_hi = float(np.mean(y_hi[pos:pos + win] ** 2)) + 1e-9
        if e_lo > 2e-4 and (e_lo / e_hi) > best_sc:
            best_sc = e_lo / e_hi
            best_pos = pos

    seg_f0 = y_f0[best_pos:best_pos + win]
    zc = np.where((seg_f0[:-1] <= 0) & (seg_f0[1:] > 0))[0] + best_pos
    if len(zc) >= 4:
        g0, g1 = zc[0], zc[3]
        period = (g1 - g0) / 3.0
    else:
        period = SR_OUT / 120.0
        g0, g1 = best_pos, best_pos + int(3 * period)

    grain = y[g0:g1].copy()
    b_lp, a_lp = sig.butter(3, 3200.0 / (SR_OUT / 2.0), btype="lowpass")
    grain = sig.filtfilt(b_lp, a_lp, grain).astype(np.float32) * np.hanning(len(grain)).astype(np.float32)

    n_out = int(dur_s * SR_OUT)
    out = np.zeros(n_out + len(grain) * 2, dtype=np.float32)
    pos_f = 0.0
    rng = np.random.default_rng(7)
    while int(pos_f) + len(grain) < len(out):
        u = pos_f / n_out
        pitch_mult = 1.0 + 0.08 * np.sin(u * np.pi) + rng.normal(0.0, 0.004)
        out[int(round(pos_f)):int(round(pos_f)) + len(grain)] += grain
        pos_f += (period * 1.5) / pitch_mult

    out = out[:n_out]
    env = np.ones(n_out, dtype=np.float32)
    na, nr = int(0.07 * SR_OUT), int(0.11 * SR_OUT)
    env[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 1.2
    env[-nr:] = np.cos(np.linspace(0, np.pi / 2, nr)) ** 1.2
    return master_voice(out * env, SR_OUT)


def build_pure_fricative(kind: str, dur_s: float = 0.82) -> np.ndarray:
    """
    Synthesize crystal-clear natural unvoiced Russian fricatives:
    - 's' ([sːː]): crisp alveolar breeze/pump sound (5.2–11.5 kHz formants, zero vowel!)
    - 'sh' ([ʂːː]): warm Russian retroflex postalveolar 'ш-ш-ш' (1.9–4.8 kHz formants, zero vowel!)
    """
    rng = np.random.default_rng(101 if kind == "s" else 202)
    n = int(dur_s * SR_OUT)
    white = rng.standard_normal(n).astype(np.float64)
    if kind == "s":
        b1, a1 = sig.butter(4, [4800.0 / (SR_OUT / 2.0), 11500.0 / (SR_OUT / 2.0)], btype="bandpass")
        b2, a2 = sig.butter(2, [3200.0 / (SR_OUT / 2.0), 6500.0 / (SR_OUT / 2.0)], btype="bandpass")
        y = 0.78 * sig.lfilter(b1, a1, white) + 0.28 * sig.lfilter(b2, a2, white)
        peak_target = 0.52
    else:  # 'sh'
        b1, a1 = sig.butter(4, [1850.0 / (SR_OUT / 2.0), 4600.0 / (SR_OUT / 2.0)], btype="bandpass")
        b2, a2 = sig.butter(2, [4200.0 / (SR_OUT / 2.0), 7500.0 / (SR_OUT / 2.0)], btype="bandpass")
        y = 0.82 * sig.lfilter(b1, a1, white) + 0.22 * sig.lfilter(b2, a2, white)
        peak_target = 0.56

    env = np.ones(n, dtype=np.float64)
    na, nr = int(0.09 * SR_OUT), int(0.14 * SR_OUT)
    env[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 1.3
    env[-nr:] = np.cos(np.linspace(0, np.pi / 2, nr)) ** 1.3
    y = y * env
    y = y * (peak_target / (float(np.max(np.abs(y))) + 1e-8))
    return y.astype(np.float32)


def make_blend(f5: F5TTS, ref_file: str, ref_stressed: str, accentor, pre_consonant: np.ndarray, syl_phrase: str, pre_gain: float = 0.85) -> np.ndarray:
    wav, sr, _ = f5.infer(
        ref_file=ref_file,
        ref_text=ref_stressed,
        gen_text=syl_phrase,
        speed=0.92,
        nfe_step=32,
        cfg_strength=2.0,
    )
    y = librosa.resample(np.asarray(wav, dtype=np.float32).reshape(-1), orig_sr=sr, target_sr=SR_OUT)
    trimmed, _ = librosa.effects.trim(y, top_db=40, frame_length=1024, hop_length=256)
    if trimmed.size > int(0.2 * SR_OUT):
        y = trimmed
    y_m = master_voice(y, SR_OUT)

    pre = pre_consonant[:int(0.46 * SR_OUT)].copy() * pre_gain
    xf = int(0.05 * SR_OUT)
    fo = np.linspace(1.0, 0.0, xf, dtype=np.float32)
    fi = np.linspace(0.0, 1.0, xf, dtype=np.float32)
    merged = np.concatenate([pre[:-xf], pre[-xf:] * fo + y_m[:xf] * fi, y_m[xf:]])
    pad = np.zeros(int(0.04 * SR_OUT), dtype=np.float32)
    return np.concatenate([pad, merged, pad])


SPOKEN_LINES = {
    # Welcome & World intros
    "welcome": "Прив+ет, друж+ок! Выбир+ай волш+ебный сунд+ук +и открыв+ай замк+и сво+им г+олосом! . . .",
    "world_m": "М+ир М+ишки! Секр+етный зв+ук: сожм+и г+убки кр+епко +и погуд+и! . . .",
    "world_s": "Нов+ый ур+овень! Поду+ем к+ак ветер+ок +или нас+ос, улыбн+ись +и пот+яни т+ихонько: . . .",
    "world_sh": "Нов+ый ур+овень! Пошурш+им к+ак ос+енние л+истики +или зм+ейка: . . .",
    "world_mix": "С+упер-игр+а! Теп+ерь сл+оги вперем+ешку! Прочит+ай с+ам +и откр+ой вс+е сундук+и! . . .",

    # Action cues
    "govori": "+А н+у-ка гр+омко — говор+и! . . .",
    "try_self": "А теп+ерь прочит+ай с+ам! Гр+омко — говор+и! . . .",
    "oops_sneeze": "Апчх+и! +Ой, сунд+ук чихн+ул! Не говор+и назв+ания б+укв, а т+яни зв+ук пл+авно! Попр+обуй ещ+ё р+аз! . . .",

    # Syllable prize reveals (12 items!)
    "win_ma": "Ур+а, откр+ылся! Эт+о сл+адкая мал+ина! М+аа — мал+ина! . . .",
    "win_mu": "Молод+ец! Эт+о вес+ёлая кор+овка по+ёт: М+уу! . . .",
    "win_mo": "Кр+уто! Огр+омное мор+оженое! М+оо — мор+оженое! . . .",
    "win_my": "Зд+орово! М+аленькая м+ышка! М+ыы — м+ышка! . . .",

    "win_sa": "Блест+яще! В н+ебо лет+ит самол+ёт! С+аа — самол+ёт! . . .",
    "win_su": "Отл+ично! Пох+одная с+умка! С+уу — с+умка! . . .",
    "win_so": "Ух т+ы! Л+есная сов+а! С+оо — сов+а! . . .",
    "win_sy": "Вкусн+ятина! Ж+ёлтый с+ыр! С+ыы — с+ыр! . . .",

    "win_sha": "Пр+аздник! Воздушн+ый ш+арик! Ш+аа — ш+арик! . . .",
    "win_shu": "Тепл+о и м+ягко! Пуш+истая ш+уба! Ш+уу — ш+уба! . . .",
    "win_sho": "Ур+а! Сл+адкий шокол+ад! Ш+оо — шокол+ад! . . .",
    "win_shi": "Нашёл в лес+у! Ел+овая ш+ишка! Ш+ии — ш+ишка! . . .",

    # World victory!
    "victory_all": "Поб+еда! Вс+е сундук+и откр+ыты! Т+ы насто+ящий чемпи+он! Д+ай п+ять п+апе! . . .",
}


def main():
    accentor = load_accentor()
    ref_stressed = accentor(VET_RAW)
    ckpt = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base_v2/model_last_inference.safetensors")
    vocab = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base/vocab.txt")
    f5 = F5TTS(model="F5TTS_v1_Base", ckpt_file=ckpt, vocab_file=vocab, device="cuda")

    # 1. Pure isolated consonant sounds (ZERO 'эм', 'эс', 'ша'!)
    hum_m = build_psola_m(f5, str(VET_REF), ref_stressed, accentor, dur_s=0.86)
    fric_s = build_pure_fricative("s", dur_s=0.82)
    fric_sh = build_pure_fricative("sh", dur_s=0.82)

    pad = np.zeros(int(0.04 * SR_OUT), dtype=np.float32)
    save_ogg(OUT_DIR / "sound_m.ogg", np.concatenate([pad, hum_m, pad]))
    save_ogg(OUT_DIR / "sound_s.ogg", np.concatenate([pad, fric_s, pad]))
    save_ogg(OUT_DIR / "sound_sh.ogg", np.concatenate([pad, fric_sh, pad]))
    print("[ok] Pure consonant sounds: sound_m, sound_s, sound_sh")

    # 2. All 12 smooth fusion blends!
    blends = [
        ("blend_ma", hum_m, "ма+аа! М+аа! . . .", 0.88),
        ("blend_mu", hum_m, "м+ууу! М+уу! . . .", 0.88),
        ("blend_mo", hum_m, "мо+оо! М+оо! . . .", 0.88),
        ("blend_my", hum_m, "м+ыыы! М+ыы! . . .", 0.88),

        ("blend_sa", fric_s, "са+аа! С+аа! . . .", 0.55),
        ("blend_su", fric_s, "с+ууу! С+уу! . . .", 0.55),
        ("blend_so", fric_s, "со+оо! С+оо! . . .", 0.55),
        ("blend_sy", fric_s, "с+ыыы! С+ыы! . . .", 0.55),

        ("blend_sha", fric_sh, "ша+аа! Ш+аа! . . .", 0.58),
        ("blend_shu", fric_sh, "ш+ууу! Ш+уу! . . .", 0.58),
        ("blend_sho", fric_sh, "шо+оо! Ш+оо! . . .", 0.58),
        ("blend_shi", fric_sh, "ш+иии! Ш+ии! . . .", 0.58),
    ]
    for bname, pre_c, phrase, pg in blends:
        arr = make_blend(f5, str(VET_REF), ref_stressed, accentor, pre_c, phrase, pre_gain=pg)
        save_ogg(OUT_DIR / f"{bname}.ogg", arr)
        print(f"[ok] {bname}.ogg ({len(arr)/SR_OUT:.2f}s)", flush=True)

    # 3. All spoken Russian actor lines
    for key, stressed_txt in SPOKEN_LINES.items():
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
        y48 = librosa.resample(y, orig_sr=sr, target_sr=SR_OUT)
        y48 = master_voice(y48, SR_OUT)
        nf = int(0.015 * SR_OUT)
        y48[:nf] *= np.linspace(0.0, 1.0, nf, dtype=np.float32)
        y48[-nf:] *= np.linspace(1.0, 0.0, nf, dtype=np.float32)
        out = np.concatenate([pad, y48, pad])
        save_ogg(OUT_DIR / f"{key}.ogg", out)
        print(f"[ok] {key}.ogg ({len(out)/SR_OUT:.2f}s)", flush=True)

    # 4. Also convert SFX wavs into game/audio/sfx/*.ogg for instant web playback!
    sfx_src = ROOT / "assets" / "sfx"
    for wav_p in sfx_src.glob("*.wav"):
        if wav_p.stem == "bgm_loop":
            continue
        data, sr_s = sf.read(str(wav_p), dtype="float32")
        sf.write(str(SFX_DST / f"{wav_p.stem}.ogg"), data, sr_s, format="OGG", subtype="VORBIS")
    print("ALL GAME VOICES & SFX READY!", flush=True)


if __name__ == "__main__":
    main()
