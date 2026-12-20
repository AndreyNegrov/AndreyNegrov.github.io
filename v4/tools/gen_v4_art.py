"""Generate 3 custom tactile-thriller illustrations for Iney v4 and copy verified character/room frames."""
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "tools" / "art" / "gen.py"
V3_ART = ROOT / "v3" / "art"
OUT = ROOT / "v4" / "art"
OUT.mkdir(parents=True, exist_ok=True)

COPY_FILES = [
    "gn-room-pov.jpg",
    "gn-heist-pad.jpg",
    "gn-claire-calm.jpg",
    "gn-claire-warm.jpg",
    "gn-claire-probe.jpg",
    "gn-claire-alert.jpg",
    "gn-vance.jpg",
]

GN_STYLE = (
    "Stylized Western adult graphic novel illustration in the style of Telltale The Wolf Among Us, Dispatch, "
    "and Sean Phillips noir spy comics. Bold expressive black comic ink outlines and shadow hatching, "
    "realistic adult Western proportions, rich moody gouache cel-shading. "
    "Not anime, not manga, not 3D CGI, zero text or letters anywhere."
)

JOBS = [
    (
        "v4-menu-bg.jpg",
        1344,
        768,
        707,
        "Atmospheric first-person nocturnal noir spy comic widescreen shot from inside a dark sedan parked on the wet asphalt shoulder "
        "of a rainy American highway at night: raindrops streaking down the windshield, red tail-light reflections and cyan dashboard glow "
        "illuminating a bent steel highway guardrail ahead in the rain mist, dark pine forest silhouette beyond, moody neo-noir tension. "
        + GN_STYLE,
    ),
    (
        "v4-alex-id.jpg",
        640,
        640,
        718,
        "Clean square corporate security badge headshot portrait of a sharp 32-year-old man with short dark hair, "
        "calm intelligent grey-blue eyes, light stubble, wearing a dark charcoal collared jacket against a neutral slate-blue studio backdrop, "
        "subtle dramatic side lighting. "
        + GN_STYLE,
    ),
    (
        "v4-basement-photo.jpg",
        1024,
        768,
        731,
        "Clandestine smartphone camera snapshot inside a dimly lit concrete corporate basement utility corridor at night: "
        "a grey steel electrical telecom cabinet door is cracked open, revealing a tiny matte-black tactical radio modem box magnetically attached "
        "to an internal network port with a single tiny glowing amber LED and a coiled dark antenna wire, overhead security camera in upper corner "
        "aimed away in the opposite direction. "
        + GN_STYLE,
    ),
]


def main():
    for f in COPY_FILES:
        src = V3_ART / f
        dst = OUT / f
        if src.exists():
            shutil.copy2(src, dst)
            print("Copied", f)

    for fname, w, h, seed, prompt in JOBS:
        print("Rendering", fname, "...", flush=True)
        subprocess.run([
            sys.executable, str(GEN),
            "--prompt", prompt,
            "--w", str(w), "--h", str(h), "--seed", str(seed),
            "--out", str(OUT / fname),
        ], check=True)
    print("ALL V4 ART READY")


if __name__ == "__main__":
    main()
