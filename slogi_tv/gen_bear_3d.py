"""Generate & cut out all 13 cinematic 3D Pixar plush Mishka poses with de-fringed alpha matting and uniform alignment."""
import io
import json
import shutil
import time
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

import numpy as np
import scipy.ndimage as ndi
from PIL import Image

HOST = "http://127.0.0.1:8188"
ROOT = Path(__file__).resolve().parent
RAW_DIR = ROOT / "assets" / "bear_3d_raw"
OUT_DIR = ROOT / "game" / "img"
RAW_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)

CHAR_BIBLE = (
    "3D Pixar and Disney feature animation character render of an irresistibly cute, charismatic little brown bear cub hero: "
    "ultra-soft detailed fluffy warm honey-chestnut fur with sunlit golden rim-lighting, "
    "wearing a cozy soft red felt explorer bucket hat with his two round fluffy brown ears poking out on the sides, "
    "large expressive glossy warm amber-brown eyes with detailed irises and bright catchlight sparkles, cute glossy dark-brown button nose, "
    "rosy plush cheeks, expressive eyebrows, wearing stylish royal-blue denim overalls with two shiny golden brass buttons and a stitched golden star pocket on the chest "
    "over a cozy warm tangerine-orange T-shirt, and a cheerful red neckerchief tied neatly at his collar. "
    "Masterpiece 3D CGI cinema character design like Paddington and Pixar, tactile touchable plush fur, warm studio lighting. "
    "Full body visible from hat to furry feet, centered with generous margin around, isolated on a pure flat solid #FFFFFF white background, "
    "strictly no floor, no ground shadow, no props, zero text. "
)

POSES = [
    (
        "bear_idle", 9201, False,
        "Standing upright facing the viewer in a friendly relaxed pose, arms resting naturally by his sides, warm gentle closed-lip smile, looking lovingly at the viewer."
    ),
    (
        "bear_blink", 9201, False,
        "Standing upright facing the viewer in a friendly relaxed pose, arms resting naturally by his sides, both eyes softly closed in a happy gentle blink with cute curved eyelashes, warm gentle smile."
    ),
    (
        "bear_talk", 9203, False,
        "Standing upright facing the viewer and speaking enthusiastically, one fluffy paw raised to chest level in an expressive friendly storytelling gesture, cheerful open mouth mid-speech."
    ),
    (
        "bear_wave", 9204, False,
        "Standing facing the viewer and waving hello enthusiastically with one fluffy paw raised high above his head, huge welcoming open-mouth smile."
    ),
    (
        "bear_listen", 9205, False,
        "Standing and leaning slightly forward curiously, cupping one fluffy paw behind his round ear as if listening very carefully to a child, wide hopeful sparkling eyes, encouraging smile."
    ),
    (
        "bear_hum", 9206, False,
        "Standing with both fluffy paws resting warmly on his chest, eyes happily squinted shut, lips pressed tightly together humming with cute slightly puffed cheeks."
    ),
    (
        "bear_whisper", 9207, False,
        "Leaning slightly forward and holding one fluffy index finger gently right up to his smiling lips in a cute secret 'Shhh!' whispering gesture, big playful twinkling eyes."
    ),
    (
        "bear_giant", 9208, False,
        "Standing wide and flexing both fluffy arms up like a playful mighty superhero strongman giant, puffing his chest proudly with a huge funny roaring grin."
    ),
    (
        "bear_happy", 9209, True,
        "Jumping joyfully up in the air with both arms thrown wide open high above his head in celebration, both furry feet lifted off the ground, huge laughing smile."
    ),
    (
        "bear_yummy", 9210, False,
        "Rubbing his round denim-overalls belly happily with one fluffy paw and touching his rosy cheek in pure delicious bliss with the other paw, eyes happily closed, licking his lips with a huge satisfied smile."
    ),
    (
        "bear_sad", 9211, False,
        "Standing with slightly slumped shoulders, gently scratching the brim of his red hat with one fluffy paw, touchingly cute puzzled puppy-dog eyes and a small sympathetic pout, not crying."
    ),
    (
        "bear_dance", 9212, True,
        "Wearing oversized shiny golden star-shaped party sunglasses and sleek red DJ headphones over his red hat, dancing energetically with both paws pumping high in the air and one leg kicked up on the beat, huge party grin."
    ),
]


