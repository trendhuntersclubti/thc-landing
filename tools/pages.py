"""Plantillas de las páginas interiores. Las usa tools/build.py.

Cada función devuelve el HTML completo de una página. El header, la banda
"Únete al club" y el footer se insertan después con los marcadores <!--@...-->.
"""
import json
from html import escape as e

SITE = "Trend Hunters Club | USIL"


def head(title, desc, root, css=("styles.css", "pages.css")):
    links = "\n".join(f'  <link rel="stylesheet" href="{root}css/{c}">' for c in css)
    return f'''<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script>try{{var h=document.documentElement,f=sessionStorage.getItem("p5"),n=performance.getEntriesByType("navigation")[0];if(f||(n&&n.type==="back_forward")){{h.classList.add("p5-arrive");h.style.setProperty("--p5c",f&&sessionStorage.getItem("p5c")||"#1c5a43")}}}}catch(e){{}}</script>
  <title>{e(title)} — {SITE}</title>
  <meta name="description" content="{e(desc)}">
  <meta name="theme-color" content="#0a0a0a">
  <link rel="icon" href="{root}assets/img/icon-192.png" type="image/png" sizes="192x192">
  <link rel="icon" href="{root}assets/img/icon-48.png" type="image/png" sizes="48x48">
  <link rel="apple-touch-icon" href="{root}assets/img/icon-180.png">
  <!--@seo--><!--@/seo-->
  <link rel="preload" href="{root}assets/fonts/Unbounded.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="{root}assets/fonts/Outfit.woff2" as="font" type="font/woff2" crossorigin>
{links}
</head>'''


def shell(page, title, desc, root, main, css=("styles.css", "pages.css")):
    return f'''{head(title, desc, root, css)}
<body data-page="{page}">
  <a class="skip" href="#contenido">Saltar al contenido</a>

  <!--@header--><!--@/header-->

  <main id="contenido">
{main}
  </main>

  <!--@band--><!--@/band-->

  <!--@footer--><!--@/footer-->

  <script src="{root}js/main.js"></script>
</body>
</html>
'''


def icon(root, name, cls="icon"):
    # mask-image en línea: una url() dentro de una variable CSS se resolvería contra css/
    url = f"url({root}assets/icons/{name}.svg)"
    return f'<span class="{cls}" style="-webkit-mask-image:{url};mask-image:{url}" aria-hidden="true"></span>'


