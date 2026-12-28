#!/usr/bin/env python3
"""Sincroniza header, banda "Únete al club" y footer en TODAS las páginas .html.

Cada página marca dónde van con comentarios:
    <!--@header-->  ...  <!--@/header-->
    <!--@band-->    ...  <!--@/band-->
    <!--@footer-->  ...  <!--@/footer-->
Para cambiar el header/footer de todo el sitio, edita las plantillas de abajo y ejecuta:
    python3 tools/build.py
"""
import hashlib
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import pages

ROOT = Path(__file__).resolve().parent.parent
SITE_URL = "https://trendhunters.club/"  # cambiar si se usa dominio propio
JOIN_URL = "#"          # TODO: enlace real del formulario de inscripción
INSTAGRAM_URL = "https://www.instagram.com/trendhunters.club/"
LINKEDIN_URL = "https://www.linkedin.com/company/trendhuntersclub/"
TIKTOK_URL = "https://www.tiktok.com/@trendhunters.club"

NAV = [  # (clave, texto, destino relativo a la raíz)
    ("club", "El club", "index.html#el-club"),
    ("areas", "Áreas", "index.html#areas"),
    ("proyectos", "Proyectos", "proyectos.html"),
    ("publicaciones", "Publicaciones", "publicaciones.html"),
    ("unete", "Únete", "#unete"),
]


NO_JOIN = {"proyectos", "publicaciones"}  # páginas sin "Únete" (ni en el menú ni la banda)


def header(root, page):
    items = []
    for key, label, href in NAV:
        if key == "unete" and page in NO_JOIN:
            continue  # sin banda "Únete" no hay enlace a ella
        target = href if href.startswith("#") else root + href
        cur = ' aria-current="page"' if key == page else ""
        items.append(f'          <li><a href="{target}"{cur}>{label}</a></li>')
    nav = "\n".join(items)
    return f'''<header class="site-header" id="top">
    <div class="header-inner">
      <a class="brand" href="{root}index.html" aria-label="Trend Hunters Club, inicio">
        <img src="{root}assets/logos/logo.svg" alt="Trend Hunters Club" width="223" height="203">
      </a>

      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="menu">
        <span class="sr-only">Abrir menú</span>
        <span class="nav-toggle-bars" aria-hidden="true"></span>
      </button>

      <nav class="nav" id="menu" aria-label="Principal">
        <ul>
{nav}
        </ul>
      </nav>
    </div>
  </header>'''


def band(root, page):
    if page in NO_JOIN:
        return ""
    return f'''<section class="join-band" id="unete" aria-labelledby="band-title">
    <div class="container join-band-inner">
      <h2 id="band-title" class="band-title">Únete al club</h2>
      <svg class="band-arrow" viewBox="0 0 300 80" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 34C40 58 84 72 122 64c46-10 36-56 6-50-30 6-14 52 48 44 40-5 74-14 114-14M262 26l30 18-28 14"/>
      </svg>
      <a class="btn-unirse" href="{JOIN_URL}">Unirse
        <svg class="spark" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6.4 22 9.6 5M14 26 27 13M18 33.6 36 30.5"/></svg>
      </a>
    </div>
  </section>'''


def footer(root, page):
    return f'''<footer class="site-footer">
    <div class="container">
      <div class="footer-main">
        <a class="footer-logo" href="{root}index.html" aria-label="Trend Hunters Club, inicio">
          <img src="{root}assets/logos/wordmark.svg" alt="Trend Hunters" width="135" height="103">
        </a>
        <p class="footer-lema"><span class="script" aria-hidden="true">L</span><span class="sr-only">L</span>a calle habla, nosotros la escuchamos</p>
        <ul class="footer-social">
          <li><a href="{INSTAGRAM_URL}" rel="noopener" target="_blank">Instagram <span aria-hidden="true">↗</span></a></li>
          <li><a href="{LINKEDIN_URL}" rel="noopener" target="_blank">LinkedIn <span aria-hidden="true">↗</span></a></li>
          <li><a href="{TIKTOK_URL}" rel="noopener" target="_blank">TikTok <span aria-hidden="true">↗</span></a></li>
        </ul>
      </div>
      <div class="footer-bottom">
        <p>© <span id="year">2026</span> Trend Hunters Club | USIL <span class="sep">/</span> Lima, PE</p>
        <a href="#" id="to-top">Volver arriba <span aria-hidden="true">↑</span></a>
      </div>
    </div>
  </footer>'''


def seo(html, rel):
    """canonical + Open Graph a partir del <title> y la descripción de cada página."""
    title = re.search(r"<title>(.*?)</title>", html, re.S).group(1)
    desc = re.search(r'<meta name="description" content="([^"]*)"', html).group(1)
    url = SITE_URL + ("" if rel == "index.html" else rel)
    og = f"assets/img/og/{Path(rel).stem}.jpg"  # portada propia del proyecto (tools/responsive_images.py)
    if not (rel.startswith("proyectos/") and (ROOT / og).exists()):
        og = "assets/img/og.jpg"
    tags = [f'<link rel="canonical" href="{url}">',
            '<meta property="og:type" content="website">',
            '<meta property="og:locale" content="es_PE">',
            f'<meta property="og:title" content="{title}">',
            f'<meta property="og:description" content="{desc}">',
            f'<meta property="og:url" content="{url}">',
            f'<meta property="og:image" content="{SITE_URL}{og}">',
            '<meta property="og:image:width" content="1200">',
            '<meta property="og:image:height" content="630">',
            '<meta name="twitter:card" content="summary_large_image">']
    return "\n  ".join(tags)


