"""Render Rubicon v1_pro characters in the exact Part 1 ('office' / style-office-anim.txt) 2D animated style."""
import argparse
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "tools" / "art" / "gen.py"
OUT = ROOT / "v1_pro" / "art" / "rubicon"

# Exact word-for-word style prompt from Part 1 (tools/art/style-office-anim.txt)
STYLE_PART1 = (
    "Full-bleed 2D animation still that fills the whole frame edge to edge, prestige modern adult animated series art style "
    "like a high-budget Netflix or Studio Mir production. Crisp clean dark ink linework with subtle line weight variation, "
    "rich cinematic cel-shaded and softly painted lighting, vibrant luminous color palette with warm sunlight and cool indigo-teal shadows, "
    "polished graphic shapes, expressive character appeal, sharp crisp focus across the entire frame, zero text or letters anywhere."
)

ALEX = (
    "Head-and-shoulders portrait centered in frame, face positioned in the upper half. "
    "A charismatic thirty-one-year-old undercover agent waking up in a clinic, stylish tousled dark brown hair, "
    "a small neat white adhesive medical bandage strip on his upper left temple, expressive dark-brown eyes, "
    "wearing a sleek dark slate-navy zip jacket over a clean charcoal-grey crewneck t-shirt. "
    "Focused, alert, slightly guarded composed expression, looking directly at the viewer. "
    "Soft stylized rainy slate-blue and warm amber bedside-lamp painted background with gentle geometric light shafts, "
    "clean crisp 2D animation character design."
)

MILLER_PRE = (
    "Head-and-shoulders portrait centered in frame, face positioned in the upper half. "
    "A forty-six-year-old American male clinic physician with a warm observant presence, neatly styled dark chestnut-brown hair "
    "with distinct silver-grey temples, neat short trimmed salt-and-pepper beard and mustache, fine laugh lines around his eyes, "
    "clean modern rectangular dark eyeglasses, expressive warm brown eyes, "
    "wearing a crisp white doctor coat over a slate-teal collared shirt with a dark medical stethoscope around his neck. "
)
MILLER_POST = (
    " Soft stylized misty slate-teal and warm amber lamp-glow painted background with gentle geometric light shafts, "
    "clean crisp 2D animation character design."
)

VANCE_PRE = (
    "Head-and-shoulders portrait centered in frame, face positioned in the upper half. "
    "A fifty-four-year-old American corporate security director, neatly swept-back silver-grey hair, "
    "clean-shaven sharp cheekbones, cool expressive ice-blue eyes, wearing a tailored dark charcoal suit jacket "
    "over a slate-black dress shirt and dark tie with a tiny plain silver lapel pin. "
)
VANCE_POST = (
    " Soft stylized deep twilight-slate and cool frost-cyan painted background with gentle geometric light shafts, "
    "clean crisp 2D animation character design."
)

KEVIN_PRE = (
    "Head-and-shoulders portrait centered in frame, face positioned in the upper half. "
    "A twenty-nine-year-old American male AI engineer, messy tousled sandy-brown hair, neat light scruffy stubble, "
    "warm expressive hazel-brown eyes, wearing a dark indigo-slate zip hoodie over an olive-grey crewneck t-shirt "
    "with a plain dark lanyard strap around his neck. "
)
KEVIN_POST = (
    " Soft stylized cool steel-blue and warm morning-amber painted background with gentle geometric light shafts, "
    "clean crisp 2D animation character design."
)

BG_POLYGRAPH = (
    "Moody widescreen 2D animated interior of a corporate security polygraph room on Floor 8 at rainy dawn, completely empty of people: "
    "tall rain-streaked glass window overlooking misty dark pine forest, dark acoustic slate walls, "
    "sleek dark desk lit by a warm glowing amber desk lamp beside a small brushed-metal biometric finger pulse sensor with a soft cyan waveform line, "
    "empty dark leather chair, no people, no characters, zero text or letters anywhere."
)

