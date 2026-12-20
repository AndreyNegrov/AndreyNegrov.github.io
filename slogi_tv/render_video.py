"""Assemble master 48 kHz stereo audio and render 1920x1080 30fps interactive TV video via FFmpeg."""
import math
import subprocess
import time
from dataclasses import dataclass
from pathlib import Path
import numpy as np
import scipy.ndimage as ndi
import soundfile as sf
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
ART_DIR = ROOT / "assets" / "art"
VOICE_DIR = ROOT / "assets" / "voice"
SFX_DIR = ROOT / "assets" / "sfx"
OUT_MP4 = ROOT / "mishka_slogi_M_TV.mp4"
OUT_WAV = ROOT / "assets" / "master_audio.wav"
PREVIEW_DIR = ROOT / "assets" / "previews"
PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

FFMPEG_EXE = Path(r"C:\Users\maste\.gemini\antigravity\brain\559eb075-987f-43d2-8818-a30988413caf\scratch\bin\ffmpeg.exe")

W, H = 1920, 1080
FPS = 30
SR = 48000

# Colors (RGB / RGBA)
COL_BLUE = (28, 118, 255)       # Твёрдый согласный М
COL_BLUE_DARK = (14, 72, 180)
COL_RED = (245, 48, 78)         # Гласные А, У, О
COL_RED_DARK = (175, 20, 45)
COL_GOLD = (255, 202, 40)
COL_GOLD_DARK = (204, 132, 0)
COL_GREEN = (46, 204, 113)
COL_WHITE = (255, 255, 255)
COL_CREAM = (255, 250, 236)
COL_INK = (36, 42, 62)


def load_font(size: int) -> ImageFont.FreeTypeFont:
    candidates = [
        r"C:\Windows\Fonts\segoeuib.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\calibrib.ttf",
        r"C:\Windows\Fonts\verdanab.ttf",
    ]
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size=size)
    return ImageFont.load_default()


def load_wav_mono(path: Path) -> np.ndarray:
    data, sr = sf.read(str(path), dtype="float32")
    if data.ndim > 1:
        data = data.mean(axis=1)
    if sr != SR:
        import librosa
        data = librosa.resample(data, orig_sr=sr, target_sr=SR)
    return data


