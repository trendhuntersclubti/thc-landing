/* Modo navideño: activo del 1 de diciembre al 6 de enero. El botón ❄ lo apaga y el navegador lo recuerda.
   Se carga con el header para aplicar los colores antes de pintar la página. */
(function () {
  var hoy = new Date(), mes = hoy.getMonth(), dia = hoy.getDate();
  if (!(mes === 11 || (mes === 0 && dia <= 6))) return;   // fuera de temporada no hace nada
  var root = document.documentElement, KEY = "th-navidad";
  var on = true;
  try { on = localStorage.getItem(KEY) !== "off"; } catch (e) {}
  root.classList.toggle("navidad", on);
  var DIR = new URL("assets/navidad/", document.baseURI).href;
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var ANIO = mes === 11 ? hoy.getFullYear() + 1 : hoy.getFullYear();

  var ICON_COPO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5M3.3 10.4l3.4-.9-.9-3.4M20.7 13.6l-3.4.9.9 3.4M5.8 17.9l.9-3.4-3.4-.9M18.2 6.1l-.9 3.4 3.4.9"/></svg>';
  var ICON_CARTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2.5" fill="#fff6df"/>' +
    '<path d="m2.6 6.4 9.4 7 9.4-7" fill="none" stroke="#c9a45a" stroke-width="1.4"/><circle cx="12" cy="13.2" r="2.7" fill="#c0141c"/></svg>';

  /* ---------- Nieve: copos sueltos con tres profundidades y vaivén ---------- */
  function Snow() {
    var cv = document.createElement("canvas"), ctx = cv.getContext("2d");
    var flakes = [], raf = 0, last = 0, W = 0, H = 0;
    cv.className = "xmas-snow"; cv.setAttribute("aria-hidden", "true");
    function size() {
      var r = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * r; cv.height = H * r;
      ctx.setTransform(r, 0, 0, r, 0, 0);
    }
    function flake(extra) {
      var z = Math.random();               // 0 = lejos, 1 = cerca
      return { x: Math.random() * W, y: extra ? -Math.random() * H * .8 : Math.random() * H,
        r: .7 + z * z * 3, v: (extra ? 90 : 16) + z * 42, a: 8 + Math.random() * 22,
        f: .4 + Math.random(), p: Math.random() * 7, o: .35 + z * .55, extra: extra };
    }
    function frame(now) {
      var dt = Math.min((now - last) / 1000, .05); last = now;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#fff"; ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowBlur = 3;   // se ve también sobre fondos claros
      for (var i = flakes.length - 1; i >= 0; i--) {
        var k = flakes[i];
        k.y += k.v * dt; k.p += k.f * dt;
        if (k.y > H + 6) {
          if (k.extra) { flakes.splice(i, 1); continue; }
          k.y = -6; k.x = Math.random() * W;
        }
        ctx.globalAlpha = k.o;
        ctx.beginPath(); ctx.arc(k.x + Math.sin(k.p) * k.a, k.y, k.r, 0, 6.3); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    window.addEventListener("resize", function () { if (raf) size(); });
    return {
      el: cv,
      start: function () {
        if (raf || calm.matches) return;
        size(); flakes = [];
        for (var i = 0, n = W < 700 ? 45 : 95; i < n; i++) flakes.push(flake(false));
        last = performance.now(); raf = requestAnimationFrame(frame);
      },
      stop: function () { cancelAnimationFrame(raf); raf = 0; },
      burst: function () { if (raf) for (var i = 0; i < 140; i++) flakes.push(flake(true)); }
    };
  }

  /* ---------- El cartel: al tocarlo se descuelga, cae, y se puede arrastrar y lanzar ---------- */
  function Sign(el) {
    var G = 2400, BOUNCE = .38, FRICTION = .45;
    var w, h, I, x, y, a, vx = 0, vy = 0, va = 0, raf = 0, last = 0, still = 0, drag = null, loose = false;
    function loosen() {
      if (loose) return;
      loose = true;
      var box = el.getBoundingClientRect();
      w = el.offsetWidth; h = el.offsetHeight; I = (w * w + h * h) / 12;
      x = box.left + box.width / 2; y = box.top + box.height / 2; a = -2 * Math.PI / 180;
      el.classList.add("is-loose");
      document.body.appendChild(el);
      vx = 60; vy = -250; va = 1.8;
      wake();
    }
    function paint() { el.style.transform = "translate(" + (x - w / 2) + "px," + (y - h / 2) + "px) rotate(" + a + "rad)"; }
    function step(dt) {
      vy += G * dt;
      if (drag) {   // un resorte tira del punto por donde se agarró: el cartel se balancea solo
        var c = Math.cos(a), s = Math.sin(a), rx = drag.lx * c - drag.ly * s, ry = drag.lx * s + drag.ly * c;
        var fx = (drag.x - x - rx) * 900 - (vx - va * ry) * 45, fy = (drag.y - y - ry) * 900 - (vy + va * rx) * 45;
        vx += fx * dt; vy += fy * dt; va += (rx * fy - ry * fx) / I * dt;
        va *= 1 - 2.5 * dt;
      }
      x += vx * dt; y += vy * dt; a += va * dt;
      var W = document.documentElement.clientWidth, H = window.innerHeight, touching = false;
      // cada esquina choca con los bordes de la pantalla
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (k) {
        var c = Math.cos(a), s = Math.sin(a), lx = k[0] * w / 2, ly = k[1] * h / 2;
        var rx = lx * c - ly * s, ry = lx * s + ly * c;
        [[0, -1, y + ry - H], [1, 0, -(x + rx)], [-1, 0, x + rx - W], [0, 1, -(y + ry)]].forEach(function (wall) {
          var nx = wall[0], ny = wall[1], depth = wall[2];
          if (depth <= 0) return;
          touching = true;
          x += nx * depth * .4; y += ny * depth * .4;
          var px = vx - va * ry, py = vy + va * rx, vn = px * nx + py * ny;
          if (vn >= 0) return;
          var rn = rx * ny - ry * nx, j = -(1 + (vn < -120 ? BOUNCE : 0)) * vn / (1 + rn * rn / I);
          vx += j * nx; vy += j * ny; va += rn * j / I;
          var tx = -ny, ty = nx, rt = rx * ty - ry * tx;
          var jt = -(px * tx + py * ty) / (1 + rt * rt / I);
          jt = Math.max(-FRICTION * j, Math.min(FRICTION * j, jt));
          vx += jt * tx; vy += jt * ty; va += rt * jt / I;
        });
      });
      if (touching) { va *= 1 - 1.5 * dt; }
      return touching;
    }
    function frame(now) {
      var dt = Math.min((now - last) / 1000, 1 / 30), touching = false;
      last = now;
      for (var i = 0; i < 4; i++) touching = step(dt / 4) || touching;
      paint();
      still = !drag && touching && Math.abs(vx) + Math.abs(vy) < 30 && Math.abs(va) < .15 ? still + 1 : 0;
      raf = still > 30 ? 0 : requestAnimationFrame(frame);   // quieto: deja de calcular
    }
    function wake() { still = 0; if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    el.addEventListener("click", function () { loosen(); });
    el.addEventListener("pointerdown", function (e) {
      if (!loose) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      var c = Math.cos(a), s = Math.sin(a), dx = e.clientX - x, dy = e.clientY - y;
      drag = { x: e.clientX, y: e.clientY, lx: dx * c + dy * s, ly: -dx * s + dy * c };
      wake();
    });
    el.addEventListener("pointermove", function (e) { if (drag) { drag.x = e.clientX; drag.y = e.clientY; } });
    function release() { drag = null; wake(); }
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    window.addEventListener("resize", function () { if (loose) wake(); });
  }

  function setup() {
    var brand = document.querySelector(".brand img"), icon = document.querySelector('link[rel="icon"]');
    var original = brand && brand.getAttribute("src");
    var iconHref = icon && icon.getAttribute("href"), iconType = icon && icon.getAttribute("type");
    var snow = Snow(), built = false, card = null, party = 0;

    function add(parent, tag, cls) {
      var el = document.createElement(tag);
      el.className = cls; el.setAttribute("aria-hidden", "true");
      parent.appendChild(el); return el;
    }
    function button(parent, cls, html, label) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "xmas-btn " + cls; b.title = label;
      b.innerHTML = html + '<span class="sr-only">' + label + "</span>";
      parent.appendChild(b); return b;
    }
    var btn = button(document.body, "xmas-btn xmas-toggle", ICON_COPO, "Modo navideño");

    // la carta asoma por detrás del titular; al abrirla desaparece y no vuelve (se recuerda en el navegador)
    function hideLetter() {
      var SEEN = "th-carta-" + ANIO, box = document.querySelector(".club-copy"), mark = document.querySelector(".club-title .hl > span");
      try { if (localStorage.getItem(SEEN)) return; } catch (e) {}
      if (!box || !mark) return;
      var mail = button(box, "xmas-mail", ICON_CARTA, "Abrir la carta de Navidad");
      function place() {
        mail.style.left = (mark.offsetLeft + mark.offsetWidth - 26) + "px";
        mail.style.top = (mark.offsetTop + mark.offsetHeight - 78) + "px";
      }
      place();
      if ("ResizeObserver" in window) new ResizeObserver(place).observe(mark);
      window.addEventListener("resize", place);
      mail.addEventListener("click", function () {
        try { localStorage.setItem(SEEN, "1"); } catch (e) {}
        letter().showModal();
        celebrate();
        mail.remove();
      });
    }

    // ráfaga de nieve y luces aceleradas durante unos segundos
    function celebrate() {
      snow.burst();
      root.classList.add("xmas-party");
      clearTimeout(party);
      party = setTimeout(function () { root.classList.remove("xmas-party"); }, 4000);
    }

    /* ---------- La carta ---------- */
    function letter() {
      if (card) return card;
      card = document.createElement("dialog");
      card.className = "xmas-letter"; card.setAttribute("aria-labelledby", "xmas-letter-title");
      card.innerHTML = '<div class="xl-stage">' +
        '<div class="xl-back" aria-hidden="true"></div>' +
        '<div class="xl-paper"><img src="' + DIR + 'logo-oro.webp" alt="" width="360" height="330">' +
          '<h2 id="xmas-letter-title">¡Feliz Navidad <span>y próspero Año Nuevo ' + ANIO + '!</span></h2>' +
          '<p>Que estas fiestas les traigan alegría, descanso y muchas ideas nuevas.</p>' +
          '<p class="xl-sign">Con cariño, el equipo de Trend Hunters</p></div>' +
        '<div class="xl-front" aria-hidden="true"></div>' +
        '<div class="xl-flap" aria-hidden="true"></div>' +
        '<div class="xl-seal" aria-hidden="true">TH</div>' +
        '</div><button type="button" class="xl-close">Cerrar</button>';
      card.querySelector(".xl-close").addEventListener("click", function () { card.close(); });
      card.addEventListener("click", function (e) { if (e.target === card) card.close(); });   // toque fuera
      document.body.appendChild(card);
      return card;
    }
    function build() {
      if (built) return;
      built = true;
      var header = document.querySelector(".site-header");
      if (header) {
        var strip = add(header, "div", "xmas-lights");
        for (var i = 1; i <= 3; i++) add(strip, "span", "g" + i);   // tres grupos de focos que se turnan
      }
      document.body.appendChild(snow.el);
      hideLetter();
      var hero = document.querySelector(".hero");
      if (hero) {
        var hi = document.createElement("button");
        hi.type = "button"; hi.className = "xmas-greet"; hi.textContent = "Felices fiestas, Hunters";
        hero.appendChild(hi);
        Sign(hi);
      }
      var foot = document.querySelector(".footer-main");
      if (foot) {
        var img = add(foot, "img", "xmas-footer");
        img.src = DIR + "logo-luces.webp"; img.alt = ""; img.loading = "lazy";
      }
    }
    function apply() {
      root.classList.toggle("navidad", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.title = on ? "Quitar el modo navideño" : "Activar el modo navideño";
      if (on) { build(); snow.start(); } else snow.stop();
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
      if (on) celebrate();
    });
    apply();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();