# ---------------------------------------------------------------- ÁREAS
AREAS = [
    dict(slug="investigacion-e-insights", num="01", name="Investigación e Insights", short="Investigación e Insights",
         lines=("Investigación", "e Insights"), color="#6a5bd0", on="#ffffff", chip_on="#ffffff",
         photo="investigacion", flip=False, art=("ojo", "binoculares"), style="list", act_bg="lime",
         lead="Somos el motor analítico del club: descifrar el comportamiento del consumidor, estudiar el mercado y descubrir oportunidades antes que nadie. Transformamos datos en estrategias con verdadero impacto.",
         meta="Investigación y análisis de tendencias de la juventud limeña.",
         acts=[("Reportes en carrusel", "Investigamos fechas, fenómenos y fandoms, como Doomsday, BTS, León XIV o el Señor de los Milagros, y los publicamos con cifras y fuentes.", "eye"),
               ("Conversación en redes", "Leímos 428 comentarios de hinchas antes de la final Universitario vs. Alianza Lima y los agrupamos por tema y emoción.", "chat"),
               ("Trabajo de campo", "Salimos a preguntar a fans en la previa de Doomsday, en el concierto de BTS y en la Plaza de Armas de Lima.", "target"),
               ("Insights para marcas", "Cada reporte cierra con una oportunidad o una pregunta para las marcas, como combinar Halloween con la canción criolla.", "hexagons")]),
    dict(slug="ti", num="02", name="T.I.", short="T.I.", lines=("Tecnología de la", "información"),
         color="#4f83cc", hero="#4373b8", on="#ffffff", chip_on="#0a0a0a", photo="ti", flip=True, art=("bombilla",), style="grid", act_bg="green",
         lead="Somos el motor tecnológico detrás de Trend Hunters: construimos las herramientas y plataformas que potencian al club. Transformamos líneas de código en soluciones y datos en impacto.",
         meta="Área de tecnología: web, formularios y herramientas digitales del club.",
         acts=[("Portal web del club", "Llevamos el portal del entorno de pruebas a las manos de la comunidad, con precisión operativa.", "tv"),
               ("Datos en la nube", "Arquitecturas en Azure, modelado en Databricks y estructuración en SQL para el motor de bases de datos del club.", "folder"),
               ("Data Science e IA", "Modelado de datos en Python e integración de inteligencia artificial en nuestras herramientas.", "gear"),
               ("Menos intuición, más datos", "Buscamos que el club decida con datos y opere con la infraestructura técnica de una startup real.", "mail")]),
    dict(slug="media-audiovisual", num="03", name="Media Audiovisual", short="Media Audiovisual",
         lines=("Media", "Audiovisual"), color="#f0502f", on="#0a0a0a", chip_on="#0a0a0a",
         photo="media-audiovisual", flip=False, art=("perfil-persona",), style="strip", act_bg="green-dark",
         lead="Somos la voz y la imagen del club: documentamos, comunicamos y difundimos sus actividades, investigaciones y proyectos con contenido audiovisual, entrevistas y podcast.",
         meta="Área de foto y video: cobertura de eventos y contenido audiovisual del club.",
         acts=[("Video en calle", "Entrevistamos a fans en la previa de Doomsday y del concierto de BTS, y escuchamos voces en la Plaza de Armas de Lima.", "camera"),
               ("Cobertura de eventos", "Registramos Trend of Horrors, Voces que Inspiran, el Día del Marketing y la Gymkana Hunter.", "clapper"),
               ("Reels explicativos", "Contamos en video corto el origen del Black Friday, la salud mental y el significado de las flores amarillas.", "sunmoon"),
               ("Narrativa visual", "De la idea al corte final, para que cada pieza rompa el scroll y conecte con la audiencia.", "play")]),
    dict(slug="arte-digital", num="04", name="Arte Digital", short="Arte Digital",
         lines=("Arte", "Digital"), color="#ff1f8e", on="#0a0a0a", chip_on="#0a0a0a",
         photo="arte-digital", flip=True, art=("estallido", "persona-cap"), style="grid", act_bg="lime",
         lead="Transformamos ideas en impacto visual. Creamos campañas, piezas gráficas y experiencias visuales que fortalecen la identidad del club y conectan con la comunidad.",
         meta="Área de diseño: identidad, lettering e ilustración del club.",
         acts=[("Carruseles de investigación", "Diseñamos las láminas de cada reporte, con gráficos, stickers y collage.", "pen"),
               ("Afiches de eventos", "Trend of Horrors, Voces que Inspiran, el Día del Marketing y los avisos de cada actividad.", "tv"),
               ("Identidad visual", "Cuidamos el logo, los colores, el lettering y el estilo collage del club.", "face"),
               ("Orgullo Hunter", "Las piezas con las que celebramos los logros y presentamos a cada integrante.", "shield")]),
    dict(slug="recursos-humanos", num="05", name="Recursos Humanos", short="Recursos Humanos",
         lines=("Recursos", "Humanos"), color="#ffb3c7", on="#0a0a0a", chip_on="#0a0a0a",
         photo="recursos-humanos", flip=False, art=("grupo-estudiantes",), style="grid", act_bg="cream",
         lead="Potenciamos el talento de cada integrante desde su primer día. Diseñamos el sistema que atrae, desarrolla y potencia a la comunidad, y cuidamos la cultura del club.",
         meta="Área de personas: integración, ponencias y cultura del club.",
         acts=[("Primera integración", "Reunimos a las cinco áreas para conocerse, compartir visiones y empezar a colaborar en las iniciativas del semestre.", "people"),
               ("Trend of Horrors", "Una tarde-noche de disfraces, música y juegos para que estudiantes de distintas carreras se conozcan.", "face"),
               ("Ponencias", "Gestionamos Voces que Inspiran, nuestra primera ponencia oficial, con Claro Perú.", "idcard"),
               ("Gymkana y despedidas", "Despedimos a los Hunters que viajan con Work and Travel y a quienes se gradúan.", "rosette")]),
]
# Textos de cada área en el inicio (tools/build.py los pone en index.html y los usa js/main.js)
HOME_AREAS = {
    "investigacion-e-insights": dict(id="investigacion", icon="eye", quip="Tenemos 47 pestañas abiertas. Todas son «investigación».",
         desc="Salimos a mirar, preguntamos y analizamos datos para convertir lo que pasa en la calle en hallazgos claros."),
    "ti": dict(id="ti", icon="gear", quip="En mi compu sí funcionaba.",
         desc="Construimos y cuidamos las herramientas digitales del club: la web, los formularios y todo lo que funciona detrás."),
    "media-audiovisual": dict(id="media", icon="camera", quip="«Una toma más y ya». (Fueron 40 tomas más.)",
         desc="Contamos lo que encontramos en foto y video: piezas, reels y cobertura de cada actividad del club."),
    "arte-digital": dict(id="arte", icon="pen", quip="Ctrl + Z: nuestro mejor amigo y terapeuta.",
         desc="Lettering, ilustración y diseño: le damos forma visual a la identidad y a las ideas del club."),
    "recursos-humanos": dict(id="rrhh", icon="people", quip="Prometemos que las dinámicas de integración no dan tanta vergüenza. (Casi.)",
         desc="Cuidamos a la comunidad: bienvenida, integración y que cada persona encuentre su lugar en el club."),
}


