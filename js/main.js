/* Trend Hunters USIL — comportamiento del Index */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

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
  var links = Array.prototype.slice.call(menu.querySelectorAll("a"));
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) {
      var s = document.querySelector(a.getAttribute("href"));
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
    document.querySelectorAll(".club-copy, .club-figure, .featured, .project-card, .area-panel, .pubs-grid, .join-grid")
      .forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  /* ---------- Áreas ---------- */
  var AREAS = [
    { id: "ti", num: "Área 02", name: "T.I.", color: "#4f83cc",
      desc: "Construimos y cuidamos las herramientas digitales del club: la web, los formularios y todo lo que funciona detrás.",
      href: "areas/ti.html" },
    { id: "investigacion", num: "Área 01", name: "Investigación e Insights", color: "#6a5bd0",
      desc: "Salimos a mirar, preguntamos y analizamos datos para convertir lo que pasa en la calle en hallazgos claros.",
      href: "areas/investigacion-e-insights.html" },
    { id: "media", num: "Área 03", name: "Media Audiovisual", color: "#f0502f",
      desc: "Contamos lo que encontramos en foto y video: piezas, reels y cobertura de cada actividad del club.",
      href: "areas/media-audiovisual.html" },
    { id: "arte", num: "Área 04", name: "Arte Digital", color: "#ff1f8e",
      desc: "Lettering, ilustración y diseño: le damos forma visual a la identidad y a las ideas del club.",
      href: "areas/arte-digital.html" },
    { id: "rrhh", num: "Área 05", name: "Recursos Humanos", color: "#ffb3c7",
      desc: "Cuidamos a la comunidad: bienvenida, integración y que cada persona encuentre su lugar en el club.",
      href: "areas/recursos-humanos.html" }
  ];

  var section = document.getElementById("areas");
  var tabsBox = section.querySelector(".area-tabs");
  var select = document.getElementById("area-select");
  var panel = document.getElementById("area-panel");
  var els = {
    num: panel.querySelector("[data-area-num]"),
    name: panel.querySelector("[data-area-name]"),
    desc: panel.querySelector("[data-area-desc]"),
    link: panel.querySelector("[data-area-link]")
  };
  var current = 0;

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
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    var next = (current + (e.key === "ArrowRight" ? 1 : -1) + AREAS.length) % AREAS.length;
    selectArea(next, true);
    tabsBox.children[next].focus();
  });
  select.addEventListener("change", function () { selectArea(Number(select.value), true); });

  function selectArea(i, animate) {
    current = i;
    var a = AREAS[i];
    function paint() {
      section.style.setProperty("--area", a.color);
      els.num.textContent = a.num;
      els.name.textContent = a.name;
      els.name.setAttribute("data-size", a.name.length > 8 ? "long" : "short");
      els.desc.textContent = a.desc;
      els.link.setAttribute("href", a.href);
      panel.setAttribute("aria-labelledby", "tab-" + a.id);
      Array.prototype.forEach.call(tabsBox.children, function (t, k) {
        t.setAttribute("aria-selected", String(k === i));
        t.tabIndex = k === i ? 0 : -1;
      });
      select.value = String(i);
      panel.classList.remove("is-changing");
    }
    if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      panel.classList.add("is-changing");
      setTimeout(paint, 180);
    } else {
      paint();
    }
  }
  selectArea(0, false);

  /* ---------- Miniaturas de publicaciones (marcadores) ---------- */
  var thumbs = document.querySelector(".thumbs");
  for (var n = 0; n < 12; n++) thumbs.appendChild(document.createElement("li"));

  /* ---------- Año del footer ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
