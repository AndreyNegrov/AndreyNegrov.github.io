"""Render clean 2D animated rainy-dawn main menu key art composed with dark misty pines on the left for menu typography and the glowing Rubicon campus on the right."""
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "tools" / "art" / "gen.py"
OUT = ROOT / "v1_pro" / "art" / "rubicon" / "bg-title.jpg"
BAK = ROOT / "v1_pro" / "art" / "rubicon" / "bg-title-prev.jpg"

if OUT.exists() and not BAK.exists():
    shutil.copy2(OUT, BAK)

PROMPT = (
    "Full-bleed widescreen 2D animation background key art, prestige modern adult animated thriller series style "
    "with clean subtle dark linework and rich atmospheric cel-shaded painterly lighting. "
    "Asymmetrical main-menu composition at rainy dawn: the LEFT THIRD of the frame is dark, quiet, out-of-focus misty midnight-slate pine forest shadow "
    "and dark overcast rain clouds providing clean negative space; "
    "on the RIGHT TWO-THIRDS of the frame, seen from an elevated forest ridge overlook, a sleek futuristic circular glass AI research campus "
    "nestled in a misty pine valley glows warmly through gentle morning rain — luminous cyan central glass server rotunda, "
    "warm golden-amber office windows on the upper floors, and a wet curving asphalt highway leading into the illuminated security gate with soft red taillight reflections on the wet road. "
    "Moody cool slate-blue rain mist contrasted with warm amber interior lamps, no people, zero text or letters anywhere."
)

subprocess.run(
    [
        sys.executable,
        str(GEN),
        "--prompt",
        PROMPT,
        "--w",
        "1344",
        "--h",
        "768",
        "--seed",
        "842",
        "--out",
        str(OUT),
    ],
    check=True,
)
print("MENU KEY ART READY")
