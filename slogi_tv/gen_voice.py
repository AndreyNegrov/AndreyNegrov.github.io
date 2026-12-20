"""Generate 100% native Russian fairy-tale male narrator lines + pure bilabial [m] phoneme & smooth blends."""
import os
from pathlib import Path
import librosa
import numpy as np
import scipy.signal as sig
import soundfile as sf
import torch

os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

from huggingface_hub import hf_hub_download
from silero_stress import load_accentor
from f5_tts.api import F5TTS

OUT_DIR = Path(__file__).resolve().parent / "assets" / "voice"
OUT_DIR.mkdir(parents=True, exist_ok=True)
SR_OUT = 48000


def biquad_peaking(sr: int, f0: float, gain_db: float, q: float = 1.0):
    A = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * np.pi * f0 / sr
    alpha = np.sin(w0) / (2.0 * q)
    b0 = 1.0 + alpha * A
    b1 = -2.0 * np.cos(w0)
    b2 = 1.0 - alpha * A
    a0 = 1.0 + alpha / A
    a1 = -2.0 * np.cos(w0)
    a2 = 1.0 - alpha / A
    return np.array([b0 / a0, b1 / a0, b2 / a0]), np.array([1.0, a1 / a0, a2 / a0])


def master_storyteller(arr: np.ndarray, sr: int) -> np.ndarray:
    """Warm, friendly fairy-tale TV broadcast voice mastering."""
    x = np.asarray(arr, dtype=np.float64).reshape(-1)
    if x.size < 64:
        return x.astype(np.float32)
    b, a = sig.butter(2, 65.0 / (sr / 2.0), btype="highpass")
    x = sig.lfilter(b, a, x)
    # Warm velvety chest resonance
    b, a = biquad_peaking(sr, 155.0, +2.6, q=0.9)
    x = sig.lfilter(b, a, x)
    # Remove muddiness
    b, a = biquad_peaking(sr, 360.0, -1.8, q=1.1)
    x = sig.lfilter(b, a, x)
    # Crisp Russian consonant clarity on TV speakers
    b, a = biquad_peaking(sr, 3200.0, +2.4, q=1.0)
    x = sig.lfilter(b, a, x)
    rms = float(np.sqrt(np.mean(x ** 2))) + 1e-8
    x = x * (0.18 / rms)
    x = np.tanh(x * 1.30) / np.tanh(1.30)
    peak = float(np.max(np.abs(x))) + 1e-8
    x = x * (0.88 / peak)
    return x.astype(np.float32)


def trim_and_master(wav: np.ndarray, sr_in: int) -> np.ndarray:
    y = np.asarray(wav, dtype=np.float32).reshape(-1)
    trimmed, _ = librosa.effects.trim(y, top_db=34, frame_length=1024, hop_length=256)
    if trimmed.size > int(sr_in * 0.15):
        y = trimmed
    if sr_in != SR_OUT:
        y = librosa.resample(y, orig_sr=sr_in, target_sr=SR_OUT)
    y = master_storyteller(y, SR_OUT)
    # Smooth 15ms fade-in/out to prevent clicks
    nf = int(0.015 * SR_OUT)
    if y.size > 2 * nf:
        y[:nf] *= np.linspace(0.0, 1.0, nf, dtype=np.float32)
        y[-nf:] *= np.linspace(1.0, 0.0, nf, dtype=np.float32)
    pad = np.zeros(int(0.04 * SR_OUT), dtype=np.float32)
    return np.concatenate([pad, y, pad])


def build_ref_wav() -> tuple[Path, str]:
    """Create a 7.2s crystal-clear native Russian storyteller reference WAV."""
    ref_path = OUT_DIR / "_storyteller_ref.wav"
    ref_raw_text = "Жил-был на солнечной полянке добрый пушистый медвежонок! Он очень любил сладкую малину и весёлые загадки!"
    if not ref_path.exists():
        silero_pt = Path.home() / ".cache" / "silero" / "v4_ru.pt"
        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        silero = torch.package.PackageImporter(str(silero_pt)).load_pickle("tts_models", "model")
        silero.to(device)
        ssml = (
            '<speak><prosody rate="96%">'
            'Жил-был на с+олнечной пол+янке д+обрый пуш+истый медвеж+онок! '
            'Он +очень люб+ил сл+адкую мал+ину и вес+ёлые заг+адки!'
            '</prosody></speak>'
        )
        with torch.inference_mode():
            w = silero.apply_tts(ssml_text=ssml, speaker="aidar", sample_rate=48000, put_accent=True, put_yo=True)
        arr = w.detach().cpu().numpy().astype(np.float32)
        trimmed, _ = librosa.effects.trim(arr, top_db=36)
        arr24 = librosa.resample(trimmed, orig_sr=48000, target_sr=24000)
        arr24 = arr24 * (0.88 / (float(np.max(np.abs(arr24))) + 1e-8))
        sf.write(str(ref_path), arr24, 24000, subtype="PCM_16")
        del silero
        torch.cuda.empty_cache()
        print(f"Built storyteller ref ({len(arr24)/24000:.2f}s)")
    return ref_path, ref_raw_text


