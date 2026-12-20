"""Synthesize remaining 9 alex_en voice lines cleanly and verify entire v4 media bundle."""
import asyncio
import hashlib
import io
import json
import re
from pathlib import Path

import edge_tts
import numpy as np
import soundfile as sf
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
VOICES_DIR = ROOT / "audio" / "voices"
MF_PATH = VOICES_DIR / "manifest.json"

LINES = [
    "My name is Alex Frost.",
    "I was born in Columbus, Ohio.",
    "I lead Project Aurora in AI security.",
    "I clocked out at eight PM with Kevin.",
    "I took two semesters at Ohio State and love old Cold War movies.",
    "Blind spot in Sector B.",
    "I'm alright, doc — just a mild headache.",
    "Still in one piece — my vision is clear.",
    "Alex Frost. I lead Project Aurora in AI security. Born in Columbus, Ohio.",
    "I clocked out at eight PM with Kevin. Couldn't sleep, so I went for a night drive.",
    "Hospitals just make me jumpy — I took two semesters at Ohio State and love old Cold War movies.",
    "Wait, doc — my throat is completely dry. Could you grab me some cold water from the hall?",
    "One second, doc — my head is throbbing. Could you grab me some cold water from the hall?",
    "Understood, Arthur — I'm walking out to your car right now.",
]


def nk(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip().lower()


async def main():
    mf = json.loads(MF_PATH.read_text(encoding="utf-8"))
    for ln in LINES:
        key = f"alex_en|{nk(ln)}"
        if key in mf:
            continue
        comm = edge_tts.Communicate(ln.replace("—", ", "), "en-US-GuyNeural")
        mp3_bytes = b""
        async for ch in comm.stream():
            if ch["type"] == "audio":
                mp3_bytes += ch["data"]
        arr, sr = sf.read(io.BytesIO(mp3_bytes), dtype="float32")
        if arr.ndim > 1:
            arr = arr.mean(axis=1)
        peak = float(np.max(np.abs(arr)))
        if peak > 1e-6:
            arr = arr * (0.80 / peak)
        h = hashlib.sha1(key.encode("utf-8")).hexdigest()[:10]
        fname = f"alex_en-{h}.ogg"
        data = np.ascontiguousarray(arr, dtype=np.float32)
        with sf.SoundFile(str(VOICES_DIR / fname), mode="w", samplerate=sr, channels=1, format="OGG", subtype="VORBIS") as f:
            for i in range(0, len(data), 4096):
                f.write(data[i:i + 4096])
        mf[key] = f"audio/voices/{fname}"
        mf[nk(ln)] = f"audio/voices/{fname}"
        print(f"Saved {fname} ({len(arr)/sr:.1f}s)")

    MF_PATH.write_text(json.dumps(mf, ensure_ascii=False, indent=2), encoding="utf-8")

    # Verify all 10 images, 3 music tracks, and all voice files in manifest
    imgs = [
        "art/v4-menu-bg.jpg", "art/v4-alex-id.jpg", "art/v4-basement-photo.jpg",
        "art/gn-room-pov.jpg", "art/gn-heist-pad.jpg",
        "art/gn-claire-calm.jpg", "art/gn-claire-warm.jpg",
        "art/gn-claire-probe.jpg", "art/gn-claire-alert.jpg", "art/gn-vance.jpg",
    ]
    for rel in imgs:
        p = ROOT / rel
        assert p.is_file() and p.stat().st_size > 15000, f"Missing/small image {rel}"
        Image.open(p).verify()

    for tr in ["audio/caper-menu.ogg", "audio/caper-room.ogg", "audio/caper-heist.ogg"]:
        p = ROOT / tr
        assert sf.info(str(p)).duration > 10.0, f"Short music {tr}"

    for k, rel in mf.items():
        vp = ROOT / rel
        assert vp.is_file() and vp.stat().st_size > 1200, f"Missing voice {k}: {rel}"

    print(f"VERIFIED V4 BUNDLE: {len(imgs)} images, 3 music tracks, {len(mf)} manifest keys!")


if __name__ == "__main__":
    asyncio.run(main())