BASE_JOBS = [
    ("p-alex-clinic.jpg", 1024, 1024, 305, STYLE_PART1 + " " + ALEX),
    (
        "p-miller-calm.jpg", 1024, 1024, 412,
        STYLE_PART1 + " " + MILLER_PRE
        + "Calm, observant, reassuring slight smile, looking directly at the viewer."
        + MILLER_POST,
    ),
    (
        "p-vance-calm.jpg", 1024, 1024, 519,
        STYLE_PART1 + " " + VANCE_PRE
        + "Polite, icy, composed unreadable slight half-smile, calm calculating gaze, looking directly at the viewer."
        + VANCE_POST,
    ),
    (
        "p-kevin-calm.jpg", 1024, 1024, 628,
        STYLE_PART1 + " " + KEVIN_PRE
        + "Friendly, grounded, slightly tired morning expression with a subtle warm half-smile, looking directly at the viewer."
        + KEVIN_POST,
    ),
    ("bg-polygraph.jpg", 1344, 768, 709, STYLE_PART1 + " " + BG_POLYGRAPH),
]

EMOTION_JOBS = [
    (
        "p-miller-happy.jpg", 1024, 1024, 412,
        STYLE_PART1 + " " + MILLER_PRE
        + "Warm friendly reassuring smile, kind crinkled eyes behind his glasses, relaxed open expression, looking directly at the viewer."
        + MILLER_POST,
    ),
    (
        "p-miller-sus.jpg", 1024, 1024, 412,
        STYLE_PART1 + " " + MILLER_PRE
        + "Squinting slightly with a skeptical, puzzled expression, one eyebrow raised behind his glasses, studying gaze, looking directly at the viewer."
        + MILLER_POST,
    ),
    (
        "p-miller-worried.jpg", 1024, 1024, 412,
        STYLE_PART1 + " " + MILLER_PRE
        + "Caught off guard, worried wide eyes behind his glasses, tense concerned frown and slightly parted lips, looking directly at the viewer."
        + MILLER_POST,
    ),
    (
        "p-vance-sus.jpg", 1024, 1024, 519,
        STYLE_PART1 + " " + VANCE_PRE
        + "Squinting suspiciously, cold penetrating counterintelligence stare, stern furrowed brow and tight frown, looking directly at the viewer."
        + VANCE_POST,
    ),
    (
        "p-kevin-happy.jpg", 1024, 1024, 628,
        STYLE_PART1 + " " + KEVIN_PRE
        + "Bright relieved friendly grin, warm cheerful eyes, conspiratorial coworker smile, looking directly at the viewer."
        + KEVIN_POST,
    ),
    (
        "p-kevin-hm.jpg", 1024, 1024, 628,
        STYLE_PART1 + " " + KEVIN_PRE
        + "Hushed cautious warning expression, brows drawn together in a quiet worried frown, guarded eyes looking directly at the viewer."
        + KEVIN_POST,
    ),
]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stage", choices=["base", "emotions", "all"], default="all")
    ap.add_argument("--only", help="comma-separated filenames")
    args = ap.parse_args()

    jobs = []
    if args.stage in ("base", "all"):
        jobs.extend(BASE_JOBS)
    if args.stage in ("emotions", "all"):
        jobs.extend(EMOTION_JOBS)
    if args.only:
        wanted = {x.strip() for x in args.only.split(",")}
        jobs = [j for j in jobs if j[0] in wanted]

    for fname, w, h, seed, prompt in jobs:
        print(f"Rendering {fname} (seed={seed})...", flush=True)
        subprocess.run(
            [
                sys.executable,
                str(GEN),
                "--prompt",
                prompt,
                "--w",
                str(w),
                "--h",
                str(h),
                "--seed",
                str(seed),
                "--out",
                str(OUT / fname),
            ],
            check=True,
        )
    print("DONE")


if __name__ == "__main__":
    main()
