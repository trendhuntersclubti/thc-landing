/* Modo navideño: activo del 1 de diciembre al 6 de enero. El botón lo apaga y el navegador lo recuerda.
   Se carga con el header para aplicar los colores antes de pintar la página. */
(function () {
  var hoy = new Date(), mes = hoy.getMonth(), dia = hoy.getDate();
  if (!(mes === 11 || (mes === 0 && dia <= 6))) return;   // fuera de temporada no hace nada
  var root = document.documentElement, KEY = "th-navidad";
  var on = true;
  try { on = localStorage.getItem(KEY) !== "off"; } catch (e) {}
  root.classList.toggle("navidad", on);
  var DIR = new URL("assets/navidad/", document.baseURI).href;

  function setup() {
    var brand = document.querySelector(".brand img"), icon = document.querySelector('link[rel="icon"]');
    var original = brand && brand.getAttribute("src");
    var iconHref = icon && icon.getAttribute("href"), iconType = icon && icon.getAttribute("type");
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "xmas-toggle";
    btn.innerHTML = '<span aria-hidden="true">❄</span><span class="sr-only">Modo navideño</span>';
    document.body.appendChild(btn);

    function add(parent, tag, cls) {
      var el = document.createElement(tag);
      el.className = cls; el.setAttribute("aria-hidden", "true");
      parent.appendChild(el); return el;
    }
    function logo(parent, cls) {
      var img = add(parent, "img", cls);
      img.src = DIR + "logo-luces.webp"; img.alt = ""; img.loading = "lazy";
    }
    var built = false;
    function build() {
      if (built) return;
      built = true;
      var header = document.querySelector(".site-header");
      if (header) {
        var strip = add(header, "div", "xmas-lights");
        for (var i = 1; i <= 3; i++) add(strip, "span", "g" + i);   // tres grupos de focos que se turnan
      }
      add(document.body, "div", "xmas-snow");
      var foot = document.querySelector(".footer-main");
      if (foot) logo(foot, "xmas-footer");
    }
    function apply() {
      root.classList.toggle("navidad", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.title = on ? "Quitar el modo navideño" : "Activar el modo navideño";
      if (on) build();
      if (brand) brand.src = on ? DIR + "logo-oro.webp" : original;
      if (icon) {
        icon.setAttribute("type", on ? "image/png" : iconType);
        icon.setAttribute("href", on ? DIR + "favicon.png" : iconHref);
      }
    }
    btn.addEventListener("click", function () {
      on = !on;
      try { localStorage.setItem(KEY, on ? "on" : "off"); } catch (e) {}
      apply();
    });
    apply();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();
