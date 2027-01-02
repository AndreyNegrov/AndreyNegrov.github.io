"""Генерирует фирменную 1024x1024 иконку приложения CALLSIGN: INEY для Tauri / Android."""

import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src-tauri" / "icons" / "app-icon.png"
OUT.parent.mkdir(parents=True, exist_ok=True)

SIZE = 1024
CX = CY = SIZE // 2

# 1. Глубокий ночной фон Rubicon с тонким радиальным ледяным свечением
img = Image.new("RGBA", (SIZE, SIZE), (8, 13, 20, 255))
px = img.load()
for y in range(SIZE):
    dy = (y - CY) / (SIZE * 0.55)
    for x in range(SIZE):
        dx = (x - CX) / (SIZE * 0.55)
        r2 = dx * dx + dy * dy
        glow = max(0.0, 1.0 - r2 * 0.85) ** 2.2
        amber = max(0.0, 1.0 - ((dx - 0.35) ** 2 + (dy + 0.38) ** 2) * 1.1) ** 2.6
        rr = int(min(255, 8 + glow * 16 + amber * 44))
        gg = int(min(255, 13 + glow * 34 + amber * 28))
        bb = int(min(255, 22 + glow * 54 + amber * 8))
        px[x, y] = (rr, gg, bb, 255)

# 2. Мягкое голубое свечение под эмблемой
glow_layer = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow_layer)
gd.ellipse((CX - 280, CY - 280, CX + 280, CY + 280), fill=(98, 198, 242, 72))
glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(72))
img = Image.alpha_composite(img, glow_layer)

# 3. Тактическая гексагональная рамка + диагональный «ледяной срез»
draw = ImageDraw.Draw(img)

def hex_pts(radius, rot_deg=-90):
    pts = []
    for i in range(6):
        a = math.radians(rot_deg + i * 60)
        pts.append((CX + radius * math.cos(a), CY + radius * math.sin(a)))
    return pts

# Внешняя тонкая янтарная засечка и голубой шестиугольник (safe-zone для Android Adaptive Icon: радиус ~310)
draw.polygon(hex_pts(318), outline=(240, 168, 60, 190), width=10)
draw.polygon(hex_pts(276), outline=(116, 214, 255, 120), width=5)

# Прицельная снежинка Инея (3 оси + ледяные шевроны)
stroke_layer = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
sd = ImageDraw.Draw(stroke_layer)

R_MAIN = 216
for i in range(6):
    a = math.radians(-90 + i * 60)
    x1 = CX + R_MAIN * math.cos(a)
    y1 = CY + R_MAIN * math.sin(a)
    sd.line([(CX, CY), (x1, y1)], fill=(122, 214, 255, 255), width=26)

    # Ледяные боковые грани на лучах
    bx = CX + 132 * math.cos(a)
    by = CY + 132 * math.sin(a)
    for side in (-1, 1):
        sa = a + side * math.radians(52)
        sx = bx + 64 * math.cos(sa)
        sy = by + 64 * math.sin(sa)
        sd.line([(bx, by), (sx, sy)], fill=(214, 244, 255, 245), width=16)

# Центральный кристалл
sd.polygon(hex_pts(44), fill=(238, 250, 255, 255), outline=(98, 198, 242, 255))
sd.ellipse((CX - 16, CY - 16, CX + 16, CY + 16), fill=(12, 22, 34, 255))

# Небольшой янтарный блик «среза» как на логотипе
sd.line([(CX - 255, CY + 54), (CX + 255, CY - 44)], fill=(242, 169, 59, 170), width=7)

# Тень под эмблемой + композиция
shadow = stroke_layer.filter(ImageFilter.GaussianBlur(14))
img = Image.alpha_composite(img, shadow)
img = Image.alpha_composite(img, stroke_layer)

# Тонкая внешняя рамка для квадратных иконок
final_draw = ImageDraw.Draw(img)
final_draw.rounded_rectangle((36, 36, SIZE - 36, SIZE - 36), radius=160, outline=(240, 168, 60, 95), width=8)

img.save(OUT, "PNG")
print(f"Saved icon: {OUT} ({OUT.stat().st_size} bytes)")
