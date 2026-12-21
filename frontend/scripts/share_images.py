"""Copias JPEG de las fotos de src/assets para las vistas previas: WhatsApp no muestra AVIF.
Correr al agregar una foto a src/assets:  python scripts/share_images.py   (necesita Pillow >= 11.3)"""
import re
import unicodedata
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).parent.parent
OUT = ROOT / "public" / "og"
OUT.mkdir(exist_ok=True)


def slug(name):  # igual que categorySlug en src/utils/categories.js
    plain = "".join(c for c in unicodedata.normalize("NFD", name) if not "\u0300" <= c <= "\u036f")
    return re.sub(r"[^a-z0-9]+", "-", plain.lower().strip()).strip("-")


for file in (ROOT / "src" / "assets").iterdir():
    if file.suffix.lower() not in {".avif", ".jpg", ".jpeg", ".png", ".webp"}:
        continue
    photo = Image.open(file).convert("RGBA")
    flat = Image.new("RGB", photo.size, "white")
    flat.paste(photo, mask=photo.getchannel("A"))
    flat.thumbnail((1000, 1000))
    flat.save(OUT / f"{slug(file.name)}.jpg", quality=80, optimize=True)
