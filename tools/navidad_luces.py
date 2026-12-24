#!/usr/bin/env python3
"""Dibuja la guirnalda navideña (ramas de pino y focos de vidrio) en assets/navidad/.
Es una tira que se repite en horizontal: la base apagada y tres capas con los focos encendidos.
    python3 tools/navidad_luces.py
"""
import math
import random
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "assets" / "navidad"
K = 4                       # se dibuja a 4x el tamaño CSS y se reduce a 2x (bordes suaves)
W, H = 480, 76              # tamaño CSS de la tira
w, h = W * K, H * K
COLORS = [(232, 40, 52), (250, 178, 28), (36, 170, 96), (255, 236, 190), (240, 90, 180), (60, 130, 235)]
N = 12                      # focos por tira (múltiplo de 3 y de 6: el patrón encaja al repetirse)


def wire_y(x):              # el cable cuelga en tres ondas por tira
    t = (x % (w / 3)) / (w / 3)
    return (17 + 11 * 4 * t * (1 - t)) * K


def wrapped(fn):            # lo que sale por un borde entra por el otro
    for dx in (-w, 0, w):
        fn(dx)


def mix(a, b, t):
    return tuple(round(p + (q - p) * t) for p, q in zip(a, b))


def needles(img, seed, count, length, shades):
    rnd, d = random.Random(seed), ImageDraw.Draw(img)
    for _ in range(count):
        x = rnd.uniform(0, w)
        y = wire_y(x) + rnd.gauss(0, 3.2 * K)
        ang = rnd.choice((-1, 1)) * rnd.uniform(.25, 1.25) + rnd.choice((0, math.pi))
        ln = rnd.uniform(*length) * K
        col = rnd.choice(shades) + (255,)
        ex, ey = x + math.cos(ang) * ln, y + math.sin(ang) * ln
        wrapped(lambda dx: d.line([(x + dx, y), (ex + dx, ey)], fill=col, width=round(1.1 * K)))


def bulb_shape(color, lit):
    """Un foco colgando (punta abajo) con su casquillo, centrado arriba en un lienzo propio."""
    bw, bh = 16 * K, 30 * K
    im = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    pts = []                # gota: hombros redondos y punta suave
    for i in range(61):
        t = i / 60
        half = 6.6 * K * math.sin(math.pi * min(1, t * .93 + .07)) ** .72 * (1 - .22 * t ** 3)
        pts.append((half, 7 * K + t * 21 * K))
    outline = [(bw / 2 - a, y) for a, y in pts] + [(bw / 2 + a, y) for a, y in reversed(pts)]
    mask = Image.new("L", (bw, bh), 0)
    ImageDraw.Draw(mask).polygon(outline, fill=255)
    edge = mix(color, (255, 255, 255), .12) if lit else mix(color, (0, 0, 0), .62)
    core = mix(color, (255, 255, 255), .82) if lit else mix(color, (0, 0, 0), .22)
    body = Image.new("RGB", (bw, bh), edge)
    d = ImageDraw.Draw(body)
    cx, cy = bw / 2 - .8 * K, 16 * K
    for i in range(24):     # degradado radial: volumen de vidrio
        t = i / 23
        rx, ry = 8 * K * (1 - t) + 1.5 * K * t, 13 * K * (1 - t) + 3 * K * t
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=mix(edge, core, t ** 1.6))
    body = body.filter(ImageFilter.GaussianBlur(.9 * K)).convert("RGBA")
    body.putalpha(mask)
    im.alpha_composite(body)
    shine = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    s = ImageDraw.Draw(shine)
    s.ellipse([bw / 2 - 4.4 * K, 10.5 * K, bw / 2 - 2 * K, 17.5 * K], fill=(255, 255, 255, 220 if lit else 150))
    s.ellipse([bw / 2 + 2.6 * K, 20 * K, bw / 2 + 3.8 * K, 23 * K], fill=(255, 255, 255, 120 if lit else 70))
    im.alpha_composite(shine.filter(ImageFilter.GaussianBlur(.45 * K)))
    d = ImageDraw.Draw(im)  # casquillo metálico
    for i in range(9 * K):
        t = abs(i / (9 * K) - .35)
        d.line([(bw / 2 - 4.5 * K + i, 1 * K), (bw / 2 - 4.5 * K + i, 8 * K)], fill=mix((222, 190, 110), (70, 52, 20), min(1, t * 1.7)) + (255,))
    for yy in (3.2, 5.4):
        d.line([(bw / 2 - 4.5 * K, yy * K), (bw / 2 + 4.5 * K, yy * K)], fill=(90, 68, 28, 255), width=round(.6 * K))
    return im


def placements():
    rnd = random.Random(7)
    for i in range(N):
        x = (i + .5) * w / N
        yield i, x, wire_y(x) - 1 * K, rnd.uniform(-17, 17), COLORS[i % len(COLORS)]


def paste_bulb(layer, x, y, angle, color, lit):
    b = bulb_shape(color, lit)
    pad = Image.new("RGBA", (b.width * 3, b.height * 2), (0, 0, 0, 0))
    pad.alpha_composite(b, (b.width, b.height))       # gira alrededor del casquillo
    pad = pad.rotate(angle, resample=Image.BICUBIC, center=(pad.width / 2, b.height))
    full = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    wrapped(lambda dx: full.paste(pad, (round(x + dx - pad.width / 2), round(y - b.height)), pad) if -pad.width < x + dx < w + pad.width else None)
    layer.alpha_composite(full)


def save(img, name):
    img.resize((W * 2, H * 2), Image.LANCZOS).save(OUT / name, "WEBP", quality=82, method=6)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    base = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    needles(base, 1, 1500, (6, 13), [(9, 46, 30), (13, 62, 40), (6, 38, 27)])
    needles(base, 2, 1100, (5, 11), [(27, 104, 62), (38, 122, 70), (20, 86, 54)])
    needles(base, 3, 260, (3, 8), [(96, 164, 104), (132, 190, 128)])
    d = ImageDraw.Draw(base)
    for off, col in ((0, (18, 40, 26, 255)), (-.6 * K, (70, 110, 70, 255))):
        d.line([(x, wire_y(x) + off) for x in range(0, w + 1, K)], fill=col, width=round((2.2 if not off else .8) * K))
    for _, x, y, ang, color in placements():
        paste_bulb(base, x, y, ang, color, False)
    save(base, "luces-base.webp")

    for group in range(3):
        glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        bulbs = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        for i, x, y, ang, color in placements():
            if i % 3 != group:
                continue
            gx = x + math.sin(math.radians(ang)) * 17 * K
            gy = y + 16 * K
            for r, a in ((21, 95), (11, 150)):
                spot = Image.new("RGBA", (w, h), color + (0,))
                alpha = Image.new("L", (w, h), 0)
                ad = ImageDraw.Draw(alpha)
                wrapped(lambda dx: ad.ellipse([gx + dx - r * K, gy - r * K, gx + dx + r * K, gy + r * K], fill=a))
                spot.putalpha(alpha.filter(ImageFilter.GaussianBlur(r * K * .45)))
                glow.alpha_composite(spot)
            paste_bulb(bulbs, x, y, ang, color, True)
        glow.alpha_composite(bulbs)
        save(glow, f"luces-{group + 1}.webp")


if __name__ == "__main__":
    main()