def prepare_bg_shifted_left(path: Path, shift_left_px: int = 135) -> Image.Image:
    """
    Scale 16:9 storybook art slightly wider (2060x1159) and crop (shift_left_px..shift_left_px+1920)
    so Mishka sits cleanly in x=70..790 without ever being covered by the right-hand game stage!
    """
    im = Image.open(path).convert("RGBA")
    sw = W + shift_left_px + 20
    sh = int(round(sw * 9 / 16))
    im_s = im.resize((sw, sh), Image.Resampling.LANCZOS)
    y0 = max(0, (sh - H) // 2)
    return im_s.crop((shift_left_px, y0, shift_left_px + W, y0 + H))


def cutout_white_bg_sticker(path: Path, target_size: int = 440, border_px: int = 10) -> Image.Image:
    """Remove outer white background via corner flood-fill so internal white (cow fur, vanilla ice cream) stays intact!"""
    im = Image.open(path).convert("RGBA")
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
        pad = 24
        x0, x1 = max(0, xs.min() - pad), min(im.width, xs.max() + pad)
        y0, y1 = max(0, ys.min() - pad), min(im.height, ys.max() + pad)
        arr = arr[y0:y1, x0:x1]
        alpha_fg = alpha_fg[y0:y1, x0:x1]
        fg_eroded = fg_eroded[y0:y1, x0:x1]

    h0, w0 = alpha_fg.shape
    scale = (target_size - border_px * 4 - 28) / max(h0, w0)
    nw, nh = max(1, int(w0 * scale)), max(1, int(h0 * scale))

    fg_rgba = arr.copy()
    fg_rgba[:, :, 3] = np.clip(alpha_fg * 255.0, 0, 255).astype(np.uint8)
    fg_pil = Image.fromarray(fg_rgba, "RGBA").resize((nw, nh), Image.Resampling.LANCZOS)

    canvas_sz = target_size
    canvas = Image.new("RGBA", (canvas_sz, canvas_sz), (0, 0, 0, 0))
    ox = (canvas_sz - nw) // 2
    oy = (canvas_sz - nh) // 2

    fg_a = np.array(fg_pil)[:, :, 3] > 25
    dilated = ndi.binary_dilation(fg_a, iterations=border_px)
    sticker_mask = Image.fromarray((dilated.astype(np.uint8) * 255), "L").filter(ImageFilter.GaussianBlur(1.1))

    shadow = Image.new("RGBA", (nw, nh), (15, 22, 42, 0))
    shadow.putalpha(sticker_mask.point(lambda v: int(v * 0.32)))
    shadow_blur = Image.new("RGBA", (canvas_sz, canvas_sz), (0, 0, 0, 0))
    shadow_blur.paste(shadow, (ox + 6, oy + 12))
    shadow_blur = shadow_blur.filter(ImageFilter.GaussianBlur(8))
    canvas = Image.alpha_composite(canvas, shadow_blur)

    white_layer = Image.new("RGBA", (nw, nh), (255, 255, 255, 0))
    white_layer.putalpha(sticker_mask)
    canvas.alpha_composite(white_layer, (ox, oy))
    canvas.alpha_composite(fg_pil, (ox, oy))
    return canvas


def make_golden_chest(chest_rgba: Image.Image) -> Image.Image:
    arr = np.array(chest_rgba).astype(np.float32)
    rgb = arr[:, :, :3]
    lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    is_white_border = (rgb[:, :, 0] > 245) & (rgb[:, :, 1] > 245) & (rgb[:, :, 2] > 245)
    gold_r = np.clip(lum * 1.35 + 45, 0, 255)
    gold_g = np.clip(lum * 1.05 + 15, 0, 255)
    gold_b = np.clip(lum * 0.42, 0, 255)
    mask = (arr[:, :, 3] > 20) & (~is_white_border)
    arr[:, :, 0] = np.where(mask, 0.45 * rgb[:, :, 0] + 0.55 * gold_r, rgb[:, :, 0])
    arr[:, :, 1] = np.where(mask, 0.45 * rgb[:, :, 1] + 0.55 * gold_g, rgb[:, :, 1])
    arr[:, :, 2] = np.where(mask, 0.35 * rgb[:, :, 2] + 0.65 * gold_b, rgb[:, :, 2])
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")


def make_letter_tile(ch: str, fill_rgb: tuple, dark_rgb: tuple, w: int = 225, h: int = 255, font_sz: int = 162) -> Image.Image:
    pad = 24
    im = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle([pad + 4, pad + 12, pad + w + 4, pad + h + 14], radius=46, fill=(15, 22, 42, 95))
    sh = sh.filter(ImageFilter.GaussianBlur(8))
    im = Image.alpha_composite(im, sh)
    d = ImageDraw.Draw(im)

    d.rounded_rectangle([pad, pad + 10, pad + w, pad + h + 10], radius=46, fill=dark_rgb)
    d.rounded_rectangle([pad, pad, pad + w, pad + h], radius=46, fill=fill_rgb, outline=(255, 255, 255, 255), width=8)
    d.rounded_rectangle([pad + 18, pad + 14, pad + w - 18, pad + 52], radius=18, fill=(255, 255, 255, 48))

    font = load_font(font_sz)
    bb = d.textbbox((0, 0), ch, font=font)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    tx = pad + (w - tw) // 2 - bb[0]
    ty = pad + (h - th) // 2 - bb[1] - 4
    d.text((tx + 3, ty + 6), ch, font=font, fill=(0, 0, 0, 75))
    d.text((tx, ty), ch, font=font, fill=COL_WHITE)
    return im


def make_syllable_card(c1: str, c2: str, arc_progress: float = 1.0) -> Image.Image:
    w, h = 460, 295
    pad = 28
    im = Image.new("RGBA", (w + pad * 2, h + pad * 2 + 50), (0, 0, 0, 0))

    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle([pad + 4, pad + 14, pad + w + 4, pad + h + 16], radius=54, fill=(15, 22, 42, 105))
    sh = sh.filter(ImageFilter.GaussianBlur(10))
    im = Image.alpha_composite(im, sh)
    d = ImageDraw.Draw(im)

    d.rounded_rectangle([pad - 6, pad - 6, pad + w + 6, pad + h + 12], radius=58, fill=COL_GOLD_DARK)
    d.rounded_rectangle([pad - 6, pad - 6, pad + w + 6, pad + h + 4], radius=58, fill=COL_GOLD)
    d.rounded_rectangle([pad + 6, pad + 6, pad + w - 6, pad + h - 8], radius=46, fill=COL_CREAM)

    font = load_font(184)
    bb1 = d.textbbox((0, 0), c1, font=font)
    bb2 = d.textbbox((0, 0), c2, font=font)
    w1 = bb1[2] - bb1[0]
    w2 = bb2[2] - bb2[0]
    gap = 10
    tot_w = w1 + gap + w2
    start_x = pad + (w - tot_w) // 2
    center_y = pad + h // 2 - 12

    y1 = center_y - (bb1[3] - bb1[1]) // 2 - bb1[1]
    y2 = center_y - (bb2[3] - bb2[1]) // 2 - bb2[1]
    x1 = start_x - bb1[0]
    x2 = start_x + w1 + gap - bb2[0]

    d.text((x1 + 3, y1 + 6), c1, font=font, fill=(14, 72, 180, 75))
    d.text((x1, y1), c1, font=font, fill=COL_BLUE)
    d.text((x2 + 3, y2 + 6), c2, font=font, fill=(175, 20, 45, 75))
    d.text((x2, y2), c2, font=font, fill=COL_RED)

    if arc_progress > 0.02:
        arc_x0 = start_x + 12
        arc_x1 = start_x + tot_w - 12
        pts = []
        n_pts = max(4, int(40 * min(1.0, arc_progress)))
        for i in range(n_pts + 1):
            u = i / 40.0
            if u > arc_progress:
                break
            px = arc_x0 + (arc_x1 - arc_x0) * u
            py = pad + h - 46 + math.sin(u * math.pi) * 28.0
            pts.append((px, py))
        if len(pts) >= 2:
            d.line(pts, fill=COL_GOLD_DARK, width=14, joint="curve")
            d.line(pts, fill=(255, 145, 0), width=9, joint="curve")
    return im


def draw_star_polygon(draw: ImageDraw.ImageDraw, cx: float, cy: float, r_out: float, fill, outline=None, width: int = 3):
    pts = []
    r_in = r_out * 0.44
    for i in range(10):
        ang = -math.pi / 2 + i * (math.pi / 5)
        r = r_out if i % 2 == 0 else r_in
        pts.append((cx + math.cos(ang) * r, cy + math.sin(ang) * r))
    draw.polygon(pts, fill=fill, outline=outline, width=width)


def draw_header_pill(draw: ImageDraw.ImageDraw, text: str, cx: int, y0: int, fill_rgb: tuple, text_rgb: tuple, font: ImageFont.FreeTypeFont):
    """Auto-sized centered header pill that NEVER overflows text!"""
    bb = draw.textbbox((0, 0), text, font=font)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pad_x, pad_y = 40, 18
    pw = tw + pad_x * 2
    ph = th + pad_y * 2
    x0 = cx - pw // 2
    x1 = x0 + pw
    y1 = y0 + ph
    draw.rounded_rectangle([x0, y0 + 5, x1, y1 + 5], radius=ph // 2, fill=(15, 22, 42, 65))
    draw.rounded_rectangle([x0, y0, x1, y1], radius=ph // 2, fill=fill_rgb, outline=COL_WHITE, width=5)
    tx = x0 + (pw - tw) // 2 - bb[0]
    ty = y0 + (ph - th) // 2 - bb[1] - 2
    draw.text((tx, ty), text, font=font, fill=text_rgb)


def ease_out_back(x: float) -> float:
    x = max(0.0, min(1.0, x))
    c1 = 1.70158
    c3 = c1 + 1.0
    return 1.0 + c3 * ((x - 1.0) ** 3) + c1 * ((x - 1.0) ** 2)


def ease_in_out(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 0.5 - 0.5 * math.cos(math.pi * x)


def paste_centered(base: Image.Image, sprite: Image.Image, cx: float, cy: float, scale: float = 1.0, angle: float = 0.0, alpha: float = 1.0):
    if scale <= 0.02 or alpha <= 0.01:
        return
    sp = sprite
    if abs(scale - 1.0) > 0.015:
        nw = max(2, int(sp.width * scale))
        nh = max(2, int(sp.height * scale))
        sp = sp.resize((nw, nh), Image.Resampling.BILINEAR)
    if abs(angle) > 0.25:
        sp = sp.rotate(angle, resample=Image.Resampling.BILINEAR, expand=True)
    if alpha < 0.99:
        sp = sp.copy()
        a = sp.getchannel("A").point(lambda v: int(v * alpha))
        sp.putalpha(a)
    base.alpha_composite(sp, (int(cx - sp.width / 2), int(cy - sp.height / 2)))


def draw_word_banner(base: Image.Image, prefix_syl: str, rest_word: str, cx: int, cy: int, scale: float = 1.0):
    """Auto-sized prize word pill like [МА-ЛИНА!] with Bukvar syllable coloring and generous padding."""
    font = load_font(72)
    dummy = ImageDraw.Draw(base)
    c_first = prefix_syl[0]
    c_vowel = prefix_syl[1] if len(prefix_syl) > 1 else ""
    parts = [(c_first, COL_BLUE), (c_vowel, COL_RED), (rest_word, COL_INK)]
    bbs = [dummy.textbbox((0, 0), p[0], font=font) for p in parts if p[0]]
    widths = [b[2] - b[0] for b in bbs]
    active_parts = [p for p in parts if p[0]]
    tot = sum(widths) + 2 * max(0, len(active_parts) - 1)

    w = max(520, tot + 108)
    h = 118
    im = Image.new("RGBA", (w + 24, h + 28), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([12, 16, 12 + w, 16 + h], radius=44, fill=(20, 30, 55, 95))
    d.rounded_rectangle([12, 6, 12 + w, 6 + h], radius=44, fill=COL_CREAM, outline=COL_GOLD, width=7)

    x = 12 + (w - tot) // 2
    for (txt, col), bb, pw in zip(active_parts, bbs, widths):
        y = 6 + (h - (bb[3] - bb[1])) // 2 - bb[1] - 3
        d.text((x - bb[0], y), txt, font=font, fill=col)
        x += pw + 2
    paste_centered(base, im, cx, cy, scale=scale)


def draw_govori_bar(base: Image.Image, progress: float, label_syl: str, cx: int, cy: int, t_sec: float):
    """Interactive 'ГОВОРИ ГРОМКО!' voice-magic meter with auto-fitted label and bouncing soundwaves!"""
    w, h = 850, 152
    im = Image.new("RGBA", (w + 24, h + 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pulse = 1.0 + 0.024 * math.sin(t_sec * 11.0)

    d.rounded_rectangle([12, 16, 12 + w, 16 + h], radius=44, fill=(15, 22, 42, 120))
    d.rounded_rectangle([12, 8, 12 + w, 8 + h], radius=44, fill=(28, 38, 68, 244), outline=COL_GOLD, width=6)

    # Animated soundwave equalizer bars on the left
    mx0 = 48
    my_mid = 8 + h // 2
    for bi in range(5):
        bh = 18 + int(34 * (0.5 + 0.5 * math.sin(t_sec * 14.0 + bi * 1.1)))
        bx = mx0 + bi * 16
        d.rounded_rectangle([bx, my_mid - bh, bx + 10, my_mid + bh], radius=5, fill=COL_GOLD)

    prompt_str = f"ГОВОРИ ГРОМКО:  {label_syl}!"
    font_lbl = load_font(43)
    bb = d.textbbox((0, 0), prompt_str, font=font_lbl)
    if (bb[2] - bb[0]) > (w - 195):
        font_lbl = load_font(37)
    d.text((154, 24), prompt_str, font=font_lbl, fill=COL_WHITE)

    bx0, by0, bx1, by1 = 154, 94, w - 34, 136
    d.rounded_rectangle([bx0, by0, bx1, by1], radius=21, fill=(16, 22, 40, 255), outline=(90, 110, 155, 255), width=3)
    fill_w = int((bx1 - bx0 - 8) * max(0.06, min(1.0, progress)))
    bar_col = COL_GREEN if progress > 0.72 else COL_GOLD
    d.rounded_rectangle([bx0 + 4, by0 + 4, bx0 + 4 + fill_w, by1 - 4], radius=17, fill=bar_col)
    d.rounded_rectangle([bx0 + 8, by0 + 6, bx0 + 4 + fill_w - 4, by0 + 16], radius=6, fill=(255, 255, 255, 95))

    paste_centered(base, im, cx, cy, scale=pulse)


@dataclass
class ConfettiParticle:
    x0: float
    y0: float
    vx: float
    vy: float
    color: tuple
    size: int
    rot_spd: float


def make_confetti_burst(cx: float, cy: float, seed: int, count: int = 50) -> list[ConfettiParticle]:
    rng = np.random.default_rng(seed)
    palette = [COL_GOLD, COL_RED, COL_BLUE, COL_GREEN, (255, 120, 210), (255, 165, 30)]
    out = []
    for _ in range(count):
        ang = rng.uniform(-math.pi * 0.92, -math.pi * 0.08)
        spd = rng.uniform(280.0, 860.0)
        out.append(ConfettiParticle(
            x0=cx + rng.uniform(-40, 40),
            y0=cy + rng.uniform(-30, 30),
            vx=math.cos(ang) * spd + rng.uniform(-160, 160),
            vy=math.sin(ang) * spd,
            color=palette[int(rng.integers(0, len(palette)))],
            size=int(rng.integers(10, 22)),
            rot_spd=float(rng.uniform(-8, 8)),
        ))
    return out


def draw_confetti(draw: ImageDraw.ImageDraw, particles: list[ConfettiParticle], dt: float):
    if dt < 0 or dt > 2.4:
        return
    grav = 980.0
    for p in particles:
        px = p.x0 + p.vx * dt
        py = p.y0 + p.vy * dt + 0.5 * grav * (dt ** 2)
        if 0 <= px <= W and 0 <= py <= H:
            r = p.size * max(0.2, 1.0 - dt / 2.4)
            draw.ellipse([px - r, py - r * 0.7, px + r, py + r * 0.7], fill=p.color)


def main():
    t_start = time.time()
    clips = {}
    for wav_p in sorted(VOICE_DIR.glob("*.wav")):
        if not wav_p.name.startswith("_"):
            clips[wav_p.stem] = load_wav_mono(wav_p)

    sfx = {p.stem: load_wav_mono(p) for p in SFX_DIR.glob("*.wav")}

    timeline_events = []
    cur = 0.45

    def place_voice(key: str, gap_after: float = 0.25) -> tuple[float, float]:
        nonlocal cur
        arr = clips[key]
        st = cur
        dur = len(arr) / SR
        timeline_events.append((st, arr, 1.0, True))
        cur += dur + gap_after
        return st, st + dur

    def place_sfx(key: str, at_t: float, gain: float = 0.55):
        timeline_events.append((max(0.0, at_t), sfx[key], gain, False))

    # --- SCENE TIMELINE ---
    t_01a_s, t_01a_e = place_voice("01_intro_a", 0.20)
    place_sfx("pop", t_01a_s + 0.8, 0.42)
    t_01b_s, t_01b_e = place_voice("01_intro_b", 0.35)
    s0_end = cur

    # Round 1: Pure Sound [M]
    r1_start = cur
    t_r1_set_s, t_r1_set_e = place_voice("02_r1_setup", 0.12)
    place_sfx("pop", r1_start + 0.35, 0.48)
    t_r1_hum_s, t_r1_hum_e = place_voice("02_r1_sound_m", 0.20)
    t_r1_prm_s, t_r1_prm_e = place_voice("02_r1_prompt", 0.08)
    place_sfx("govori_cue", t_r1_prm_e - 0.05, 0.55)
    r1_wait_s = cur
    r1_wait_dur = 2.75
    for ti in range(4):
        place_sfx("tick_hi" if ti == 3 else "tick", r1_wait_s + 0.45 + ti * 0.58, 0.42)
    cur += r1_wait_dur
    r1_wait_e = cur
    r1_open_t = cur
    place_sfx("chest_open", r1_open_t, 0.62)
    cur += 0.32
    t_r1_win_s, t_r1_win_e = place_voice("02_r1_win", 0.40)
    r1_end = cur

    # Round 2: Syllable MA -> MALINA
    r2_start = cur
    place_sfx("pop", r2_start + 0.25, 0.45)
    place_sfx("run_steps", r2_start + 1.35, 0.38)
    t_r2_set_s, t_r2_set_e = place_voice("03_r2_setup", 0.10)
    t_r2_bln_s, t_r2_bln_e = place_voice("03_r2_blend_ma", 0.18)
    place_sfx("merge_chime", t_r2_bln_s + 0.52, 0.45)
    t_r2_prm_s, t_r2_prm_e = place_voice("03_r2_prompt", 0.08)
    place_sfx("govori_cue", t_r2_prm_e - 0.05, 0.55)
    r2_wait_s = cur
    r2_wait_dur = 2.75
    for ti in range(4):
        place_sfx("tick_hi" if ti == 3 else "tick", r2_wait_s + 0.45 + ti * 0.58, 0.42)
    cur += r2_wait_dur
    r2_wait_e = cur
    r2_open_t = cur
    place_sfx("chest_open", r2_open_t, 0.65)
    cur += 0.32
    t_r2_win_s, t_r2_win_e = place_voice("03_r2_win", 0.40)
    r2_end = cur

    # Round 3: Syllable MU -> KOROVKA
    r3_start = cur
    place_sfx("pop", r3_start + 0.25, 0.45)
    place_sfx("run_steps", r3_start + 1.15, 0.38)
    t_r3_set_s, t_r3_set_e = place_voice("04_r3_setup", 0.10)
    t_r3_bln_s, t_r3_bln_e = place_voice("04_r3_blend_mu", 0.18)
    place_sfx("merge_chime", t_r3_bln_s + 0.52, 0.45)
    t_r3_prm_s, t_r3_prm_e = place_voice("04_r3_prompt", 0.08)
    place_sfx("govori_cue", t_r3_prm_e - 0.05, 0.55)
    r3_wait_s = cur
    r3_wait_dur = 2.75
    for ti in range(4):
        place_sfx("tick_hi" if ti == 3 else "tick", r3_wait_s + 0.45 + ti * 0.58, 0.42)
    cur += r3_wait_dur
    r3_wait_e = cur
    r3_open_t = cur
    place_sfx("chest_open", r3_open_t, 0.65)
    cur += 0.32
    t_r3_win_s, t_r3_win_e = place_voice("04_r3_win", 0.40)
    r3_end = cur

    # Round 4: Final Boss MO -> MOROZHENOE
    r4_start = cur
    place_sfx("pop", r4_start + 0.30, 0.48)
    place_sfx("run_steps", r4_start + 2.30, 0.38)
    t_r4_set_s, t_r4_set_e = place_voice("05_r4_setup", 0.12)
    t_r4_prm_s, t_r4_prm_e = place_voice("05_r4_prompt", 0.08)
    place_sfx("govori_cue", t_r4_prm_e - 0.05, 0.60)
    r4_wait_s = cur
    r4_wait_dur = 3.15
    for ti in range(5):
        place_sfx("tick_hi" if ti == 4 else "tick", r4_wait_s + 0.42 + ti * 0.56, 0.45)
    cur += r4_wait_dur
    r4_wait_e = cur
    r4_open_t = cur
    place_sfx("victory_fanfare", r4_open_t, 0.72)
    cur += 0.42
    t_r4_win_s, t_r4_win_e = place_voice("05_r4_win", 1.15)
    total_dur = cur

    print(f"Total interactive episode duration: {total_dur:.2f}s ({int(total_dur * FPS)} frames)")

    # Mix master audio
    n_samples = int(math.ceil(total_dur * SR))
    voice_bus = np.zeros(n_samples, dtype=np.float32)
    sfx_bus = np.zeros(n_samples, dtype=np.float32)
    for st, arr, gain, is_v in timeline_events:
        i0 = int(st * SR)
        i1 = min(n_samples, i0 + len(arr))
        if i1 > i0:
            if is_v:
                voice_bus[i0:i1] += arr[:i1 - i0] * gain
            else:
                sfx_bus[i0:i1] += arr[:i1 - i0] * gain

    bgm_raw = sfx["bgm_loop"]
    if len(bgm_raw) < n_samples:
        bgm_raw = np.tile(bgm_raw, (n_samples // len(bgm_raw)) + 2)
    bgm_track = bgm_raw[:n_samples].copy()

    v_env = ndi.gaussian_filter1d((np.abs(voice_bus) > 0.015).astype(np.float32), sigma=int(0.18 * SR))
    bgm_gain = 0.20 - 0.10 * np.clip(v_env * 1.6, 0.0, 1.0)
    nf_out = int(1.0 * SR)
    bgm_gain[-nf_out:] *= np.linspace(1.0, 0.0, nf_out, dtype=np.float32)

    mix_mono = voice_bus * 1.02 + sfx_bus * 0.68 + bgm_track * bgm_gain
    peak = float(np.max(np.abs(mix_mono))) + 1e-8
    if peak > 0.94:
        mix_mono = mix_mono * (0.94 / peak)
    stereo = np.stack([mix_mono, mix_mono], axis=1)
    sf.write(str(OUT_WAV), stereo, SR, subtype="PCM_16")

    # Preload shifted backgrounds so Mishka sits cleanly in x=70..790 (100% uncovered!)
    bg_wave = prepare_bg_shifted_left(ART_DIR / "bg_bear_wave.png", shift_left_px=95)
    bg_mmm = prepare_bg_shifted_left(ART_DIR / "bg_bear_mmm.png", shift_left_px=155)
    bg_cheer = prepare_bg_shifted_left(ART_DIR / "bg_bear_cheer.png", shift_left_px=145)

    sp_chest = cutout_white_bg_sticker(ART_DIR / "item_chest.png", target_size=380, border_px=9)
    sp_chest_gold = make_golden_chest(sp_chest)
    sp_malina = cutout_white_bg_sticker(ART_DIR / "item_malina.png", target_size=440, border_px=10)
    sp_cow = cutout_white_bg_sticker(ART_DIR / "item_cow.png", target_size=440, border_px=10)
    sp_ice = cutout_white_bg_sticker(ART_DIR / "item_morozhenoe.png", target_size=455, border_px=10)

    tile_M = make_letter_tile("М", COL_BLUE, COL_BLUE_DARK, 215, 245, 156)
    tile_M_big = make_letter_tile("М", COL_BLUE, COL_BLUE_DARK, 280, 315, 204)
    tile_A = make_letter_tile("А", COL_RED, COL_RED_DARK, 215, 245, 156)
    tile_U = make_letter_tile("У", COL_RED, COL_RED_DARK, 215, 245, 156)
    tile_O = make_letter_tile("О", COL_RED, COL_RED_DARK, 215, 245, 156)
    tile_Q = make_letter_tile("?", COL_GOLD_DARK, (145, 90, 0), 200, 230, 148)

    cards_MA = [make_syllable_card("М", "А", i / 20.0) for i in range(21)]
    cards_MU = [make_syllable_card("М", "У", i / 20.0) for i in range(21)]
    cards_MO = [make_syllable_card("М", "О", i / 20.0) for i in range(21)]

    # Right-side game stage starts at x=840 -> zero overlap on Mishka!
    STAGE_X0, STAGE_X1 = 840, 1872
    STAGE_CX = (STAGE_X0 + STAGE_X1) // 2  # 1356
    stage_overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sod = ImageDraw.Draw(stage_overlay)
    sod.rounded_rectangle([STAGE_X0, 155, STAGE_X1, 1008], radius=64, fill=(255, 252, 240, 158), outline=(255, 255, 255, 225), width=6)

    confetti_r1 = make_confetti_burst(STAGE_CX, 540, seed=11, count=42)
    confetti_r2 = make_confetti_burst(STAGE_CX, 500, seed=22, count=52)
    confetti_r3 = make_confetti_burst(STAGE_CX, 500, seed=33, count=52)
    confetti_r4 = make_confetti_burst(STAGE_CX, 480, seed=44, count=82)

    font_hud = load_font(38)
    font_title = load_font(54)
    font_sub = load_font(42)
    font_bubble = load_font(58)

    def draw_hud(frame: Image.Image, t: float):
        d = ImageDraw.Draw(frame)
        hx0, hy0, hx1, hy1 = 1380, 34, 1872, 130
        d.rounded_rectangle([hx0, hy0 + 6, hx1, hy1 + 6], radius=48, fill=(15, 22, 42, 75))
        d.rounded_rectangle([hx0, hy0, hx1, hy1], radius=48, fill=(28, 38, 68, 225), outline=(255, 255, 255, 225), width=4)
        d.text((hx0 + 34, hy0 + 24), "ЗВЁЗДЫ:", font=font_hud, fill=COL_WHITE)

        unlock_times = [r1_open_t, r2_open_t, r3_open_t]
        for idx, ut in enumerate(unlock_times):
            scx = hx0 + 260 + idx * 82
            scy = (hy0 + hy1) // 2
            if t >= ut:
                pop_s = ease_out_back(min(1.0, (t - ut) / 0.42))
                draw_star_polygon(d, scx, scy, 30 * pop_s, fill=COL_GOLD, outline=COL_GOLD_DARK, width=3)
            else:
                draw_star_polygon(d, scx, scy, 26, fill=(65, 80, 115, 200), outline=(140, 160, 200, 220), width=3)

    def render_frame(t: float) -> Image.Image:
        if (r1_open_t <= t < r1_end) or (r2_open_t <= t < r2_end) or (r3_open_t <= t < r3_end) or (t >= r4_open_t):
            bg_src = bg_cheer
        elif (r1_start <= t < r1_open_t) or (t_r2_bln_s <= t < t_r2_bln_e) or (t_r3_bln_s <= t < t_r3_bln_e):
            bg_src = bg_mmm
        else:
            bg_src = bg_wave

        frame = bg_src.copy()
        frame = Image.alpha_composite(frame, stage_overlay)
        draw_hud(frame, t)
        d = ImageDraw.Draw(frame)

        # --- SCENE 0: INTRO ---
        if t < s0_end:
            pop = ease_out_back(min(1.0, t / 0.55))
            d.rounded_rectangle([885, 205, 1825, 358], radius=42, fill=(28, 118, 255, 238), outline=COL_WHITE, width=6)
            t1 = "ВОЛШЕБНЫЕ СУНДУКИ"
            bb = d.textbbox((0, 0), t1, font=font_title)
            d.text((STAGE_CX - (bb[2] - bb[0]) // 2, 228), t1, font=font_title, fill=COL_GOLD)
            t2 = "Открывай замки своим голосом!"
            bb2 = d.textbbox((0, 0), t2, font=font_sub)
            d.text((STAGE_CX - (bb2[2] - bb2[0]) // 2, 294), t2, font=font_sub, fill=COL_WHITE)

            for ci in range(3):
                ccx = 1056 + ci * 300
                ccy = 655 + math.sin(t * 4.2 + ci * 1.3) * 14
                c_pop = ease_out_back(min(1.0, max(0.0, (t - 0.25 - ci * 0.18) / 0.45)))
                paste_centered(frame, sp_chest, ccx, ccy, scale=0.72 * c_pop * pop)

        # --- ROUND 1: PURE SOUND [M] ---
        elif t < r1_end:
            local_t = t - r1_start
            if t < r1_open_t:
                draw_header_pill(d, "СУНДУК  1  ·  СЕКРЕТНЫЙ ЗВУК", STAGE_CX, 182, COL_BLUE, COL_WHITE, font_hud)

                in_hum = (t_r1_hum_s <= t <= t_r1_hum_e) or (r1_wait_s <= t <= r1_wait_e)
                m_scale = ease_out_back(min(1.0, local_t / 0.45))
                if in_hum:
                    m_scale *= (1.06 + 0.06 * math.sin(t * 14.0))
                    for ri in range(3):
                        prog_r = ((t * 1.4 + ri * 0.33) % 1.0)
                        rad = int(150 + prog_r * 120)
                        al = int(170 * (1.0 - prog_r))
                        d.ellipse([1135 - rad, 515 - rad, 1135 + rad, 515 + rad], outline=(28, 118, 255, al), width=7)

                paste_centered(frame, tile_M_big, 1135, 515, scale=m_scale)

                wiggle = math.sin(t * 28.0) * (3.0 + 9.0 * ((t - r1_wait_s) / r1_wait_dur)) if t >= r1_wait_s else 0.0
                paste_centered(frame, sp_chest, 1595, 525, scale=0.84, angle=wiggle)

                if t >= r1_wait_s:
                    draw_govori_bar(frame, (t - r1_wait_s) / r1_wait_dur, "М-М-М", STAGE_CX, 880, t)
                else:
                    hint = "Сожми губки крепко и погуди!"
                    bb = d.textbbox((0, 0), hint, font=font_sub)
                    d.text((STAGE_CX - (bb[2] - bb[0]) // 2, 860), hint, font=font_sub, fill=COL_INK)
            else:
                dt_open = t - r1_open_t
                pop = ease_out_back(min(1.0, dt_open / 0.45))
                draw_confetti(d, confetti_r1, dt_open)
                draw_star_polygon(d, STAGE_CX, 470, 155 * pop, fill=COL_GOLD, outline=COL_GOLD_DARK, width=8)
                paste_centered(frame, tile_M, STAGE_CX, 470, scale=0.72 * pop)
                draw_word_banner(frame, "М", " — ПЕРВАЯ ЗВЕЗДА!", STAGE_CX, 835, scale=pop)

        # --- ROUND 2: SYLLABLE MA -> MALINA ---
        elif t < r2_end:
            R_MERGE_T = t_r2_bln_s + 0.46
            if t < r2_open_t:
                draw_header_pill(d, "СУНДУК  2  ·  СЛОГ  МА", STAGE_CX, 182, COL_RED, COL_WHITE, font_hud)

                if t < R_MERGE_T:
                    run_u = ease_in_out((t - (r2_start + 0.8)) / max(0.2, (R_MERGE_T - (r2_start + 0.8))))
                    mx = 1020 + 210 * run_u
                    ax = 1625 - 150 * run_u
                    hop = abs(math.sin(run_u * math.pi * 4)) * 28.0 if 0.02 < run_u < 0.98 else 0.0
                    for dx in range(int(mx + 115), int(ax - 115), 36):
                        d.ellipse([dx - 7, 475 - 7, dx + 7, 475 + 7], fill=COL_GOLD_DARK)
                    paste_centered(frame, tile_M, mx, 475 - hop, scale=ease_out_back((t - r2_start) / 0.4))
                    paste_centered(frame, tile_A, ax, 475, scale=ease_out_back((t - r2_start - 0.15) / 0.4))
                    paste_centered(frame, sp_chest, STAGE_CX, 795, scale=0.60)
                else:
                    arc_u = min(1.0, (t - R_MERGE_T) / 0.75)
                    idx = min(20, max(0, int(round(arc_u * 20))))
                    c_scale = ease_out_back(min(1.0, (t - R_MERGE_T) / 0.35))
                    if t >= r2_wait_s:
                        c_scale *= (1.0 + 0.045 * math.sin(t * 12.0))
                    paste_centered(frame, cards_MA[idx], 1175, 495, scale=c_scale)

                    wiggle = math.sin(t * 28.0) * (3.0 + 9.0 * ((t - r2_wait_s) / r2_wait_dur)) if t >= r2_wait_s else 0.0
                    paste_centered(frame, sp_chest, 1635, 505, scale=0.76, angle=wiggle)

                    if t >= r2_wait_s:
                        draw_govori_bar(frame, (t - r2_wait_s) / r2_wait_dur, "МА", STAGE_CX, 880, t)
            else:
                dt_open = t - r2_open_t
                pop = ease_out_back(min(1.0, dt_open / 0.48))
                draw_confetti(d, confetti_r2, dt_open)
                bob = math.sin(dt_open * 5.0) * 10.0
                paste_centered(frame, cards_MA[20], 1095, 500, scale=0.78 * pop)
                paste_centered(frame, sp_malina, 1585, 490 + bob, scale=1.02 * pop)
                draw_word_banner(frame, "МА", "-ЛИНА!", STAGE_CX, 868, scale=pop)

        # --- ROUND 3: SYLLABLE MU -> KOROVKA ---
        elif t < r3_end:
            R_MERGE_T = t_r3_bln_s + 0.46
            if t < r3_open_t:
                draw_header_pill(d, "СУНДУК  3  ·  СЛОГ  МУ", STAGE_CX, 182, COL_RED, COL_WHITE, font_hud)

                if t < R_MERGE_T:
                    run_u = ease_in_out((t - (r3_start + 0.6)) / max(0.2, (R_MERGE_T - (r3_start + 0.6))))
                    mx = 1020 + 210 * run_u
                    ux = 1625 - 150 * run_u
                    hop = abs(math.sin(run_u * math.pi * 4)) * 28.0 if 0.02 < run_u < 0.98 else 0.0
                    for dx in range(int(mx + 115), int(ux - 115), 36):
                        d.ellipse([dx - 7, 475 - 7, dx + 7, 475 + 7], fill=COL_GOLD_DARK)
                    paste_centered(frame, tile_M, mx, 475 - hop, scale=ease_out_back((t - r3_start) / 0.4))
                    paste_centered(frame, tile_U, ux, 475, scale=ease_out_back((t - r3_start - 0.15) / 0.4))
                    paste_centered(frame, sp_chest, STAGE_CX, 795, scale=0.60)
                else:
                    arc_u = min(1.0, (t - R_MERGE_T) / 0.75)
                    idx = min(20, max(0, int(round(arc_u * 20))))
                    c_scale = ease_out_back(min(1.0, (t - R_MERGE_T) / 0.35))
                    if t >= r3_wait_s:
                        c_scale *= (1.0 + 0.045 * math.sin(t * 12.0))
                    paste_centered(frame, cards_MU[idx], 1175, 495, scale=c_scale)

                    wiggle = math.sin(t * 28.0) * (3.0 + 9.0 * ((t - r3_wait_s) / r3_wait_dur)) if t >= r3_wait_s else 0.0
                    paste_centered(frame, sp_chest, 1635, 505, scale=0.76, angle=wiggle)

                    if t >= r3_wait_s:
                        draw_govori_bar(frame, (t - r3_wait_s) / r3_wait_dur, "МУ", STAGE_CX, 880, t)
            else:
                dt_open = t - r3_open_t
                pop = ease_out_back(min(1.0, dt_open / 0.48))
                draw_confetti(d, confetti_r3, dt_open)
                bob = math.sin(dt_open * 5.5) * 10.0
                paste_centered(frame, cards_MU[20], 1090, 515, scale=0.78 * pop)
                paste_centered(frame, sp_cow, 1565, 520 + bob, scale=1.00 * pop)
                # Auto-sized speech bubble "МУ-У!"
                b_txt = "МУ-У!"
                bb = d.textbbox((0, 0), b_txt, font=font_bubble)
                bw, bh = (bb[2] - bb[0]) + 56, (bb[3] - bb[1]) + 34
                bx0, by0 = 1848 - bw, 200
                d.rounded_rectangle([bx0, by0, bx0 + bw, by0 + bh], radius=32, fill=COL_WHITE, outline=COL_GOLD, width=5)
                d.text((bx0 + 28 - bb[0], by0 + 17 - bb[1]), b_txt, font=font_bubble, fill=COL_RED)
                draw_word_banner(frame, "МУ", " — КОРОВКА!", STAGE_CX, 868, scale=pop)

        # --- ROUND 4: FINAL GOLDEN BOSS (CHILD READS M + O = MO!) ---
        else:
            R_JOIN_T = t_r4_prm_s - 0.15
            if t < r4_open_t:
                draw_header_pill(d, "ЗОЛОТОЙ СУНДУК · ПРОЧИТАЙ САМ!", STAGE_CX, 182, COL_GOLD_DARK, COL_WHITE, font_hud)

                if t < R_JOIN_T:
                    run_u = ease_in_out((t - (r4_start + 1.8)) / max(0.3, (R_JOIN_T - (r4_start + 1.8))))
                    mx = 1005 + 165 * run_u
                    ox = 1640 - 150 * run_u
                    paste_centered(frame, tile_M, mx, 475, scale=ease_out_back((t - r4_start) / 0.45))
                    paste_centered(frame, tile_O, ox, 475, scale=ease_out_back((t - r4_start - 0.5) / 0.45))
                    paste_centered(frame, sp_chest_gold, STAGE_CX, 795, scale=0.64)
                else:
                    arc_u = min(1.0, (t - R_JOIN_T) / 1.1)
                    idx = min(20, max(0, int(round(arc_u * 20))))
                    c_scale = ease_out_back(min(1.0, (t - R_JOIN_T) / 0.4))
                    if t >= r4_wait_s:
                        c_scale *= (1.0 + 0.05 * math.sin(t * 12.0))
                    paste_centered(frame, cards_MO[idx], 1165, 495, scale=c_scale)

                    wiggle = math.sin(t * 30.0) * (4.0 + 11.0 * ((t - r4_wait_s) / r4_wait_dur)) if t >= r4_wait_s else 0.0
                    paste_centered(frame, sp_chest_gold, 1630, 505, scale=0.80, angle=wiggle)
                    paste_centered(frame, tile_Q, 1755, 340, scale=0.44 * (1.0 + 0.08 * math.sin(t * 9.0)))

                    if t >= r4_wait_s:
                        draw_govori_bar(frame, (t - r4_wait_s) / r4_wait_dur, "М + О", STAGE_CX, 880, t)
            else:
                dt_open = t - r4_open_t
                pop = ease_out_back(min(1.0, dt_open / 0.50))
                draw_confetti(d, confetti_r4, dt_open)
                if dt_open > 1.8:
                    draw_confetti(d, confetti_r2, dt_open - 1.8)

                draw_header_pill(d, "УРА! ТЫ ЧЕМПИОН!  ДАЙ ПЯТЬ ПАПЕ!", STAGE_CX, 180, COL_GOLD, COL_INK, font_hud)

                bob = math.sin(dt_open * 5.0) * 12.0
                paste_centered(frame, cards_MO[20], 1090, 515, scale=0.78 * pop)
                paste_centered(frame, sp_ice, 1580, 505 + bob, scale=1.04 * pop)
                draw_word_banner(frame, "МО", "-РОЖЕНОЕ!", STAGE_CX, 868, scale=pop)

        return frame

    preview_points = [
        ("01_intro.png", 1.8),
        ("02_round1_govori_M.png", r1_wait_s + 1.4),
        ("03_round2_prize_MA.png", r2_open_t + 0.9),
        ("04_round3_prize_MU.png", r3_open_t + 0.9),
        ("05_round4_finale_MO.png", r4_open_t + 1.1),
    ]
    for pname, pt in preview_points:
        render_frame(pt).convert("RGB").save(PREVIEW_DIR / pname, "PNG")
    print("Saved 5 polished keyframe previews ->", PREVIEW_DIR, flush=True)

    n_frames = int(math.ceil(total_dur * FPS))
    cmd = [
        str(FFMPEG_EXE), "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}",
        "-r", str(FPS),
        "-i", "-",
        "-i", str(OUT_WAV),
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "18",
        "-profile:v", "high",
        "-level", "4.1",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ar", "48000",
        "-shortest",
        "-movflags", "+faststart",
        str(OUT_MP4),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    t_ren = time.time()
    for fi in range(n_frames):
        t = fi / FPS
        rgb_bytes = render_frame(t).convert("RGB").tobytes()
        proc.stdin.write(rgb_bytes)
        if (fi + 1) % 400 == 0 or (fi + 1) == n_frames:
            el = time.time() - t_ren
            fps_actual = (fi + 1) / max(0.01, el)
            print(f"Rendered {fi + 1}/{n_frames} frames ({fps_actual:.1f} fps)", flush=True)

    proc.stdin.close()
    stderr_out = proc.stderr.read().decode("utf-8", errors="replace")
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"FFmpeg failed ({ret}):\n{stderr_out[-2000:]}")

    sz_mb = OUT_MP4.stat().st_size / (1024 * 1024)
    print(f"SUCCESS! Rendered TV episode -> {OUT_MP4} ({sz_mb:.1f} MB) in {time.time() - t_start:.1f}s", flush=True)


if __name__ == "__main__":
    main()
