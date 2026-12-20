"""Generate living-Mishka pose sprites, open chest and empty meadow via ComfyUI (Z-Image Turbo).
Several seeds per asset + contact sheets for picking the most consistent ones."""
import io
import json
import sys
import time
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HOST = "http://127.0.0.1:8188"
ROOT = Path(__file__).resolve().parent
RAW = ROOT / "assets" / "sprites_raw"
RAW.mkdir(parents=True, exist_ok=True)

BEAR = (
    "A cute chubby cartoon brown bear cub character: warm chocolate-brown fur, round fluffy ears with light tan inner ears, "
    "light tan oval muzzle, small glossy black nose, big round black eyes with white shine highlights, soft rosy cheeks, "
    "light tan round belly, short stubby legs, wearing a cozy sky-blue knitted scarf wrapped around his neck with tassels. "
    "Clean bold dark-brown outline, smooth cel shading, high-quality 2D children's storybook animation style like a modern preschool TV cartoon. "
)
ISO = (
    " Full body, the entire character visible from ears to feet, centered with generous empty margin around, "
    "isolated on a pure flat solid #FFFFFF white background, no ground, no shadow, no props, no other characters, strictly zero text."
)

POSES = {
    "bear_idle": "Standing upright facing the viewer in a friendly relaxed pose, both paws resting at his sides, warm happy open-mouth smile.",
    "bear_wave": "Standing facing the viewer and waving hello with one paw raised high above his head, cheerful open-mouth smile.",
    "bear_listen": "Standing and leaning slightly to one side, cupping one paw behind his round ear as if listening very carefully, curious excited expression, raised eyebrows, small hopeful smile.",
    "bear_hum": "Standing with both paws resting on his round belly, eyes happily closed, lips pressed together in a cute contented humming expression with the mouth fully closed.",
    "bear_happy": "Jumping up in the air with joy, both arms raised high above his head, huge laughing open-mouth smile, feet off the ground.",
    "bear_sad": "Standing with drooping ears and slumped shoulders, gently scratching his head with one paw, touchingly sad puzzled expression with big glossy puppy eyes and a small pout, not crying.",
    "bear_dance": "Wearing a shiny small golden king crown on his head, dancing joyfully on one foot with the other leg kicked up and both paws waving in the air, eyes closed with a huge happy grin.",
}

STYLE_ICON = (
    "Cute polished 2D children's game reward illustration, clean bold silhouette, centered with generous margin, "
    "isolated on a pure flat solid #FFFFFF white background, vibrant cheerful colors, soft glossy highlights, "
    "strictly zero text, zero letters, zero watermarks anywhere. "
)
CHEST_OPEN = STYLE_ICON + (
    "A chunky magical fairy-tale wooden treasure chest with shiny rounded gold trim and a big golden keyhole on the front, "
    "the lid flipped wide open, bright warm golden magical light and little sparkles glowing out from inside, three-quarter front view."
)

MEADOW = (
    "Full-bleed 2D children's storybook animation still, warm charming Pixar and classic fairy-tale picture book aesthetic, "
    "crisp clean linework, rich sunlit gouache and cel-shaded lighting, vibrant cheerful colors. "
    "Wide shot of a sunny enchanted forest meadow: soft green grass in the foreground with small colorful flowers and tiny mushrooms, "
    "gentle rolling hills, round fluffy trees in the distance, a big friendly tree trunk at the far left edge, bright blue sky with soft white clouds. "
    "The scene is completely empty: no characters, no animals, no people. The lower-left foreground is open flat grassy ground like a stage. "
    "Strictly zero text, zero letters, zero watermarks."
)

JOBS = []
for name, pose in POSES.items():
    for k, seed in enumerate((1101, 2202, 3303)):
        JOBS.append((f"{name}_{seed}", 896, 1152, seed + k * 7, BEAR + pose + ISO))
for seed in (4404, 5505, 6606):
    JOBS.append((f"chest_open_{seed}", 768, 768, seed, CHEST_OPEN))
for seed in (7707, 8808, 9909):
    JOBS.append((f"meadow_{seed}", 1536, 864, seed, MEADOW))


