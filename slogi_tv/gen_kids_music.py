"""Free ComfyUI VRAM, generate 3 catchy upbeat stereo kids melodies via MusicGen, and encode to OGG."""
import json
import os
import subprocess
import time
import urllib.request
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
from transformers import AutoProcessor, MusicgenForConditionalGeneration

os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

FFMPEG_EXE = Path(r"C:\Users\maste\.gemini\antigravity\brain\559eb075-987f-43d2-8818-a30988413caf\scratch\bin\ffmpeg.exe")
MODEL_ID = "facebook/musicgen-stereo-medium"
OUT_DIR = Path(__file__).resolve().parent / "game" / "audio" / "music"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# 1. Free ComfyUI VRAM so all 16 GB is available for MusicGen + F5-TTS!
try:
    req = urllib.request.Request(
        "http://127.0.0.1:8188/free",
        data=json.dumps({"unload_models": True, "free_memory": True}).encode(),
        headers={"Content-Type": "application/json"},
    )
    urllib.request.urlopen(req, timeout=5).read()
    time.sleep(1.5)
    print("Freed ComfyUI VRAM!", flush=True)
except Exception as e:
    print("ComfyUI free note:", e, flush=True)

TRACKS = [
    (
        "melody_1_parovozik.ogg", 101,
        "Super catchy upbeat happy children cartoon instrumental song, bright xylophone and marimba lead melody, "
        "cheerful ukulele strumming, bouncy tuba and acoustic bass, fun handclaps and tambourine rhythm, "
        "126 BPM major key, joyful sunny kindergarten game music, clean studio stereo mix, no vocals"
    ),
    (
        "melody_2_polyanka.ogg", 202,
        "Playful energetic cartoon adventure kids game soundtrack, bouncy pizzicato strings, bright glockenspiel "
        "and cheerful flute hook, groovy upbeat acoustic drums, warm major chords, Pixar and Disney Junior style "
        "happy background music, 122 BPM clean studio stereo mix, no vocals"
    ),
    (
        "melody_3_tanec.ogg", 303,
        "Fun bouncy kids dance pop instrumental, bright kalimba and toy piano catchy hook, groovy happy bassline, "
        "crisp upbeat claps and light percussion, joyful uplifting major key cartoon party melody, 128 BPM studio stereo, no vocals"
    ),
]


def make_seamless_loop(stereo: np.ndarray, sr: int, xfade_s: float = 2.0) -> np.ndarray:
    n = stereo.shape[1]
    xf = min(int(xfade_s * sr), n // 4)
    t = np.linspace(0.0, np.pi * 0.5, xf, dtype=np.float32)
    fade_in = np.sin(t)[None, :]
    fade_out = np.cos(t)[None, :]
    body = stereo[:, :n - xf].copy()
    tail = stereo[:, n - xf:]
    body[:, :xf] = body[:, :xf] * fade_in + tail * fade_out
    return body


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
        if out_p.exists() and out_p.stat().st_size > 30_000:
            print(f"[skip] {fname}")
            continue
        t1 = time.time()
        torch.manual_seed(seed)
        inputs = processor(text=[prompt], padding=True, return_tensors="pt").to("cuda")
        with torch.no_grad():
            audio = model.generate(**inputs, do_sample=True, guidance_scale=3.3, max_new_tokens=1150)
        arr = audio.detach().float().cpu().numpy()
        if arr.ndim == 3 and arr.shape[0] == 2 and arr.shape[1] == 1:
            stereo = np.stack([arr[0, 0], arr[1, 0]], axis=0)
        elif arr.ndim == 3 and arr.shape[1] == 2:
            stereo = arr[0]
        else:
            mono = arr.reshape(-1)
            stereo = np.stack([mono, mono], axis=0)
        looped = make_seamless_loop(stereo, sr, xfade_s=1.8)
        peak = float(np.max(np.abs(looped))) + 1e-8
        norm = np.clip(looped * (0.88 / peak), -1.0, 1.0).T
        tmp_wav = OUT_DIR / "_tmp_music.wav"
        sf.write(str(tmp_wav), norm, sr, subtype="PCM_16")
        subprocess.check_call([
            str(FFMPEG_EXE), "-y", "-loglevel", "error",
            "-i", str(tmp_wav), "-ar", "44100", "-c:a", "libvorbis", "-q:a", "5", str(out_p)
        ])
        tmp_wav.unlink(missing_ok=True)
        print(f"[ok] {fname} ({norm.shape[0]/sr:.1f}s) in {time.time() - t1:.1f}s", flush=True)


if __name__ == "__main__":
    main()
