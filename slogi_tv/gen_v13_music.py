"""Generate 2 high-energy kids dance party bangers via MusicGen Stereo (melody_4_disco_banger.ogg & melody_5_boogie_drive.ogg)."""
import os
import subprocess
import time
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
import torch
from transformers import AutoProcessor, MusicgenForConditionalGeneration

os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

FFMPEG_EXE = Path(r"C:\Users\maste\.gemini\antigravity\brain\559eb075-987f-43d2-8818-a30988413caf\scratch\bin\ffmpeg.exe")
MODEL_ID = "facebook/musicgen-stereo-medium"
OUT_DIR = Path(__file__).resolve().parent / "game" / "audio" / "music"
OUT_DIR.mkdir(parents=True, exist_ok=True)

TRACKS = [
    (
        "melody_4_disco_banger.ogg", 404,
        "High-energy kids disco party dance banger instrumental, 134 BPM, super catchy bright synth brass melody hook, "
        "groovy bouncy electro funk bassline, crisp four-on-the-floor disco kick drum and energetic party handclaps, "
        "Gummy Bear and Pixar animated movie dance party finale vibe, joyful major key, loud punchy studio stereo mix, no vocals"
    ),
    (
        "melody_5_boogie_drive.ogg", 505,
        "Super fun energetic cartoon rock-and-roll boogie ska party instrumental, 138 BPM, punchy cheerful brass trumpets "
        "and bright synth lead riff, groovy walking bassline, happy rhythmic guitar, driving party drums and tambourine, "
        "Madagascar cartoon dance party energy, uplifting major key, loud clean studio stereo master, no vocals"
    ),
]


def make_seamless_loop(stereo: np.ndarray, sr: int, xfade_s: float = 1.8) -> np.ndarray:
    n = stereo.shape[1]
    xf = min(int(xfade_s * sr), n // 4)
    t = np.linspace(0.0, np.pi * 0.5, xf, dtype=np.float32)
    fade_in = np.sin(t)[None, :]
    fade_out = np.cos(t)[None, :]
    body = stereo[:, :n - xf].copy()
    tail = stereo[:, n - xf:]
    body[:, :xf] = body[:, :xf] * fade_in + tail * fade_out
    return body


def master_party_stereo(stereo: np.ndarray) -> np.ndarray:
    rms = float(np.sqrt(np.mean(stereo ** 2))) + 1e-8
    x = stereo * (0.24 / rms)
    x = np.tanh(x * 1.35) / np.tanh(1.35)
    peak = float(np.max(np.abs(x))) + 1e-8
    return np.clip(x * (0.94 / peak), -1.0, 1.0).astype(np.float32)


def main():
    t0 = time.time()
    print(f"Loading {MODEL_ID} on CUDA...", flush=True)
    processor = AutoProcessor.from_pretrained(MODEL_ID)
    model = MusicgenForConditionalGeneration.from_pretrained(MODEL_ID, torch_dtype=torch.float16).to("cuda")
    model.eval()
    sr = model.config.audio_encoder.sampling_rate
    print(f"MusicGen ready in {time.time() - t0:.1f}s (sr={sr})", flush=True)

    for fname, seed, prompt in TRACKS:
        out_p = OUT_DIR / fname
        if out_p.exists() and out_p.stat().st_size > 40_000:
            print(f"[skip] {fname}")
            continue
        t1 = time.time()
        torch.manual_seed(seed)
        inputs = processor(text=[prompt], padding=True, return_tensors="pt").to("cuda")
        with torch.no_grad():
            audio = model.generate(**inputs, do_sample=True, guidance_scale=3.5, max_new_tokens=1180)
        arr = audio.detach().float().cpu().numpy()
        if arr.ndim == 3 and arr.shape[0] == 2 and arr.shape[1] == 1:
            stereo = np.stack([arr[0, 0], arr[1, 0]], axis=0)
        elif arr.ndim == 3 and arr.shape[1] == 2:
            stereo = arr[0]
        else:
            mono = arr.reshape(-1)
            stereo = np.stack([mono, mono], axis=0)

        looped = master_party_stereo(make_seamless_loop(stereo, sr, xfade_s=1.8))
        if FFMPEG_EXE.exists():
            tmp_wav = OUT_DIR / "_tmp_party.wav"
            sf.write(str(tmp_wav), looped.T, sr, subtype="PCM_16")
            subprocess.check_call([
                str(FFMPEG_EXE), "-y", "-loglevel", "error",
                "-i", str(tmp_wav), "-ar", "44100", "-c:a", "libvorbis", "-q:a", "6", str(out_p)
            ])
            tmp_wav.unlink(missing_ok=True)
        else:
            s44 = np.stack([
                librosa.resample(looped[0], orig_sr=sr, target_sr=44100),
                librosa.resample(looped[1], orig_sr=sr, target_sr=44100),
            ], axis=1)
            sf.write(str(out_p), s44, 44100, format="OGG", subtype="VORBIS")
        print(f"[ok] {fname} ({looped.shape[1]/sr:.1f}s) in {time.time() - t1:.1f}s", flush=True)

    print("ALL V13 DANCE BANGERS READY!", flush=True)


if __name__ == "__main__":
    main()
