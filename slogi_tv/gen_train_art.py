"""Generate 2D Cartoon Art Pack for '🚂 Паровозик Слов!' (v24) via ComfyUI:
1. Sunny 2D railway station valley background (bg_railway.jpg)
2. 2D Cartoon Conductor Mishka pose (bear_conductor.png)
3. Bright Red-and-Gold 2D Cartoon Steam Locomotive facing left (train_loco.png)
4. 8 Phonetic Bukvar First-Word Stickers (word_mama, word_papa, word_misha, word_myshi, word_kasha, word_luzha, word_mukha, word_lisa)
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
RAW_DIR = ROOT / "assets" / "train_raw"
IMG_DIR = ROOT / "game" / "img"
VIRAL_DIR = IMG_DIR / "bear_viral"
PLUSH_DIR = IMG_DIR / "bear_plush"
RAW_DIR.mkdir(parents=True, exist_ok=True)
VIRAL_DIR.mkdir(parents=True, exist_ok=True)
PLUSH_DIR.mkdir(parents=True, exist_ok=True)

RAILWAY_BG_PROMPT = (
    "Full-bleed vibrant 2D children's TV cartoon animation background in the style of modern Disney 2D and Reading Eggs, "
    "crisp clean linework, warm sunny cel-shaded lighting, rich cheerful colors. "
    "Wide scenic view of a magical sunny cartoon railway meadow station: open warm wooden station deck in the lower-left foreground for a character to stand, "
    "emerald green rolling hills with wildflowers, colorful cozy toy-like station cottage in the background, bright blue sky with fluffy white clouds. "
    "Completely empty of characters, no trains, no animals, no people. Strictly zero text, zero letters, zero signs."
)

BIBLE_2D = (
    "Expressive vibrant 2D cartoon TV animation character illustration in the style of modern Disney 2D, Gravity Falls, and Cartoon Network, "
    "strictly flat 2D hand-drawn cel-shaded animation with crisp bold dark-brown outlines and bright cartoon highlights, NOT 3D, NOT CGI, NOT realistic fur: "
    "an irresistibly funny, cool, chubby little brown BEAR cub (clearly a round chubby forest bear, wide round cheeks, short small round bear ears on top of head, big shiny black oval bear nose, strictly NOT a dog or puppy!) "
    "with HUGE expressive lively cartoon eyes with bright emerald-green irises, thick expressive eyebrows, "
    "wearing a cool bright royal-blue-and-gold train conductor cap with a golden star badge on the front and his round brown bear ears poking out on the sides, "
    "a bright red-and-yellow striped neck scarf, a vibrant electric-blue hoodie with a big glowing golden star on the chest, "
    "and chunky bright red-and-white cartoon sneakers! "
    "Full body visible from head to sneakers, centered with generous margin around, isolated on a pure flat solid #FFFFFF white background, strictly zero shadow, zero text. "
    "Standing proudly with a big joyful smile, waving one paw high to launch a train and holding a shiny golden train whistle in the other paw!"
)

STYLE_STICKER = (
    "Cute polished vibrant 2D cartoon children's book sticker illustration in modern Disney 2D / Toca style, clean bold dark outline silhouette, "
    "centered with generous empty margin around, isolated on a pure flat solid #FFFFFF white background, "
    "ultra-vivid cheerful glossy cartoon colors, strictly zero text, zero letters, zero numbers, zero watermarks. "
)

WORD_STICKERS = [
    (
        "train_loco.png", 7100,
        STYLE_STICKER + "A cheerful chunky bright-red, royal-blue, and gleaming gold 2D cartoon steam locomotive engine in side profile facing LEFT, "
        "with a big friendly golden headlight on the left front, red smokestack on top, shiny gold trim, and bright red spoked train wheels."
    ),
    (
        "word_mama.png", 7101,
        STYLE_STICKER + "A warm, loving, pretty young cartoon mother with a gentle joyful smile, holding a bright colorful bouquet of pink tulips framed by a glowing red heart."
    ),
    (
        "word_papa.png", 7102,
        STYLE_STICKER + "A cheerful, strong, friendly young cartoon father with a big warm smile giving a thumbs-up and holding a gleaming golden champion star cup trophy."
    ),
    (
        "word_misha.png", 7103,
        STYLE_STICKER + "An adorable happy round chubby brown 2D cartoon bear cub wearing a red cap and blue star hoodie, popping out of a glowing golden star frame waving both paws joyfully."
    ),
    (
        "word_myshi.png", 7104,
        STYLE_STICKER + "Two hilarious cute little grey 2D cartoon mice with big round pink ears giggling happily while hugging a big sunny-yellow wedge of Swiss cheese with holes."
    ),
    (
        "word_kasha.png", 7105,
        STYLE_STICKER + "A cozy cute red-and-white polka-dot cartoon bowl filled with creamy warm golden porridge topped with glossy red strawberries and a melting pat of yellow butter."
    ),
    (
        "word_luzha.png", 7106,
        STYLE_STICKER + "A shiny bright sky-blue cartoon water puddle on green grass with a pair of bright yellow rubber rainboots jumping in and splashing cheerful water droplets."
    ),
    (
        "word_mukha.png", 7107,
        STYLE_STICKER + "A hilarious cute chubby cartoon blue-violet buzzing fly with huge funny expressive eyes, translucent fluttering wings, and tiny yellow pilot goggles."
    ),
    (
        "word_lisa.png", 7108,
        STYLE_STICKER + "An adorable cheerful bright-orange 2D cartoon fox with a fluffy white chest and huge bushy white-tipped tail sitting happily and smiling."
    ),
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
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "slogi_tv/train"}},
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
    # 1. Railway station background
    raw_bg = gen_raw("bg_railway.png", 1536, 864, 7001, RAILWAY_BG_PROMPT)
    Image.open(raw_bg).convert("RGB").resize((1920, 1080), Image.Resampling.LANCZOS).save(
        IMG_DIR / "bg_railway.jpg", "JPEG", quality=91, optimize=True
    )
    print("[saved bg] bg_railway.jpg", flush=True)

    # 2. Conductor Mishka 2D sprite (+ plush fallback)
    raw_bear = gen_raw("bear_conductor.png", 896, 1152, 7050, BIBLE_2D)
    cut = cutout_2d_bear(raw_bear)
    cut.save(VIRAL_DIR / "bear_conductor.png", "PNG", optimize=True)
    if not (PLUSH_DIR / "bear_conductor.png").exists():
        shutil.copyfile(VIRAL_DIR / "bear_conductor.png", PLUSH_DIR / "bear_conductor.png")
    print("[saved bear] bear_conductor.png", flush=True)

    # 3. Locomotive + 8 First-Word Stickers
    for fname, seed, prompt in WORD_STICKERS:
        raw_s = gen_raw(fname, 768, 768, seed, prompt)
        export_sticker(raw_s, IMG_DIR / fname, target_size=460 if fname == "train_loco.png" else 440)
        print(f"[saved sticker] {fname}", flush=True)

    try:
        http(HOST + "/free", json.dumps({"unload_models": True, "free_memory": True}).encode(), timeout=8)
        print("Freed ComfyUI VRAM!", flush=True)
    except Exception as e:
        print("ComfyUI free note:", e, flush=True)

    print("ALL TRAIN ART READY!", flush=True)


if __name__ == "__main__":
    main()