def sitemap():
    urls = [p.relative_to(ROOT).as_posix() for p in site_pages() if p.name != "404.html"]
    body = "".join(f"  <url><loc>{SITE_URL}{'' if u == 'index.html' else u}</loc></url>\n" for u in urls)
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}</urlset>\n', encoding="utf-8")


def webp_width(path):
    """Ancho de un WebP leyendo su cabecera (así build.py no necesita Pillow)."""
    b = path.read_bytes()[:30]
    if b[12:16] == b"VP8X":
        return int.from_bytes(b[24:27], "little") + 1
    if b[12:16] == b"VP8L":
        return (int.from_bytes(b[21:23], "little") & 0x3FFF) + 1
    return int.from_bytes(b[26:28], "little") & 0x3FFF


def responsive(html, folder):
    """Añade srcset a las <img> con sizes que tengan versiones -400/-720 (tools/responsive_images.py)."""
    def tag(m):
        t = re.sub(r' srcset="[^"]*"', "", m.group(0))
        src = re.search(r' src="([^"]+)\.webp"', t)
        if not src or " sizes=" not in t:
            return t
        base = src.group(1)
        found = [f"{base}-{w}.webp {w}w" for w in (400, 720) if (folder / f"{base}-{w}.webp").exists()]
        if not found:
            return t
        found.append(f"{base}.webp {webp_width(folder / (base + '.webp'))}w")
        return t.replace(" sizes=", f' srcset="{", ".join(found)}" sizes=', 1)
    return re.sub(r"<img [^>]*>", tag, html)


PARTIALS = {"header": header, "band": band, "footer": footer,
            "areas": lambda root, page: f'<script type="application/json" id="areas-data">{pages.areas_data()}</script>'}


def sync(path: Path) -> bool:
    html = path.read_text(encoding="utf-8")
    depth = len(path.relative_to(ROOT).parts) - 1
    root = "../" * depth
    m = re.search(r'<body[^>]*data-page="([^"]+)"', html)
    page = m.group(1) if m else ""
    new = html
    if path.name != "404.html":
        tags = seo(html, path.relative_to(ROOT).as_posix())
        new = re.sub(r"(<!--@seo-->).*?(<!--@/seo-->)", lambda mo: f"{mo[1]}\n  {tags}\n  {mo[2]}", new, flags=re.S)
    for name, fn in PARTIALS.items():
        pat = re.compile(rf"(<!--@{name}-->)(.*?)(<!--@/{name}-->)", re.S)
        new = pat.sub(lambda mo: f"{mo.group(1)}\n  {fn(root, page)}\n  {mo.group(3)}", new)
    new = responsive(new, path.parent)
    if new != html:
        path.write_text(new, encoding="utf-8")
        return True
    return False


def generate(only=None):
    """Escribe las páginas definidas en tools/pages.py (si 'only' se indica, solo esas)."""
    jobs = {}
    for a in pages.AREAS:
        jobs[f"areas/{a['slug']}.html"] = lambda a=a: pages.area_page(a)
    jobs["proyectos.html"] = pages.projects_page
    jobs["404.html"] = lambda: pages.not_found_page("/" + SITE_URL.split("/", 3)[3])
    jobs["publicaciones.html"] = pages.publications_page
    for i, pr in enumerate(pages.PROJECTS):
        jobs[f"proyectos/{pr['slug']}.html"] = lambda i=i: pages.project_page(i)
    for name, fn in jobs.items():
        if only and not any(o in name for o in only):
            continue
        path = ROOT / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(fn(), encoding="utf-8")
        print("generada:", name)


SKIP_DIRS = {"_originales"}  # material en bruto: no son páginas del sitio


def site_pages():
    return [p for p in sorted(ROOT.rglob("*.html")) if not SKIP_DIRS.intersection(p.parts)]


def asset_hash(rel):
    f = ROOT / rel
    return hashlib.md5(f.read_bytes()).hexdigest()[:8] if f.exists() else "0"


def version_assets():
    """Añade ?v=<hash> a CSS y JS para invalidar la caché solo cuando cambian."""
    pattern = re.compile(r'((?:href|src)=")((?:\.\./)?)(css/[\w.-]+\.css|js/main\.js|js/memoria\.js)(?:\?v=\w+)?"')
    for p in site_pages():
        t = p.read_text(encoding="utf-8")
        n = pattern.sub(lambda m: f'{m[1]}{m[2]}{m[3]}?v={asset_hash(m[3])}"', t)
        if n != t:
            p.write_text(n, encoding="utf-8")


def main():
    generate(sys.argv[1:] or None)
    changed = [p.relative_to(ROOT) for p in site_pages() if sync(p)]
    version_assets()
    sitemap()
    print("actualizadas:", ", ".join(map(str, changed)) or "ninguna")


if __name__ == "__main__":
    sys.exit(main())
