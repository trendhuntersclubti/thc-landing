/* Trend Hunters USIL — comportamiento del Index */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  /* ---------- Hero: fotos de Lima que rotan al azar ---------- */
  (function () {
    var media = document.querySelector("[data-hero]");
    if (!media) return;
    var all = [1, 2, 3, 4], hero = window.__hero || {   // respaldo si falló el script del <head>
      start: 1, avif: false,
      file: function (n) { return "assets/img/hero/" + n + ".webp"; },
      bg: function (n) { return "url(assets/img/hero/" + n + ".webp)"; }
    }, start = hero.start;
    var rest = all.filter(function (n) { return n !== start; });
    for (var i = rest.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)), t = rest[i]; rest[i] = rest[k]; rest[k] = t; }
    var order = [start].concat(rest), idx = 0;
    function slide() { var d = document.createElement("div"); d.className = "hero-slide"; media.appendChild(d); return d; }
    var front = slide(); front.style.backgroundImage = hero.bg(order[0]); front.classList.add("is-on");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var timer = setInterval(function () {
      if (document.hidden) return;
      idx = (idx + 1) % order.length;
      var next = slide(), k = order[idx], im = new Image(), triedWebp = !hero.avif;
      im.onload = function () {
        next.style.backgroundImage = hero.bg(k);
        requestAnimationFrame(function () { next.classList.add("is-on"); });
        var old = front; front = next;
        setTimeout(function () { old.remove(); }, 1800);
      };
      im.onerror = function () {
        if (triedWebp) { next.remove(); return; }
        triedWebp = true; im.src = hero.file(k, "webp");
      };
      im.src = hero.file(k, hero.avif ? "avif" : "webp");
    }, 7000);
    window.addEventListener("pagehide", function () { clearInterval(timer); });
  })();

  /* ---------- Menú móvil ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("menu");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sr-only").textContent = open ? "Cerrar menú" : "Abrir menú";
    menu.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  menu.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- Enlace activo según la sección visible ---------- */
  var links = Array.prototype.slice.call(menu.querySelectorAll("a")).filter(function (a) {
    return a.hash && (a.pathname === location.pathname || a.getAttribute("href").charAt(0) === "#");
  });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle("is-active", a.hash === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) {
      var s = document.querySelector(a.hash);
      if (s) spy.observe(s);
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".club-copy, .club-figure, .featured, .project-card, .area-panel, .pubs-grid")
      .forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  /* ---------- Áreas + miniaturas (solo Index) ---------- */
  if (document.getElementById("area-panel")) {
    var AREAS = [
      { id: "investigacion", quip: "Tenemos 47 pestañas abiertas. Todas son «investigación».", num: "Área 01", name: "Investigación e Insights", color: "#6a5bd0",
        desc: "Salimos a mirar, preguntamos y analizamos datos para convertir lo que pasa en la calle en hallazgos claros.",
        href: "areas/investigacion-e-insights.html", photo: "investigacion", icon: "eye" },
      { id: "ti", quip: "En mi compu sí funcionaba.", num: "Área 02", name: "T.I.", color: "#4f83cc",
        desc: "Construimos y cuidamos las herramientas digitales del club: la web, los formularios y todo lo que funciona detrás.",
        href: "areas/ti.html", photo: "ti", icon: "gear" },
      { id: "media", quip: "«Una toma más y ya». (Fueron 40 tomas más.)", num: "Área 03", name: "Media Audiovisual", color: "#f0502f",
        desc: "Contamos lo que encontramos en foto y video: piezas, reels y cobertura de cada actividad del club.",
        href: "areas/media-audiovisual.html", photo: "media-audiovisual", icon: "camera" },
      { id: "arte", quip: "Ctrl + Z: nuestro mejor amigo y terapeuta.", num: "Área 04", name: "Arte Digital", color: "#ff1f8e",
        desc: "Lettering, ilustración y diseño: le damos forma visual a la identidad y a las ideas del club.",
        href: "areas/arte-digital.html", photo: "arte-digital", icon: "pen" },
      { id: "rrhh", quip: "Prometemos que las dinámicas de integración no dan tanta vergüenza. (Casi.)", num: "Área 05", name: "Recursos Humanos", color: "#ffb3c7",
        desc: "Cuidamos a la comunidad: bienvenida, integración y que cada persona encuentre su lugar en el club.",
        href: "areas/recursos-humanos.html", photo: "recursos-humanos", icon: "people" }
    ];

    var section = document.getElementById("areas");
    var tabsBox = section.querySelector(".area-tabs");
    var select = document.getElementById("area-select");
    var panel = document.getElementById("area-panel");
    var els = {
      num: panel.querySelector("[data-area-num]"),
      name: panel.querySelector("[data-area-name]"),
      desc: panel.querySelector("[data-area-desc]"),
      link: panel.querySelector("[data-area-link]"),
      photo: panel.querySelector("[data-area-photo]"),
      icon: panel.querySelector("[data-area-icon]"),
      quip: panel.querySelector("[data-quip]"),
      quipTag: panel.querySelector("[data-quip-tag]")
    };
    var card = panel.querySelector("[data-flip]");
    function flip(on) {
      var v = typeof on === "boolean" ? on : !card.classList.contains("is-flipped");
      card.classList.toggle("is-flipped", v);
      card.setAttribute("aria-pressed", String(v));
      card.setAttribute("aria-label", v ? "Mensaje del área: " + AREAS[current].quip + ". Toca para voltear de nuevo" : "Voltear la tarjeta del área para ver un mensaje");
    }
    card.addEventListener("click", function () { flip(); });
    card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
    var current = 0;
    var paintTimer, changeId = 0;
    var FAST = "cubic-bezier(.45, 0, .2, 1)", endDeal = null;

    // La tarjeta de color sale de atrás, da la vuelta y cae delante con la foto nueva;
    // la foto anterior retrocede, se tiñe y pasa a ser la tarjeta de color.
    function deal(src, alt) {
      if (endDeal) endDeal();
      var back = card.querySelector(".area-photo-back"), old = els.photo.parentElement;
      var small = window.innerWidth < 860;
      var grow = (back.offsetWidth * 1.03 / old.offsetWidth).toFixed(4);
      var node = document.createElement("div"), tint = document.createElement("div");
      node.className = "area-deal"; node.setAttribute("aria-hidden", "true");
      node.innerHTML = "<div class=\"area-deal-photo\"><img alt=\"\"></div><div class=\"area-deal-color\"></div>";
      var img = node.querySelector("img"); img.sizes = els.photo.sizes; setPhoto(img, src, 800);
      tint.className = "area-tint";
      card.appendChild(node); old.appendChild(tint);
      back.style.visibility = "hidden";
      card.classList.add("is-dealing");
      var out = small ? "34%" : "66%", opt = { duration: 950, fill: "both" };
      var runs = [
        node.animate([
          { transform: "translate(0, 0) rotate(-2.5deg) scale(" + grow + ") rotateY(-180deg)", easing: "cubic-bezier(.3, 0, .3, 1)" },
          { transform: "translate(" + out + ", -7%) rotate(9deg) scale(.98) rotateY(-125deg)", offset: .45, easing: "cubic-bezier(.4, 0, .2, 1)" },
          { transform: "translate(-2%, 1%) rotate(-1deg) scale(1.05) rotateY(0deg)", offset: .86, easing: "ease-out" },
          { transform: "translate(0, 0) rotate(1deg) scale(1) rotateY(0deg)" }
        ], opt),
        // pasa de detrás a delante cuando ya está fuera de la foto
        node.animate([{ zIndex: 1 }, { zIndex: 1, offset: .44 }, { zIndex: 5, offset: .45 }, { zIndex: 5 }], opt),
        old.animate([
          { transform: "rotate(1deg) scale(1)", easing: FAST },
          { transform: "translate(-7%, 1%) rotate(-5deg) scale(.97)", offset: .5, easing: FAST },
          { transform: "rotate(-2.5deg) scale(" + grow + ")" }
        ], opt),
        old.animate([{ borderColor: "#fff" }, { borderColor: "#fff", offset: .35 }, { borderColor: "var(--area)", offset: .8 }, { borderColor: "var(--area)" }], opt),
        tint.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1, offset: .8 }, { opacity: 1 }], opt)
      ];
      var done = false;
      endDeal = function () {
        if (done) return;
        done = true; endDeal = null;
        setPhoto(els.photo, src, 800); els.photo.alt = alt;
        // la foto real puede tardar un instante en pintarse: la copia se retira cuando ya está lista
        (els.photo.decode ? els.photo.decode() : Promise.resolve()).catch(function () {}).then(function () { node.remove(); });
        runs.forEach(function (r, k) { if (k > 1) r.cancel(); });
        tint.remove(); back.style.visibility = "";
        if (!endDeal) card.classList.remove("is-dealing");
      };
      runs[0].onfinish = endDeal;
    }

    // descarga las fotos de las demás áreas en cuanto alguien se acerca al selector
    var warmed = false;
    function warm() {
      if (warmed) return;
      warmed = true;
      AREAS.forEach(function (a) { var im = new Image(); im.sizes = els.photo.sizes; setPhoto(im, "assets/img/areas/" + a.photo + ".webp", 800); });
    }
    [tabsBox, select].forEach(function (el) { ["pointerenter", "focusin", "touchstart"].forEach(function (t) { el.addEventListener(t, warm, { passive: true }); }); });

    AREAS.forEach(function (a, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "area-tab";
      b.id = "tab-" + a.id;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "area-panel");
      b.textContent = a.name;
      b.addEventListener("click", function () { selectArea(i, true); });
      tabsBox.appendChild(b);

      var o = document.createElement("option");
      o.value = i;
      o.textContent = a.name;
      select.appendChild(o);
    });

    tabsBox.addEventListener("keydown", function (e) {
      // patrón WAI-ARIA de pestañas: flechas, Inicio y Fin
      var last = AREAS.length - 1;
      var next = { ArrowRight: current === last ? 0 : current + 1, ArrowLeft: current === 0 ? last : current - 1, Home: 0, End: last }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      selectArea(next, true);
      tabsBox.children[next].focus();
    });
    select.addEventListener("change", function () { selectArea(Number(select.value), true); });

    function selectArea(i, animate) {
      if (animate && i === current) return;
      current = i;
      var a = AREAS[i], src = "assets/img/areas/" + a.photo + ".webp", alt = "Equipo del área " + a.name;
      flip(false);
      function paint() {
        section.style.setProperty("--area", a.color);
        els.num.textContent = a.num;
        els.name.textContent = a.name;
        els.name.setAttribute("data-size", a.name.length > 8 ? "long" : "short");
        els.desc.textContent = a.desc;
        els.quip.textContent = a.quip;
        els.quipTag.textContent = a.name;
        els.link.setAttribute("href", a.href);
        // mask-image en línea (no var()): así la ruta se resuelve contra la página y no contra css/
        els.icon.style.webkitMaskImage = els.icon.style.maskImage = "url(assets/icons/" + a.icon + ".svg)";
        panel.setAttribute("aria-labelledby", "tab-" + a.id);
        Array.prototype.forEach.call(tabsBox.children, function (t, k) {
          t.setAttribute("aria-selected", String(k === i));
          t.tabIndex = k === i ? 0 : -1;
        });
        select.value = String(i);
      }
      if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        var token = ++changeId;
        section.style.setProperty("--area", a.color);          // el color se mezcla desde el primer instante
        Array.prototype.forEach.call(tabsBox.children, function (t, k) {
          t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1;
        });
        select.value = String(i);
        clearTimeout(paintTimer);
        panel.classList.remove("is-entering");
        panel.classList.add("is-leaving");
        // espera a que la foto esté lista (como mucho 0,6 s) para que la tarjeta no llegue vacía
        var pre = new Image(), wait = new Promise(function (r) { setTimeout(r, 600); });
        pre.sizes = els.photo.sizes; setPhoto(pre, src, 800);
        Promise.race([pre.decode ? pre.decode().catch(function () {}) : wait, wait]).then(function () { if (token === changeId) deal(src, alt); });
        paintTimer = setTimeout(function () {
          if (token !== changeId) return;
          paint();
          panel.classList.remove("is-leaving");
          void panel.offsetWidth;
          panel.classList.add("is-entering");
          setTimeout(function () { if (token === changeId) panel.classList.remove("is-entering"); }, 1000);
        }, 340);
      } else {
        paint();
        setPhoto(els.photo, src, 800); els.photo.alt = alt;
      }
    }
    selectArea(0, false);

    /* ---------- Miniaturas de publicaciones (marcadores) ---------- */
    var thumbs = document.querySelector(".thumbs");
    var EVENT_PHOTOS = ["portada", "evento-1", "evento-2", "evento-3", "evento-4", "evento-5", "evento-6"];
    [0, 3, 5].forEach(function (shift, r) {
      var row = document.createElement("div");
      row.className = "thumb-row" + (r === 1 ? " is-left" : "");       // filas 1 y 3 hacia la derecha, la 2 hacia la izquierda
      var track = document.createElement("div"); track.className = "thumb-track";
      track.style.setProperty("--dur", [30, 38, 46][r] + "s");
      for (var c = 0; c < 2; c++) {          // dos copias = bucle continuo
        for (var n = 0; n < EVENT_PHOTOS.length; n++) {
          var tile = document.createElement("span"); tile.className = "thumb" + (n % 3 === 1 ? " is-white" : "");   // según la foto, para que las dos copias sean idénticas
          var img = document.createElement("img");
          img.src = "assets/img/eventos/min/" + EVENT_PHOTOS[(n + shift) % EVENT_PHOTOS.length] + ".webp";
          img.alt = ""; img.loading = "lazy"; img.width = 200; img.height = 200;
          tile.appendChild(img); track.appendChild(tile);
        }
      }
      row.appendChild(track); thumbs.appendChild(row);
    });

  }

  /* ---------- "El club": retratos que cambian por otros integrantes ---------- */
  var streetImgs = document.querySelectorAll(".street .street-ph img");
  if (streetImgs.length) {
    var BASE = "assets/img/club/fotos/fotos-transicion/", shown = {}, PHOTOS = memberPhotos(), cursor = streetImgs.length;
    Array.prototype.forEach.call(streetImgs, function (im, k) {
      shown[k] = im.getAttribute("src");
      PhotoShader(im, {
        interval: 5200, delay: 2600 + k * 1300,
        onChange: function (src) { shown[k] = src; },
        // siguiente número de la lista (01, 02, 03…): vuelve a 01 al llegar al final y se salta las que ya se ven
        next: function () {
          var used = Object.keys(shown).map(function (x) { return shown[x]; }), src;
          for (var t = 0; t < PHOTOS.length; t++) {
            src = BASE + PHOTOS[cursor % PHOTOS.length] + ".webp"; cursor++;
            if (used.indexOf(src) === -1) return { src: src, alt: MEMBER_ALT };
          }
          return null;
        }
      });
    });
  }

  /* ---------- Filtros de proyectos ---------- */
  var grid = document.getElementById("project-grid");
  if (grid) {
    var btns = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
    var empty = document.getElementById("project-empty");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter"), shown = 0;
        btns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        Array.prototype.forEach.call(grid.children, function (card) {
          var ok = f === "todos" || card.getAttribute("data-cat") === f;
          card.hidden = !ok;
          if (ok) shown++;
        });
        empty.hidden = shown > 0;
      });
    });
  }

  /* ---------- Shader diagonal en fotos (estilo Persona 5) ---------- */
  var MEMBER_ALT = "Integrante de Trend Hunters en las calles de Lima";
  function memberPhotos() {
    return ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"];   // orden fijo del ciclo
  }
  // versiones ligeras de cada foto (tools/responsive_images.py); "full" es el ancho del original si interesa incluirlo
  function setPhoto(img, src, full) {
    var base = src.replace(/\.webp$/, "");
    img.srcset = base + "-400.webp 400w, " + base + "-720.webp 720w" + (full ? ", " + src + " " + full + "w" : "");
    img.src = src;
  }
  // opts.next(): devuelve {src, alt} de la siguiente foto del ciclo, o null si la foto no rota por sí sola
  function PhotoShader(img, opts) {
    opts = opts || {};
    var frame = img.parentElement;
    frame.classList.add("shade");
    var next = document.createElement("img");
    next.sizes = img.sizes;
    next.className = "ph-next"; next.alt = ""; next.setAttribute("aria-hidden", "true");
    frame.appendChild(next);
    ["", "s2", "s3"].forEach(function (c) {
      var sl = document.createElement("span"); sl.className = "ph-slash " + c; sl.setAttribute("aria-hidden", "true"); frame.appendChild(sl);
    });
    var busy = false, pending = null, timer = null, visible = false, first = true;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function show(src, alt, instant) {
      if (instant || reduce) { setPhoto(img, src); img.alt = alt; return Promise.resolve(); }
      return new Promise(function (done) {
        var pre = new Image(); pre.sizes = img.sizes; setPhoto(pre, src);
        (pre.decode ? pre.decode() : Promise.resolve()).catch(function () {}).then(function () {
          setPhoto(next, src);
          frame.classList.add("is-shading");
          var fin = function () {
            frame.removeEventListener("transitionend", onEnd); clearTimeout(guard);
            setPhoto(img, src); img.alt = alt;
            frame.classList.add("no-t"); frame.classList.remove("is-shading"); void frame.offsetWidth; frame.classList.remove("no-t");
            done();
          };
          var onEnd = function (e) { if (e.propertyName === "--p") fin(); };
          var guard = setTimeout(fin, 1300);
          frame.addEventListener("transitionend", onEnd);
        });
      });
    }
    function go(src, alt) {
      pending = { src: src, alt: alt };
      if (busy) return;
      busy = true;
      (function run() {
        var job = pending; pending = null;
        if (opts.onChange) opts.onChange(job.src);
        show(job.src, job.alt).then(function () { if (pending) run(); else { busy = false; schedule(); } });
      })();
    }
    function schedule() {
      clearTimeout(timer);
      if (reduce || !visible || !opts.next) return;
      var wait = first ? (opts.delay || opts.interval || 4600) : (opts.interval || 4600);
      timer = setTimeout(function () {
        if (document.hidden) { schedule(); return; }
        first = false;
        var n = opts.next();
        if (n) go(n.src, n.alt); else schedule();
      }, wait);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !busy) schedule(); else clearTimeout(timer); }, { threshold: 0.3 }).observe(frame);
    }
  }

  /* ---------- Barrido estilo Persona 5 ---------- */
  function makeWipe(full) {
    var w = document.createElement("div");
    w.className = "p5-wipe" + (full ? " is-full" : "");
    w.setAttribute("aria-hidden", "true");
    w.innerHTML = "<i></i><i></i><i></i>";
    return w;
  }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Llegada a una página de área: las barras cubren la pantalla y se retiran.
  if (document.documentElement.classList.contains("p5-arrive")) {
    var arrive = makeWipe(true);
    arrive.style.setProperty("--wipe-color", document.documentElement.style.getPropertyValue("--p5c") || "#1c5a43");
    try { sessionStorage.removeItem("p5"); } catch (e) {}
    arrive.classList.add("is-leave");
    document.body.appendChild(arrive);
    document.documentElement.classList.add("p5-reveal");
    document.documentElement.classList.remove("p5-arrive");
    setTimeout(function () { arrive.remove(); document.documentElement.classList.remove("p5-reveal"); }, 1500);
  }

  window.addEventListener("pageshow", function (ev) {
    if (!ev.persisted) return;
    Array.prototype.forEach.call(document.querySelectorAll(".p5-wipe.is-full"), function (n) { n.remove(); });
    if (reduceMotion) return;
    var back = makeWipe(true);
    back.style.setProperty("--wipe-color", CLUB_GREEN);
    back.classList.add("is-leave");
    document.body.appendChild(back);
    setTimeout(function () { back.remove(); }, 1300);
  });

  // Salida hacia otra página: barrido verde del club, o del color del área si el destino es un área
  var CLUB_GREEN = "#1c5a43";
  // URL de otra página del sitio a la que lleva el enlace, o null (externa, descarga o ancla de esta página)
  function pageUrl(link) {
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return null;
    var url;
    try { url = new URL(link.href, location.href); } catch (er) { return null; }
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return null;
    return url.pathname === location.pathname && url.search === location.search ? null : url;
  }

  // Al apuntar, tocar o enfocar un enlace se descarga ya su página: aprovecha el tiempo del barrido
  var prefetched = {};
  function prefetch(e) {
    var url = pageUrl(e.target.closest && e.target.closest("a[href]"));
    if (!url || prefetched[url.pathname] || (navigator.connection && navigator.connection.saveData)) return;
    prefetched[url.pathname] = true;
    var l = document.createElement("link");
    l.rel = "prefetch"; l.href = url.pathname + url.search;
    document.head.appendChild(l);
  }
  ["pointerover", "touchstart", "focusin"].forEach(function (t) { document.addEventListener(t, prefetch, { passive: true }); });

  document.addEventListener("click", function (e) {
    var link = e.target.closest && e.target.closest("a[href]");
    if (!link || reduceMotion || e.defaultPrevented || e.button !== 0 ||
        e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var url = pageUrl(link);
    if (!url) return;
    e.preventDefault();
    var isArea = /\/areas\/[^/]+\.html$/.test(url.pathname);
    var color = CLUB_GREEN;
    if (isArea) {
      color = (link.style.getPropertyValue("--chip") ||
        getComputedStyle(document.getElementById("areas") || document.body).getPropertyValue("--area") || "").trim() || "#e5f000";
    }
    var w = makeWipe(true);
    w.style.setProperty("--wipe-color", color);
    w.classList.add("is-cover");
    document.body.appendChild(w);
    try { sessionStorage.setItem("p5", "1"); sessionStorage.setItem("p5c", color); } catch (er) {}
    setTimeout(function () { window.location.href = link.href; }, 640);
  });

  /* ---------- Fotos del Index: agarrar y soltar como cartas de Balatro ---------- */
  (function () {
    var cards = document.querySelectorAll(".street li");
    if (!cards.length || !window.requestAnimationFrame) return;
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var K = 230, C = calm ? 2 * Math.sqrt(230) : 13;   // resorte: subamortiguado = rebote al soltar
    var TURNS = 14, WINDOW = 4000, AMP = 40;           // agitar: 14 cambios de sentido (>40 px) en 4 s
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    Array.prototype.forEach.call(cards, function (el) {
      var base = parseFloat(el.style.getPropertyValue("--r")) || 0;
      var s = { x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, sc: 1, vsc: 0, tx: 0, ty: 0 };
      var held = false, hov = false, raf = 0, last = 0, tx = 0, ty = 0, ox = 0, oy = 0, cx = 0, cy = 0, pid = null;
      var pressT = 0, downX = 0, downY = 0, HOLD = 110;
      var hp = { x: .5, y: .5 };
      var shk = { x: { dir: 0, ext: 0 }, y: { dir: 0, ext: 0 }, t: [] };
      Array.prototype.forEach.call(el.querySelectorAll("img"), function (im) { im.draggable = false; });

      function paint() {
        el.style.transform = "perspective(900px) translate(" + s.x.toFixed(2) + "px," + s.y.toFixed(2) + "px) rotate(" + (base + s.r).toFixed(3) +
          "deg) rotateX(" + s.tx.toFixed(2) + "deg) rotateY(" + s.ty.toFixed(2) + "deg) scale(" + s.sc.toFixed(4) + ")";
        if (el.classList.contains("is-holo")) {
          // el reflejo depende de la inclinación: se mueve al mover la carta
          var gx = clamp(.5 + s.ty / 36 + s.r / 70, -.2, 1.2), gy = clamp(.5 - s.tx / 36, -.2, 1.2);
          el.style.setProperty("--mx", (gx * 100).toFixed(1) + "%");
          el.style.setProperty("--my", (gy * 100).toFixed(1) + "%");
          el.style.setProperty("--ha", (gx * 260 + gy * 140 + s.r * 6).toFixed(1));
        }
      }
      function frame(now) {
        var dt = Math.min((now - last) / 1000, 1 / 30); last = now;
        var ttx = 0, tty = 0;
        if (held) {
          // coordenadas de página: si haces scroll con la carta agarrada, sigue al cursor
          tx = cx + window.pageXOffset - ox; ty = cy + window.pageYOffset - oy;
          var px0 = s.x, py0 = s.y;
          s.x += (tx - s.x) * Math.min(1, dt * 22);
          s.y += (ty - s.y) * Math.min(1, dt * 22);
          s.vx = (s.x - px0) / Math.max(dt, 0.001);
          s.vy = (s.y - py0) / Math.max(dt, 0.001);
          var tr = clamp(s.vx * 0.022, -16, 16);          // se inclina hacia donde la arrastras
          s.r += (tr - s.r) * Math.min(1, dt * 12);
          s.sc += (1.1 - s.sc) * Math.min(1, dt * 14);
          tty = clamp(s.vx * 0.012, -18, 18); ttx = clamp(-s.vy * 0.012, -18, 18);
          // progreso del agitado
          var now2 = performance.now();
          while (shk.t.length && now2 - shk.t[0] > WINDOW) shk.t.shift();
          if (!el.classList.contains("is-holo")) el.style.setProperty("--heat", Math.min(1, shk.t.length / TURNS).toFixed(2));
        } else {
          var ax = -K * s.x - C * s.vx, ay = -K * s.y - C * s.vy;
          s.vx += ax * dt; s.vy += ay * dt; s.x += s.vx * dt; s.y += s.vy * dt;
          var ar = -K * 1.4 * s.r - (C * .8) * s.vr;
          s.vr += ar * dt; s.r += s.vr * dt;
          var as = -K * (s.sc - 1) - C * s.vsc;
          s.vsc += as * dt; s.sc += s.vsc * dt;
          if (hov) { tty = (hp.x - .5) * 24; ttx = -(hp.y - .5) * 24; }   // inclinación hacia el cursor
        }
        s.tx += (ttx - s.tx) * Math.min(1, dt * 10);
        s.ty += (tty - s.ty) * Math.min(1, dt * 10);
        if (!held && !hov) {
          var rest = Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.vx) * .05 + Math.abs(s.vy) * .05 + Math.abs(s.r) + Math.abs(s.vr) * .05 +
            Math.abs(s.sc - 1) * 10 + Math.abs(s.vsc) * .1 + Math.abs(s.tx) + Math.abs(s.ty);
          if (rest < 0.05) {
            s.x = s.y = s.vx = s.vy = s.r = s.vr = s.vsc = s.tx = s.ty = 0; s.sc = 1;
            paint();
            el.style.transform = ""; el.classList.remove("is-flying"); raf = 0; return;
          }
        }
        paint();
        raf = requestAnimationFrame(frame);
      }
      function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

      el.addEventListener("pointerenter", function (ev) { if (ev.pointerType === "mouse") { hov = true; run(); } });
      el.addEventListener("pointerleave", function () { hov = false; });
      el.addEventListener("pointerdown", function (ev) {
        if (ev.button !== undefined && ev.button !== 0) return;
        if (held || pressT) return;   // un segundo dedo no roba la carta
        pid = ev.pointerId; cx = ev.clientX; cy = ev.clientY;
        try { el.setPointerCapture(pid); } catch (er) {}
        if (ev.pointerType !== "touch") { grab(); return; }
        // Con el dedo: apoyarlo un instante (o empezar de lado) agarra la carta; un deslizamiento rápido mueve la página
        downX = cx; downY = cy;
        el.classList.add("is-press");
        pressT = setTimeout(function () { grab(); if (navigator.vibrate) navigator.vibrate(15); }, HOLD);
      });
      function unpress() { clearTimeout(pressT); pressT = 0; el.classList.remove("is-press"); }
      function grab() {
        unpress();
        held = true;
        ox = cx + window.pageXOffset - s.x; oy = cy + window.pageYOffset - s.y;
        tx = s.x; ty = s.y; s.vx = s.vy = 0;
        shk.x.dir = shk.y.dir = 0; shk.t.length = 0;
        el.classList.add("is-held", "is-flying");
        run();
      }
      // con la carta agarrada la página no se desplaza: se puede agitar en cualquier dirección
      el.addEventListener("touchmove", function (ev) { if (held && ev.cancelable) ev.preventDefault(); }, { passive: false });
      el.addEventListener("contextmenu", function (ev) { if (held || pressT) ev.preventDefault(); });
      el.addEventListener("pointermove", function (ev) {
        var r = el.getBoundingClientRect();
        hp.x = clamp((ev.clientX - r.left) / r.width, 0, 1); hp.y = clamp((ev.clientY - r.top) / r.height, 0, 1);
        if (ev.pointerId !== pid) return;
        if (pressT) {
          var dx = Math.abs(ev.clientX - downX), dy = Math.abs(ev.clientY - downY);
          cx = ev.clientX; cy = ev.clientY;
          if (dx > 6 && dx > dy) grab(); else if (dy > 10) unpress();
          return;
        }
        if (!held) return;
        cx = ev.clientX; cy = ev.clientY;
        shake(shk.x, cx); shake(shk.y, cy);
      });
      // Agitar la carta: cuenta cambios de sentido amplios en poco tiempo
      function shake(a, v) {
        if (el.classList.contains("is-holo")) return;
        if (!a.dir) { a.dir = 1; a.ext = v; return; }
        if (a.dir === 1) { if (v > a.ext) a.ext = v; else if (a.ext - v > AMP) { a.dir = -1; a.ext = v; turn(); } }
        else { if (v < a.ext) a.ext = v; else if (v - a.ext > AMP) { a.dir = 1; a.ext = v; turn(); } }
      }
      function turn() {
        shk.t.push(performance.now());
        if (shk.t.length >= TURNS) {
          el.classList.add("is-holo", "is-holo-pop");
          el.style.removeProperty("--heat");
          document.dispatchEvent(new CustomEvent("holo-card"));
          setTimeout(function () { el.classList.remove("is-holo-pop"); }, 900);
        }
      }
      function release(ev) {
        if (ev && ev.pointerId !== pid) return;
        unpress();
        if (!held) return;
        held = false; el.classList.remove("is-held");
        if (!el.classList.contains("is-holo")) el.style.removeProperty("--heat");
        s.vr = s.r * -2 + clamp(s.vx * 0.01, -30, 30);
        s.vy = 0; s.vsc = 8;
        run();
      }
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
      el.addEventListener("lostpointercapture", function (ev) { if (ev.target === el) release(ev); });
      el.addEventListener("dragstart", function (ev) { ev.preventDefault(); });
    });
  })();

  /* ---------- Modo policromático: las 4 cartas holográficas transforman toda la página ---------- */
  (function () {
    var cards = document.querySelectorAll(".street li");
    if (!cards.length) return;
    var root = document.documentElement, veil = null, pill = null, raf = 0, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var px = 0, py = 0;   // se miden al activar el modo: hacerlo al arrancar forzaba un recálculo de diseño

    function update() {
      raf = 0;
      if (!veil) return;
      veil.style.setProperty("--px", px + "px");
      veil.style.setProperty("--py", py + "px");
      veil.style.setProperty("--vx", (px / innerWidth * 100).toFixed(1) + "%");
      veil.style.setProperty("--vy", (py / innerHeight * 100).toFixed(1) + "%");
      var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      veil.style.setProperty("--sp", (window.pageYOffset / max * 100).toFixed(1) + "%");
    }
    function queue() { if (!raf) raf = requestAnimationFrame(update); }
    function onMove(ev) { px = ev.clientX; py = ev.clientY; queue(); }

    var busy = false;
    // barrido multicolor: el cambio de la página ocurre cuando la barra ya cubre la pantalla
    function sweep(midpoint) {
      busy = true;
      var burst = document.createElement("div");
      burst.className = "holo-burst"; burst.setAttribute("aria-hidden", "true");
      document.body.appendChild(burst);
      setTimeout(midpoint, calm ? 0 : 600);
      setTimeout(function () { if (burst.parentNode) burst.parentNode.removeChild(burst); busy = false; }, 1300);
    }
    function enter() {
      if (busy || root.classList.contains("holo-mode")) return;
      sweep(function () {
        px = innerWidth / 2; py = innerHeight / 2;
        root.classList.add("holo-mode");
        veil = document.createElement("div");
        veil.className = "holo-veil"; veil.setAttribute("aria-hidden", "true");
        document.body.appendChild(veil);
        pill = document.createElement("button");
        pill.type = "button"; pill.className = "holo-exit";
        pill.innerHTML = "<span aria-hidden=\"true\">✦</span> Modo policromático · Salir";
        pill.addEventListener("click", leave);
        document.body.appendChild(pill);
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("scroll", queue, { passive: true });
        queue();
      });
    }
    function leave() {
      if (busy) return;
      sweep(function () {
        root.classList.remove("holo-mode");
        if (veil && veil.parentNode) veil.parentNode.removeChild(veil);
        if (pill && pill.parentNode) pill.parentNode.removeChild(pill);
        veil = pill = null;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("scroll", queue);
        Array.prototype.forEach.call(cards, function (c) { c.classList.remove("is-holo"); });
      });
    }
    document.addEventListener("holo-card", function () {
      var n = document.querySelectorAll(".street li.is-holo").length;
      if (n === cards.length) setTimeout(enter, 350);
    });
  })();

  /* ---------- "Unirse": convocatoria cerrada ---------- */
  (function () {
    var MSG = "Lo siento, ahora no estamos aceptando miembros :(";
    var box = null, timer = null, lastBtn = null;
    function close() {
      if (!box) return;
      clearTimeout(timer);
      var b = box; box = null;
      b.classList.add("is-out");
      setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 500);
      if (lastBtn) lastBtn.focus({ preventScroll: true });
    }
    function open(btn) {
      if (box) return;
      lastBtn = btn;
      box = document.createElement("div");
      box.className = "closed-pop";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-label", MSG);
      box.tabIndex = -1;   // para poder llevar el foco al aviso
      var band = document.createElement("div");
      band.className = "closed-band";
      var p = document.createElement("p");
      p.setAttribute("aria-hidden", "true");
      var n = 0;
      MSG.split(" ").forEach(function (w, wi, arr) {
        var word = document.createElement("span");
        word.className = "cw";
        w.split("").forEach(function (ch) {
          var s = document.createElement("span");
          s.className = "cl"; s.textContent = ch;
          s.style.setProperty("--i", n++);
          word.appendChild(s);
        });
        p.appendChild(word);
        if (wi < arr.length - 1) p.appendChild(document.createTextNode(" "));
      });
      band.appendChild(p);
      var sub = document.createElement("span");
      sub.className = "closed-sub"; sub.textContent = "Toca para cerrar";
      band.appendChild(sub);
      var sr = document.createElement("span");
      sr.className = "sr-only"; sr.textContent = MSG;
      box.appendChild(band); box.appendChild(sr);
      box.addEventListener("click", close);
      document.body.appendChild(box);
      box.focus({ preventScroll: true });   // el lector de pantalla lo anuncia; close() devuelve el foco
      timer = setTimeout(close, 4200);
    }
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest(".btn-unirse, .btn-sticker[href='#']");
      if (!a) return;
      ev.preventDefault();
      open(a);
    });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") close(); });
  })();

  /* ---------- Año del footer ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
