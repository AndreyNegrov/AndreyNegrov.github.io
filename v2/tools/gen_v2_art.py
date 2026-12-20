"""Generate complete sunlit Neo-Spy prestige artwork pack for Iney v2 via local ComfyUI."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "tools" / "art" / "gen.py"
OUT = ROOT / "v2" / "art"
OUT.mkdir(parents=True, exist_ok=True)

BG_STYLE = (
    "Sharp crisp architectural detail, rich modern 2D animated cinema background art with Makoto Shinkai golden-hour lighting, "
    "warm inviting morning sunbeams balanced with sleek glass and crisp cyan highlights, clean cel-shaded linework, "
    "zero text or letters or signs anywhere."
)

CHAR_STYLE = (
    "Clean crisp high-detail 2D animation character design, expressive eyes, natural proportions, "
    "warm golden morning sunlight with soft rim lighting, smooth cel-shaded studio quality, "
    "zero text or letters or signs anywhere."
)

JOBS = [
    (
        "bg-menu.jpg",
        1344,
        768,
        88,
        "Wide cinematic establishing shot of an ultra-modern coastal California artificial intelligence campus at golden sunrise, "
        "seen from a sleek glass sky-terrace balcony. On the right two-thirds: a charismatic thirty-two-year-old man in a dark tailored leather jacket "
        "leaning calmly against a glass railing in three-quarter profile, looking out over a gleaming white-and-glass circular campus atrium glowing with warm gold and cool electric cyan light, "
        "tall sunlit redwood pine trees, sparkling ocean bay horizon under warm golden-amber morning sky with drifting light rays. "
        "On the left third: a smooth uncluttered dark midnight-navy tinted glass wall in soft shadow. "
        + BG_STYLE,
    ),
    (
        "bg-suite-pov.jpg",
        1344,
        768,
        114,
        "First-person point-of-view wide interior shot looking forward from the head of a bed across a sun-drenched luxury modern corporate medical suite on a bright golden morning. "
        "No bed in the center of the room. On the left: a warm walnut armchair with a dark espresso leather jacket draped over the backrest and a small round side table holding a steaming white ceramic coffee cup. "
        "In the center: tall floor-to-ceiling glass windows bathed in warm golden morning sunbeams overlooking green pine trees and a gleaming futuristic glass campus building across a sunny courtyard. "
        "Center-right: a sleek frosted-glass sliding door leading to a bright clinic hallway. "
        "On the right foreground: a cantilevered brushed-silver bedside arm holding a blank glowing cyan glass tablet screen and subtle pulse wave light. "
        + BG_STYLE,
    ),
    (
        "bg-tablet-heist.jpg",
        1344,
        768,
        219,
        "Close-up cinematic interior shot inside a sun-drenched modern luxury clinic room at golden morning: "
        "a sleek brushed-aluminum bedside overbed table in the lower foreground catching warm golden sunbeams, "
        "softly out-of-focus background showing a frosted-glass sliding clinic door with warm hallway light behind it and tall sunlit windows overlooking green pines. "
        + BG_STYLE,
    ),
    (
        "maya-warm.jpg",
        896,
        1024,
        412,
        "Waist-up portrait centered in frame, face in the upper half. A charismatic thirty-one-year-old Asian-American female physician with warm intelligent dark brown eyes, "
        "sleek shoulder-length dark hair tucked neatly behind one ear, wearing a tailored crisp white doctor coat over a warm terracotta-coral blouse with a modern silver stethoscope around her neck, "
        "holding a sleek blank glass tablet casually in one hand. Warm, witty, welcoming confident smile, looking directly at the viewer. "
        "Soft sunlit golden-morning modern glass clinic background with warm light shafts. "
        + CHAR_STYLE,
    ),
    (
        "maya-amused.jpg",
        896,
        1024,
        412,
        "Waist-up portrait centered in frame, face in the upper half. A charismatic thirty-one-year-old Asian-American female physician with sparkling dark brown eyes, "
        "sleek shoulder-length dark hair tucked neatly behind one ear, wearing a tailored crisp white doctor coat over a warm terracotta-coral blouse with a modern silver stethoscope around her neck, "
        "holding a sleek blank glass tablet casually in one hand. Genuinely amused bright laugh and playful smile, delighted by a clever joke, looking directly at the viewer. "
        "Soft sunlit golden-morning modern glass clinic background with warm light shafts. "
        + CHAR_STYLE,
    ),
    (
        "maya-curious.jpg",
        896,
        1024,
        412,
        "Waist-up portrait centered in frame, face in the upper half. A charismatic thirty-one-year-old Asian-American female physician with observant dark brown eyes, "
        "sleek shoulder-length dark hair tucked neatly behind one ear, wearing a tailored crisp white doctor coat over a warm terracotta-coral blouse with a modern silver stethoscope around her neck, "
        "holding up a sleek blank glass tablet and tilting her head slightly with one intrigued raised eyebrow and a curious half-smile, looking directly at the viewer. "
        "Soft sunlit golden-morning modern glass clinic background with warm light shafts. "
        + CHAR_STYLE,
    ),
    (
        "maya-sus.jpg",
        896,
        1024,
        412,
        "Waist-up portrait centered in frame, face in the upper half. A thirty-one-year-old Asian-American female physician with sharp focused dark brown eyes, "
        "sleek shoulder-length dark hair tucked neatly behind one ear, wearing a tailored crisp white doctor coat over a warm terracotta-coral blouse with a modern silver stethoscope around her neck, "
        "arms lightly folded holding a blank glass tablet, narrowed skeptical eyes and serious composed expression studying the viewer closely. "
        "Soft sunlit golden-morning modern glass clinic background with warm light shafts. "
        + CHAR_STYLE,
    ),
    (
        "alex-hero.jpg",
        768,
        768,
        525,
        "Head-and-shoulders portrait centered in frame. A charismatic thirty-two-year-old man with tousled dark chestnut hair, bright sharp green-hazel eyes, "
        "a small neat white medical adhesive strip near his left temple, wearing a fitted dark navy henley shirt under a dark brown leather jacket, "
        "charming confident wry half-smirk like a clever spy hero. Warm golden morning window sunlight with subtle cool cyan rim light. "
        + CHAR_STYLE,
    ),
    (
        "vance-suv.jpg",
        768,
        768,
        618,
        "Head-and-shoulders portrait centered in frame. A fifty-four-year-old corporate security director sitting inside the back seat of a luxury black car in morning sunlight, "
        "neatly combed silver-grey hair, piercing ice-blue eyes, wearing a sharp charcoal suit, crisp white shirt, and dark tie. "
        "Calm, polite, razor-sharp composed expression, golden morning sunbeams outside the car window. "
        + CHAR_STYLE,
    ),
]


def main():
    for fname, w, h, seed, prompt in JOBS:
        out_path = OUT / fname
        cmd = [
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
            str(out_path),
        ]
        print("Generating", fname, "...", flush=True)
        subprocess.run(cmd, check=True)


if __name__ == "__main__":
    main()
