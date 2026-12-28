#!/usr/bin/env python3
"""Genera las versiones ligeras de las fotos. Requiere Pillow 11.3 o superior (AVIF). Ejecutar al añadir o cambiar fotos:
    python3 tools/responsive_images.py && python3 tools/build.py
"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter, features

IMG = Path(__file__).resolve().parent.parent / "assets" / "img"
WIDTHS = (400, 720)

for folder in ("areas", "club", "eventos"):
    for src in sorted((IMG / folder).rglob("*.webp")):
        if "min" in src.parts or src.stem.endswith(tuple(f"-{w}" for w in WIDTHS)):
            continue
        with Image.open(src) as im:
            for w in WIDTHS:
                if w < im.width:
                    out = src.with_name(f"{src.stem}-{w}.webp")
                    if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
                        continue   # ya está al día
                    im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(out, "WEBP", quality=76, method=6)

# Portada en móvil vertical: recorte centrado con la proporción del hueco (más nítido y ligero)
for i in range(1, 5):
    with Image.open(IMG / "hero" / f"{i}.webp") as im:
        cw = round(im.height * 0.65)
        x = (im.width - cw) // 2
        m = im.convert("RGB").crop((x, 0, x + cw, im.height)).resize((780, 1200), Image.LANCZOS)
        if features.check("avif"):  # sin soporte AVIF se conserva el que ya existe
            m.save(IMG / "hero" / f"{i}-m.avif", "AVIF", quality=45, speed=3)
        m.save(IMG / "hero" / f"{i}-m.webp", "WEBP", quality=60, method=6)   # respaldo sin AVIF

# Imagen al compartir cada proyecto (1200×630): su portada sobre el verde del club
sys.path.insert(0, str(Path(__file__).resolve().parent))
from projects_data import PROJECTS  # noqa: E402

(IMG / "og").mkdir(exist_ok=True)
for p in PROJECTS:
    kind, paths = p["cover"]
    src, out = IMG.parent.parent / paths[0], IMG / "og" / f"{p['slug']}.jpg"
    if kind != "cover-photo" or (out.exists() and out.stat().st_mtime >= src.stat().st_mtime):
        continue
    with Image.open(src) as im:
        im = im.convert("RGB")
        back = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
        y = (back.height - 630) // 2
        back = back.crop((0, y, 1200, y + 630)).filter(ImageFilter.GaussianBlur(28))
        back = Image.blend(back, Image.new("RGB", back.size, "#12392c"), .55)
        im.thumbnail((1100, 590), Image.LANCZOS)
        back.paste(im, ((1200 - im.width) // 2, (630 - im.height) // 2))
        back.save(out, "JPEG", quality=80, optimize=True, progressive=True)
