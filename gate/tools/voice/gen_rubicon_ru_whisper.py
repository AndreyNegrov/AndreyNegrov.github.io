"""Генерирует русскую шёпотную запись сна Алекса через Qwen3-TTS VoiceDesign."""
import json
import os
from pathlib import Path

os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "audio" / "rubicon"
MANIFEST_PATH = OUT_DIR / "manifest.json"
LINE = "Модем внизу... не буди лихо... продержаться до пятницы..."
INSTRUCT = (
    "A 34-year-old Russian male voice speaking in a quiet, drowsy, half-asleep whisper under light hospital sedation. "
    "Low breathy intimate tone, slow sleepy pacing, soft urgent murmur, natural native Russian pronunciation."
)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    vd = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cuda:0", dtype=torch.bfloat16)
    wavs, sr = vd.generate_voice_design(text=LINE, language="Russian", instruct=INSTRUCT)
    arr = np.asarray(wavs[0], dtype=np.float32).reshape(-1)
    peak = float(np.max(np.abs(arr)))
    if peak > 1e-6:
        arr = arr * (0.82 / peak)
    fpath = OUT_DIR / "alex_ru_whisper.ogg"
    sf.write(str(fpath), arr, sr, format="OGG", subtype="VORBIS")
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {}
    manifest["alex_ru|" + LINE.lower()] = "audio/rubicon/alex_ru_whisper.ogg"
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved {fpath} ({len(arr)/sr:.2f}s)", flush=True)


if __name__ == "__main__":
    main()
