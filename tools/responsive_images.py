#!/usr/bin/env python3
"""Genera las versiones ligeras de las fotos. Requiere Pillow 11.3 o superior (AVIF). Ejecutar al añadir o cambiar fotos:
    python3 tools/responsive_images.py && python3 tools/build.py
"""
from pathlib import Path
from PIL import Image, features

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
