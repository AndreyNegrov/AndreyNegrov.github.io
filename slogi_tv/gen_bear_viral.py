"""Generate & cut out all 13 viral TV-cartoon superstar Mishka poses into game/img/bear_viral/."""
import io
import json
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
RAW_DIR = ROOT / "assets" / "bear_viral_raw"
OUT_DIR = ROOT / "game" / "img" / "bear_viral"
RAW_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)

VIRAL_BIBLE = (
    "Vibrant stylized 3D TV cartoon character render like Paw Patrol, Illumination, and Be-be-bears (Ми-ми-мишки), "
    "NOT a realistic plush teddy bear, smooth stylized matte vinyl-soft cartoon fur with zero hairy fuzz: "
    "an ultra-charismatic, mischievous, super fun little cartoon brown bear cub with an oversized round head, "
    "huge expressive glossy bright sky-blue cartoon eyes, bold expressive eyebrows, big cheerful goofy smile, "
    "wearing a cool bright red baseball cap with his two round bear ears popping out on the sides, "
    "a vibrant electric-cyan zip-up hoodie with a bright yellow lightning-bolt emblem on the chest, "
    "and chunky bright red-and-yellow cartoon sneakers with dark blue soles! "
    "Ultra-vivid saturated cartoon colors, playful energetic appeal that 4-year-old kids instantly adore, clean crisp cartoon silhouette, bright studio lighting. "
    "Full body visible from red cap to sneakers, centered with generous empty margin around, isolated on a pure flat solid #FFFFFF white background, "
    "strictly no floor, no ground shadow, no props, zero text. "
)

POSES = [
    (
        "bear_idle", 7601, False,
        "Standing upright facing the viewer in a cool bouncy friendly cartoon pose with hands on hips and a warm cheerful closed-mouth smile."
    ),
    (
        "bear_blink", 7601, False,
        "Standing upright facing the viewer in a cool bouncy friendly cartoon pose with hands on hips, eyes happily closed in a cute playful blink, warm cheerful smile."
    ),
    (
        "bear_talk", 7603, False,
        "Standing facing the viewer and talking excitedly like a kids TV host, one paw gesturing warmly forward, huge cheerful open-mouth smile mid-sentence."
    ),
    (
        "bear_wave", 7604, False,
        "Standing facing the viewer and waving hello enthusiastically with one paw raised high above his head, huge energetic welcoming grin."
    ),
    (
        "bear_listen", 7605, False,
        "Leaning forward curiously toward the viewer, cupping one paw behind his big round ear to listen carefully, wide excited sparkling sky-blue eyes, encouraging smile."
    ),
    (
        "bear_hum", 7606, False,
        "Standing with both paws pressed playfully on his hoodie chest, eyes happily squinted shut, lips pressed tightly together humming with cute slightly puffed cheeks."
    ),
    (
        "bear_whisper", 7607, False,
        "Leaning playfully forward holding one index finger right up to his smiling lips in a cute mischievous 'Shhh!' secret gesture, wide sparkling eyes."
    ),
    (
        "bear_giant", 7608, False,
        "Standing wide in a heroic superhero stance flexing both arms up strong like a playful cartoon giant, huge funny excited roaring grin."
    ),
    (
        "bear_happy", 7609, True,
        "Jumping super high in the air with joy, both arms thrown wide open in victory, sneakers kicked off the ground, huge ecstatic laughing smile."
    ),
    (
        "bear_yummy", 7610, False,
        "Rubbing his belly happily with one paw and touching his cheek with the other in pure yummy delight, eyes squeezed shut in bliss, tongue playfully licking his lip."
    ),
    (
        "bear_sad", 7611, False,
        "Standing with slumped shoulders, gently scratching the side of his red baseball cap with one paw, huge glossy cute puzzled cartoon eyes and a tiny playful pout, not crying."
    ),
    (
        "bear_dance", 7612, True,
        "Wearing cool glowing neon-yellow party glasses and chunky red-and-blue DJ headphones over his red cap, grooving joyfully with both arms pumping the air and one sneaker kicked up, huge party grin."
    ),
    (
        "bear_disco", 7613, True,
        "Wearing cool glowing neon-yellow party glasses and chunky red-and-blue DJ headphones over his red cap, striking an iconic viral cartoon disco pose pointing one finger high to the sky and stepping one sneaker forward, huge laughing grin."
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
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "slogi_tv/bear_viral_pack"}},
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


def cutout_viral_bear(src_path: Path, is_jumping: bool = False, canvas_w: int = 680, canvas_h: int = 920):
    rgb = np.array(Image.open(src_path).convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape
    mx = np.max(rgb, axis=2)
    mn = np.min(rgb, axis=2)
    sat = mx - mn

    yy = np.arange(h)[:, None]
    upper_bg = (yy < int(0.84 * h)) & (mx > 236) & (sat < 16)
    lower_bg = (yy >= int(0.84 * h)) & (mx > 175) & (sat < 38)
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

    fg_eroded = ndi.binary_erosion(fg, iterations=1)
    alpha = np.clip(ndi.gaussian_filter(fg_eroded.astype(np.float32), sigma=1.0), 0.0, 1.0)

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
    for name, seed, is_jump, pose_desc in POSES:
        gen_raw(name, seed, VIRAL_BIBLE + pose_desc)
        cut = cutout_viral_bear(RAW_DIR / f"{name}.png", is_jumping=is_jump)
        cut.save(OUT_DIR / f"{name}.png", "PNG", optimize=True)
        print(f"[saved viral] {name}.png {cut.size}", flush=True)

    thumbs = []
    for name, _, _, _ in POSES:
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
    sheet.convert("RGB").save(RAW_DIR / "_sheet_viral_bears.jpg", "JPEG", quality=90)

    try:
        http(HOST + "/free", json.dumps({"unload_models": True, "free_memory": True}).encode(), timeout=6)
    except Exception:
        pass
    print("ALL 13 VIRAL CARTOON BEARS READY!", flush=True)


if __name__ == "__main__":
    main()
