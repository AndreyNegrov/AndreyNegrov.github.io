"""Generate complete art pack for 'Шкодная Кухня Мишки' (v23) via ComfyUI:
1. Cozy vibrant 2D cartoon kitchen background (bg_kitchen.jpg)
2. 5 hilarious new 2D cartoon Mishka reaction sprites (bear_chef, bear_spicy, bear_sour, bear_freeze, bear_gross)
3. 8 glossy die-cut food & prank stickers + 1 magical cooking pot sticker!
Frees ComfyUI VRAM at the end for F5-TTS voice synthesis."""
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
from PIL import Image, ImageFilter

HOST = "http://127.0.0.1:8188"
ROOT = Path(__file__).resolve().parent
RAW_DIR = ROOT / "assets" / "kitchen_raw"
IMG_DIR = ROOT / "game" / "img"
VIRAL_DIR = IMG_DIR / "bear_viral"
PLUSH_DIR = IMG_DIR / "bear_plush"
RAW_DIR.mkdir(parents=True, exist_ok=True)
VIRAL_DIR.mkdir(parents=True, exist_ok=True)
PLUSH_DIR.mkdir(parents=True, exist_ok=True)

KITCHEN_BG_PROMPT = (
    "Full-bleed vibrant 2D children's TV cartoon animation background in the style of modern Disney 2D and Toca Kitchen, "
    "crisp clean linework, warm cheerful cel-shaded lighting, rich appetizing colors. "
    "Wide interior shot of a cozy, colorful magical cartoon kitchen: open warm wooden floor space in the lower-left foreground like a stage for a character to stand, "
    "pastel turquoise kitchen cabinets, a sunny window with curtains showing blue sky, colorful jars and pans on shelves in the background. "
    "Completely empty of characters, no animals, no people. Strictly zero text, zero letters, zero signs."
)

BIBLE_2D = (
    "Expressive vibrant 2D cartoon TV animation character illustration in the style of modern Disney 2D, Gravity Falls, and Cartoon Network, "
    "strictly flat 2D hand-drawn cel-shaded animation with crisp bold dark-brown outlines and bright cartoon highlights, NOT 3D, NOT CGI, NOT realistic fur: "
    "an irresistibly funny, cool, chubby little brown BEAR cub (clearly a round chubby forest bear, wide round cheeks, short small round bear ears on top of head, big shiny black oval bear nose, strictly NOT a dog or puppy!) "
    "with HUGE expressive lively cartoon eyes with bright emerald-green irises, thick expressive eyebrows, "
    "wearing a cool bright red baseball cap with a yellow patch on the front and his round brown bear ears poking out on the sides, "
    "a bright red-and-yellow striped neck scarf, a vibrant electric-blue hoodie with a big glowing golden star on the chest, "
    "and chunky bright red-and-white cartoon sneakers! "
    "Full body visible from head to sneakers, centered with generous margin around, isolated on a pure flat solid #FFFFFF white background, strictly zero shadow, zero text. "
)

BEAR_REACTIONS = [
    (
        "bear_chef", 6101,
        "Holding a shiny silver cartoon spoon in one paw and fork in the other paw eagerly, licking his lips with a huge excited hungry smile, ready to taste food!"
    ),
    (
        "bear_spicy", 6102,
        "Hilarious cartoon spicy chili reaction: his cheeks and face are bright tomato-red, a bright orange-yellow cartoon fire flame puffing out of his wide-open mouth, fanning his tongue frantically with both paws in funny panic, eyes wide!"
    ),
    (
        "bear_sour", 6103,
        "Hilarious extreme sour lemon reaction: eyes squeezed tightly shut in funny crinkles, cheeks sucked inward, mouth puckered into a tiny funny wavy star shape, both paws hugging his cheeks shivering!"
    ),
    (
        "bear_freeze", 6104,
        "Hilarious cartoon brain-freeze icy reaction: covered in cute translucent cyan frost crystals and tiny icicles hanging from his cap brim, hugging himself tightly with both arms shivering, teeth chattering!"
    ),
    (
        "bear_gross", 6105,
        "Hilarious slapstick 'Ew yucky!' cartoon reaction: pinching his nose shut with one paw and waving the other paw away, sticking his tongue out in disgust ('Bleh!') with eyes squinted, funny disgusted expression!"
    ),
]

STYLE_FOOD = (
    "Cute polished vibrant 2D cartoon game icon illustration in Toca Kitchen style, clean bold dark outline silhouette, "
    "centered with generous empty margin around, isolated on a pure flat solid #FFFFFF white background, "
    "ultra-vivid appetizing glossy cartoon colors, strictly zero text, zero letters, zero watermarks. "
)

FOOD_STICKERS = [
    ("food_pizza.png", 6201, STYLE_FOOD + "A delicious cheesy cartoon slice of pepperoni pizza with stretchy golden melted cheese and bright red pepperoni slices."),
    ("food_cake.png", 6202, STYLE_FOOD + "A festive cute slice of layered chocolate-and-pink-cream birthday cake topped with whipped cream and a glossy red strawberry."),
    ("food_banana.png", 6203, STYLE_FOOD + "A bright sunny yellow half-peeled cheerful cartoon banana, appetizing glossy highlights."),
    ("food_chili.png", 6204, STYLE_FOOD + "A fiery glowing bright-red cartoon hot chili pepper with a green stem and cute little orange-yellow fire flame sparks around it."),
    ("food_lemon.png", 6205, STYLE_FOOD + "A bright neon-yellow juicy cartoon lemon cut in half with shiny sour juice droplets splashing."),
    ("food_icepop.png", 6206, STYLE_FOOD + "A giant glowing arctic-cyan-and-blue super-frozen ice popsicle on a wooden stick with shiny frost crystals and snowflakes."),
    ("food_boot.png", 6207, STYLE_FOOD + "A hilarious beat-up muddy old brown cartoon boot with a silly polka-dot green smelly sock sticking out of the top."),
    ("food_potion.png", 6208, STYLE_FOOD + "A magical glowing rainbow fizzy soda cup with a curly straw and colorful sparkling soap bubbles overflowing from the top."),
    ("item_pot.png", 6209, STYLE_FOOD + "A big cheerful shiny purple-and-gold magical cartoon cooking pot cauldron with two side handles, bubbling with colorful magic."),
]