def extract_pure_nasal_m(f5: F5TTS, ref_file: str, ref_txt: str, accentor) -> np.ndarray:
    """
    Extract a 100% pure closed-lip human nasal hum [mːː] from geminate 'амма' in the storyteller's voice,
    then extend it smoothly via crossfaded steady-state loop to ~0.82s (zero vowel, zero 'эм'/'мэ'/'мым').
    """
    wav, sr, _ = f5.infer(
        ref_file=ref_file,
        ref_text=ref_txt,
        gen_text=accentor("Спокойно: амма, амма."),
        speed=0.82,
        nfe_step=32,
        cfg_strength=2.0,
    )
    y = librosa.resample(np.asarray(wav, dtype=np.float32).reshape(-1), orig_sr=sr, target_sr=SR_OUT)
    # In 'амма', nasal [mː] has strong low-frequency fundamental (<450 Hz) and very low high-frequency vowel energy (800-2800 Hz)
    b_lo, a_lo = sig.butter(3, 420.0 / (SR_OUT / 2.0), btype="lowpass")
    b_hi, a_hi = sig.butter(3, [750.0 / (SR_OUT / 2.0), 2600.0 / (SR_OUT / 2.0)], btype="bandpass")
    e_lo = sig.lfilter(b_lo, a_lo, y) ** 2
    e_hi = sig.lfilter(b_hi, a_hi, y) ** 2

    hop = int(0.010 * SR_OUT)
    win = int(0.025 * SR_OUT)
    n_frames = (len(y) - win) // hop
    best_score = -1.0
    best_i = 0
    span = 8  # 80ms steady core
    for i in range(5, max(6, n_frames - span - 5)):
        lo_m = float(np.mean(e_lo[i * hop:(i + span) * hop]))
        hi_m = float(np.mean(e_hi[i * hop:(i + span) * hop])) + 1e-9
        if lo_m > 1e-4:
            ratio = lo_m / hi_m
            if ratio > best_score:
                best_score = ratio
                best_i = i

    core = y[best_i * hop:(best_i + span) * hop].copy()
    # Time-stretch core cleanly or crossfade-tile with gentle natural vibrato/envelope
    stretched = librosa.effects.time_stretch(core, rate=0.11)  # ~0.73s pure voiced nasal hum
    # Apply natural human breath envelope (soft attack, warm sustain, gentle release)
    n = len(stretched)
    env = np.ones(n, dtype=np.float32)
    na = int(0.08 * SR_OUT)
    nr = int(0.12 * SR_OUT)
    env[:na] = np.linspace(0.0, 1.0, na) ** 0.8
    env[-nr:] = np.linspace(1.0, 0.0, nr) ** 1.2
    hum = master_storyteller(stretched * env, SR_OUT)
    pad = np.zeros(int(0.05 * SR_OUT), dtype=np.float32)
    return np.concatenate([pad, hum, pad]), core


def build_smooth_syllable_blend(f5: F5TTS, ref_file: str, ref_txt: str, accentor, nasal_core: np.ndarray, syl_text: str) -> np.ndarray:
    """
    Generate clean single-M syllable + crisp repeat (e.g. 'мааа! МА!') and prepend a smooth stretched [mːː]
    crossfaded right into the natural 'мааа!' onset so the child hears continuous 'м-м-м-м -> а-а-а... МА!'.
    """
    wav, sr, _ = f5.infer(
        ref_file=ref_file,
        ref_text=ref_txt,
        gen_text=accentor(syl_text),
        speed=0.88,
        nfe_step=32,
        cfg_strength=2.0,
    )
    y = librosa.resample(np.asarray(wav, dtype=np.float32).reshape(-1), orig_sr=sr, target_sr=SR_OUT)
    y_trim, _ = librosa.effects.trim(y, top_db=32, frame_length=1024, hop_length=256)

    # Stretch nasal core to ~0.48s and crossfade smoothly (45ms) into the natural 'м' onset of y_trim!
    pre_m = librosa.effects.time_stretch(nasal_core, rate=0.17)  # ~0.47s
    na = int(0.06 * SR_OUT)
    pre_m[:na] *= np.linspace(0.0, 1.0, na, dtype=np.float32)
    # Match RMS between pre_m and first 60ms of y_trim
    rms_target = float(np.sqrt(np.mean(y_trim[:int(0.08 * SR_OUT)] ** 2))) + 1e-6
    rms_pre = float(np.sqrt(np.mean(pre_m ** 2))) + 1e-6
    pre_m = pre_m * (0.85 * rms_target / rms_pre)

    xf = int(0.045 * SR_OUT)
    fade_out = np.linspace(1.0, 0.0, xf, dtype=np.float32)
    fade_in = np.linspace(0.0, 1.0, xf, dtype=np.float32)
    blended = np.concatenate([
        pre_m[:-xf],
        pre_m[-xf:] * fade_out + y_trim[:xf] * fade_in,
        y_trim[xf:]
    ])
    blended = master_storyteller(blended, SR_OUT)
    pad = np.zeros(int(0.04 * SR_OUT), dtype=np.float32)
    return np.concatenate([pad, blended, pad])


