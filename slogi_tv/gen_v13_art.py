"""Generate v13 expansion art via ComfyUI (Z-Image Turbo):
- 3 new magical world backgrounds (Sky Island for С, Carnival Park for Ш, Giant Flower Glade for Ж)
- 3 new mystery container pairs (Surprise Egg, Party Gift Box, Glowing Magic Flower Bud — closed & open!)
- 4 new prize stickers for letter Ж (Жаба, Жук, Пирожок, Жираф)
- 1 new Superstar Disco DJ Mishka pose (bear_disco.png)
Frees ComfyUI VRAM when done so MusicGen & F5-TTS have full 16 GB GPU."""
import io
import json
import time
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

import numpy as np
import scipy.ndimage as ndi
from PIL import Image, ImageFilter

HOST = "http://127.0.0.1:8188"
ROOT = Path(__file__).resolve().parent
RAW_DIR = ROOT / "assets" / "v13_raw"
OUT_DIR = ROOT / "game" / "img"
RAW_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)

STYLE_BG = (
    "Full-bleed 2D children's storybook animation still, warm charming Pixar and modern preschool TV cartoon aesthetic, "
    "crisp clean linework, rich sunlit gouache and cel-shaded lighting, vibrant cheerful colors. "
    "Completely empty of characters, no animals, no people. The lower-left foreground is open flat ground like a stage for a character. "
    "Strictly zero text, zero letters, zero signs, zero watermarks."
)

BACKGROUNDS = [
    (
        "bg_sky_island.jpg", 8101,
        STYLE_BG + " Wide shot of a magical sunny seaside cliff and fluffy cloud island: soft sandy-grassy path in the lower-left foreground, "
        "sparkling turquoise ocean below, a cute red-and-white striped toy lighthouse in the far right distance, pastel rainbow arching across a bright sky with fluffy white clouds."
    ),
    (
        "bg_carnival.jpg", 8202,
        STYLE_BG + " Wide shot of a cheerful fairy-tale festival park meadow: soft sunlit green grass in the lower-left foreground, "
        "colorful bunting flags strung high between trees, a pastel whimsical carousel and ferris wheel softly visible in the distant background, floating confetti."
    ),
    (
        "bg_flower_glade.jpg", 8303,
        STYLE_BG + " Wide shot of an enchanted giant-flower glade for tiny bugs: mossy sunlit clearing in the lower-left foreground, "
        "towering oversized colorful daisies, glowing bluebells, friendly red-spotted mushrooms, warm golden sunbeams filtering through lush leaves."
    ),
]

STYLE_STICKER = (
    "Cute polished 2D children's game reward illustration, clean bold dark outline silhouette, centered with generous empty margin around, "
    "isolated on a pure flat solid #FFFFFF white background, vibrant cheerful colors, soft glossy highlights, "
    "strictly zero text, zero letters, zero numbers, zero watermarks anywhere. "
)

STICKERS = [
    # 3 new Mystery Container pairs (Closed & Open!)
    (
        "box_egg.png", 8401,
        STYLE_STICKER + "A chunky glossy magical surprise egg painted with bright sky-blue, yellow, and pink polka-dot stripes and wrapped with a big shiny red satin bow around the middle."
    ),
    (
        "box_egg_open.png", 8402,
        STYLE_STICKER + "The bottom half of a cracked-open colorful polka-dot magical surprise egg shell, bright golden magical light and little stars sparkling upward out of the open jagged rim."
    ),
    (
        "box_gift.png", 8411,
        STYLE_STICKER + "A chunky festive square carnival gift box wrapped in glossy purple-and-magenta striped paper with thick shiny golden ribbons and a huge puffy gold bow on top."
    ),
    (
        "box_gift_open.png", 8412,
        STYLE_STICKER + "A festive purple-and-gold gift box with its lid popped wide open, warm bright golden light, sparkles, and colorful party streamers bursting out from inside."
    ),
    (
        "box_flower.png", 8421,
        STYLE_STICKER + "A large magical closed fairy-tale lotus-tulip flower bud with plump glowing emerald-green leaves at the base and tightly closed golden-pink petals shimmering with magic."
    ),
    (
        "box_flower_open.png", 8422,
        STYLE_STICKER + "A wide-open blooming magical fairy-tale flower blossom with radiant pink-and-gold petals spread open like a cup, glowing warm golden pollen light rising from its center."
    ),

    # 4 Prize Stickers for Letter Ж (ЖА, ЖУ, ЖО, ЖИ)
    (
        "item_zhaba.png", 8501,
        STYLE_STICKER + "An adorable chubby smiling bright-green cartoon frog-toad wearing a tiny shiny gold crown, big happy eyes, rosy cheeks, sitting cheerfully ready to hop."
    ),
    (
        "item_zhuk.png", 8502,
        STYLE_STICKER + "A super cute friendly round cartoon beetle bug with shiny iridescent blue-and-orange wing shells, big cheerful eyes, tiny cute antennae, smiling and fluttering transparent little wings."
    ),
    (
        "item_pirozhok.png", 8503,
        STYLE_STICKER + "A plump golden-brown freshly baked Russian sweet bun pirozhok with glossy glaze and a cute little red berry peeking on top, warm appetizing storybook cartoon illustration."
    ),
    (
        "item_zhiraf.png", 8504,
        STYLE_STICKER + "An adorable cute baby cartoon giraffe with warm yellow fur, orange spots, big friendly dark eyes, cute little ossicones on its head, smiling happily."
    ),
]