def http(url, data=None, timeout=60):
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"} if data else {})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def make_workflow(prompt: str, seed: int):
    return {
        "1": {"class_type": "UNETLoader", "inputs": {"unet_name": "z_image_turbo_bf16.safetensors", "weight_dtype": "default"}},
        "2": {"class_type": "CLIPLoader", "inputs": {"clip_name": "qwen_3_4b.safetensors", "type": "lumina2", "device": "default"}},
        "3": {"class_type": "VAELoader", "inputs": {"vae_name": "ae.safetensors"}},
        "4": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["1", 0], "shift": 3.0}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["2", 0], "text": prompt}},
        "6": {"class_type": "ConditioningZeroOut", "inputs": {"conditioning": ["5", 0]}},
        "7": {"class_type": "EmptySD3LatentImage", "inputs": {"width": 896, "height": 1152, "batch_size": 1}},
        "8": {"class_type": "KSampler", "inputs": {
            "model": ["4", 0], "positive": ["5", 0], "negative": ["6", 0], "latent_image": ["7", 0],
            "seed": seed, "steps": 9, "cfg": 1.0, "sampler_name": "res_multistep", "scheduler": "simple", "denoise": 1.0}},
        "9": {"class_type": "VAEDecode", "inputs": {"samples": ["8", 0], "vae": ["3", 0]}},
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "slogi_tv/bear3d_pack"}},
    }


def gen_raw(name: str, seed: int, prompt: str) -> Path:
    out = RAW_DIR / f"{name}.png"
    if out.exists() and out.stat().st_size > 40_000:
        return out
    t0 = time.time()
    body = json.dumps({"prompt": make_workflow(prompt, seed), "client_id": uuid.uuid4().hex}).encode()
    pid = json.loads(http(HOST + "/prompt", body))["prompt_id"]
    while True:
        hist = json.loads(http(f"{HOST}/history/{pid}"))
        if pid in hist:
            item = hist[pid]
            if item.get("status", {}).get("status_str") == "error":
                raise RuntimeError(f"{name}: {item['status'].get('messages')}")
            images = [im for o in item.get("outputs", {}).values() for im in o.get("images", [])]
            if images:
                break
        if time.time() - t0 > 300:
            raise TimeoutError(name)
        time.sleep(0.35)
    im = images[0]
    q = urllib.parse.urlencode({"filename": im["filename"], "subfolder": im.get("subfolder", ""), "type": im.get("type", "output")})
    Image.open(io.BytesIO(http(f"{HOST}/view?{q}", timeout=60))).convert("RGB").save(out, "PNG")
    print(f"[comfy] {name} ({time.time() - t0:.1f}s)", flush=True)
    return out


