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
  // sobre rojo con sello dorado, como el que se abre
  var ICON_CARTA = '<svg viewBox="0 0 48 34" aria-hidden="true"><rect x="1" y="1" width="46" height="32" rx="3" fill="#b3121a" stroke="#f6c955" stroke-width="1.5"/>' +
    '<path d="M2 32 19 18M46 32 29 18" stroke="#7d0b11" stroke-width="1.5"/><path d="M2 2.5 24 21 46 2.5Z" fill="#d0222b" stroke="#7d0b11" stroke-width="1"/>' +
    '<circle cx="24" cy="20" r="6" fill="#f6c955" stroke="#a67a18" stroke-width="1.2"/></svg>';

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
    var HITS = window.matchMedia("(pointer: coarse), (max-width: 700px)").matches ? 35 : 50, hits = 0, hitAt = 0, armed = true, broken = false, cracks = null, scrolled = 0;
    // grietas en un lienzo de 100×40: aparece una nueva cada cinco golpes
    var CRACKS = ["M0 9 13 15 18 12 27 22", "M100 30 86 24 83 29 72 21", "M46 0 49 11 43 17 47 25", "M62 40 58 29 66 23 63 15",
      "M27 22 36 24 39 33 37 40", "M72 21 70 9 77 5 78 0", "M18 12 16 0M13 15 6 27 9 40", "M86 24 93 14 100 12M83 29 88 40",
      "M47 25 55 27 58 29 M43 17 31 8 33 0", "M63 15 70 9M49 11 58 6 M39 33 49 35 52 40"];
    function hit(speed) {
      var now = performance.now();
      if (!armed || speed < 260 || now - hitAt < 140) return;   // un roce no cuenta
      hitAt = now; hits++;
      el.setAttribute("data-golpes", hits);
      var n = Math.ceil(hits / (HITS / CRACKS.length));
      while (cracks.childNodes.length < n * 2) {
        var d = CRACKS[cracks.childNodes.length / 2];
        ["xc-dark", "xc-light"].forEach(function (cls) {
          var path = document.createElementNS(cracks.namespaceURI, "path");
          path.setAttribute("d", d); path.setAttribute("class", cls);
          cracks.appendChild(path);
        });
      }
      if (hits >= HITS) broken = true;
    }
    // se parte en triángulos irregulares que salen despedidos
    function shatter() {
      var COLS = 6, ROWS = 2, pts = [], pieces = [], i, j;
      for (j = 0; j <= ROWS; j++) for (i = 0; i <= COLS; i++) {
        pts.push([(i + (i % COLS ? (Math.random() - .5) * .6 : 0)) * w / COLS, (j + (j % ROWS ? (Math.random() - .5) * .6 : 0)) * h / ROWS]);
      }
      for (j = 0; j < ROWS; j++) for (i = 0; i < COLS; i++) {
        var p = j * (COLS + 1) + i, q = p + COLS + 1;
        [[p, p + 1, q + 1], [p, q + 1, q]].forEach(function (tri) {
          var v = tri.map(function (k) { return pts[k]; });
          var cx = (v[0][0] + v[1][0] + v[2][0]) / 3, cy = (v[0][1] + v[1][1] + v[2][1]) / 3;
          var c = Math.cos(a), s = Math.sin(a), rx = (cx - w / 2) * c - (cy - h / 2) * s, ry = (cx - w / 2) * s + (cy - h / 2) * c;
          var bit = el.cloneNode(true);
          bit.removeAttribute("data-golpes"); bit.setAttribute("aria-hidden", "true"); bit.tabIndex = -1;
          bit.classList.add("is-shard");
          bit.style.width = w + "px"; bit.style.height = h + "px";
          bit.style.transformOrigin = cx + "px " + cy + "px";
          bit.style.clipPath = "polygon(" + v.map(function (m) { return m[0] + "px " + m[1] + "px"; }).join(",") + ")";
          document.body.appendChild(bit);
          pieces.push({ el: bit, cx: cx, cy: cy, x: x + rx, y: y + ry, a: a,
            vx: rx * 5 + (Math.random() - .5) * 300, vy: ry * 9 - 250 - Math.random() * 450, va: (Math.random() - .5) * 14 });
        });
      }
      el.remove();
      var t0 = performance.now(), prev = t0;
      (function fall(now) {
        var dt = Math.max(0, Math.min((now - prev) / 1000, 1 / 30)), age = (now - t0) / 1000; prev = Math.max(now, prev);
        pieces.forEach(function (b) {
          b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
          b.el.style.transform = "translate(" + (b.x - b.cx) + "px," + (b.y - b.cy) + "px) rotate(" + b.a + "rad)";
          b.el.style.opacity = Math.max(0, Math.min(1, 2.2 - age));
        });
        if (age < 2.2) requestAnimationFrame(fall);
        else pieces.forEach(function (b) { b.el.remove(); });
      })(t0);
    }
    function loosen() {
      if (loose) return;
      loose = true;
      var box = el.getBoundingClientRect();
      w = el.offsetWidth; h = el.offsetHeight; I = (w * w + h * h) / 12;
      x = box.left + box.width / 2; y = box.top + box.height / 2; a = -2 * Math.PI / 180;
      el.classList.add("is-loose");
      el.insertAdjacentHTML("beforeend", '<svg class="xmas-cracks" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"></svg>');
      cracks = el.lastChild;
      document.body.appendChild(el);
      scrolled = window.scrollY;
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
          hit(-vn);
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
      if (broken) { raf = 0; shatter(); return; }
      still = !drag && touching && Math.abs(vx) + Math.abs(vy) < 30 && Math.abs(va) < .15 ? still + 1 : 0;
      raf = still > 30 ? 0 : requestAnimationFrame(frame);   // quieto: deja de calcular
    }
    function wake() { if (broken) return; still = 0; if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    el.addEventListener("click", function () { loosen(); });
    el.addEventListener("pointerdown", function (e) {
      if (!loose) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      var c = Math.cos(a), s = Math.sin(a), dx = e.clientX - x, dy = e.clientY - y;
      armed = true;
      drag = { x: e.clientX, y: e.clientY, lx: dx * c + dy * s, ly: -dx * s + dy * c };
      wake();
    });
    el.addEventListener("pointermove", function (e) { if (drag) { drag.x = e.clientX; drag.y = e.clientY; } });
    function release() { if (!drag) return; drag = null; wake(); }   // sin agarre no hay física (p. ej. al mantener pulsado)
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    window.addEventListener("resize", function () { if (loose) wake(); });
    // al bajar por la página, la inercia lo levanta; esos rebotes no cuentan como golpes
    window.addEventListener("scroll", function () {
      if (!loose || broken || drag) return;
      var d = window.scrollY - scrolled;
      scrolled = window.scrollY;
      if (!d) return;
      armed = false;
      vy = Math.max(-950, Math.min(700, vy - d * 4));
      va += (Math.random() - .5) * Math.min(Math.abs(d), 80) / 25;
      wake();
    }, { passive: true });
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
      b.type = "button"; b.className = cls; b.title = label;
      b.innerHTML = html + '<span class="sr-only">' + label + "</span>";
      parent.appendChild(b); return b;
    }
    var btn = button(document.body, "xmas-btn xmas-toggle", ICON_COPO, "Modo navideño");

    // la carta asoma por detrás del titular; al abrirla desaparece hasta que se recargue la página
    function hideLetter() {
      var box = document.querySelector(".club-copy"), mark = document.querySelector(".club-title .hl > span");
      if (!box || !mark) return;
      var mail = button(box, "xmas-mail", ICON_CARTA, "Abrir la carta de Navidad");
      function place() {
        mail.style.left = (mark.offsetLeft + mark.offsetWidth - mail.offsetWidth * .14) + "px";
        mail.style.top = (mark.offsetTop + mark.offsetHeight - mail.offsetHeight - 14) + "px";
      }
      place();
      if ("ResizeObserver" in window) new ResizeObserver(place).observe(mark);
      window.addEventListener("resize", place);
      mail.addEventListener("click", function () {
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