def areas_data():
    """Datos de las áreas para el inicio, en JSON."""
    data = [dict(num=f'Área {a["num"]}', name=a["name"], color=a["color"], photo=a["photo"],
                 href=f'areas/{a["slug"]}.html', **HOME_AREAS[a["slug"]]) for a in AREAS]
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")



ART_SIZE = {"binoculares": (249, 290), "bombilla": (179, 290), "estallido": (205, 200), "grupo-estudiantes": (322, 290), "ojo": (357, 290), "perfil-persona": (204, 290), "persona-cap": (259, 290)}


def area_page(a):
    root = "../"
    l1, l2 = a["lines"]
    art = "".join(
        f'<img class="hero-art hero-art-{i+1}" src="{root}assets/img/collage/{n}.webp" alt="" width="{ART_SIZE[n][0]}" height="{ART_SIZE[n][1]}">'
        for i, n in enumerate(a["art"]))
    acts = []
    for i, (t, d, ic) in enumerate(a["acts"], 1):
        acts.append(f'''          <li class="activity-card">
            <span class="activity-n">{i:02d}</span>
            <span class="activity-tile">{icon(root, ic)}</span>
            <div class="activity-text"><h3>{e(t)}</h3><p>{e(d)}</p></div>
          </li>''')
    acts = "\n".join(acts)
    chips = "\n".join(
        f'''          <li><a class="area-link" style="--chip:{o["color"]};--chip-on:{o["chip_on"]}" href="{o["slug"]}.html">
            <img src="{root}assets/img/areas/{o["photo"]}.webp" alt="" width="800" height="1000" sizes="(min-width: 860px) 24vw, 48vw" loading="lazy">
            <span class="area-link-n" aria-hidden="true">{o["num"]}</span>
            <span class="area-link-name">{e(o["short"])}</span>
          </a></li>'''
        for o in AREAS if o is not a)
    flip = " is-flip" if a["flip"] else ""
    main = f'''    <section class="page-hero area-hero{flip}" style="--area:{a.get("hero", a["color"])};--on:{a["on"]}" aria-labelledby="area-title">
      <div class="container">
        <a class="back-link" href="{root}index.html#areas"><span aria-hidden="true">←</span> Volver a áreas</a>
        <div class="area-hero-grid">
          <figure class="area-photo">
            <div class="area-photo-back"></div>
            <div class="ph ph-team"><img src="{root}assets/img/areas/{a["photo"]}.webp" alt="Equipo del área de {e(a["name"])}" width="1000" height="1250" sizes="(min-width: 860px) 40vw, 92vw" fetchpriority="high"></div>
          </figure>
          <div class="area-hero-copy">
            <span class="area-num">Área {a["num"]}</span>
            <h1 id="area-title" class="area-title">{e(l1)} <span class="hl-dark">{e(l2)}</span></h1>
            <p class="area-lead">{e(a["lead"])}</p>
            <div class="hero-art-wrap">{art}</div>
          </div>
        </div>
      </div>
    </section>

    <section class="activities torn-top" data-style="{a["style"]}" data-bg="{a["act_bg"]}" style="--area:{a["color"]};--on:{a["on"]}" aria-labelledby="act-title">
      <div class="container">
        <h2 id="act-title" class="section-title">¿Qué hacemos?</h2>
        <ol class="activity-list">
{acts}
        </ol>
      </div>
    </section>

    <section class="other-areas torn-top" style="--area:{a["color"]};--on:{a["on"]}" aria-labelledby="others-title">
      <div class="container">
        <h2 id="others-title" class="others-title"><span>Conoce las</span> <span>otras áreas</span></h2>
        <ul class="area-links">
{chips}
        </ul>
      </div>
    </section>'''
    return shell("areas", f'Área {a["name"]}', a["meta"], root, main)