def cutout_3d_bear(src_path: Path, is_jumping: bool = False, canvas_w: int = 680, canvas_h: int = 920):
    rgb = np.array(Image.open(src_path).convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape
    mx = np.max(rgb, axis=2)
    mn = np.min(rgb, axis=2)
    sat = mx - mn

    # Upper 82%: pure studio white background; Bottom 18%: catch pale cool-grey floor contact shadow (low saturation, never touching saturated blue denim)!
    yy = np.arange(h)[:, None]
    upper_bg = (yy < int(0.82 * h)) & (mx > 234) & (sat < 18)
    lower_bg = (yy >= int(0.82 * h)) & (mx > 168) & (sat < 44)
    cand_bg = upper_bg | lower_bg

    lab, _ = ndi.label(cand_bg)
    border_ids = (
        set(np.unique(lab[0, :]))
        | set(np.unique(lab[-1, :]))
        | set(np.unique(lab[:, 0]))
        | set(np.unique(lab[:, -1]))
    )
    border_ids.discard(0)
    bg = np.isin(lab, list(border_ids))

    fg = ndi.binary_fill_holes(~bg)
    lab_fg, n_fg = ndi.label(fg)
    if n_fg > 1:
        sizes = ndi.sum(fg, lab_fg, range(1, n_fg + 1))
        fg = lab_fg == (1 + int(np.argmax(sizes)))

    # Soft fur-friendly feathered alpha + white halo decontamination!
    fg_eroded = ndi.binary_erosion(fg, iterations=1)
    alpha = np.clip(ndi.gaussian_filter(fg_eroded.astype(np.float32), sigma=1.15), 0.0, 1.0)

    # Unmix white studio background from semi-transparent fur strands so edges look crisp on dark & light scenes!
    edge = (alpha > 0.03) & (alpha < 0.97)
    clean_rgb = rgb.copy()
    a_safe = np.maximum(alpha[..., None], 0.16)
    decontam = (rgb - (1.0 - alpha[..., None]) * 248.0) / a_safe
    clean_rgb[edge] = np.clip(decontam[edge], 0.0, 255.0)

    rgba = np.dstack([clean_rgb.astype(np.uint8), (alpha * 255.0).astype(np.uint8)])

    ys, xs = np.where(alpha > 0.08)
    crop = Image.fromarray(rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1], "RGBA")

    target_h = 855 if not is_jumping else 845
    max_w = canvas_w - 28
    sc = min(target_h / crop.height, max_w / crop.width)
    nw, nh = int(crop.width * sc), int(crop.height * sc)
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    ox = (canvas_w - nw) // 2
    foot_baseline = canvas_h - 14 if not is_jumping else canvas_h - 38
    oy = max(4, foot_baseline - nh)
    canvas.alpha_composite(resized, (ox, oy))
    return canvas


def main():
    # Reuse the gorgeous test_disco.png we already rendered!
    if (RAW_DIR / "test_disco.png").exists() and not (RAW_DIR / "bear_disco.png").exists():
        shutil.copyfile(RAW_DIR / "test_disco.png", RAW_DIR / "bear_disco.png")

    all_jobs = POSES + [("bear_disco", 9102, True, "")]
    for name, seed, is_jump, pose_desc in all_jobs:
        if name != "bear_disco":
            gen_raw(name, seed, CHAR_BIBLE + pose_desc)
        cut = cutout_3d_bear(RAW_DIR / f"{name}.png", is_jumping=is_jump)
        cut.save(OUT_DIR / f"{name}.png", "PNG", optimize=True)
        print(f"[saved cutout] {name}.png {cut.size}", flush=True)

    # Build a quick visual contact sheet on a dark green background to inspect fur edges & consistency!
    thumbs = []
    for name, _, _, _ in all_jobs:
        im = Image.open(OUT_DIR / f"{name}.png")
        th = 280
        tw = int(im.width * th / im.height)
        thumbs.append(im.resize((tw, th), Image.Resampling.LANCZOS))
    cols = 5
    rows = (len(thumbs) + cols - 1) // cols
    cw = max(t.width for t in thumbs) + 12
    sheet = Image.new("RGBA", (cw * cols, 290 * rows), (34, 62, 42, 255))
    for idx, t in enumerate(thumbs):
        sheet.alpha_composite(t, ((idx % cols) * cw + 6, (idx // cols) * 290 + 5))
    sheet.convert("RGB").save(RAW_DIR / "_sheet_3d_bears.jpg", "JPEG", quality=90)

    try:
        http(HOST + "/free", json.dumps({"unload_models": True, "free_memory": True}).encode(), timeout=6)
    except Exception:
        pass
    print("ALL 13 3D PIXAR BEARS READY!", flush=True)


if __name__ == "__main__":
    main()
