/* Huevo de pascua de Publicaciones: al tocar una foto empieza un juego; sigue el logo mientras las seis cambian de sitio.
   Son diez fases; quien las supera todas ve cómo las fotos se rompen.
   El movimiento usa el mismo resorte que las fotos de «El Club» (main.js); subir de nivel acelera su reloj. */
(function () {
  var list = document.querySelector(".polaroids");
  if (!list || !window.requestAnimationFrame) return;
  var items = Array.prototype.slice.call(list.children);
  var hero = list.closest("section");
  var K = 230, C = 13, HOLD = 110;   // HOLD: ms con el dedo apoyado para agarrar, como en «El Club»
  // textos de cada fase: mientras cambian, al preguntar, al acertar y al fallar
  var PHASES = [
    ["Sigue el logo", "¿Dónde está el logo?", "¡Bien hecho!", "¿Es lo mejor que puedes hacer?"],
    ["Atento", "¿Dónde está?", "¡Muy bien!", "De nuevo"],
    ["Presta atención", "¿Lo ubicas?", "¡Excelente!", "Vuelve a intentarlo"],
    ["Mira la pantalla", "¿Complicado?", "No se te escapa nada, ¿no?", "¡De nuevo!"],
    ["Focus", "Se ve complicado...", "¿Habilidad o suerte?", "Qué mal..."],
    ["Caos", "No creo que lo sepas", "LOL", "Era de esperarse"],
    ["¿Cómo llegaste aquí?", "De tin marín, de don pingüé", "WHAAT!?", "Nadie es imbatible"],
    ["Aura", "El final", "IMPOSIBLE", "..."],
    ["...", "...?", "gsddfja3jgf", ":)"],
    ["Este es el final", "La victoria en tus manos", "VICTORIA ABSOLUTA", "ouch"]
  ];
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // temporizadores que se pueden pausar: la partida espera si no se ve
  function arm(t) { t.since = performance.now(); t.id = setTimeout(function () { timers.splice(timers.indexOf(t), 1); t.fn(); }, t.left); }
  function later(ms, fn) { var t = { left: ms, fn: fn }; timers.push(t); if (!paused) arm(t); }
  function stopTimers() { timers.forEach(function (t) { clearTimeout(t.id); }); timers = []; }
  function pause(on) {
    if (on === paused) return;
    paused = on;
    timers.forEach(function (t) {
      if (on) { clearTimeout(t.id); t.left = Math.max(0, t.left - (performance.now() - t.since)); } else arm(t);
    });
    if (!on) run();
  }

  var timers = [], paused = false, state = "idle", level = 1, speed = 1, target = null, raf = 0, last = 0;

  // caja con los mensajes debajo de las fotos (vacía hasta que se descubre el juego)
  var box = document.createElement("div"), bar = document.createElement("div");
  var status = document.createElement("p"), quit = document.createElement("button");
  box.className = "mem-box"; bar.className = "mem-bar";
  status.className = "mem-status"; status.setAttribute("role", "status");
  quit.className = "mem-quit"; quit.type = "button"; quit.textContent = "Salir"; quit.hidden = true;
  list.parentNode.insertBefore(box, list);
  box.appendChild(list); bar.appendChild(status); bar.appendChild(quit); box.appendChild(bar);
  list.removeAttribute("aria-hidden");
  list.setAttribute("role", "group");
  list.setAttribute("aria-label", "Fotos del club");

  var cards = items.map(function (el, i) {
    var img = el.querySelector("img"), flip = document.createElement("span"), front = document.createElement("span"), back = document.createElement("span");
    flip.className = "mem-flip"; front.className = "mem-face mem-front"; back.className = "mem-face mem-back";
    back.innerHTML = '<img src="assets/logos/logo.svg" alt="" draggable="false"><b aria-hidden="true">?</b>';
    img.draggable = false; front.appendChild(img); flip.appendChild(front); flip.appendChild(back); el.appendChild(flip);
    el.tabIndex = 0; el.setAttribute("role", "button");
    return { el: el, i: i, slot: i, base: parseFloat(el.style.getPropertyValue("--r")) || 0,
      x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, sc: 1, vsc: 0, tx: 0, ty: 0, gx: 0, gy: 0, hov: false, hx: .5, hy: .5, drag: null };
  });
  function labels() {
    cards.forEach(function (c) {
      c.el.setAttribute("aria-label", state === "idle" ? "Foto " + (c.i + 1) : "Casilla " + (c.slot + 1));
    });
  }
  function face(c, what) {   // "photo", "logo" u "hidden"
    c.el.classList.toggle("is-back", what !== "photo");
    c.el.classList.toggle("is-logo", what === "logo");
  }

  /* ---------- Movimiento ---------- */
  var homes = null;   // sitios de la rejilla: se miden una vez y se olvidan si cambia el tamaño
  function goal(c) {   // dónde debe estar, medido desde su propio sitio
    if (!homes) homes = cards.map(function (o) { return { x: o.el.offsetLeft, y: o.el.offsetTop }; });
    return { x: homes[c.slot].x - homes[c.i].x, y: homes[c.slot].y - homes[c.i].y };
  }
  function step(c, dt) {
    var ttx = 0, tty = 0, d = c.drag;
    if (d && d.held) {
      // coordenadas de página: si se hace scroll con la foto agarrada, sigue al cursor
      d.x = d.cx + window.pageXOffset - d.ox; d.y = d.cy + window.pageYOffset - d.oy;
      if (Math.hypot(d.x - d.x0, d.y - d.y0) > 8) d.moved = true;
      var px = c.x, py = c.y;
      c.x += (d.x - c.x) * Math.min(1, dt * 22); c.y += (d.y - c.y) * Math.min(1, dt * 22);
      c.vx = (c.x - px) / dt; c.vy = (c.y - py) / dt;
      c.r += (clamp(c.vx * .022, -16, 16) - c.r) * Math.min(1, dt * 12);
      c.sc += (1.1 - c.sc) * Math.min(1, dt * 14);
      tty = clamp(c.vx * .012, -18, 18); ttx = clamp(-c.vy * .012, -18, 18);
    } else {
      var g = goal(c), far = Math.abs(c.x - g.x) + Math.abs(c.y - g.y) > 12;
      c.vx += (-K * (c.x - g.x) - C * c.vx) * dt; c.vy += (-K * (c.y - g.y) - C * c.vy) * dt;
      c.x += c.vx * dt; c.y += c.vy * dt;
      var tilt = far ? clamp(c.vx * .022, -16, 16) : 0;
      c.vr += (-K * 1.4 * (c.r - tilt) - C * .8 * c.vr) * dt; c.r += c.vr * dt;
      c.vsc += (-K * (c.sc - (far ? 1.1 : 1)) - C * c.vsc) * dt; c.sc += c.vsc * dt;
      if (far) { tty = clamp(c.vx * .012, -18, 18); ttx = clamp(-c.vy * .012, -18, 18); }
      else if (c.hov) { tty = (c.hx - .5) * 24; ttx = -(c.hy - .5) * 24; }   // inclinación hacia el cursor
    }
    c.gx = ttx; c.gy = tty;
    c.tx += (ttx - c.tx) * Math.min(1, dt * 10); c.ty += (tty - c.ty) * Math.min(1, dt * 10);
  }
  // mientras vuela, la foto y su sección quedan por encima del resto de la página
  function fly(c, on) {
    c.fly = on;
    c.el.classList.toggle("is-flying", on);
    if (hero) hero.classList.toggle("has-flying", cards.some(function (o) { return o.fly; }));
  }
  function frame(now) {
    var dt = Math.min((now - last) / 1000, 1 / 30) * speed, busy = false;
    last = now;
    var n = Math.max(1, Math.ceil(dt / (1 / 90)));
    cards.forEach(function (c) {
      for (var i = 0; i < n && dt > 0; i++) step(c, dt / n);
      var g = goal(c);
      var rest = Math.abs(c.x - g.x) + Math.abs(c.y - g.y) + (Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(c.vr)) * .05 +
        Math.abs(c.r) + Math.abs(c.sc - 1) * 10 + Math.abs(c.tx - c.gx) + Math.abs(c.ty - c.gy);
      if (rest < .3 && !c.drag) { c.x = g.x; c.y = g.y; c.vx = c.vy = c.r = c.vr = c.vsc = 0; c.tx = c.gx; c.ty = c.gy; c.sc = 1; if (c.fly) fly(c, false); }
      else busy = true;
      c.el.style.transform = "perspective(900px) translate(" + c.x.toFixed(2) + "px," + c.y.toFixed(2) + "px) rotate(" + (c.base + c.r).toFixed(3) +
        "deg) rotateX(" + c.tx.toFixed(2) + "deg) rotateY(" + c.ty.toFixed(2) + "deg) scale(" + c.sc.toFixed(4) + ")";
    });
    raf = busy && !paused ? requestAnimationFrame(frame) : 0;
  }
  function run() { if (!raf && !paused) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* ---------- Partida ---------- */
  function say(text) { status.textContent = text; }
  function pick(c) {
    if (state === "idle") return start(c);
    if (state !== "guess") return;
    state = "result";
    var phase = PHASES[level - 1];
    if (c !== target) {
      face(c, "photo"); face(target, "logo");
      say(phase[3]);
      later(2400, reset);
      return;
    }
    face(c, "logo"); say(phase[2]);
    if (level === PHASES.length) return victory();
    level++;
    later(1500, function () { round(target); });
  }
  // las fotos vuelven a verse y, cinco segundos después, se rompen (hasta recargar la página)
  function victory() {
    state = "over"; quit.hidden = true;
    later(1200, function () { cards.forEach(function (c) { face(c, "photo"); c.slot = c.i; }); run(); });
    later(5000, shatter);
  }
  function shatter() {
    var pieces = [];
    cards.forEach(function (c) {
      var el = c.el, box = el.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
      var cx = box.left + box.width / 2, cy = box.top + box.height / 2, a = c.base * Math.PI / 180;
      var pts = [], i, j;
      for (j = 0; j <= 3; j++) for (i = 0; i <= 2; i++) {
        pts.push([(i + (i % 2 ? (Math.random() - .5) * .5 : 0)) * w / 2, (j + (j % 3 ? (Math.random() - .5) * .5 : 0)) * h / 3]);
      }
      for (j = 0; j < 3; j++) for (i = 0; i < 2; i++) {
        var p = j * 3 + i;
        [[p, p + 1, p + 4], [p, p + 4, p + 3]].forEach(function (tri) {
          var v = tri.map(function (k) { return pts[k]; });
          var mx = (v[0][0] + v[1][0] + v[2][0]) / 3, my = (v[0][1] + v[1][1] + v[2][1]) / 3;
          var rx = (mx - w / 2) * Math.cos(a) - (my - h / 2) * Math.sin(a), ry = (mx - w / 2) * Math.sin(a) + (my - h / 2) * Math.cos(a);
          var bit = document.createElement("div"), photo = el.querySelector(".mem-front img").cloneNode();
          bit.className = "mem-shard"; bit.setAttribute("aria-hidden", "true");
          photo.removeAttribute("loading"); bit.appendChild(photo);
          bit.style.width = w + "px"; bit.style.height = h + "px";
          bit.style.transformOrigin = mx + "px " + my + "px";
          bit.style.clipPath = "polygon(" + v.map(function (m) { return m[0] + "px " + m[1] + "px"; }).join(",") + ")";
          document.body.appendChild(bit);
          pieces.push({ el: bit, mx: mx, my: my, x: cx + rx, y: cy + ry, a: a,
            vx: rx * 6 + (Math.random() - .5) * 250, vy: ry * 5 - 200 - Math.random() * 450, va: (Math.random() - .5) * 12 });
        });
      }
      el.style.visibility = "hidden";
    });
    function place(b) { b.el.style.transform = "translate(" + (b.x - b.mx) + "px," + (b.y - b.my) + "px) rotate(" + b.a + "rad)"; }
    pieces.forEach(place);
    var t0 = performance.now(), prev = t0;
    requestAnimationFrame(function fall(now) {
      var dt = Math.max(0, Math.min((now - prev) / 1000, 1 / 30)), age = (now - t0) / 1000; prev = Math.max(now, prev);
      pieces.forEach(function (b) {
        b.vy += 2400 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
        place(b);
        b.el.style.opacity = Math.max(0, Math.min(1, 2.2 - age));
      });
      if (age < 2.2) requestAnimationFrame(fall);
      else pieces.forEach(function (b) { b.el.remove(); });
    });
  }
  function start(c) { level = 1; quit.hidden = false; round(c); }
  function round(c) {
    stopTimers();
    state = "show"; target = c;
    speed = Math.min(5, 1 + (level - 1) * .2);
    cards.forEach(function (o) { face(o, o === c ? "logo" : "hidden"); });
    say(PHASES[level - 1][0]);
    labels();
    later(1100, function () {
      face(c, "hidden");
      later(450, function () { shuffle(Math.min(16, 4 + level)); });
    });
    run();
  }
  function shuffle(left) {
    state = "shuffle";
    if (!left) {
      later(600 / speed, function () { state = "guess"; labels(); say(PHASES[level - 1][1]); });
      return;
    }
    // intercambia dos casillas; la del logo se mueve a menudo para que no se quede quieta
    var a = left % 2 ? target : cards[Math.random() * cards.length | 0], b;
    do { b = cards[Math.random() * cards.length | 0]; } while (b === a);
    var slot = a.slot; a.slot = b.slot; b.slot = slot;
    // un empujón de lado a cada una para que se crucen en arco y no una a través de la otra
    var ga = goal(a), dx = ga.x - a.x, dy = ga.y - a.y, len = Math.hypot(dx, dy) || 1, side = Math.random() < .5 ? 420 : -420;
    a.vx += -dy / len * side; a.vy += dx / len * side;
    b.vx -= -dy / len * side; b.vy -= dx / len * side;
    a.el.style.zIndex = 3; b.el.style.zIndex = 2;
    cards.forEach(function (o) { if (o !== a && o !== b) o.el.style.zIndex = 1; });
    run();
    later(520 / speed, function () { shuffle(left - 1); });
  }
  function reset() {
    stopTimers();
    state = "idle"; speed = 1; target = null; quit.hidden = true;
    cards.forEach(function (c) { face(c, "photo"); c.slot = c.i; });
    say(""); labels(); run();
  }
  quit.addEventListener("click", reset);

  /* ---------- Cursor y dedo ---------- */
  cards.forEach(function (c) {
    var el = c.el;
    el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { c.hov = true; run(); } });
    el.addEventListener("pointerleave", function () { c.hov = false; run(); });
    function unpress() { if (c.drag) { clearTimeout(c.drag.t); c.drag.t = 0; } el.classList.remove("is-press"); }
    function grab() {
      var d = c.drag;
      unpress();
      d.held = true;
      d.ox = d.cx + window.pageXOffset - c.x; d.oy = d.cy + window.pageYOffset - c.y;
      d.x0 = c.x; d.y0 = c.y;
      el.style.zIndex = ""; el.classList.add("is-held"); fly(c, true);
      run();
    }
    el.addEventListener("pointerdown", function (e) {
      if (e.button || c.drag) return;   // un segundo dedo no roba la foto
      var d = c.drag = { id: e.pointerId, px: e.clientX, py: e.clientY, cx: e.clientX, cy: e.clientY, at: performance.now(), touch: e.pointerType === "touch", held: false, moved: false, t: 0 };
      if (state !== "idle") return;     // durante la partida un toque siempre es una elección
      try { el.setPointerCapture(d.id); } catch (er) {}
      if (!d.touch) { grab(); return; }
      // con el dedo: apoyarlo un instante (o empezar de lado) agarra la foto; un deslizamiento rápido mueve la página
      el.classList.add("is-press");
      d.t = setTimeout(function () { grab(); if (navigator.vibrate) navigator.vibrate(15); }, HOLD);
    });
    // con la foto agarrada la página no se desplaza
    el.addEventListener("touchmove", function (e) { if (c.drag && c.drag.held && e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener("contextmenu", function (e) { if (c.drag && c.drag.touch) e.preventDefault(); });
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      c.hx = clamp((e.clientX - r.left) / r.width, 0, 1); c.hy = clamp((e.clientY - r.top) / r.height, 0, 1);
      if (c.hov) run();   // la animación se detiene con el cursor quieto
      var d = c.drag;
      if (!d || e.pointerId !== d.id) return;
      d.cx = e.clientX; d.cy = e.clientY;
      var dx = Math.abs(d.cx - d.px), dy = Math.abs(d.cy - d.py);
      if (Math.hypot(dx, dy) > 8) d.moved = true;
      if (d.t) { if (dx > 6 && dx > dy) grab(); else if (dy > 10) unpress(); }
    });
    function release(e) {
      var d = c.drag;
      if (!d || e.pointerId !== d.id) return;
      unpress();
      c.drag = null;
      if (d.held) { el.classList.remove("is-held"); c.vr = c.r * -2 + clamp(c.vx * .01, -30, 30); c.vy = 0; c.vsc = 8; run(); }
      // tocar sin mover es jugar; mantener el dedo apoyado solo la agarra
      if (e.type === "pointerup" && !d.moved && !(d.touch && d.held && performance.now() - d.at > 400)) pick(c);
    }
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { el.addEventListener(t, release); });
    el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(c); } });
  });
  function remeasure() { homes = null; run(); }
  if ("ResizeObserver" in window) new ResizeObserver(remeasure).observe(list);
  else window.addEventListener("resize", remeasure);
  var onScreen = true;
  function check() { pause(document.hidden || (!onScreen && state !== "idle")); }   // sin partida no se pausa: una foto agarrada puede ir lejos
  document.addEventListener("visibilitychange", check);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { onScreen = es[es.length - 1].isIntersecting; check(); }).observe(list);
  labels();
})();
