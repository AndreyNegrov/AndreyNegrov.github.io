"""Ensure generous tail room on short crisp prompts so final syllables never clip."""
import os
import librosa
import numpy as np
import soundfile as sf

os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

from huggingface_hub import hf_hub_download
from silero_stress import load_accentor
from f5_tts.api import F5TTS
from gen_voice import OUT_DIR, SR_OUT, master_storyteller

REF_PATH = OUT_DIR / "_storyteller_ref.wav"
REF_RAW = "Жил-был на солнечной полянке добрый пушистый медвежонок! Он очень любил сладкую малину и весёлые загадки!"

TAIL_FIXES = [
    ("01_intro_b", "Замк+и открыв+аются т+олько тво+им г+олосом! Гот+ов? . . .", 0.92),
    ("02_r1_prompt", "+А н+у-ка вм+есте! Гр+омко, говор+и! . . .", 0.90),
    ("02_r1_win", "Ог+о, к+ак зд+орово загуд+ел! П+ервая звезд+а тво+я! . . .", 0.92),
    ("03_r2_win", "Ур+а, откр+ылся! Т+ам сл+адкая мал+ина! М+аа, мал+ина! . . .", 0.92),
    ("04_r3_prompt", "Кр+икни сундук+у гр+омко: М+уу! Говор+и! . . .", 0.90),
    ("05_r4_prompt", "Как+ой сл+ог получ+ился? Гр+омко, говор+и! . . .", 0.90),
]


def main():
    accentor = load_accentor()
    ref_stressed = accentor(REF_RAW)
    ckpt = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base_v2/model_last_inference.safetensors")
    vocab = hf_hub_download("Misha24-10/F5-TTS_RUSSIAN", "F5TTS_v1_Base/vocab.txt")
    f5 = F5TTS(model="F5TTS_v1_Base", ckpt_file=ckpt, vocab_file=vocab, device="cuda")

    for name, stressed_txt, spd in TAIL_FIXES:
        wav, sr, _ = f5.infer(
            ref_file=str(REF_PATH),
            ref_text=ref_stressed,
            gen_text=stressed_txt,
            speed=spd,
            nfe_step=32,
            cfg_strength=2.0,
        )
        y = np.asarray(wav, dtype=np.float32).reshape(-1)
        trimmed, _ = librosa.effects.trim(y, top_db=42, frame_length=1024, hop_length=256)
        if trimmed.size > int(sr * 0.2):
            y = trimmed
        y48 = librosa.resample(y, orig_sr=sr, target_sr=SR_OUT)
        y48 = master_storyteller(y48, SR_OUT)
        nf = int(0.015 * SR_OUT)
        y48[:nf] *= np.linspace(0.0, 1.0, nf, dtype=np.float32)
        y48[-nf:] *= np.linspace(1.0, 0.0, nf, dtype=np.float32)
        pad = np.zeros(int(0.05 * SR_OUT), dtype=np.float32)
        out = np.concatenate([pad, y48, pad])
        sf.write(str(OUT_DIR / f"{name}.wav"), out, SR_OUT, subtype="PCM_16")
        print(f"[tail-ok] {name}.wav ({len(out)/SR_OUT:.2f}s)", flush=True)


if __name__ == "__main__":
    main()