# ------------------------------------------------------------ PROYECTOS
from projects_data import PROJECTS, FILTERS  # noqa: E402


def cover(root, p, extra="", load='loading="lazy"', sizes="(min-width: 1000px) min(28vw, 398px), (min-width: 700px) 45vw, 92vw"):
    """load: atributo de carga. Las portadas visibles al entrar no deben ser lazy (LCP)."""
    cls, imgs = p["cover"]
    if cls == "cover-photo":
        return f'<div class="cover cover-photo{extra}"><img src="{root}{imgs[0]}" alt="Portada {"del video" if p["cat"]=="campo" else "del carrusel"}: {e(p["title"])}" sizes="{sizes}" {load}></div>'
    pics = "".join(f'<img{" class=cover-b" if i else ""} src="{root}assets/img/collage/{n}.webp" alt="" loading="lazy">'
                   for i, n in enumerate(imgs))
    return f'<div class="cover {cls}{extra}">{pics}</div>'


def projects_page():
    root = ""
    tabs = "\n".join(
        f'          <button class="filter-btn" type="button" data-filter="{k}" aria-pressed="{"true" if k == "todos" else "false"}">{e(v)}</button>'
        for k, v in FILTERS)
    cards = []
    for i, p in enumerate(PROJECTS):
        # la primera fila (3 tarjetas) se ve sin hacer scroll
        load = 'fetchpriority="high"' if i == 0 else 'loading="eager"' if i < 3 else 'loading="lazy"'
        cards.append(f'''          <article class="project-card" data-cat="{p["cat"]}">
            <a class="project-cover-link" href="proyectos/{p["slug"]}.html" tabindex="-1" aria-hidden="true">{cover(root, p, load=load)}</a>
            <span class="chip-label">{p["n"]} / {e(p["cat_label"])}</span>
            <h2 class="display-sm"><a href="proyectos/{p["slug"]}.html">{e(p["title"])}</a></h2>
            <p>{e(p["lead"])}</p>
            <a class="card-link" href="proyectos/{p["slug"]}.html">Ver proyecto <span aria-hidden="true">↗</span></a>
          </article>''')
    cards = "\n".join(cards)
    main = f'''    <section class="proj-hero" aria-labelledby="proj-title">
      <div class="container proj-hero-inner">
        <p class="eyebrow">Trend Hunters Club <span>/</span> Lima, Perú</p>
        <h1 id="proj-title" class="display-xl">Proyectos</h1>
        <p class="lead">Investigaciones, reportes y trabajos que exploran cómo cambia nuestro entorno.</p>
        <div class="ticket" aria-hidden="true"><span class="ticket-bars"></span><span class="ticket-txt">TH — 2026<br>Lima, PE</span></div>
      </div>
    </section>

    <section class="proj-list torn-top" aria-label="Lista de proyectos">
      <div class="container">
        <div class="filters" role="group" aria-label="Filtrar proyectos">
{tabs}
        </div>
        <div class="project-cards project-cards-3" id="project-grid">
{cards}
        </div>
        <p class="sr-only" id="project-count" role="status"></p>
        <p class="empty-note" id="project-empty" hidden>Aún no hay proyectos en esta categoría.</p>
      </div>
    </section>'''
    return shell("proyectos", "Proyectos", "Investigaciones, reportes y trabajos de Trend Hunters Club que exploran cómo cambia nuestro entorno.", root, main)