def http(url, data=None, timeout=30):
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"} if data else {})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def workflow(prompt, w, h, seed):
    return {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "z_image_turbo_bf16.safetensors", "weight_dtype": "default"}},
        "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": "qwen_3_4b.safetensors", "type": "lumina2", "device": "default"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "ae.safetensors"}},
        "4": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["1", 0], "shift": 3.0}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["2", 0], "text": prompt}},
        "6": {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["5", 0]}},
        "7": {"class_type": "EmptySD3LatentImage", "inputs": {"width": w, "height": h, "batch_size": 1}},
        "8": {"class_type": "KSampler", "inputs": {
            "model": ["4", 0], "positive": ["5", 0], "negative": ["6", 0], "latent_image": ["7", 0],
            "seed": seed, "steps": 8, "cfg": 1.0, "sampler_name": "res_multistep", "scheduler": "simple", "denoise": 1.0}},
        "9": {"class_type": "VAEDecode", "inputs": {"samples": ["8", 0], "vae": ["3", 0]}},
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "slogi_tv/sprites"}},
    }


def generate(name, w, h, seed, prompt):
    out = RAW / f"{name}.png"
    if out.exists() and out.stat().st_size > 20_000:
        return out
    t0 = time.time()
    body = json.dumps({"prompt": workflow(prompt, w, h, seed), "client_id": uuid.uuid4().hex}).encode()
    pid = json.loads(http(HOST + "/prompt", body))["prompt_id"]
    while True:
        hist = json.loads(http(f"{HOST}/history/{pid}"))
        if pid in hist:
            item = hist[pid]
            if item.get("status", {}).get("status_str") == "error":
                raise RuntimeError(f"{name}: {item['status'].get('messages')}")
            imgs = [im for o in item.get("outputs", {}).values() for im in o.get("images", [])]
            if imgs:
                break
        if time.time() - t0 > 300:
            raise TimeoutError(name)
        time.sleep(0.4)
    im = imgs[0]
    q = urllib.parse.urlencode({"filename": im["filename"], "subfolder": im.get("subfolder", ""), "type": im.get("type", "output")})
    Image.open(io.BytesIO(http(f"{HOST}/view?{q}", timeout=60))).convert("RGB").save(out, "PNG")
    print(f"[ok] {name} {time.time() - t0:.1f}s", flush=True)
    return out


def contact_sheet(prefixes, out_name, thumb_h=360):
    files = []
    for p in prefixes:
        files += sorted(RAW.glob(f"{p}_*.png"))
    thumbs = []
    for f in files:
        im = Image.open(f).convert("RGB")
        r = thumb_h / im.height
        im = im.resize((int(im.width * r), thumb_h))
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, im.width, 26], fill=(0, 0, 0))
        d.text((6, 5), f.stem, fill=(255, 255, 0), font=ImageFont.load_default(18))
        thumbs.append(im)
    cols = 3
    rows = (len(thumbs) + cols - 1) // cols
    cw = max(t.width for t in thumbs)
    sheet = Image.new("RGB", (cw * cols, thumb_h * rows), (60, 60, 60))
    for i, t in enumerate(thumbs):
        sheet.paste(t, ((i % cols) * cw, (i // cols) * thumb_h))
    sheet.save(RAW / out_name, "JPEG", quality=85)


def main():
    for job in JOBS:
        generate(*job)
    contact_sheet(["bear_idle", "bear_wave", "bear_listen"], "_sheet_a.jpg")
    contact_sheet(["bear_hum", "bear_happy"], "_sheet_b.jpg")
    contact_sheet(["bear_sad", "bear_dance"], "_sheet_c.jpg")
    contact_sheet(["chest_open"], "_sheet_d.jpg")
    contact_sheet(["meadow"], "_sheet_e.jpg", thumb_h=300)
    try:
        http(HOST + "/free", json.dumps({"unload_models": True, "free_memory": True}).encode(), timeout=5)
    except Exception:
        pass
    print("DONE", flush=True)


if __name__ == "__main__":
    main()
