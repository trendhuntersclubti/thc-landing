# Trend Hunters Club

Web del club: HTML, CSS y JavaScript sin dependencias.
Dirección: https://trendhunters.club/

## Ver en local

    python3 -m http.server 8000

y abrir http://localhost:8000

## Editar

| Qué | Dónde |
|---|---|
| Inicio | `index.html` |
| Header, banda "Únete", footer, enlaces y dirección del sitio | `tools/build.py` |
| Páginas de áreas y publicaciones | `tools/pages.py` |
| Proyectos | `tools/projects_data.py` |
| Estilos y comportamiento | `css/`, `js/main.js` |

Las páginas de `areas/`, `proyectos/`, `proyectos.html`, `publicaciones.html`, `404.html` y
`sitemap.xml` se generan: no las edites a mano. Después de cualquier cambio:

    python3 tools/build.py

Los textos de las áreas en el inicio están en `HOME_AREAS`, en `tools/pages.py`.
Al añadir un proyecto o una foto, ejecuta antes `python3 tools/responsive_images.py`.

## Carpetas

    index.html, proyectos.html, publicaciones.html, 404.html   páginas
    areas/, proyectos/      páginas interiores (generadas)
    assets/                 fuentes, iconos, imágenes y logos que usa la web
    css/, js/               estilos y comportamiento
    tools/                  generador de páginas y de imágenes ligeras
    _originales/            material local sin publicar (ignorado por git)

## Imágenes

- Usar WebP. No subir originales (RAW, video, PSD): el repositorio es público.
- Después de añadir o cambiar fotos: `python3 tools/responsive_images.py && python3 tools/build.py`
  (crea las versiones `-400`, `-720` y la portada de móvil `N-m.avif`/`N-m.webp`; requiere Pillow 11.3 o superior).
- Miniaturas del inicio: copia de 320 px de ancho en `assets/img/eventos/min/`.

## Publicar en GitHub Pages

Settings → Pages → Deploy from a branch → `main` / `(root)`.

## Fuentes

Unbounded, Outfit, JetBrains Mono y Pinyon Script, todas con licencia SIL OFL
(`assets/fonts/licencias`). Están recortadas a los caracteres del español.
