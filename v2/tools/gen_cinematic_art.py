"""Generate grounded cinematic-realism / AAA thriller artwork for Iney v2 (Hitman / Severance / Detroit aesthetic — zero anime)."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "tools" / "art" / "gen.py"
OUT = ROOT / "v2" / "art"
OUT.mkdir(parents=True, exist_ok=True)

CINE_STYLE = (
    "Photorealistic AAA interactive thriller video game cinematography in the style of Hitman World of Assassination, "
    "Detroit Become Human, and Apple TV Severance. Shot on 35mm anamorphic cinema lens, realistic adult human proportions "
    "and natural skin texture, dramatic volumetric lighting, high-contrast teal-slate shadows and warm tungsten-morning highlights, "
    "shallow depth of field, subtle film grain, not anime, not cartoon, zero text or letters or signs anywhere."
)

CLAIRE_BASE = (
    "First-person POV medium widescreen cinematic shot from a patient sitting in bed inside a sleek high-end corporate medical suite "
    "with dark slate walls, warm walnut wood slats, and crisp morning sunlight slicing through architectural blinds. "
    "Standing right beside the bed looking directly at the camera is a sharp, attractive 36-year-old American female physician "
    "with natural chestnut-brown hair pulled back in a low modern twist, intelligent hazel-green eyes, realistic adult facial features, "
    "wearing a tailored crisp white clinical coat over a dark charcoal silk blouse with a sleek matte-steel stethoscope around her neck, "
    "holding a thin dark glass medical tablet. "
)

JOBS = [
    (
        "cine-menu.jpg",
        1344,
        768,
        901,
        "Widescreen atmospheric spy thriller main menu cinematography. On the right two-thirds: back-three-quarter silhouette and profile "
        "of a composed 34-year-old undercover operative in a dark tailored charcoal overcoat standing inside a high-altitude glass observation gallery "
        "at cold dawn, looking out over a monumental circular glass-and-concrete artificial intelligence headquarters nestled in misty northern pines, "
        "cool steel-blue dawn light pierced by a thin razor of amber horizon sun and glowing cyan architectural core lights below. "
        "The entire left third of the frame is deep, dark, Moody shadow of black architectural concrete and tinted glass for clean negative space. "
        + CINE_STYLE,
    ),
    (
        "cine-room-pov.jpg",
        1344,
        768,
        914,
        "First-person POV widescreen interior shot from a patient sitting up in bed looking across a sleek luxury corporate medical recovery suite at early morning. "
        "No empty bed in the center of the room — only dark crisp bedsheet edge in the very bottom foreground. "
        "Architectural dark slate-grey and warm walnut walls, dramatic beams of crisp morning sunlight cutting through horizontal window blinds. "
        "On the left: a minimalist leather armchair with a dark charcoal men's jacket draped over it. "
        "Center-left: tall architectural window with slatted blinds revealing a futuristic glass corporate tower outside. "
        "Center-right: a frosted glass sliding clinic door with soft corridor light behind it. "
        "Right foreground: a cantilevered brushed-steel bedside arm holding a dark glass medical terminal displaying only a minimal glowing cyan pulse line. "
        + CINE_STYLE,
    ),
    (
        "cine-closeup-wrist.jpg",
        1280,
        720,
        922,
        "First-person macro close-up shot looking down at a 34-year-old man's own forearm and wrist resting on crisp dark-grey medical linen in morning light shafts. "
        "Around his wrist is a sleek modern translucent corporate medical ID wristband with a tiny glowing cyan biometric chip, "
        "and a black pulse-oximeter clip sensor on his index finger with a subtle red-amber optical LED. Shallow depth of field. "
        + CINE_STYLE,
    ),
    (
        "cine-closeup-jacket.jpg",
        1280,
        720,
        935,
        "Macro close-up thriller shot of a dark charcoal tailored leather-and-wool jacket draped over a chair arm in dramatic morning window light: "
        "the inner pocket is slightly pulled open revealing a crumpled paper highway receipt and a sleek silver metallic pharmaceutical blister strip "
        "for a single capsule popped open and empty. Moody tactile espionage detail, shallow depth of field. "
        + CINE_STYLE,
    ),
    (
        "cine-heist-pad.jpg",
        1344,
        768,
        948,
        "First-person close-up suspenseful shot leaning over a brushed dark-aluminum bedside tray toward an unlocked glowing dark-glass medical tablet "
        "in dramatic morning sunbeams; in the softly blurred background is the frosted-glass sliding corridor door of the corporate clinic with a faint shadow far down the hall. "
        + CINE_STYLE,
    ),
    (
        "cine-claire-calm.jpg",
        1344,
        768,
        966,
        CLAIRE_BASE
        + "Calm, attentive, composed professional expression with a subtle warm welcoming half-smile as she greets her patient. "
        + CINE_STYLE,
    ),
    (
        "cine-claire-warm.jpg",
        1344,
        768,
        966,
        CLAIRE_BASE
        + "Genuinely disarmed subtle smile with amused crinkle around her eyes, appreciating a dry witty remark while staying professional. "
        + CINE_STYLE,
    ),
    (
        "cine-claire-probe.jpg",
        1344,
        768,
        966,
        CLAIRE_BASE
        + "Glancing up from the dark glass tablet in her hands with one sharp, perceptive raised eyebrow and a curious, probing expression. "
        + CINE_STYLE,
    ),
    (
        "cine-claire-alert.jpg",
        1344,
        768,
        966,
        CLAIRE_BASE
        + "Serious, guarded, razor-focused expression, eyes narrowed slightly as she studies the patient closely after noticing a sudden heart-rate spike. "
        + CINE_STYLE,
    ),
    (
        "cine-vance.jpg",
        768,
        768,
        981,
        "Close-up cinematic portrait of a formidable 54-year-old American corporate counterintelligence director sitting inside the dark leather backseat "
        "of an armored black SUV at dawn. Close-cropped silver-grey hair, weathered realistic skin texture, piercing cold blue-grey eyes, "
        "charcoal bespoke suit and dark tie, calm razor-sharp expression lit by cool morning window light. "
        + CINE_STYLE,
    ),
]


def main():
    for fname, w, h, seed, prompt in JOBS:
        print("Rendering", fname, "...", flush=True)
        subprocess.run([
            sys.executable, str(GEN),
            "--prompt", prompt,
            "--w", str(w), "--h", str(h), "--seed", str(seed),
            "--out", str(OUT / fname),
        ], check=True)


if __name__ == "__main__":
    main()