LINES = [
    ("01_intro_a", "Привет, дружок! Давай поиграем! Наш Мишка проголодался, а все вкусняшки спрятаны в волшебных сундуках!", 0.96),
    ("01_intro_b", "Замки открываются только твоим голосом! Готов?", 0.95),

    ("02_r1_setup", "Первый сундук! Видишь синюю букву? Сожми губки крепко-крепко, как Мишка, и погуди длинно:", 0.95),
    # 02_r1_sound_m generated via pure nasal hum!
    ("02_r1_prompt", "А ну-ка вместе! Громко — говори!", 0.94),
    ("02_r1_win", "Ого, как здорово загудел! Первая звезда твоя!", 0.96),

    ("03_r2_setup", "Второй сундук! Побежала наша буква к певучей красной букве А! Тянем плавно:", 0.95),
    # 03_r2_blend_ma generated via smooth blend!
    ("03_r2_prompt", "Чтобы открыть сундук, скажи громко: МА! Говори!", 0.94),
    ("03_r2_win", "Ура, открылся! Там сладкая малина! Ма — малина!", 0.95),

    ("04_r3_setup", "Третий сундук! Теперь бежим к букве У! Соединяем:", 0.95),
    # 04_r3_blend_mu generated via smooth blend!
    ("04_r3_prompt", "Крикни сундуку громко: МУ! Говори!", 0.94),
    ("04_r3_win", "Молодец! Это весёлая коровка поёт тебе: мууу!", 0.95),

    ("05_r4_setup", "И главный, золотой сундук! Теперь прочитай сам! Соедини наш звук, и круглую букву О!", 0.94),
    ("05_r4_prompt", "Какой слог получился? Громко — говори!", 0.94),
    ("05_r4_win", "Правильно, МО! Огромное мороженое для Мишки! Ты настоящий чемпион! Дай пять папе!", 0.95),
]


def main():
    ref_path, ref_raw = build_ref_wav()
    accentor = load_accentor()
    ckpt = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base_v2/model_last_inference.safetensors")
    vocab = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base/vocab.txt")
    f5 = F5TTS(model="F5TTS_v1_Base", ckpt_file=ckpt, vocab_file=vocab, device="cuda")

    ref_stressed = accentor(ref_raw)

    # 1. Pure [mːː] phoneme and smooth blends MA, MU
    hum_m, nasal_core = extract_pure_nasal_m(f5, str(ref_path), ref_stressed, accentor)
    sf.write(str(OUT_DIR / "02_r1_sound_m.wav"), hum_m, SR_OUT, subtype="PCM_16")
    print(f"[ok] 02_r1_sound_m.wav ({len(hum_m)/SR_OUT:.2f}s)")

    blend_ma = build_smooth_syllable_blend(f5, str(ref_path), ref_stressed, accentor, nasal_core, "маааа! Ма!")
    sf.write(str(OUT_DIR / "03_r2_blend_ma.wav"), blend_ma, SR_OUT, subtype="PCM_16")
    print(f"[ok] 03_r2_blend_ma.wav ({len(blend_ma)/SR_OUT:.2f}s)")

    blend_mu = build_smooth_syllable_blend(f5, str(ref_path), ref_stressed, accentor, nasal_core, "муууу! Му!")
    sf.write(str(OUT_DIR / "04_r3_blend_mu.wav"), blend_mu, SR_OUT, subtype="PCM_16")
    print(f"[ok] 04_r3_blend_mu.wav ({len(blend_mu)/SR_OUT:.2f}s)")

    # 2. All spoken storyteller lines
    for name, txt, spd in LINES:
        out_f = OUT_DIR / f"{name}.wav"
        stressed = accentor(txt)
        # Ensure explicit stress on key short syllables if needed
        stressed = stressed.replace("МА!", "М+а!").replace("МУ!", "М+у!").replace("МО!", "М+о!")
        wav, sr, _ = f5.infer(
            ref_file=str(ref_path),
            ref_text=ref_stressed,
            gen_text=stressed,
            speed=spd,
            nfe_step=32,
            cfg_strength=2.0,
        )
        arr = trim_and_master(wav, sr)
        sf.write(str(out_f), arr, SR_OUT, subtype="PCM_16")
        print(f"[ok] {name}.wav ({len(arr)/SR_OUT:.2f}s) -> {stressed}", flush=True)


if __name__ == "__main__":
    main()
