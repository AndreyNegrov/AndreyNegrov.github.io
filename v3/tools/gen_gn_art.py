"""Render the remaining 8 Western Adult Graphic-Novel scenes for Iney v3 (matching gn-menu.jpg and gn-claire-calm.jpg)."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "tools" / "art" / "gen.py"
OUT = ROOT / "v3" / "art"
OUT.mkdir(parents=True, exist_ok=True)

GN_STYLE = (
    "Stylized Western adult graphic novel illustration in the style of Telltale The Wolf Among Us, Dispatch, Archer, "
    "and Sean Phillips spy comics. Bold expressive black comic ink outlines and shadow hatching, realistic adult Western proportions, "
    "rich stylized gouache cel-shading, warm golden-amber morning sunbeams contrasting with deep slate-teal shadows. "
    "Not anime, not manga, not 3D CGI, not photograph, zero text or letters anywhere."
)

CLAIRE_BASE = (
    "Single-person medium widescreen shot inside a stylish modern corporate clinic suite with warm morning sunbeams slicing through "
    "wooden Venetian blinds against deep teal-slate walls: standing slightly right of center facing the viewer directly is a sharp, "
    "witty 35-year-old American female doctor with chestnut hair in a loose low bun, expressive hazel eyes, wearing a crisp white doctor coat "
    "over an olive-charcoal silk shirt with a stethoscope, holding a dark tablet. "
)

JOBS = [
    (
        "gn-room-pov.jpg",
        1344,
        768,
        512,
        "Empty widescreen interior shot looking across a stylish modern corporate VIP clinic recovery suite at golden morning, "
        "camera at eye-level looking outward from the head of the room, completely empty of people, no feet or body parts visible. "
        "Deep slate-teal and warm walnut wood walls with bold black comic ink outlines, warm morning sunbeams slicing through wooden Venetian blinds. "
        "On the left: a dark leather armchair with a black leather jacket draped over its arm. "
        "Center-left: tall slatted window showing a gleaming circular glass tech headquarters in green pines outside. "
        "Center-right: frosted glass double clinic doors with warm hallway light behind them. "
        "Right foreground: a sleek brushed-steel rolling stand holding a dark glass clinical screen with a single glowing cyan pulse wave line. "
        + GN_STYLE,
    ),
    (
        "gn-closeup-wrist.jpg",
        1280,
        720,
        524,
        "First-person close-up comic panel looking down at a 34-year-old man's forearm and wrist resting on crisp clinic sheets in warm slatted morning light: "
        "around his wrist is a sleek modern translucent medical ID wristband with a glowing cyan biometric chip, "
        "and a black pulse-oximeter clip on his index finger with a glowing amber-red dot. "
        + GN_STYLE,
    ),
    (
        "gn-closeup-jacket.jpg",
        1280,
        720,
        537,
        "Macro close-up spy comic panel of a black leather jacket draped over an armchair in dramatic morning window light: "
        "the inner pocket is pulled slightly open revealing a crumpled paper highway receipt and a silver metallic single-capsule blister pack "
        "popped open and empty. "
        + GN_STYLE,
    ),
    (
        "gn-heist-pad.jpg",
        1344,
        768,
        549,
        "First-person suspenseful spy comic shot of a man's hands reaching over a brushed-metal bedside tray to tap an unlocked dark glass medical tablet "
        "in warm morning light shafts; in the background behind frosted glass clinic doors, a doctor's dark silhouette is walking away down the bright hallway. "
        + GN_STYLE,
    ),
    (
        "gn-claire-warm.jpg",
        1344,
        768,
        404,
        CLAIRE_BASE
        + "Genuinely amused warm laugh and charming playful smile with crinkled eyes, delighted by a dry witty remark. "
        + GN_STYLE,
    ),
    (
        "gn-claire-probe.jpg",
        1344,
        768,
        404,
        CLAIRE_BASE
        + "Glancing up from the dark tablet with one sharp inquisitive raised eyebrow and a curious, perceptive smirk. "
        + GN_STYLE,
    ),
    (
        "gn-claire-alert.jpg",
        1344,
        768,
        404,
        CLAIRE_BASE
        + "Serious, skeptical, razor-focused expression, eyebrows drawn together studying the patient closely after a sudden pulse spike. "
        + GN_STYLE,
    ),
    (
        "gn-vance.jpg",
        768,
        768,
        615,
        "Close-up square spy comic portrait of a formidable 54-year-old corporate security chief sitting in the leather backseat of a black SUV at sunrise: "
        "silver-grey hair, chiseled jaw with bold black comic ink shadow lines, cold piercing blue-grey eyes, charcoal suit and dark tie, "
        "calm unreadable expression. "
        + GN_STYLE,
    ),
]


def main():
    for fname, w, h, seed, prompt in JOBS:
        print("Rendering", fname, "...", flush=True)
        subprocess.run([
            sys.executable, str(GEN), "--prompt", prompt,
            "--w", str(w), "--h", str(h), "--seed", str(seed),
            "--out", str(OUT / fname),
        ], check=True)


if __name__ == "__main__":
    main()
