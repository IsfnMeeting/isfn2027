"""Draw the app icons from app/brain.png (the brain artwork of the ISFN 2027 banner,
cut from the sponsor invitation PDF). Run: python scripts/make_icons.py"""
import os
from PIL import Image, ImageDraw

APP = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "app")
BRAIN = Image.open(os.path.join(APP, "brain.png")).convert("RGBA")


def icon(size, pad, rounded):
    c = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    r = int(size * 0.22) if rounded else 0
    ImageDraw.Draw(c).rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=(255, 255, 255, 255))
    inner = int(size * (1 - 2 * pad))
    b = BRAIN.copy()
    b.thumbnail((inner, inner), Image.LANCZOS)
    c.paste(b, ((size - b.width) // 2, (size - b.height) // 2), b)
    return c


icon(192, 0.07, True).save(os.path.join(APP, "icon-192.png"))
icon(512, 0.07, True).save(os.path.join(APP, "icon-512.png"))
icon(512, 0.16, False).save(os.path.join(APP, "icon-maskable-512.png"))   # safe zone for Android masks
icon(180, 0.08, False).convert("RGB").save(os.path.join(APP, "apple-touch-icon.png"))
print("icons written to", APP)
