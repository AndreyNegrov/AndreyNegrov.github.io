"""Regenerate Maya (4 emotions) & Alex portrait in strict 2D cel-shaded anime/thriller linework matching Vance & backgrounds."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "tools" / "art" / "gen.py"
OUT = ROOT / "v2" / "art"

TWO_D = (
    "Hand-drawn 2D cel-shaded animation character illustration with crisp thin dark ink linework and clean cel shading, "
    "modern anime cinema aesthetic matching Makoto Shinkai and Invincible 2D animation, flat painted cel shadows, "
    "not 3D, not CGI, zero text or letters anywhere."
)

MAYA_BASE = (
    "Waist-up 2D animated character portrait centered in frame. A charismatic thirty-one-year-old Asian-American female physician "
    "with expressive dark brown eyes, sleek shoulder-length dark hair tucked behind one ear, wearing a tailored crisp white doctor coat "
    "over a warm terracotta silk blouse with a sleek stethoscope around her neck, inside a sun-drenched golden-morning glass clinic room with warm light shafts. "
)

JOBS = [
    (
        "maya-warm.jpg", 896, 1024, 731,
        MAYA_BASE + "Holding a thin blank glass tablet at her side, warm welcoming confident smile, looking directly at the viewer. " + TWO_D,
    ),
    (
        "maya-amused.jpg", 896, 1024, 731,
        MAYA_BASE + "Holding a thin blank glass tablet at her side, genuinely amused bright laugh and charming playful smile with sparkling eyes, looking directly at the viewer. " + TWO_D,
    ),
    (
        "maya-curious.jpg", 896, 1024, 731,
        MAYA_BASE + "Glancing up from a thin blank glass tablet with one intrigued raised eyebrow and a sharp curious half-smile, looking directly at the viewer. " + TWO_D,
    ),
    (
        "maya-sus.jpg", 896, 1024, 731,
        MAYA_BASE + "Arms lightly folded holding a thin blank glass tablet, narrowed observant skeptical eyes and serious composed expression studying the viewer closely. " + TWO_D,
    ),
    (
        "alex-hero.jpg", 768, 768, 814,
        "Head-and-shoulders 2D animated character portrait centered in frame. A handsome charismatic thirty-two-year-old undercover spy hero "
        "with slightly tousled dark brown hair, sharp intelligent green-hazel eyes, clean face with no headgear, wearing a fitted dark navy henley shirt "
        "under a dark espresso leather jacket collar, confident wry half-smirk bathed in warm golden morning window sunlight. " + TWO_D,
    ),
]

for fname, w, h, seed, prompt in JOBS:
    subprocess.run([
        sys.executable, str(GEN), "--prompt", prompt,
        "--w", str(w), "--h", str(h), "--seed", str(seed),
        "--out", str(OUT / fname),
    ], check=True)
