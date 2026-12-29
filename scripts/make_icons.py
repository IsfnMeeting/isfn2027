"""Draw the app icons (temporary text icon until an official ISFN logo is provided).
Run once: python scripts/make_icons.py  -> app/icon-*.png"""
import os
from PIL import Image, ImageDraw, ImageFont

APP = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "app")
INK, ACCENT, WHITE = (31, 42, 68), (224, 96, 62), (255, 255, 255)
BOLD = "C:/Windows/Fonts/arialbd.ttf"


def draw(size, pad_ratio=0.0, rounded=True):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = int(size * 0.22) if rounded else 0
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=INK)
    inner = size * (1 - 2 * pad_ratio)
    off = size * pad_ratio
    f1 = ImageFont.truetype(BOLD, int(inner * 0.30))
    f2 = ImageFont.truetype(BOLD, int(inner * 0.17))
    cx = size / 2
    d.text((cx, off + inner * 0.40), "ISFN", font=f1, fill=WHITE, anchor="mm")
    # coral wave (Red Sea) between the two lines
    w = inner * 0.56
    y = off + inner * 0.60
    pts = []
    import math
    for i in range(61):
        x = cx - w / 2 + w * i / 60
        pts.append((x, y + math.sin(i / 60 * 2 * math.pi) * inner * 0.025))
    d.line(pts, fill=ACCENT, width=max(2, int(inner * 0.035)), joint="curve")
    d.text((cx, off + inner * 0.77), "2027", font=f2, fill=ACCENT, anchor="mm")
    return img


draw(192).save(os.path.join(APP, "icon-192.png"))
draw(512).save(os.path.join(APP, "icon-512.png"))
draw(512, pad_ratio=0.12, rounded=False).save(os.path.join(APP, "icon-maskable-512.png"))
draw(180, rounded=False).convert("RGB").save(os.path.join(APP, "apple-touch-icon.png"))
print("icons written to", APP)
