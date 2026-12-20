"""Cut out chosen Mishka poses (uniform crop so poses swap in place), open chest sticker and empty meadow."""
from pathlib import Path

import numpy as np
import scipy.ndimage as ndi
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "assets" / "sprites_raw"
OUT = ROOT / "game" / "img"
OUT.mkdir(parents=True, exist_ok=True)

BEAR_PICKS = {
    "bear_idle": "bear_idle_1101",
    "bear_wave": "bear_wave_1101",
    "bear_listen": "bear_listen_1101",
    "bear_hum": "bear_hum_1101",
    "bear_happy": "bear_happy_1101",
    "bear_sad": "bear_sad_1101",
    "bear_dance": "bear_dance_1101",
}


def bg_mask(rgb: np.ndarray) -> np.ndarray:
    """Background = light, low-saturation pixels connected to the border (white + soft grey ground shadow)."""
    r, g, b = rgb[..., 0].astype(int), rgb[..., 1].astype(int), rgb[..., 2].astype(int)
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    cand = (mx > 200) & ((mx - mn) < 22)
    lab, _ = ndi.label(cand)
    border = set(np.unique(lab[0])) | set(np.unique(lab[-1])) | set(np.unique(lab[:, 0])) | set(np.unique(lab[:, -1]))
    border.discard(0)
    return np.isin(lab, list(border))


def cut_bear(src: Path):
    im = np.array(Image.open(src).convert("RGB"))
    fg = ~bg_mask(im)
    fg = ndi.binary_fill_holes(fg)
    lab, n = ndi.label(fg)
    if n > 1:  # keep the largest blob (drop stray specks)
        sizes = ndi.sum(fg, lab, range(1, n + 1))
        keep = 1 + int(np.argmax(sizes))
        fg = lab == keep
    fg = ndi.binary_erosion(fg, iterations=2)
    alpha = ndi.gaussian_filter(fg.astype(np.float32), 0.9)
    rgba = np.dstack([im, (np.clip(alpha, 0, 1) * 255).astype(np.uint8)])
    return rgba, fg


def main():
    cuts = {k: cut_bear(RAW / f"{v}.png") for k, v in BEAR_PICKS.items()}
    ys, xs = [], []
    for _, fg in cuts.values():
        yy, xx = np.where(fg)
        ys += [yy.min(), yy.max()]
        xs += [xx.min(), xx.max()]
    pad = 12
    h, w = next(iter(cuts.values()))[1].shape
    y0, y1 = max(0, min(ys) - pad), min(h, max(ys) + pad)
    x0, x1 = max(0, min(xs) - pad), min(w, max(xs) + pad)
    scale = 900 / (y1 - y0)
    for name, (rgba, _) in cuts.items():
        crop = Image.fromarray(rgba[y0:y1, x0:x1], "RGBA")
        crop = crop.resize((int(crop.width * scale), int(crop.height * scale)), Image.Resampling.LANCZOS)
        crop.save(OUT / f"{name}.png", optimize=True)
        print("bear", name, crop.size)

    # Open chest as a sticker with the same white die-cut border as the closed chest
    im = np.array(Image.open(RAW / "chest_open_4404.png").convert("RGB"))
    fg = ndi.binary_fill_holes(~bg_mask(im))
    fg = ndi.binary_erosion(fg, iterations=1)
    yy, xx = np.where(fg)
    p = 20
    cy0, cy1, cx0, cx1 = max(0, yy.min() - p), yy.max() + p, max(0, xx.min() - p), xx.max() + p
    rgba = np.dstack([im, (ndi.gaussian_filter(fg.astype(np.float32), 1.0) * 255).astype(np.uint8)])[cy0:cy1, cx0:cx1]
    fg_c = fg[cy0:cy1, cx0:cx1]
    target = 480
    s = (target - 64) / max(rgba.shape[:2])
    art = Image.fromarray(rgba, "RGBA").resize((int(rgba.shape[1] * s), int(rgba.shape[0] * s)), Image.Resampling.LANCZOS)
    mask_small = np.array(Image.fromarray((fg_c * 255).astype(np.uint8)).resize(art.size)) > 25
    dil = ndi.binary_dilation(mask_small, iterations=10)
    border = Image.fromarray((dil * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(1.1))
    canvas = Image.new("RGBA", (target, target), (0, 0, 0, 0))
    ox, oy = (target - art.width) // 2, (target - art.height) // 2
    white = Image.new("RGBA", art.size, (255, 255, 255, 0))
    white.putalpha(border)
    canvas.alpha_composite(white, (ox, oy))
    canvas.alpha_composite(art, (ox, oy))
    canvas.save(OUT / "item_chest_open.png", optimize=True)
    print("chest_open ok")

    Image.open(RAW / "meadow_7707.png").convert("RGB").resize((1920, 1080), Image.Resampling.LANCZOS).save(
        OUT / "bg_meadow.jpg", "JPEG", quality=90, optimize=True)
    print("meadow ok")

    # Preview sheet of cutouts over a checkerboard
    names = list(BEAR_PICKS) + ["item_chest_open"]
    tiles = [Image.open(OUT / f"{n}.png") for n in names]
    th = 300
    tiles = [t.resize((int(t.width * th / t.height), th)) for t in tiles]
    sheet = Image.new("RGBA", (sum(t.width for t in tiles) + 10 * len(tiles), th), (90, 160, 90, 255))
    x = 0
    for t in tiles:
        sheet.alpha_composite(t, (x, 0))
        x += t.width + 10
    sheet.convert("RGB").save(RAW / "_cutouts.jpg", quality=88)


if __name__ == "__main__":
    main()
