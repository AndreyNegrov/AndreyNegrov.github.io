"""Re-render v5-heist-rain.jpg and v5-claire-*.jpg with exact bold Sean Phillips / Dispatch comic ink lines (without 'Wolf' literalism)."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "tools" / "art" / "gen.py"
OUT = ROOT / "v5" / "art"

BOLD_NOIR_STYLE = (
    "Stylized Western adult graphic novel illustration in the style of Dispatch and Sean Phillips spy noir comics. "
    "Bold expressive black comic ink outlines and sharp cross-hatched shadows, realistic adult Western facial structure, "
    "moody gouache cel-shading, cool rain-washed slate-blue dawn window light contrasted with warm amber bedside lamp glow. "
    "Not anime, not manga, not cartoon, not 3D CGI, zero text or letters anywhere."
)

CLAIRE_BASE = (
    "Single-person medium widescreen shot inside a modern corporate clinic suite on a rainy grey-blue dawn: "
    "raindrops streaking down slatted window glass on the left with misty dark pines outside, warm amber bedside lamp glow on the right. "
    "Standing slightly right of center facing the viewer directly is a sharp, perceptive 35-year-old American female doctor "
    "with chestnut hair in a loose low bun, expressive hazel eyes, bold black comic ink contour lines, wearing a crisp white doctor coat "
    "over a dark olive-charcoal silk shirt with a stethoscope, holding a dark glass tablet. "
)

JOBS = [
    (
        "v5-heist-rain.jpg",
        1344,
        768,
        845,
        "First-person suspenseful spy comic widescreen shot of a man's hand reaching over a brushed-steel bedside tray to tap an unlocked "
        "dark glass clinical tablet screen showing only an abstract thin cyan audio wave line; behind frosted glass clinic doors in the background, "
        "a doctor's dark silhouette walks away down a dimly lit corridor, cool rainy dawn light and warm modern bedside lamp. "
        + BOLD_NOIR_STYLE,
    ),
    (
        "v5-claire-calm.jpg",
        1344,
        768,
        404,
        CLAIRE_BASE + "Calm, composed, observant bedside expression with a subtle knowing half-smile. " + BOLD_NOIR_STYLE,
    ),
    (
        "v5-claire-warm.jpg",
        1344,
        768,
        404,
        CLAIRE_BASE + "Understated warm amused smile with perceptive eyes appreciating dry humor. " + BOLD_NOIR_STYLE,
    ),
    (
        "v5-claire-probe.jpg",
        1344,
        768,
        404,
        CLAIRE_BASE + "Glancing up from her dark tablet with one sharp inquisitive raised eyebrow and perceptive focus. " + BOLD_NOIR_STYLE,
    ),
    (
        "v5-claire-alert.jpg",
        1344,
        768,
        404,
        CLAIRE_BASE + "Serious, skeptical, razor-focused expression, eyebrows drawn together studying the patient after a pulse spike. " + BOLD_NOIR_STYLE,
    ),
]

for fname, w, h, seed, prompt in JOBS:
    print("Rendering", fname, "...", flush=True)
    subprocess.run([
        sys.executable, str(GEN), "--prompt", prompt,
        "--w", str(w), "--h", str(h), "--seed", str(seed),
        "--out", str(OUT / fname),
    ], check=True)
print("FIXED BOLD NOIR FRAMES READY")
