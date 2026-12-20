"""Generate remaining prize stickers for 3 syllable worlds (М, С, Ш) via ComfyUI and export transparent PNGs."""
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
RAW_DIR = Path(__file__).resolve().parent / "assets" / "art"
GAME_IMG_DIR = Path(__file__).resolve().parent / "game" / "img"
RAW_DIR.mkdir(parents=True, exist_ok=True)
GAME_IMG_DIR.mkdir(parents=True, exist_ok=True)

STYLE_ICON = (
    "Cute polished 2D children's game reward illustration, clean bold dark outline silhouette, centered with generous margin, "
    "isolated on a pure flat solid #FFFFFF white background, vibrant cheerful colors, soft glossy highlights, "
    "strictly zero text, zero letters, zero watermarks anywhere."
)

NEW_ITEMS = [
    ("item_myshka.png", 711, STYLE_ICON + " An adorable tiny cheerful gray cartoon mouse with big round pink ears smiling warmly and holding a small yellow piece of cheese."),
    ("item_samolet.png", 721, STYLE_ICON + " A cute cheerful chubby toy propeller airplane painted bright sky-blue and red with friendly cartoon eyes on the windshield."),
    ("item_sumka.png", 722, STYLE_ICON + " A cute bright colorful children's adventure backpack in sunny orange and blue with golden buckles and a star patch."),
    ("item_sova.png", 723, STYLE_ICON + " An adorable round fluffy cartoon owl with big kind golden eyes and warm brown-and-cream feathers, waving one wing happily."),
    ("item_syr.png", 724, STYLE_ICON + " A big cheerful wedge of golden yellow Swiss cheese with round holes, glossy appetizing cartoon storybook style."),
    ("item_sharik.png", 731, STYLE_ICON + " A single bright glossy festive red-and-gold party balloon floating with a cute curly ribbon tied at the bottom."),
    ("item_shuba.png", 732, STYLE_ICON + " A cute cozy fluffy children's winter coat in warm berry-red with soft white plush collar and big golden buttons."),
    ("item_shokolad.png", 733, STYLE_ICON + " A delicious chunky milk chocolate bar partially unwrapped from shiny golden foil wrapper, cute cartoon illustration."),
    ("item_shishka.png", 734, STYLE_ICON + " A cute glossy brown forest pine cone with two fresh green pine needles on top, warm storybook cartoon style."),
]


def http(url, data=None, timeout=30):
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
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "slogi_tv/game_art"}},
    }


def export_sticker(src_path: Path, dst_path: Path, target_size: int = 480, border_px: int = 10):
    im = Image.open(src_path).convert("RGBA")
    arr = np.array(im)
    rgb = arr[:, :, :3].astype(np.int16)
    near_white = (rgb[:, :, 0] > 238) & (rgb[:, :, 1] > 238) & (rgb[:, :, 2] > 238)
    labeled, _ = ndi.label(near_white)
    border_labels = set(np.unique(labeled[0, :])) | set(np.unique(labeled[-1, :])) | set(np.unique(labeled[:, 0])) | set(np.unique(labeled[:, -1]))
    border_labels.discard(0)
    bg_mask = np.isin(labeled, list(border_labels))
    fg_mask = ~bg_mask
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


def main():
    for fname, seed, prompt in NEW_ITEMS:
        out_raw = RAW_DIR / fname
        if not (out_raw.exists() and out_raw.stat().st_size > 20_000):
            t0 = time.time()
            body = json.dumps({"prompt": make_workflow(prompt, 768, 768, seed), "client_id": uuid.uuid4().hex}).encode()
            pid = json.loads(http(HOST + "/prompt", body))["prompt_id"]
            while True:
                hist = json.loads(http(f"{HOST}/history/{pid}"))
                if pid in hist:
                    item = hist[pid]
                    images = [im for out in item.get("outputs", {}).values() for im in out.get("images", [])]
                    if images:
                        break
                time.sleep(0.5)
            im = images[0]
            q = urllib.parse.urlencode({"filename": im["filename"], "subfolder": im.get("subfolder", ""), "type": im.get("type", "output")})
            png = http(f"{HOST}/view?{q}", timeout=60)
            Image.open(io.BytesIO(png)).convert("RGBA").save(out_raw, "PNG")
            print(f"[comfy] {fname} in {time.time()-t0:.1f}s", flush=True)

    # Export all transparent stickers + backgrounds to game/img/
    all_stickers = [
        "item_chest.png", "item_malina.png", "item_cow.png", "item_morozhenoe.png",
        "item_myshka.png", "item_samolet.png", "item_sumka.png", "item_sova.png", "item_syr.png",
        "item_sharik.png", "item_shuba.png", "item_shokolad.png", "item_shishka.png",
    ]
    for sname in all_stickers:
        export_sticker(RAW_DIR / sname, GAME_IMG_DIR / sname)

    for bgname in ["bg_bear_wave.png", "bg_bear_mmm.png", "bg_bear_cheer.png"]:
        Image.open(RAW_DIR / bgname).convert("RGB").save(GAME_IMG_DIR / bgname.replace(".png", ".jpg"), "JPEG", quality=92, optimize=True)

    print("Exported all game art ->", GAME_IMG_DIR, flush=True)


if __name__ == "__main__":
    main()
