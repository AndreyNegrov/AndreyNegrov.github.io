"""Generate & cut out all 13 vibrant 2D viral TV-cartoon Mishka poses into game/img/bear_viral/."""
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
RAW_DIR = ROOT / "assets" / "bear_2d_viral_raw"
OUT_DIR = ROOT / "game" / "img" / "bear_viral"
RAW_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)

BIBLE_2D = (
    "Expressive vibrant 2D cartoon TV animation character illustration in the style of modern Disney 2D, Gravity Falls, and Cartoon Network, "
    "strictly flat 2D hand-drawn cel-shaded animation with crisp bold dark-brown outlines and bright cartoon highlights, NOT 3D, NOT CGI, NOT realistic fur: "
    "an irresistibly funny, cool, chubby little brown BEAR cub (clearly a round chubby forest bear, wide round cheeks, short small round bear ears on top of head, big shiny black oval bear nose, strictly NOT a dog or puppy!) "
    "with HUGE expressive lively cartoon eyes with bright emerald-green irises, thick expressive eyebrows, rosy cheeks, "
    "wearing a cool bright red baseball cap with a yellow patch on the front and his round brown bear ears poking out on the sides, "
    "a bright red-and-yellow striped neck scarf, a vibrant electric-blue hoodie with a big glowing golden star on the chest, "
    "and chunky bright red-and-white cartoon sneakers! "
    "Super charismatic viral kids cartoon mascot energy, vibrant saturated colors, dynamic expressive pose. "
    "Full body visible from red cap to sneakers, centered with generous margin around, isolated on a pure flat solid #FFFFFF white background, strictly zero shadow, zero text. "
)

POSES = [
    (
        "bear_idle", 5201, False,
        "Standing upright facing the viewer in a cool bouncy friendly 2D cartoon pose with hands on hips and a warm cheerful closed-mouth smile."
    ),
    (
        "bear_blink", 5201, False,
        "Standing upright facing the viewer in a cool bouncy friendly 2D cartoon pose with hands on hips, both eyes happily closed in a cute curved-line cartoon blink, warm cheerful smile."
    ),
    (
        "bear_talk", 5203, False,
        "Standing facing the viewer and talking excitedly like a kids cartoon show host, one paw gesturing warmly forward, huge cheerful open-mouth smile mid-speech."
    ),
    (
        "bear_wave", 5204, False,
        "Standing facing the viewer and waving hello enthusiastically with one big brown paw raised high above his head, huge energetic toothy welcoming grin."
    ),
    (
        "bear_listen", 5205, False,
        "Leaning forward curiously toward the viewer, cupping one paw behind his round bear ear to listen carefully, wide excited sparkling green eyes, encouraging smile."
    ),
    (
        "bear_hum", 5206, False,
        "Standing with both paws resting playfully on his blue hoodie chest, eyes happily closed in curved smiles, lips pressed tightly together humming with cute slightly puffed cheeks."
    ),
    (
        "bear_whisper", 5207, False,
        "Leaning playfully forward holding one finger gently right up to his smiling lips in a mischievous 'Shhh!' secret cartoon gesture, wide twinkling green eyes."
    ),
    (
        "bear_giant", 5208, False,
        "Standing wide in a funny heroic superhero pose flexing both arms up strong like a playful cartoon giant, huge excited roaring toothy grin."
    ),
    (
        "bear_happy", 5209, True,
        "Jumping super high in the air with joy, both arms thrown wide open in victory, red sneakers kicked off the ground, huge ecstatic laughing toothy grin."
    ),
    (
        "bear_yummy", 5210, False,
        "Rubbing his belly happily with one paw and touching his rosy cheek with the other in pure yummy delight, eyes squeezed shut in happy arcs, tongue playfully licking his lip."
    ),
    (
        "bear_sad", 5211, False,
        "Standing with slumped shoulders, gently scratching the side of his red baseball cap with one paw, big glossy cute puzzled cartoon eyes and a tiny pout, not crying."
    ),
    (
        "bear_dance", 5212, True,
        "Wearing giant shiny golden star-shaped sunglasses and chunky red DJ headphones over his red cap, dancing energetically with both arms pumping the air and one red sneaker kicked up, huge laughing toothy grin."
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
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "slogi_tv/bear2d_pack"}},
    }


def gen_raw(name: str, seed: int, prompt: str) -> Path:
    out = RAW_DIR / f"{name}.png"
    if out.exists() and out.stat().st_size > 30_000:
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


def cutout_2d_bear(src_path: Path, is_jumping: bool = False, canvas_w: int = 680, canvas_h: int = 920):
    rgb = np.array(Image.open(src_path).convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape
    mx = np.max(rgb, axis=2)
    mn = np.min(rgb, axis=2)
    sat = mx - mn

    # 2D dark-brown outlines seal all white sneakers/eyes inside! So border-connected white/light-grey is 100% pure BG + floor oval shadow!
    cand_bg = (mx > 195) & (sat < 22)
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

    fg_eroded = ndi.binary_erosion(fg, iterations=1)
    alpha = np.clip(ndi.gaussian_filter(fg_eroded.astype(np.float32), sigma=0.85), 0.0, 1.0)
    rgba = np.dstack([rgb.astype(np.uint8), (alpha * 255.0).astype(np.uint8)])

    ys, xs = np.where(alpha > 0.1)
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
    if (RAW_DIR / "test_2d_disco.png").exists() and not (RAW_DIR / "bear_disco.png").exists():
        shutil.copyfile(RAW_DIR / "test_2d_disco.png", RAW_DIR / "bear_disco.png")

    all_jobs = POSES + [("bear_disco", 5102, True, "")]
    for name, seed, is_jump, pose_desc in all_jobs:
        if name != "bear_disco":
            gen_raw(name, seed, BIBLE_2D + pose_desc)
        cut = cutout_2d_bear(RAW_DIR / f"{name}.png", is_jumping=is_jump)
        cut.save(OUT_DIR / f"{name}.png", "PNG", optimize=True)
        print(f"[saved 2d] {name}.png {cut.size}", flush=True)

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
    sheet.convert("RGB").save(RAW_DIR / "_sheet_2d_viral.jpg", "JPEG", quality=90)

    try:
        http(HOST + "/free", json.dumps({"unload_models": True, "free_memory": True}).encode(), timeout=6)
    except Exception:
        pass
    print("ALL 13 2D VIRAL BEARS READY!", flush=True)


if __name__ == "__main__":
    main()
