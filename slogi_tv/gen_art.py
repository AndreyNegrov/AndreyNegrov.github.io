"""Generate storybook 16:9 backgrounds and prize icons via local ComfyUI (Z-Image Turbo)."""
import io
import json
import os
import sys
import time
import urllib.parse
import urllib.request
import uuid
from pathlib import Path
from PIL import Image

HOST = "http://127.0.0.1:8188"
OUT_DIR = Path(__file__).resolve().parent / "assets" / "art"
OUT_DIR.mkdir(parents=True, exist_ok=True)

STYLE_BG = (
    "Full-bleed 2D children's storybook animation still, warm charming Pixar and classic fairy-tale picture book aesthetic. "
    "Crisp clean expressive linework, rich sunlit gouache and cel-shaded lighting, vibrant cheerful colors, high visual appeal for a 4-year-old child, "
    "strictly zero text, zero letters, zero numbers, zero watermarks anywhere."
)

STYLE_ICON = (
    "Cute polished 2D children's game reward illustration, clean bold silhouette, centered with generous margin, "
    "isolated on a pure flat solid #FFFFFF white background, vibrant cheerful colors, soft glossy highlights, "
    "strictly zero text, zero letters, zero watermarks anywhere."
)

JOBS = [
    (
        "bg_bear_wave.png", 1536, 864, 101,
        STYLE_BG + " Wide shot of a sunny enchanted forest meadow. Positioned in the left third of the frame stands an adorable friendly fluffy brown bear cub wearing a cozy sky-blue knitted scarf, waving one paw warmly at the viewer with big kind eyes and a happy smile. The right two-thirds of the frame is a calm, open, softly blurred sunlit green grass clearing and bright blue sky, leaving wide open uncluttered space for UI overlays."
    ),
    (
        "bg_bear_mmm.png", 1536, 864, 202,
        STYLE_BG + " Wide shot of a sunny enchanted forest meadow. Positioned in the left third of the frame stands the same adorable fluffy brown bear cub wearing a cozy sky-blue knitted scarf, pressing his lips tightly closed together in a cute humming 'mmm' expression while rubbing his round tummy and holding a wooden honey spoon, playful sparkling eyes looking right at the viewer. The right two-thirds of the frame is a calm open sunlit green grass clearing and blue sky."
    ),
    (
        "bg_bear_cheer.png", 1536, 864, 303,
        STYLE_BG + " Wide shot of a sunny enchanted forest meadow. Positioned in the left third of the frame, the adorable fluffy brown bear cub wearing a cozy sky-blue knitted scarf jumps happily with both paws raised in victory, huge joyful laughing smile, warm golden stars sparkling around him. The right two-thirds of the frame is a calm open sunlit green grass clearing and bright sky."
    ),
    (
        "item_chest.png", 768, 768, 404,
        STYLE_ICON + " A chunky magical fairy-tale wooden treasure chest with shiny rounded gold trim and a cute big golden keyhole on the front, closed lid."
    ),
    (
        "item_malina.png", 768, 768, 505,
        STYLE_ICON + " A single giant plump juicy bright red raspberry berry with fresh emerald green leaves on top, glossy sweet droplets."
    ),
    (
        "item_cow.png", 768, 768, 606,
        STYLE_ICON + " An adorable friendly happy cartoon spotted white-and-brown cow wearing a tiny golden bell on a red ribbon, smiling cheerfully at the viewer, portrait from chest up."
    ),
    (
        "item_morozhenoe.png", 768, 768, 707,
        STYLE_ICON + " A tall delicious fairy-tale ice cream cone in a golden waffle cone with three cheerful scoops of pink strawberry, creamy vanilla, and chocolate ice cream topped with colorful sprinkles and a bright red cherry."
    ),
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
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "slogi_tv/art"}},
    }


def main():
    for fname, w, h, seed, prompt in JOBS:
        out_path = OUT_DIR / fname
        if out_path.exists() and out_path.stat().st_size > 20_000:
            print(f"[skip] {fname}")
            continue
        t0 = time.time()
        body = json.dumps({"prompt": make_workflow(prompt, w, h, seed), "client_id": uuid.uuid4().hex}).encode()
        pid = json.loads(http(HOST + "/prompt", body))["prompt_id"]
        while True:
            hist = json.loads(http(f"{HOST}/history/{pid}"))
            if pid in hist:
                item = hist[pid]
                status = item.get("status", {})
                if status.get("status_str") == "error":
                    raise RuntimeError(f"ComfyUI error on {fname}: {status.get('messages')}")
                images = [im for out in item.get("outputs", {}).values() for im in out.get("images", [])]
                if images:
                    break
            if time.time() - t0 > 300:
                raise TimeoutError(f"Timeout generating {fname}")
            time.sleep(0.6)
        im = images[0]
        q = urllib.parse.urlencode({"filename": im["filename"], "subfolder": im.get("subfolder", ""), "type": im.get("type", "output")})
        png = http(f"{HOST}/view?{q}", timeout=60)
        Image.open(io.BytesIO(png)).convert("RGBA").save(out_path, "PNG")
        print(f"[ok] {fname} ({w}x{h}) in {time.time() - t0:.1f}s", flush=True)


if __name__ == "__main__":
    main()
