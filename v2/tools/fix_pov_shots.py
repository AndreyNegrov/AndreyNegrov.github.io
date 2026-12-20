"""Refine cine-room-pov (no feet) and cine-claire-* (pure subjective camera lens, no over-the-shoulder foreground figure)."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "tools" / "art" / "gen.py"
OUT = ROOT / "v2" / "art"

CINE_STYLE = (
    "Photorealistic AAA interactive thriller cinematography in the style of Hitman World of Assassination, "
    "Detroit Become Human, and Apple TV Severance. Shot on 35mm anamorphic cinema lens, realistic adult human proportions "
    "and natural skin texture, dramatic volumetric lighting, high-contrast teal-slate shadows and warm morning light shafts, "
    "shallow depth of field, subtle film grain, not anime, not cartoon, zero text or letters or signs anywhere."
)

CLAIRE_SUBJECTIVE = (
    "Single-person medium widescreen cinematic shot inside a sleek high-end corporate medical suite "
    "with dark slate walls, warm walnut wood slats, and crisp morning sunlight slicing through horizontal blinds. "
    "Only ONE person in the entire frame: a sharp, attractive 36-year-old American female physician positioned slightly right of center, "
    "facing the camera directly and making eye contact with the camera lens. Natural chestnut-brown hair pulled back in a low modern twist, "
    "intelligent hazel-green eyes, wearing a tailored crisp white clinical coat over a dark charcoal silk blouse with a matte-steel stethoscope around her neck, "
    "holding a thin dark glass medical tablet. Unobstructed foreground, no other person in frame. "
)

JOBS = [
    (
        "cine-room-pov.jpg",
        1344,
        768,
        919,
        "Empty architectural widescreen interior shot looking across a sleek luxury corporate medical recovery suite at early morning, "
        "camera positioned at eye-level near the head of the room looking outward. Completely empty of people, no body parts, no feet, no bed in the center. "
        "Architectural dark slate-grey and warm walnut wood-slat walls, dramatic volumetric beams of morning sunlight cutting through horizontal window blinds. "
        "On the left: a dark leather designer armchair with a charcoal men's jacket draped over its armrest. "
        "Center-left: tall slatted glass window revealing a monumental futuristic circular glass corporate building in morning mist outside. "
        "Center-right: a frosted glass sliding clinic door glowing softly from corridor light behind it. "
        "Right foreground: a cantilevered brushed-steel arm holding a sleek dark glass clinical screen with a minimal glowing cyan pulse line. "
        + CINE_STYLE,
    ),
    (
        "cine-claire-calm.jpg",
        1344,
        768,
        972,
        CLAIRE_SUBJECTIVE
        + "Calm, attentive, composed professional expression with a subtle warm welcoming half-smile. "
        + CINE_STYLE,
    ),
    (
        "cine-claire-warm.jpg",
        1344,
        768,
        972,
        CLAIRE_SUBJECTIVE
        + "Genuinely disarmed subtle smile with amused crinkle around her eyes, appreciating a dry witty remark while staying professional. "
        + CINE_STYLE,
    ),
    (
        "cine-claire-probe.jpg",
        1344,
        768,
        972,
        CLAIRE_SUBJECTIVE
        + "Glancing up from the dark glass tablet in her hands with one sharp, perceptive raised eyebrow and a curious, probing expression. "
        + CINE_STYLE,
    ),
    (
        "cine-claire-alert.jpg",
        1344,
        768,
        972,
        CLAIRE_SUBJECTIVE
        + "Serious, guarded, razor-focused expression, eyes narrowed slightly as she studies the viewer closely after noticing a sudden heart-rate spike. "
        + CINE_STYLE,
    ),
]

for fname, w, h, seed, prompt in JOBS:
    print("Refining", fname, "...", flush=True)
    subprocess.run([
        sys.executable, str(GEN), "--prompt", prompt,
        "--w", str(w), "--h", str(h), "--seed", str(seed),
        "--out", str(OUT / fname),
    ], check=True)
