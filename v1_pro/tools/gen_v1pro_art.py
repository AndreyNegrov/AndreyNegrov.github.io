"""Render unified adult Western graphic-novel noir portraits & backgrounds for v1_pro (replacing all anime faces in Chapter 1)."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "tools" / "art" / "gen.py"
OUT = ROOT / "v1_pro" / "art" / "rubicon"

STYLE = (
    "Stylized Western adult graphic novel illustration in the style of Dispatch and Sean Phillips spy noir comics. "
    "Bold expressive black comic ink outlines and crisp cross-hatched shadows, realistic adult Western proportions and facial structure, "
    "moody gouache cel-shading, cool rain-washed slate-blue dawn light contrasted with warm amber lamp highlights. "
    "Not anime, not manga, not Ghibli, not cartoon, not 3D CGI, zero text or letters anywhere."
)

MILLER_BASE = (
    "Medium close-up square spy comic portrait of a sharp, observant 46-year-old American male physician inside a modern corporate clinic on a rainy morning: "
    "short dark-brown hair with subtle silver at the temples, realistic rectangular wire-frame glasses, chiseled adult Western features with light creases, "
    "wearing a crisp white doctor coat over a dark slate-teal collared shirt with a stethoscope around his neck; "
    "rain-streaked clinic window and soft warm amber wall sconce blurred in background. "
)

VANCE_BASE = (
    "Medium close-up square spy comic portrait of a formidable 54-year-old American corporate security director and ex-counterintelligence officer "
    "in a sleek dark-glass Floor 8 executive office on a rainy dawn: swept-back silver-grey hair, sharp angular jaw with bold black comic ink shadow hatching, "
    "cold piercing steel-grey eyes, immaculate dark charcoal suit and black tie. "
)

KEVIN_BASE = (
    "Medium close-up square spy comic portrait of a relatable 29-year-old American senior software engineer standing inside a brushed-steel and glass corporate elevator: "
    "slightly tousled sandy-brown hair, light stubble, intelligent brown eyes, wearing a dark charcoal zip jacket over an olive henley shirt "
    "with a plain security lanyard cord, holding a dark paper coffee cup. "
)

JOBS = [
    (
        "bg-title.jpg", 1344, 768, 901,
        "Atmospheric widescreen spy noir comic establishing shot at rainy dawn overlooking a high-security circular glass AI research campus "
        "set deep inside a misty dark pine forest: wet curving asphalt highway with red taillight reflections leading toward a guarded glass perimeter, "
        "cool cyan server-core glow in the central rotunda and warm amber office windows cutting through the grey morning rain mist. "
        + STYLE,
    ),
    (
        "bg-elevator.jpg", 1344, 768, 902,
        "Moody widescreen interior shot of a modern brushed-steel and dark-glass corporate tower elevator ascending on a rainy morning: "
        "raindrops on the outer glass shaft overlooking misty dark pine trees, subtle warm amber ceiling strip light and cool slate reflections, empty of people. "
        + STYLE,
    ),
    (
        "bg-polygraph.jpg", 1344, 768, 903,
        "High-tension widescreen spy noir comic interior of a corporate security polygraph room on Floor 8 at rainy dawn: "
        "dark acoustic slate walls, tall rain-streaked glass window overlooking grey forest mist, sleek dark desk with a brushed-metal biometric finger sensor "
        "and glowing cyan pulse screen beside a warm amber desk lamp, empty leather chair. "
        + STYLE,
    ),
    ("p-miller-calm.jpg", 768, 768, 904, MILLER_BASE + "Calm, professional, composed bedside expression looking directly at the camera. " + STYLE),
    ("p-miller-happy.jpg", 768, 768, 904, MILLER_BASE + "Understated warm reassuring smile with perceptive, intelligent eyes behind his glasses. " + STYLE),
    ("p-miller-sus.jpg", 768, 768, 904, MILLER_BASE + "Skeptical, guarded expression, one eyebrow slightly raised studying the patient intently over his glasses. " + STYLE),
    ("p-miller-worried.jpg", 768, 768, 904, MILLER_BASE + "Serious, alarmed, tense expression, brows drawn together looking at a sudden monitor spike. " + STYLE),
    ("p-vance-calm.jpg", 768, 768, 915, VANCE_BASE + "Icy, polite, unreadable composed expression with a faint razor-thin half-smile. " + STYLE),
    ("p-vance-sus.jpg", 768, 768, 915, VANCE_BASE + "Cold, penetrating, suspicious counterintelligence stare, jaw set, eyes narrowed slightly. " + STYLE),
    ("p-kevin-calm.jpg", 768, 768, 926, KEVIN_BASE + "Friendly, grounded, slightly tired morning expression after yesterday's long shift. " + STYLE),
    ("p-kevin-happy.jpg", 768, 768, 926, KEVIN_BASE + "Warm, relieved, conspiratorial coworker grin. " + STYLE),
    ("p-kevin-hm.jpg", 768, 768, 926, KEVIN_BASE + "Cautious, hushed warning expression glancing sideways toward the elevator camera. " + STYLE),
]

for fname, w, h, seed, prompt in JOBS:
    print("Rendering", fname, "...", flush=True)
    subprocess.run([
        sys.executable, str(GEN), "--prompt", prompt,
        "--w", str(w), "--h", str(h), "--seed", str(seed),
        "--out", str(OUT / fname),
    ], check=True)
print("ALL 12 V1_PRO GRAPHIC-NOVEL FRAMES READY")