def project_page(i):
    p = PROJECTS[i]
    nxt = PROJECTS[(i + 1) % len(PROJECTS)]
    root = "../"
    datos = ""
    if p.get("datos"):
        cards = "\n".join(f'            <li><strong>{e(n)}</strong><span>{e(t)}</span></li>' for n, t in p["datos"])
        datos = f'''
      <section class="project-data" aria-labelledby="data-title">
        <div class="container">
          <h2 id="data-title" class="col-title">Datos clave</h2>
          <ul class="data-grid">
{cards}
          </ul>
        </div>
      </section>
'''
    hallazgos = ""
    if p.get("hallazgos"):
        items = "\n".join(f'            <li>{e(h)}</li>' for h in p["hallazgos"])
        hallazgos = f'''
      <section class="project-findings" aria-labelledby="find-title">
        <div class="container">
          <h2 id="find-title" class="col-title">Lo que encontramos</h2>
          <ul class="findings">
{items}
          </ul>
        </div>
      </section>
'''
    equipo = "<dl class=\"credits\">" + "".join(f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k, v in p["equipo"]) + "</dl>"
    main = f'''    <article class="project-detail">
      <section class="project-head" aria-labelledby="project-title">
        <div class="container">
          <a class="back-link" href="../proyectos.html"><span aria-hidden="true">←</span> Todos los proyectos</a>
          <div class="project-head-grid">
            <div class="project-head-copy">
              <p class="meta"><span>{p["n"]}</span> / {e(p["cat_label"])} · {e(p["fecha"])}</p>
              <h1 id="project-title" class="project-title">{e(p["title"])}</h1>
              <p class="project-lead">{e(p["lead"])}</p>
            </div>
            <div class="project-cover">{cover(root, p, load='fetchpriority="high"', sizes="(min-width: 900px) 26rem, 92vw")}</div>
          </div>
        </div>
      </section>

      <section class="project-body">
        <div class="container project-cols">
          <div><h2 class="col-title">Contexto</h2><p>{e(p["context"])}</p></div>
          <div><h2 class="col-title">Qué hicimos</h2><p>{e(p["project"])}</p></div>
        </div>
      </section>
{datos}{hallazgos}
      <section class="project-results torn-top" aria-labelledby="res-title">
        <div class="container">
          <h2 id="res-title" class="res-title">Resultados</h2>
          <p class="res-text">{e(p["result"])}</p>
          {equipo}
          <a class="btn btn-lime btn-sm" href="{p["fuente"]}" target="_blank" rel="noopener">Ver la publicación original <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <nav class="next-project" aria-label="Más proyectos">
        <div class="container next-project-inner">
          <a class="np-btn np-back" href="../proyectos.html"><span aria-hidden="true">←</span> Volver a proyectos</a>
          <a class="np-btn np-next" href="{nxt["slug"]}.html"><span class="np-label">Siguiente proyecto</span><span class="np-title">{e(nxt["title"])}</span><span class="np-arrow" aria-hidden="true">↗</span></a>
        </div>
      </nav>
    </article>'''
    return shell("proyectos", p["title"], p["lead"], root, main)


# -------------------------------------------------------- PUBLICACIONES
COMMUNICA_ALT = "Integrante del club con su certificado de Mejor Campaña Publicitaria en los Communica Awards"
AZURE_ALT = "Tres participantes muestran sus certificados delante de la tabla de posiciones del reto"


