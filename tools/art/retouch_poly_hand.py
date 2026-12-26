# Ретушь кадра «палец на датчике».
# 1) В свете лампы остаётся одна рука на датчике; фигура со сцепленными руками уходит в глубокую тень.
# 2) Рукав этой руки — тёмно-синяя куртка Алекса (как на портрете), без белой манжеты костюма.
# Запуск из корня проекта: python tools/art/retouch_poly_hand.py
# Исходник art/rubicon/poly-sensor.jpg не меняется; результат — art/rubicon/poly-hand.jpg.
import os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "art", "rubicon", "poly-sensor.jpg")
OUT = os.path.join(ROOT, "art", "rubicon", "poly-hand.jpg")
im = Image.open(SRC).convert("RGB")
W, H = im.size
a = np.asarray(im).astype(np.float32) / 255

def polymask(pts, blur):
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon(pts, fill=255)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m).astype(np.float32) / 255

# ── рукав и манжета ──
S = [(822,394),(826,372),(848,357),(875,341),(900,326),(950,308),(1000,291),(1002,279),(1012,264),(1026,249),(1028,234),
     (1040,205),(1052,194),(1058,150),(1088,121),(1180,128),(1262,186),(1264,330),(1258,362),(1240,384),(1215,398),(1170,416),
     (1135,440),(1095,470),(1055,500),(1032,521),(1000,531),(962,522),(975,500),(972,470),(950,430),(920,405),(885,393),(850,392)]
w = polymask(S, 1.3)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
mx = a.max(-1); mn = a.min(-1)
sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
lum = 0.299 * r + 0.587 * g + 0.114 * b
yy, xx = np.mgrid[0:H, 0:W]
# лампочка и её ореол: плавно выводим из перекраски, без рваного края
bulb_d = np.sqrt((xx - 1232.0) ** 2 + (yy - 150.0) ** 2)
bulb_keep = np.clip((bulb_d - 62) / 26, 0, 1) * np.where(xx > 1120, np.clip((0.90 - mx) / 0.16, 0, 1), 1.0)
skin = (mx > 0.50) & ((r - g) > 0.17) & (sat > 0.30) & (xx < 1000)   # кожа кисти на стыке с манжетой
C = [(816,399),(827,379),(850,366),(880,360),(911,364),(947,383),(977,408),(1002,444),(1014,475),(1014,493),(993,509),
     (952,527),(968,498),(971,470),(949,431),(919,406),(885,394),(850,393)]
cm = Image.new("L", (W, H), 0)
dcm = ImageDraw.Draw(cm); dcm.polygon(C, fill=255); dcm.line(C + [C[0]], fill=255, width=6)
inC = np.asarray(cm) > 0
cuff = inC & (mx > 0.40) & (((r - g) < 0.17) | (xx > 978) | ((xx > 958) & (yy > 486)))
cuff_w = np.asarray(Image.fromarray((cuff * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32) / 255
tint = np.array([0.58, 0.72, 1.0], dtype=np.float32)
sleeve_rgb = (lum * 0.66)[..., None] * tint * 0.9 + a * 0.10        # чуть тёплого света лампы остаётся на ткани
cuff_rgb = (np.minimum(lum, 0.80) * 0.34)[..., None] * tint
w = w * bulb_keep * (~skin)
a2 = a * (1 - w[..., None]) + sleeve_rgb * w[..., None]
a2 = a2 * (1 - cuff_w[..., None]) + cuff_rgb * cuff_w[..., None]

# ── свет: пятно лампы на руке, приборе и столе; остальное — глубокая холодная тень ──
lit = [(250, 768), (300, 640), (410, 525), (600, 408), (700, 400), (818, 392), (832, 364), (1000, 290), (1012, 248),
       (1042, 203), (1052, 150), (1086, 116), (1100, 60), (1140, 0), (1344, 0), (1344, 768)]
k = polymask(lit, 9)[..., None]
dark = a2 * np.array([0.062, 0.074, 0.094], dtype=np.float32)
out = dark * (1 - k) + a2 * k
# свет слабеет к левому краю стола: край пятна не читается как маска
fall = np.clip((xx - 230) / 380, 0, 1).astype(np.float32) * 0.30 + 0.70
out = out * (fall[..., None] * k + (1 - k))
res = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
res.save(OUT, quality=92, subsampling=0)
print("ok", OUT)
