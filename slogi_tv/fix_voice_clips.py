"""Fix vowel-reduction on short syllables (МА/МУ/МО -> Маа/Муу/Моо) and build PSOLA zero-artifact pure [mːː] hum & blends."""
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
from gen_voice import OUT_DIR, SR_OUT, master_storyteller, trim_and_master

REF_PATH = OUT_DIR / "_storyteller_ref.wav"
REF_RAW = "Жил-был на солнечной полянке добрый пушистый медвежонок! Он очень любил сладкую малину и весёлые загадки!"


def extract_psola_nasal_hum(f5: F5TTS, ref_file: str, ref_stressed: str, accentor, dur_s: float = 0.88) -> np.ndarray:
    """
    Extract exact pitch-aligned voiced nasal [m] cycles from the narrator saying 'мама'
    and synthesize a smooth, expressive, 100% natural closed-lip 'м-м-м-м' hum via overlap-add
    with gentle natural pitch inflection (zero phase-vocoder artifacts, zero vowel!).
    """
    wav, sr, _ = f5.infer(
        ref_file=ref_file,
        ref_text=ref_stressed,
        gen_text=accentor("Мама, мама."),
        speed=0.85,
        nfe_step=32,
        cfg_strength=2.0,
    )
    y = librosa.resample(np.asarray(wav, dtype=np.float32).reshape(-1), orig_sr=sr, target_sr=SR_OUT)

    # Lowpass below 300 Hz to detect clean fundamental pitch cycles inside nasal [m]
    b_f0, a_f0 = sig.butter(2, [80.0 / (SR_OUT / 2.0), 260.0 / (SR_OUT / 2.0)], btype="bandpass")
    b_hi, a_hi = sig.butter(3, [850.0 / (SR_OUT / 2.0), 2800.0 / (SR_OUT / 2.0)], btype="bandpass")
    y_f0 = sig.filtfilt(b_f0, a_f0, y)
    y_hi = sig.filtfilt(b_hi, a_hi, y)

    # Find 45ms window with strongest nasal fundamental vs oral vowel energy
    win = int(0.045 * SR_OUT)
    hop = int(0.005 * SR_OUT)
    best_score = -1.0
    best_pos = 0
    for pos in range(int(0.05 * SR_OUT), len(y) - win - int(0.05 * SR_OUT), hop):
        e_lo = float(np.mean(y_f0[pos:pos + win] ** 2))
        e_hi = float(np.mean(y_hi[pos:pos + win] ** 2)) + 1e-9
        if e_lo > 2e-4:
            sc = e_lo / e_hi
            if sc > best_score:
                best_score = sc
                best_pos = pos

    # Find positive-going zero crossings of y_f0 around best_pos to extract one clean 2-cycle grain
    seg_f0 = y_f0[best_pos:best_pos + win]
    zc = np.where((seg_f0[:-1] <= 0) & (seg_f0[1:] > 0))[0] + best_pos
    if len(zc) >= 4:
        g0, g1 = zc[0], zc[3]  # 3 exact pitch periods (~24ms)
        period = (g1 - g0) / 3.0
    else:
        period = SR_OUT / 120.0
        g0, g1 = best_pos, best_pos + int(3 * period)

    grain = y[g0:g1].copy()
    # Gentle low-pass above 3400 Hz so closed-lip hum is silky warm
    b_lp, a_lp = sig.butter(3, 3200.0 / (SR_OUT / 2.0), btype="lowpass")
    grain = sig.filtfilt(b_lp, a_lp, grain).astype(np.float32)

    # PSOLA synthesis: Hann-windowed 2-period grains placed along a warm human pitch contour!
    g_len = len(grain)
    win_hann = np.hanning(g_len).astype(np.float32)
    grain_w = grain * win_hann

    n_out = int(dur_s * SR_OUT)
    out = np.zeros(n_out + g_len * 2, dtype=np.float32)
    pos_f = 0.0
    rng = np.random.default_rng(42)
    while int(pos_f) + g_len < len(out):
        u = pos_f / n_out
        # Friendly storyteller humming inflection: rises gently in the middle, settles warmly
        pitch_mult = 1.0 + 0.09 * np.sin(u * np.pi) + rng.normal(0.0, 0.004)
        step = (period * 1.5) / pitch_mult  # 50% overlap of 3-period Hann grain = constant amplitude!
        idx = int(round(pos_f))
        out[idx:idx + g_len] += grain_w
        pos_f += step

    out = out[:n_out]
    # Natural breath attack & release envelope
    env = np.ones(n_out, dtype=np.float32)
    na = int(0.07 * SR_OUT)
    nr = int(0.11 * SR_OUT)
    env[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 1.2
    env[-nr:] = np.cos(np.linspace(0, np.pi / 2, nr)) ** 1.2
    out = master_storyteller(out * env, SR_OUT)
    return out


def make_smooth_blend(f5: F5TTS, ref_file: str, ref_stressed: str, accentor, hum_full: np.ndarray, vowel_phrase: str) -> np.ndarray:
    """Crossfade 0.52s of warm PSOLA closed-lip [mːː] smoothly into full open 'Маа! Маа!' / 'Муу! Муу!'."""
    wav, sr, _ = f5.infer(
        ref_file=ref_file,
        ref_text=ref_stressed,
        gen_text=accentor(vowel_phrase),
        speed=0.88,
        nfe_step=32,
        cfg_strength=2.0,
    )
    y = librosa.resample(np.asarray(wav, dtype=np.float32).reshape(-1), orig_sr=sr, target_sr=SR_OUT)
    y_trim, _ = librosa.effects.trim(y, top_db=32, frame_length=1024, hop_length=256)
    y_m = master_storyteller(y_trim, SR_OUT)

    pre_len = int(0.52 * SR_OUT)
    pre_m = hum_full[:pre_len].copy() * 0.92
    xf = int(0.055 * SR_OUT)
    fo = np.linspace(1.0, 0.0, xf, dtype=np.float32)
    fi = np.linspace(0.0, 1.0, xf, dtype=np.float32)
    merged = np.concatenate([
        pre_m[:-xf],
        pre_m[-xf:] * fo + y_m[:xf] * fi,
        y_m[xf:],
    ])
    pad = np.zeros(int(0.04 * SR_OUT), dtype=np.float32)
    return np.concatenate([pad, merged, pad])


def main():
    accentor = load_accentor()
    ref_stressed = accentor(REF_RAW)
    ckpt = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base_v2/model_last_inference.safetensors")
    vocab = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base/vocab.txt")
    f5 = F5TTS(model="F5TTS_v1_Base", ckpt_file=ckpt, vocab_file=vocab, device="cuda")

    # 1. Pure PSOLA [mːː] hum (0.88s)
    hum = extract_psola_nasal_hum(f5, str(REF_PATH), ref_stressed, accentor, dur_s=0.88)
    pad = np.zeros(int(0.04 * SR_OUT), dtype=np.float32)
    sf.write(str(OUT_DIR / "02_r1_sound_m.wav"), np.concatenate([pad, hum, pad]), SR_OUT, subtype="PCM_16")
    print("[fixed] 02_r1_sound_m.wav")

    # 2. Smooth blends: м-м-м-м -> а-а-а! МА!  &  м-м-м-м -> у-у-у! МУ!
    bl_ma = make_smooth_blend(f5, str(REF_PATH), ref_stressed, accentor, hum, "маааа! Маа!")
    sf.write(str(OUT_DIR / "03_r2_blend_ma.wav"), bl_ma, SR_OUT, subtype="PCM_16")
    print("[fixed] 03_r2_blend_ma.wav")

    bl_mu = make_smooth_blend(f5, str(REF_PATH), ref_stressed, accentor, hum, "муууу! Муу!")
    sf.write(str(OUT_DIR / "04_r3_blend_mu.wav"), bl_mu, SR_OUT, subtype="PCM_16")
    print("[fixed] 04_r3_blend_mu.wav")

    # 3. Fix prompts/wins where short syllable had unstressed vowel reduction -> explicit stressed doubled vowel!
    fixes = [
        ("03_r2_prompt", "Чт+обы откр+ыть сунд+ук, скаж+и гр+омко: М+аа! Говор+и!", 0.94),
        ("03_r2_win", "Ур+а, откр+ылся! Т+ам сл+адкая мал+ина! М+аа, мал+ина!", 0.95),
        ("04_r3_prompt", "Кр+икни сундук+у гр+омко: М+уу! Говор+и!", 0.94),
        ("05_r4_win", "Пр+авильно, М+оо! Огр+омное мор+оженое дл+я М+ишки! Т+ы насто+ящий чемпи+он! Д+ай п+ять п+апе!", 0.95),
    ]
    for name, stressed_txt, spd in fixes:
        wav, sr, _ = f5.infer(
            ref_file=str(REF_PATH),
            ref_text=ref_stressed,
            gen_text=stressed_txt,
            speed=spd,
            nfe_step=32,
            cfg_strength=2.0,
        )
        arr = trim_and_master(wav, sr)
        sf.write(str(OUT_DIR / f"{name}.wav"), arr, SR_OUT, subtype="PCM_16")
        print(f"[fixed] {name}.wav ({len(arr)/SR_OUT:.2f}s)")


if __name__ == "__main__":
    main()
