"""Render full-screen rain-washed dawn graphic-novel frames for Iney v5 (same praised ink style, slightly more melancholic rainy dawn mood)."""
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "tools" / "art" / "gen.py"
V4_ART = ROOT / "v4" / "art"
OUT = ROOT / "v5" / "art"
OUT.mkdir(parents=True, exist_ok=True)

COPY_FROM_V4 = [
    "v4-menu-bg.jpg",
    "v4-alex-id.jpg",
    "v4-basement-photo.jpg",
    "gn-vance.jpg",
]

RAIN_GN_STYLE = (
    "Stylized Western adult graphic novel illustration in the style of Telltale The Wolf Among Us, Dispatch, "
    "and Sean Phillips spy noir comics. Bold expressive black comic ink outlines and cross-hatching, "
    "realistic adult Western proportions, moody gouache cel-shading, cool rain-washed slate-blue dawn light through "
    "rain-streaked window glass contrasted with soft warm amber bedside lamp glow. "
    "Quiet atmospheric melancholy, not horror, not anime, not manga, not 3D CGI, zero text or letters anywhere."
)

CLAIRE_RAIN_BASE = (
    "Cinematic full-bleed widescreen medium shot inside a quiet modern corporate clinic room on a rainy grey-blue morning: "
    "raindrops streaking down a tall slatted glass window on the left with misty dark pines outside, soft warm amber bedside lamp light "
    "catching the right edge. Standing slightly right of center facing the viewer at eye level is a perceptive 35-year-old American female doctor "
    "with chestnut hair in a loose low bun, expressive hazel eyes, wearing a white doctor coat over a dark slate-olive shirt with a stethoscope, "
    "holding a dark glass tablet. Plenty of atmospheric breathing room around her. "
)

JOBS = [
    (
        "v5-room-rain.jpg",
        1344,
        768,
        812,
        "Cinematic widescreen eye-level interior shot of a quiet modern corporate clinic room on a cool rainy morning, completely empty of people: "
        "on the left, a tall window covered in rain droplets overlooking misty dark pine trees and a distant glass tower in grey dawn rain; "
        "soft warm amber bedside lamp glow illuminating a dark leather armchair with a black leather jacket draped over it; "
        "on the right, frosted glass corridor doors and a sleek dark clinical monitor on a brushed metal arm showing a thin cyan pulse line. "
        + RAIN_GN_STYLE,
    ),
    (
        "v5-heist-rain.jpg",
        1344,
        768,
        829,
        "First-person atmospheric spy comic widescreen shot of a man's hand reaching toward an unlocked dark glass clinical tablet on a bedside swing-arm "
        "in cool rainy dawn window light and warm amber lamp glow; behind frosted glass doors in the background, a doctor's silhouette walks away "
        "down a softly lit corridor. "
        + RAIN_GN_STYLE,
    ),
    (
        "v5-claire-calm.jpg",
        1344,
        768,
        804,
        CLAIRE_RAIN_BASE
        + "Calm, observant, gently sympathetic expression, quiet morning bedside manner. "
        + RAIN_GN_STYLE,
    ),
    (
        "v5-claire-warm.jpg",
        1344,
        768,
        804,
        CLAIRE_RAIN_BASE
        + "Subtle understated warm smile with perceptive eyes, appreciating a calm dry answer. "
        + RAIN_GN_STYLE,
    ),
    (
        "v5-claire-probe.jpg",
        1344,
        768,
        804,
        CLAIRE_RAIN_BASE
        + "Glancing up from her dark tablet with one slightly raised inquisitive eyebrow, attentive and thoughtful. "
        + RAIN_GN_STYLE,
    ),
    (
        "v5-claire-alert.jpg",
        1344,
        768,
        804,
        CLAIRE_RAIN_BASE
        + "Guarded, serious, sharply focused expression, brows drawn slightly together noticing an inconsistency or pulse spike. "
        + RAIN_GN_STYLE,
    ),
]


def main():
    for f in COPY_FROM_V4:
        src = V4_ART / f
        if src.exists():
            shutil.copy2(src, OUT / f)
            print("Copied", f)

    for fname, w, h, seed, prompt in JOBS:
        print("Rendering", fname, "...", flush=True)
        subprocess.run([
            sys.executable, str(GEN),
            "--prompt", prompt,
            "--w", str(w), "--h", str(h), "--seed", str(seed),
            "--out", str(OUT / fname),
        ], check=True)
    print("ALL V5 RAINY-DAWN ART READY")


if __name__ == "__main__":
    main()