def http(url, data=None, timeout=60):
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"} if data else {})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def make_workflow(prompt: str, w: int, h: int, seed: int):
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
            "seed": seed, "steps": 9, "cfg": 1.0, "sampler_name": "res_multistep", "scheduler": "simple", "denoise": 1.0}},
        "9": {"class_type": "VAEDecode", "inputs": {"samples": ["8", 0], "vae": ["3", 0]}},
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "slogi_tv/kitchen"}},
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
    Image.open(io.BytesIO(http(f"{HOST}/view?{q}", timeout=60))).convert("RGBA").save(out, "PNG")
    print(f"[comfy] {raw_name} ({time.time() - t0:.1f}s)", flush=True)
    return out


def cutout_2d_bear(src_path: Path, canvas_w: int = 680, canvas_h: int = 920):
    rgb = np.array(Image.open(src_path).convert("RGB"), dtype=np.float32)
    mx = np.max(rgb, axis=2)
    mn = np.min(rgb, axis=2)
    sat = mx - mn
    cand_bg = (mx > 195) & (sat < 22)
    lab, _ = ndi.label(cand_bg)
    border_ids = set(np.unique(lab[0, :])) | set(np.unique(lab[-1, :])) | set(np.unique(lab[:, 0])) | set(np.unique(lab[:, -1]))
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
    sc = min(855 / crop.height, (canvas_w - 28) / crop.width)
    nw, nh = int(crop.width * sc), int(crop.height * sc)
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    ox = (canvas_w - nw) // 2
    oy = max(4, canvas_h - 14 - nh)
    canvas.alpha_composite(resized, (ox, oy))
    return canvas


def export_sticker(src_path: Path, dst_path: Path, target_size: int = 440, border_px: int = 10):
    im = Image.open(src_path).convert("RGBA")
    arr = np.array(im)
    rgb = arr[:, :, :3].astype(np.int16)
    mx = np.max(rgb, axis=2)
    mn = np.min(rgb, axis=2)
    cand = (mx > 218) & ((mx - mn) < 22)
    lab, _ = ndi.label(cand)
    border = set(np.unique(lab[0])) | set(np.unique(lab[-1])) | set(np.unique(lab[:, 0])) | set(np.unique(lab[:, -1]))
    border.discard(0)
    fg = ndi.binary_fill_holes(~np.isin(lab, list(border)))
    fg_eroded = ndi.binary_erosion(fg, iterations=1)
    alpha_fg = ndi.gaussian_filter(fg_eroded.astype(np.float32), sigma=1.0)

    ys, xs = np.where(fg_eroded)
    if len(xs) > 10:
        pad = 20
        x0, x1 = max(0, xs.min() - pad), min(im.width, xs.max() + pad)
        y0, y1 = max(0, ys.min() - pad), min(im.height, ys.max() + pad)
        arr = arr[y0:y1, x0:x1]
        alpha_fg = alpha_fg[y0:y1, x0:x1]

    h0, w0 = alpha_fg.shape
    scale = (target_size - border_px * 4 - 20) / max(h0, w0)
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


def main():
    # 1. Kitchen background
    raw_bg = gen_raw("bg_kitchen.png", 1536, 864, 6001, KITCHEN_BG_PROMPT)
    Image.open(raw_bg).convert("RGB").resize((1920, 1080), Image.Resampling.LANCZOS).save(
        IMG_DIR / "bg_kitchen.jpg", "JPEG", quality=91, optimize=True
    )
    print("[saved bg] bg_kitchen.jpg", flush=True)

    # 2. 5 hilarious 2D Mishka reaction poses (also copy fallback to plush folder so skin switch never 404s!)
    for name, seed, desc in BEAR_REACTIONS:
        raw_p = gen_raw(f"{name}.png", 896, 1152, seed, BIBLE_2D + desc)
        cut = cutout_2d_bear(raw_p)
        cut.save(VIRAL_DIR / f"{name}.png", "PNG", optimize=True)
        if not (PLUSH_DIR / f"{name}.png").exists():
            shutil.copyfile(VIRAL_DIR / f"{name}.png", PLUSH_DIR / f"{name}.png")
        print(f"[saved bear reaction] {name}.png", flush=True)

    # 3. 8 food stickers + 1 magical cooking pot
    for fname, seed, prompt in FOOD_STICKERS:
        raw_f = gen_raw(fname, 768, 768, seed, prompt)
        export_sticker(raw_f, IMG_DIR / fname)
        print(f"[saved food] {fname}", flush=True)

    try:
        http(HOST + "/free", json.dumps({"unload_models": True, "free_memory": True}).encode(), timeout=8)
        print("Freed ComfyUI VRAM!", flush=True)
    except Exception as e:
        print("ComfyUI free note:", e, flush=True)

    print("ALL KITCHEN ART READY!", flush=True)


if __name__ == "__main__":
    main()