BEAR_DISCO_PROMPT = (
    "A cute chubby cartoon brown bear cub character: warm chocolate-brown fur, round fluffy ears with light tan inner ears, "
    "light tan oval muzzle, small glossy black nose, soft rosy cheeks, light tan round belly, short stubby legs, "
    "wearing a cozy sky-blue knitted scarf around his neck AND oversized cool shiny yellow star-shaped party sunglasses and bright red DJ headphones! "
    "Striking an energetic superstar disco dance pose with one paw pointing high to the sky and one foot grooved forward, huge joyful open-mouth grin. "
    "Clean bold dark-brown outline, smooth cel shading, high-quality 2D children's storybook animation style. "
    "Full body visible from ears to feet, centered with generous empty margin around, isolated on a pure flat solid #FFFFFF white background, no ground, no shadow, strictly zero text."
)


def http(url, data=None, timeout=60):
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"} if data else {})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def make_workflow(prompt, w, h, seed, steps=8):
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
            "seed": seed, "steps": steps, "cfg": 1.0, "sampler_name": "res_multistep", "scheduler": "simple", "denoise": 1.0}},
        "9": {"class_type": "VAEDecode", "inputs": {"samples": ["8", 0], "vae": ["3", 0]}},
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "slogi_tv/v13"}},
    }


def gen_raw(raw_name: str, w: int, h: int, seed: int, prompt: str) -> Path:
    out = RAW_DIR / raw_name
    if out.exists() and out.stat().st_size > 20_000:
        return out
    t0 = time.time()
    body = json.dumps({"prompt": make_workflow(prompt, w, h, seed), "client_id": uuid.uuid4().hex}).encode()
    pid = json.loads(http(HOST + "/prompt", body))["prompt_id"]
    while True:
        hist = json.loads(http(f"{HOST}/history/{pid}"))
        if pid in hist:
            item = hist[pid]
            if item.get("status", {}).get("status_str") == "error":
                raise RuntimeError(f"{raw_name}: {item['status'].get('messages')}")
            images = [im for o in item.get("outputs", {}).values() for im in o.get("images", [])]
            if images:
                break
        if time.time() - t0 > 300:
            raise TimeoutError(raw_name)
        time.sleep(0.35)
    im = images[0]
    q = urllib.parse.urlencode({"filename": im["filename"], "subfolder": im.get("subfolder", ""), "type": im.get("type", "output")})
    png = http(f"{HOST}/view?{q}", timeout=60)
    Image.open(io.BytesIO(png)).convert("RGBA").save(out, "PNG")
    print(f"[comfy] {raw_name} ({time.time() - t0:.1f}s)", flush=True)
    return out


def bg_white_mask(rgb: np.ndarray) -> np.ndarray:
    r, g, b = rgb[..., 0].astype(int), rgb[..., 1].astype(int), rgb[..., 2].astype(int)
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    cand = (mx > 215) & ((mx - mn) < 24)
    lab, _ = ndi.label(cand)
    border = set(np.unique(lab[0])) | set(np.unique(lab[-1])) | set(np.unique(lab[:, 0])) | set(np.unique(lab[:, -1]))
    border.discard(0)
    return np.isin(lab, list(border))