def publications_page():
    root = ""
    img = lambda folder, n, alt="", sizes="(min-width: 800px) 45vw, 92vw": f'<img src="assets/img/{folder}/{n}.webp" alt="{e(alt)}" sizes="{sizes}" loading="lazy" width="800" height="800">'
    chips = "\n".join(
        f'          <a class="pub-chip" href="#{h}">{t}</a>'
        for h, t in [("publicaciones", "Publicaciones"), ("noticias", "Noticias"), ("logros", "Logros"),
                     ("desafios", "Desafíos"), ("actividades", "Actividades")])
    polas = "\n".join(
        f'          <div style="--r:{r}deg">{img("eventos", n, sizes="(min-width: 900px) 10rem, 30vw")}</div>'
        for n, r in [("portada", -4), ("evento-1", 3), ("evento-2", -2), ("evento-3", 4), ("evento-4", -3), ("evento-5", 2)])

    def title(ic, text, tid):
        return f'<h2 id="{tid}" class="section-title pub-title">{icon(root, ic, "icon pub-ico")}{text}</h2>'

    # ancho real de las tarjetas según haya 3 o 4 columnas
    GRID_3 = "(min-width: 1000px) min(28vw, 398px), (min-width: 560px) 45vw, 92vw"
    GRID_4 = "(min-width: 1000px) min(21vw, 300px), (min-width: 560px) 45vw, 92vw"
    link = lambda url, text: f'\n              <a class="card-link" href="{url}" target="_blank" rel="noopener">{text} <span aria-hidden="true">↗</span></a>' if url else ""
    card = lambda path, alt, chip, t, d, url="", txt="Ver la publicación", cls="", wide=GRID_3: f'''            <article class="pub-card{cls}">
              <div class="pub-img"><img src="assets/img/club/{path if "/" in path else "publicaciones/" + path}.webp" alt="{e(alt)}" sizes="{wide}" loading="lazy" width="1080" height="1350"></div>
              <span class="chip-label">{chip}</span>
              <h3>{e(t)}</h3>
              <p>{e(d)}</p>{link(url, txt)}
            </article>'''
    more = "\n".join(card(*c) for c in [
        ("navidad-mueve/portada", "Portada del carrusel: La Navidad mueve más que regalos", "Publicación", "La Navidad mueve más que regalos", "S/17 mil millones en juego: qué se compra, cómo se paga y qué hacen las marcas estas fiestas.", "proyectos/navidad-mueve-mas-que-regalos.html", "Ver proyecto"),
        ("campanias-navidad", "Video del club sobre las campañas navideñas", "Publicación", "Campañas navideñas: sentirse reales", "¿Qué llama más la atención: una pieza hecha con IA o una historia con alma humana detrás? Lo revisamos en video.", "https://www.instagram.com/reel/DhWzpQ9x97s/", "Ver el video"),
        ("dia-del-marketing", "Integrantes del club junto a las letras TH", "Publicación", "Día Internacional del Marketing", "El 4 de noviembre, en el Aula Magna del Campus I, conectamos con referentes de AlaCena, BCP y Wigo Motors. Lo resumimos con una casa llena y ponentes de la industria."),
        ("dia-del-publicista", "Mesa de trabajo con bocetos y notas", "Publicación", "Feliz Día del Publicista", "Celebramos a quienes convierten insights en ideas memorables y a quienes se forman en Comunicaciones y Marketing en USIL."),
        ("congreso", "Pasillo del Congreso Internacional Científico de Marketing", "Publicación", "I Congreso Internacional Científico de Marketing", "El 17 de septiembre participamos junto a estudiantes y especialistas de Perú y Colombia. Se habló de transformación digital, innovación y comportamiento del consumidor; algunos de nosotros apoyamos como staff.")])

    news = "\n".join(f'''          <article class="pub-card pub-card-dark">
            <div class="pub-img">{img(f, n, alt, GRID_4)}</div>
            <span class="chip-label">Noticia</span>
            <h3>{e(t)}</h3>
            <p>{e(d)}</p>
          </article>''' for f, n, alt, t, d in [
        ("areas", "bienvenida", "Bienvenida a los nuevos Hunters", "Bienvenidos, Hunters", "Dimos la bienvenida al equipo con nuestra primera reunión de integración: las cinco áreas se reunieron para conocerse, compartir visiones y empezar a colaborar en las iniciativas del semestre."),
        ("areas", "arte-digital", "Equipo de Arte Digital", "Cada área ya tiene su equipo", "Presentamos a las coordinaciones y direcciones de Investigación e Insights, T.I., Media Audiovisual, Arte Digital y Recursos Humanos.")]) 

    logros = "\n".join(card(*c, wide=GRID_4) for c in [
        ("communica-award", COMMUNICA_ALT, "Logro", "Mejor Campaña Publicitaria en los Communica Awards", "Solyamile Ramos y su equipo llevaron «Valientes ante lo que venga», para Mibanco, hasta el reconocimiento máximo en Emprendimiento y Gestión de Cuentas."),
        ("azure-sql", AZURE_ALT, "Logro", "3.er lugar en el Microsoft Azure SQL Challenge", "Fátima Ramón, Directora de T.I., e Ismael Ponce, Coordinador de T.I., subieron al podio de «Operación: Última Navidad», en las oficinas de Microsoft Perú."),
        ("inpulsa", "Ganadores del primer desafío InPulsa+ con sus placas", "Logro", "Ganadores del primer desafío InPulsa+", "Mario, Valeria y Almendra fueron reconocidos como ganadores del primer desafío de InPULSA+, con estrategias de comunicación para Aliados de tu Bolsillo (Interseguro)."),
        ("marketing-challenge", "Cuatro integrantes con sus certificados", "Logro", "1.er puesto en el Marketing Challenge 2026", "Luciana Urquizo, Melanie Astupillo y Melissa Ramos ganaron el primer puesto en el desafío organizado por la carrera de Marketing USIL junto a Pardos Chicken."),
        ("solyamile", "Solyamile Ramos sonriendo con un fondo de Mibanco", "Logro", "1.er lugar en el Desafío Campañas Creativas Mibanco", "Solyamile Ramos, cofundadora de M3nta Studio, y su equipo ganaron con la campaña «Valientes ante lo que venga»."),
        ("almendra", "Almendra Lavi en la sala de trading", "Logro", "Almendra, 3.er puesto del ranking", "Capitana de USIL Deep Alpha Traders y tercer puesto del ranking."),
        ("eduardo", "Eduardo Molina con su reconocimiento", "Logro", "Eduardo, 3.er lugar en el USIL Challenge", "Llegó a la final del USIL Challenge, de USIL Ventures, y alcanzó el tercer lugar."),
        ("excellence-awards", "Dos integrantes con sus diplomas en los Excellence Awards 2026", "Logro", "Excellence Awards 2026", "Reconocimiento académico a Junnior Valladares, Presidente Fundador, y a María Quispe, Diseñadora de Branding."),
        ("juegos-universitarios", "Selección de ajedrez en los Juegos Universitarios Nacionales", "Logro", "Juegos Nacionales FEDUP", "Hunters nos representaron en los XXV Juegos Universitarios Nacionales con la selección de ajedrez.")])

    acts = "\n".join(card(*c, cls=" pub-card-act") for c in [
        ("chocolate", "Integrantes de los clubes reunidos en Repartiendo sonrisas con chocolate", "Actividad", "Repartiendo sonrisas con chocolate", "Recaudamos juguetes para niños junto a otros clubes de la Facultad de Ciencias Empresariales, con el apoyo de su Consejo de Clubes."),
        ("gymkana", "Equipos de la Gymkana Hunter con sus banderas", "Actividad", "Gymkana Hunter", "Entre retos en equipo y partidos intensos, celebramos nuestra Gymkana con el motivo más especial: despedir a los Hunters que emprenden su viaje de Work and Travel, rumbo a Disney, y a quienes cierran su etapa universitaria como egresados."),
        ("trend-of-horrors", "Afiche de Trend of Horrors, 30 de octubre", "Actividad", "Trend of Horrors", "Primera edición, el 30 de octubre: una tarde-noche de disfraces, música, dinámicas y juegos, con concurso al mejor disfraz, para integrar nuestras cinco áreas y que estudiantes de distintas carreras y facultades se conocieran."),
        ("voces-que-inspiran", "Afiche de Voces que Inspiran con Hubert Astupillo", "Actividad", "Voces que Inspiran", "Nuestra primera ponencia oficial, el viernes 23 de octubre en el Campus 2: Hubert Astupillo, gerente del área de Red de Claro Perú, habló de liderazgo, inteligencia emocional y de lo que diferencia a un jefe de un líder, en una sesión guiada por los fundadores Leticia San Martin y Junnior Valladares.")])

    main = f'''    <section class="pubs-hero" aria-labelledby="pubs-title">
      <div class="container pubs-hero-grid">
        <div class="pubs-hero-copy">
          <h1 id="pubs-title" class="display-xl">Publicaciones</h1>
          <p class="lead">Mantente actualizado con todas las <mark>novedades</mark> que trae el club</p>
          <nav class="pub-chips" aria-label="Secciones de publicaciones">
{chips}
          </nav>
        </div>
        <div class="polaroids" aria-hidden="true">
{polas}
        </div>
      </div>
    </section>
    <script src="js/memoria.js" defer></script>

    <section class="pub-section pub-lime torn-top" id="publicaciones" aria-labelledby="novedades-title">
      <div class="container">
        {title("tv", "Novedades", "novedades-title")}
        <article class="pub-featured">
          <div class="pub-img">{img("club/publicaciones", "communica-award", COMMUNICA_ALT)}</div>
          <div class="pub-featured-copy">
            <span class="chip-label">Novedad</span>
            <h3>¡Ganamos un Communica Award!</h3>
            <p>Mejor Campaña Publicitaria: con Mibanco como cliente real, la propuesta «Valientes ante lo que venga» llegó a la final y se llevó el reconocimiento máximo en Emprendimiento y Gestión de Cuentas.</p>
            <a class="btn btn-lime btn-sm pub-featured-link" href="https://www.instagram.com/p/DhT_7NWMZC5/" target="_blank" rel="noopener">Ver la publicación <span aria-hidden="true">↗</span></a>
          </div>
        </article>
        <h3 class="sub-title">Más publicaciones</h3>
        <div class="pub-grid pub-grid-3">
{more}
        </div>
      </div>
    </section>

    <section class="pub-section pub-dark torn-top" id="noticias" aria-labelledby="noticias-title">
      <div class="container">
        {title("chat", "Noticias", "noticias-title")}
        <div class="pub-grid">
{news}
        </div>
      </div>
    </section>

    <section class="pub-section pub-lime torn-top" id="logros" aria-labelledby="logros-title">
      <div class="container">
        {title("rosette", "Logros", "logros-title")}
        <div class="pub-grid">
{logros}
        </div>
      </div>
    </section>

    <section class="pub-section pub-dark torn-top" id="desafios" aria-labelledby="desafios-title">
      <div class="container">
        {title("shield", "Desafíos", "desafios-title")}
        <div class="empty-card">
          {icon(root, "target", "icon empty-ico")}
          <p>Por ahora no hay desafíos abiertos. Cuando se abra uno, lo verás aquí.</p>
        </div>
      </div>
    </section>

    <section class="pub-section pub-lime torn-top" id="actividades" aria-labelledby="actividades-title">
      <div class="container">
        {title("calendar", "Actividades", "actividades-title")}
        <div class="pub-grid pub-grid-3 pub-grid-act">
{acts}
        </div>
        <ul class="act-photos" aria-label="Más fotos de la Gymkana Hunter">
          <li>{img("club/gymkana", "gymkana-1", "Equipo con su bandera", "(min-width: 700px) 20rem, 45vw")}</li>
          <li>{img("club/gymkana", "gymkana-2", "Participantes de la Gymkana", "(min-width: 700px) 20rem, 45vw")}</li>
        </ul>
      </div>
    </section>'''
    return shell("publicaciones", "Publicaciones", "Novedades, noticias, logros, desafíos y actividades de Trend Hunters Club.", root, main)


# ------------------------------------------------------------------- 404
def not_found_page(base):
    """GitHub Pages sirve 404.html desde cualquier ruta: <base> hace que las rutas relativas sigan valiendo."""
    main = '''    <section class="proj-hero" aria-labelledby="nf-title">
      <div class="container proj-hero-inner">
        <p class="eyebrow">Error 404</p>
        <h1 id="nf-title" class="display-xl">Ups</h1>
        <p class="lead">La página que buscas no existe o cambió de dirección.</p>
        <a class="btn btn-lime" href="index.html">Volver al inicio</a>
      </div>
    </section>'''
    html = shell("404", "Página no encontrada", "Página no encontrada.", "", main)
    html = html.replace('<meta charset="utf-8">', f'<meta charset="utf-8">\n  <base href="{base}">\n  <meta name="robots" content="noindex">')
    return html.replace('  <a class="skip" href="#contenido">Saltar al contenido</a>\n', "")
