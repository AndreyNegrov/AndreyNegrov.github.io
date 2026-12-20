"""Generate Sad Mishka & Champion Dancing Mishka scenes in ComfyUI + 2 Russian actor reaction voice clips."""
import io
import json
import os
import time
import urllib.parse
import urllib.request
import uuid
from pathlib import Path
import librosa
import numpy as np
import soundfile as sf
from PIL import Image

os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

HOST = "http://127.0.0.1:8188"
ROOT = Path(__file__).resolve().parent
RAW_DIR = ROOT / "assets" / "art"
GAME_IMG_DIR = ROOT / "game" / "img"
VOICE_DIR = ROOT / "game" / "audio" / "voice"

STYLE_BG = (
    "Full-bleed 2D children's storybook animation still, warm charming Pixar and classic fairy-tale picture book aesthetic. "
    "Crisp clean expressive linework, rich sunlit gouache and cel-shaded lighting, vibrant cheerful colors, "
    "strictly zero text, zero letters, zero numbers, zero watermarks anywhere."
)

BEAR_SCENES = [
    (
        "bg_bear_sad", 808,
        STYLE_BG + " Wide shot of a forest meadow under a gentle soft cloud. Positioned in the left third of the frame stands the same adorable fluffy brown bear cub wearing a cozy sky-blue knitted scarf, looking touchingly sad and puzzled with droopy ears, big puppy eyes, pouting lower lip, gently scratching his head with one paw as if asking the child for help. The right two-thirds of the frame is a calm open softly blurred meadow leaving uncluttered space."
    ),
    (
        "bg_bear_dance", 909,
        STYLE_BG + " Wide shot of a festive sunny enchanted forest meadow decorated with colorful fairy lights and bunting flags. Positioned in the left third of the frame, the adorable fluffy brown bear cub wearing a cozy sky-blue knitted scarf and a shiny golden king crown on his head is doing a hilarious joyful victory dance on one foot with paws grooving happily in the air, holding a golden honey pot, big laughing smile, musical notes and golden stars around him. Right two-thirds open sunlit meadow."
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
        "10": {"class_type": "SaveImage", "inputs": {"images": ["9", 0], "filename_prefix": "slogi_tv/bear_extra"}},
    }


def main():
    # 1. Generate 2 new Mishka emotion backgrounds via ComfyUI
    for base_name, seed, prompt in BEAR_SCENES:
        out_png = RAW_DIR / f"{base_name}.png"
        out_jpg = GAME_IMG_DIR / f"{base_name}.jpg"
        if not (out_jpg.exists() and out_jpg.stat().st_size > 20_000):
            t0 = time.time()
            body = json.dumps({"prompt": make_workflow(prompt, 1536, 864, seed), "client_id": uuid.uuid4().hex}).encode()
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
            pil_im = Image.open(io.BytesIO(png)).convert("RGB")
            pil_im.save(out_png, "PNG")
            pil_im.save(out_jpg, "JPEG", quality=92, optimize=True)
            print(f"[comfy] {base_name}.jpg in {time.time() - t0:.1f}s", flush=True)

    # Free ComfyUI VRAM before F5-TTS
    try:
        http(HOST + "/free", json.dumps({"unload_models": True, "free_memory": True}).encode(), timeout=5)
        time.sleep(1.0)
    except Exception:
        pass

    # 2. Generate sad-encouragement & victory-dance Russian actor clips
    from huggingface_hub import hf_hub_download
    from silero_stress import load_accentor
    from f5_tts.api import F5TTS
    from gen_game_voices import SR_OUT, VET_RAW, VET_REF, master_voice, save_ogg

    accentor = load_accentor()
    ref_stressed = accentor(VET_RAW)
    ckpt = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base_v2/model_last_inference.safetensors")
    vocab = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base/vocab.txt")
    f5 = F5TTS(model="F5TTS_v1_Base", ckpt_file=ckpt, vocab_file=vocab, device="cuda")

    extra_lines = {
        "oops_sad": "+Ой-ой, зам+очек не откр+ылся, и М+ишка немножко загруст+ил! Не говор+и назв+ания б+укв — давай пот+янем зв+ук пл+авно и развесел+им М+ишку! . . .",
        "dance_party": "Ур+а! Вс+е сундук+и откр+ыты! Смотр+и, к+ак М+ишка танц+ует для теб+я победный т+анец! Танц+уй вм+есте с М+ишкой и д+ай п+ять п+апе! . . .",
    }
    pad = np.zeros(int(0.04 * SR_OUT), dtype=np.float32)
    for k, txt in extra_lines.items():
        wav, sr, _ = f5.infer(ref_file=str(VET_REF), ref_text=ref_stressed, gen_text=txt, speed=0.95, nfe_step=32, cfg_strength=2.0)
        y = np.asarray(wav, dtype=np.float32).reshape(-1)
        trimmed, _ = librosa.effects.trim(y, top_db=42, frame_length=1024, hop_length=256)
        if trimmed.size > int(0.2 * sr):
            y = trimmed
        y48 = master_voice(librosa.resample(y, orig_sr=sr, target_sr=SR_OUT), SR_OUT)
        save_ogg(VOICE_DIR / f"{k}.ogg", np.concatenate([pad, y48, pad]))
        print(f"[voice] {k}.ogg ready", flush=True)


if __name__ == "__main__":
    main()