def export_sticker(src_path: Path, dst_path: Path, target_size: int = 480, border_px: int = 10):
    im = Image.open(src_path).convert("RGBA")
    arr = np.array(im)
    fg_mask = ndi.binary_fill_holes(~bg_white_mask(arr[:, :, :3]))
    fg_eroded = ndi.binary_erosion(fg_mask, iterations=1)
    alpha_fg = ndi.gaussian_filter(fg_eroded.astype(np.float32), sigma=1.0)

    ys, xs = np.where(fg_eroded)
    if len(xs) > 10:
        pad = 20
        x0, x1 = max(0, xs.min() - pad), min(im.width, xs.max() + pad)
        y0, y1 = max(0, ys.min() - pad), min(im.height, ys.max() + pad)
        arr = arr[y0:y1, x0:x1]
        alpha_fg = alpha_fg[y0:y1, x0:x1]

    h0, w0 = alpha_fg.shape
    scale = (target_size - border_px * 4 - 24) / max(h0, w0)
    nw, nh = max(1, int(w0 * scale)), max(1, int(h0 * scale))

    fg_rgba = arr.copy()
    fg_rgba[:, :, 3] = np.clip(alpha_fg * 255.0, 0, 255).astype(np.uint8)
    fg_pil = Image.fromarray(fg_rgba, "RGBA").resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (target_size, target_size), (0, 0, 0, 0))
    ox, oy = (target_size - nw) // 2, (target_size - nh) // 2

    fg_a = np.array(fg_pil)[:, :, 3] > 25
    dilated = ndi.binary_dilation(fg_a, iterations=border_px)
    sticker_mask = Image.fromarray((dilated.astype(np.uint8) * 255), "L").filter(ImageFilter.GaussianBlur(1.1))

    white_layer = Image.new("RGBA", (nw, nh), (255, 255, 255, 0))
    white_layer.putalpha(sticker_mask)
    canvas.alpha_composite(white_layer, (ox, oy))
    canvas.alpha_composite(fg_pil, (ox, oy))
    canvas.save(dst_path, "PNG", optimize=True)


def export_bear_disco(src_path: Path, dst_path: Path):
    ref_size = Image.open(OUT_DIR / "bear_dance.png").size  # e.g. (645, 900)
    tw, th = ref_size
    rgb = np.array(Image.open(src_path).convert("RGB"))
    fg = ndi.binary_fill_holes(~bg_white_mask(rgb))
    lab, n = ndi.label(fg)
    if n > 1:
        sizes = ndi.sum(fg, lab, range(1, n + 1))
        fg = lab == (1 + int(np.argmax(sizes)))
    fg = ndi.binary_erosion(fg, iterations=2)
    alpha = (np.clip(ndi.gaussian_filter(fg.astype(np.float32), 0.9), 0, 1) * 255).astype(np.uint8)
    rgba = np.dstack([rgb, alpha])

    ys, xs = np.where(fg)
    crop = Image.fromarray(rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1], "RGBA")
    target_h = int(th * 0.96)
    sc = min(target_h / crop.height, (tw * 0.96) / crop.width)
    resized = crop.resize((int(crop.width * sc), int(crop.height * sc)), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    ox = (tw - resized.width) // 2
    oy = th - resized.height - int(th * 0.015)
    canvas.alpha_composite(resized, (ox, max(0, oy)))
    canvas.save(dst_path, "PNG", optimize=True)


def main():
    # 1. Generate & save 3 full-HD world backgrounds
    for jpg_name, seed, prompt in BACKGROUNDS:
        raw_p = gen_raw(jpg_name.replace(".jpg", ".png"), 1536, 864, seed, prompt)
        Image.open(raw_p).convert("RGB").resize((1920, 1080), Image.Resampling.LANCZOS).save(
            OUT_DIR / jpg_name, "JPEG", quality=91, optimize=True
        )
        print(f"[saved bg] {jpg_name}", flush=True)

    # 2. Generate & cut out 10 stickers (6 mystery containers + 4 Ж prizes)
    for png_name, seed, prompt in STICKERS:
        raw_p = gen_raw(png_name, 768, 768, seed, prompt)
        export_sticker(raw_p, OUT_DIR / png_name)
        print(f"[saved sticker] {png_name}", flush=True)

    # 3. Generate & cut out Superstar Disco DJ Mishka
    raw_disco = gen_raw("bear_disco_raw.png", 896, 1152, 8601, BEAR_DISCO_PROMPT)
    export_bear_disco(raw_disco, OUT_DIR / "bear_disco.png")
    print("[saved bear] bear_disco.png", flush=True)

    # 4. Free ComfyUI VRAM for MusicGen & F5-TTS!
    try:
        http(HOST + "/free", json.dumps({"unload_models": True, "free_memory": True}).encode(), timeout=8)
        print("Freed ComfyUI VRAM!", flush=True)
    except Exception as e:
        print("ComfyUI free note:", e, flush=True)

    print("ALL V13 ART GENERATED!", flush=True)


if __name__ == "__main__":
    main()
