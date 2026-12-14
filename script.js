/* =====================================================================
   Servicios Eléctricos del Valle · «El Tablero Vivo»
   Sin dependencias duras: anime.js (CDN) es opcional.
   ===================================================================== */
"use strict";

// Único lugar donde vive el número de WhatsApp (10 dígitos, sin +52).
const WHATSAPP_NUMBER = "5536633586";

(function () {
  const doc = document, html = doc.documentElement;
  const $ = (s, c = doc) => c.querySelector(s);
  const $$ = (s, c = doc) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const safe = (fn, name) => { try { fn(); } catch (e) { if (window.console) console.warn("[init:" + (name || fn.name) + "]", e); } };

  /* ---------- WhatsApp ---------- */
  const waLink = (msg) => "https://wa.me/52" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
  const openWa = (msg) => window.open(waLink(msg), "_blank", "noopener");
  function initWhatsApp() {
    if (!WHATSAPP_NUMBER) { html.classList.add("no-wa"); return; }
    $$("[data-wa]").forEach((a) => {
      a.setAttribute("href", waLink(a.getAttribute("data-wa")));
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
    });
    const ct = $("#ctWa");
    if (ct) { ct.setAttribute("href", waLink("Hola, vi su página y quiero información.")); ct.setAttribute("target", "_blank"); ct.setAttribute("rel", "noopener"); }
  }

  /* ---------- Cargador ---------- */
  function initLoader() {
    const loader = $("#loader"), num = $("#loaderNum");
    const t0 = performance.now(), D = reduce ? 400 : 1700;
    (function tick() {
      const t = performance.now() - t0, p = Math.min(1, t / D);
      if (num) num.textContent = String(Math.round(p * 100)).padStart(3, "0");
      if (p < 1) requestAnimationFrame(tick);
    })();
    setTimeout(() => html.classList.add("is-ready"), reduce ? 450 : 1850);
    setTimeout(() => { if (loader) loader.classList.add("is-gone"); }, reduce ? 600 : 2400);
  }

  /* ---------- Revelado con respaldo por geometría ---------- */
  let revealList = [];
  function revealGeom() {
    const vh = window.innerHeight;
    revealList = revealList.filter((el) => {
      if (el.classList.contains("is-in")) return false;
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh * 0.94) { el.classList.add("is-in"); return false; }
      return true;
    });
  }
  function initReveal() {
    revealList = $$("[data-reveal], .mark, .t-c");
    revealList.forEach((el) => { const d = el.getAttribute("data-delay"); if (d) el.style.setProperty("--d", d); });
    if (reduce) { revealList.forEach((el) => el.classList.add("is-in")); revealList = []; return; }
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => {
        es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      revealList.forEach((el) => io.observe(el));
    }
    revealGeom();
    setTimeout(revealGeom, 2000);
    setTimeout(revealGeom, 3500);
  }

  /* ---------- Manifiesto: texto «scrub» ---------- */
  let words = [];
  function initManifest() {
    const p = $("#manifestText"); if (!p) return;
    (function wrap(node) {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const frag = doc.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) frag.append(t);
            else { const s = doc.createElement("span"); s.className = "w"; s.textContent = t; frag.append(s); }
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) wrap(ch);
      });
    })(p);
    words = $$(".w", p);
    if (reduce) words.forEach((w) => w.classList.add("on"));
  }

  /* ---------- Escenas fijadas (servicios y trabajos) ---------- */
  const hs = { el: $("#servicios"), track: $("#hsTrack"), view: $("#hsView"), pinned: false, maxX: 0, mods: [], sw: [] };
  const gal = { el: $("#gal"), cases: [], pinned: false, idx: 0 };
  const GAL_TXT = ["EV", "PISO", "POTENCIA"];

  function layoutPins() {
    const wide = window.innerWidth >= 900 && html.classList.contains("js");
    if (hs.el && hs.track) {
      if (wide) {
        hs.el.classList.add("is-pinned");
        hs.maxX = Math.max(0, hs.track.scrollWidth - window.innerWidth);
        hs.el.style.height = hs.maxX + window.innerHeight + "px";
        hs.pinned = true;
      } else {
        hs.el.classList.remove("is-pinned"); hs.el.style.height = ""; hs.track.style.transform = ""; hs.pinned = false;
      }
    }
    if (gal.el) {
      if (wide) gal.el.classList.add("is-pinned");
      else { gal.el.classList.remove("is-pinned"); gal.el.style.removeProperty("--open"); gal.cases.forEach((c) => c.classList.remove("pins-on")); }
      gal.pinned = wide;
    }
    requestTick();
  }
  function initPins() {
    if (hs.el) {
      hs.mods = $$(".mod", hs.el);
      hs.sw = $$(".sw", hs.el);
      hs.view.addEventListener("scroll", requestTick, { passive: true });
    }
    if (gal.el) {
      gal.cases = $$(".case", gal.el);
      gal.cases.forEach((c, i) => {
        c.style.setProperty("--n", i);
        $$(".pin", c).forEach((p, k) => p.style.setProperty("--pi", k));
        const img = $("img", c);
        if (img && img.getAttribute("width")) c.querySelector(".case-frame").style.setProperty("--r", (img.getAttribute("width") / img.getAttribute("height")).toFixed(4));
      });
    }
    layoutPins();
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(layoutPins, 120); });
    window.addEventListener("load", layoutPins);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(layoutPins);
    setTimeout(layoutPins, 1500);
  }

  /* ---------- Bucle de scroll (un solo rAF por frame) ---------- */
  const E = {
    header: $("#header"), bar: $("#progressBar"), railFill: $("#railFill"), hero: $("#inicio"), heroCopy: $("#heroCopy"), cardWrap: $("#cardWrap"),
    manifest: $("#manifestText"), steps: $("#steps"), stepsFill: $("#stepsFill"), stepsLine: $(".steps-line"), emerg: $("#emergencias"), emImg: $("#emImg"),
    em24: $("#em24"), bentoPar: $$(".par"), who: $$(".who-art svg"), nav: $$(".nav a"), rail: $$(".rail a"), secs: $$("[data-sec]"),
    galBg: $("#galBgText"), galIdx: $("#galIdx"), bands: $$(".band-track"),
  };
  let lastY = window.scrollY, ticking = false, rate = 1, n24Started = false;
  function requestTick() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  function frame() {
    ticking = false;
    const y = window.scrollY, vh = window.innerHeight, vw = window.innerWidth;
    const docH = Math.max(1, doc.documentElement.scrollHeight - vh);
    const sp = clamp(y / docH);

    // Cabecera, progreso y riel
    if (E.header && !doc.body.classList.contains("no-scroll")) {
      if (y > 400 && y > lastY + 4) E.header.classList.add("is-hidden");
      else if (y < lastY - 4 || y <= 400) E.header.classList.remove("is-hidden");
    }
    if (E.bar) E.bar.style.transform = "scaleX(" + sp.toFixed(4) + ")";
    if (E.railFill) E.railFill.style.transform = "scaleY(" + sp.toFixed(4) + ")";

    // Velocidad de scroll → cinta
    const vel = Math.abs(y - lastY);
    const target = 1 + Math.min(vel / 6, 5);
    rate += (target - rate) * 0.15;
    if (E.bands.length && !reduce) {
      E.bands.forEach((b) => { const a = b.getAnimations && b.getAnimations()[0]; if (a && a.updatePlaybackRate) a.updatePlaybackRate(rate); });
    }
    lastY = y;
    if (rate > 1.03 && !reduce) requestTick();

    // Hero: parallax y alejamiento de la tarjeta
    if (E.hero) {
      const hh = E.hero.offsetHeight;
      if (y < hh * 1.1) {
        const hp = clamp(y / (hh * 0.9));
        if (E.heroCopy) E.heroCopy.style.transform = "translate3d(0," + (y * 0.25).toFixed(1) + "px,0)";
        if (E.cardWrap) { E.cardWrap.style.transform = "scale(" + (1 - 0.1 * hp).toFixed(3) + ")"; E.cardWrap.style.opacity = (1 - 0.6 * hp).toFixed(3); }
      }
    }

    // Manifiesto
    if (E.manifest && words.length && !reduce) {
      const r = E.manifest.getBoundingClientRect();
      if (r.bottom < 0 || r.top < vh * 0.15) { if (r.bottom < vh * 0.55) words.forEach((w) => w.classList.add("on")); }
      const q = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.28));
      const n = Math.round(q * words.length);
      if (r.bottom < vh * 0.55) words.forEach((w) => w.classList.add("on"));
      else words.forEach((w, i) => w.classList.toggle("on", i < n));
    }

    // Servicios: scroll horizontal fijado + interruptores
    if (hs.el && hs.mods.length) {
      const r = hs.el.getBoundingClientRect();
      if (hs.pinned && hs.maxX > 0) {
        const p = clamp(-r.top / hs.maxX);
        hs.track.style.transform = "translate3d(" + (-p * hs.maxX).toFixed(1) + "px,0,0)";
        const bar = $("#hsBar"); if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      }
      if (r.bottom > -200 && r.top < vh + 200) {
        let best = 0, bd = 1e9;
        hs.mods.forEach((m, i) => {
          const mr = m.getBoundingClientRect(), c = mr.left + mr.width / 2, d = Math.abs(c - vw / 2);
          if (d < bd) { bd = d; best = i; }
          if (hs.sw[i]) hs.sw[i].classList.toggle("on", c < vw * 0.52);
        });
        hs.mods.forEach((m, i) => m.classList.toggle("is-active", i === best));
      }
    }

    // Trabajos: escenario fijado
    if (gal.el && gal.pinned && gal.cases.length) {
      const r = gal.el.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      const N = gal.cases.length;
      const open = clamp(p / 0.12);
      gal.cases[0].style.setProperty("--open", open.toFixed(3));
      let idx = 0;
      if (p >= 2 / 3 - 0.02) idx = 2; else if (p >= 1 / 3 - 0.02) idx = 1;
      const cv = gal.cases.map((c, i) => (i === 0 ? 1 : clamp((p - (i / N - 0.12)) / 0.1)));
      gal.cases.forEach((c, i) => {
        c.style.setProperty("--cv", cv[i].toFixed(3));
        c.style.setProperty("--out", (i < N - 1 ? cv[i + 1] : 0).toFixed(3));
        c.classList.toggle("is-active", i === idx);
        c.classList.toggle("pins-on", i === idx && cv[i] >= 1 && (i > 0 || open >= 1));
      });
      if (idx !== gal.idx) {
        gal.idx = idx;
        if (E.galBg) E.galBg.textContent = GAL_TXT[idx];
        if (E.galIdx) E.galIdx.textContent = "0" + (idx + 1);
      }
      if (E.galBg) E.galBg.parentElement.style.setProperty("--bgx", (vw * 0.12 - p * vw * 0.55).toFixed(0) + "px");
    }

    // Quién: parallax interno
    E.who.forEach((s) => { const r = s.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) s.style.setProperty("--py", ((0.5 - (r.top + r.height / 2) / vh) * 36).toFixed(1)); });

    // Proceso: línea de corriente
    if (E.steps) {
      const r = E.steps.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        const p = clamp((vh * 0.62 - r.top) / r.height);
        if (E.stepsFill) E.stepsFill.style.transform = "scaleY(" + p.toFixed(4) + ")";
        if (E.stepsLine) E.stepsLine.style.setProperty("--sp", (p * r.height).toFixed(0));
        $$("[data-step]", E.steps).forEach((s) => { const sr = s.getBoundingClientRect(); s.classList.toggle("is-lit", sr.top + 30 < vh * 0.64); });
      }
    }

    // Bento: parallax interno de fotos
    E.bentoPar.forEach((im) => {
      const r = im.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) im.style.setProperty("--par", (((r.top + r.height / 2) / vh - 0.5) * -12).toFixed(2));
    });

    // Contador 24 (anime.js si existe)
    const n24 = $("#n24");
    if (n24 && !n24Started) {
      const r = n24.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0) {
        n24Started = true;
        if (reduce) n24.textContent = "24";
        else {
          const o = { v: 0 }; n24.textContent = "0";
          if (window.anime) window.anime({ targets: o, v: 24, round: 1, duration: 1800, easing: "easeOutExpo", update: () => { n24.textContent = o.v; }, complete: () => { n24.textContent = "24"; } });
          else { const t = performance.now(); (function s(now) { const k = clamp((now - t) / 1500); n24.textContent = Math.round(24 * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(s); else n24.textContent = "24"; })(t); }
        }
      }
    }

    // Emergencias: parallax y «24 H»
    if (E.emerg) {
      const r = E.emerg.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = clamp((vh - r.top) / (vh + r.height));
        if (E.emImg) E.emerg.style.setProperty("--emy", ((p - 0.5) * -80).toFixed(1));
        E.emerg.style.setProperty("--e24", (0.8 + 0.35 * p).toFixed(3));
      }
    }

    // Enlaces activos (menú y riel)
    const mid = vh * 0.45;
    let activeId = null;
    E.secs.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) activeId = s.id; });
    E.nav.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + activeId));
    let railId = null;
    E.rail.forEach((a) => { const s = doc.getElementById(a.dataset.sec); if (s && s.getBoundingClientRect().top <= mid) railId = a.dataset.sec; });
    E.rail.forEach((a) => a.classList.toggle("is-active", a.dataset.sec === railId));

    revealGeom();
  }

  /* ---------- Hero: canvas de circuito ---------- */
  function initCircuit() {
    const cvs = $("#circuit"), hero = $("#inicio");
    if (!cvs || !hero || !cvs.getContext) return;
    const ctx = cvs.getContext("2d");
    let W = 0, H = 0, dpr = 1, step = 64, off = null, traces = [], nodes = [], pulses = [], ripples = [];
    let running = false, inView = true, last = 0, spawnT = 0, ptr = null, raf = 0, maxP = 14, mobile = false;
    const ri = (n) => Math.floor(Math.random() * n);
    const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

    function build() {
      W = hero.offsetWidth; H = hero.offsetHeight; if (!W || !H) return;
      mobile = W < 768; step = mobile ? 48 : 64; maxP = mobile ? 7 : 14;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr);
      const cols = Math.floor(W / step) + 1, rows = Math.floor(H / step) + 1;
      traces = []; nodes = []; pulses = []; ripples = [];
      const count = Math.round((cols * rows) / 38) + 4;
      for (let n = 0; n < count; n++) {
        let ci = ri(cols), rj = ri(rows), d = ri(4);
        const pts = [{ x: ci * step, y: rj * step }];
        const segs = 6 + ri(9);
        for (let s = 0; s < segs; s++) {
          if (Math.random() > 0.6) d = (d + (Math.random() < 0.5 ? 1 : 3)) % 4;
          let dx, dy, len = 1 + ri(4);
          if (Math.random() < 0.12) { dx = Math.random() < 0.5 ? 1 : -1; dy = Math.random() < 0.5 ? 1 : -1; len = 1; }
          else { dx = DIRS[d][0]; dy = DIRS[d][1]; }
          const nc = ci + dx * len, nr = rj + dy * len;
          if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) { d = (d + 1) % 4; continue; }
          ci = nc; rj = nr; pts.push({ x: ci * step, y: rj * step });
        }
        if (pts.length < 3) continue;
        const cum = [0];
        for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
        traces.push({ pts, cum, len: cum[cum.length - 1] });
        nodes.push(pts[0], pts[pts.length - 1]);
      }
      off = doc.createElement("canvas"); off.width = cvs.width; off.height = cvs.height;
      const o = off.getContext("2d"); o.scale(dpr, dpr);
      o.strokeStyle = "rgba(120,160,255,.16)"; o.lineWidth = 1.5; o.lineJoin = "round"; o.lineCap = "round";
      traces.forEach((t) => { o.beginPath(); o.moveTo(t.pts[0].x, t.pts[0].y); for (let i = 1; i < t.pts.length; i++) o.lineTo(t.pts[i].x, t.pts[i].y); o.stroke();
        const e = t.pts[t.pts.length - 1]; o.beginPath(); o.arc(e.x, e.y, 3.5, 0, 6.283); o.stroke();
        o.fillStyle = "rgba(120,160,255,.28)"; o.beginPath(); o.arc(t.pts[0].x, t.pts[0].y, 2, 0, 6.283); o.fill(); });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) drawStatic(); else if (!running) start();
    }
    function pointAt(t, d) {
      d = clamp(d, 0, t.len);
      let i = 1; while (i < t.cum.length - 1 && t.cum[i] < d) i++;
      const a = t.pts[i - 1], b = t.pts[i], k = (d - t.cum[i - 1]) / Math.max(1e-6, t.cum[i] - t.cum[i - 1]);
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
    function spawn(trace, d0) {
      const t = trace || traces[ri(traces.length)]; if (!t) return;
      pulses.push({ t, d: d0 || 0, v: mobile ? 70 + Math.random() * 60 : 90 + Math.random() * 90, col: Math.random() < 0.7 ? "255,200,30" : "92,225,255" });
    }
    function drawPulse(p) {
      const TAIL = 90, SEG = 10; let prev = pointAt(p.t, p.d);
      ctx.lineWidth = 2.2;
      for (let k = 1; k <= SEG; k++) {
        const dd = p.d - (TAIL * k) / SEG; if (dd < 0) break;
        const q = pointAt(p.t, dd);
        ctx.strokeStyle = "rgba(" + p.col + "," + ((1 - k / SEG) * 0.9).toFixed(2) + ")";
        ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(q.x, q.y); ctx.stroke(); prev = q;
      }
      const h = pointAt(p.t, p.d);
      ctx.fillStyle = "rgba(" + p.col + ",.28)"; ctx.beginPath(); ctx.arc(h.x, h.y, 8, 0, 6.283); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.arc(h.x, h.y, 2.6, 0, 6.283); ctx.fill();
    }
    function nearest() {
      if (!ptr) return null; let best = null, bd = 120;
      nodes.forEach((n) => { const d = Math.hypot(n.x - ptr.x, n.y - ptr.y); if (d < bd) { bd = d; best = n; } });
      return best;
    }
    function render(dt) {
      ctx.clearRect(0, 0, W, H);
      if (off) ctx.drawImage(off, 0, 0, W, H);
      ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]; p.d += p.v * dt;
        if (p.d >= p.t.len) { const e = p.t.pts[p.t.pts.length - 1]; ripples.push({ x: e.x, y: e.y, a: 0, col: p.col }); pulses.splice(i, 1); continue; }
        drawPulse(p);
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]; r.a += dt; const k = r.a / 0.6; if (k >= 1) { ripples.splice(i, 1); continue; }
        ctx.strokeStyle = "rgba(" + r.col + "," + (1 - k).toFixed(2) + ")"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(r.x, r.y, 3.5 + 18 * k, 0, 6.283); ctx.stroke();
      }
      const n = nearest();
      if (n) { const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 46); g.addColorStop(0, "rgba(255,200,30,.55)"); g.addColorStop(1, "rgba(255,200,30,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, 46, 0, 6.283); ctx.fill(); }
      ctx.globalCompositeOperation = "source-over";
    }
    function drawStatic() {
      pulses = []; for (let i = 0; i < 3 && traces.length; i++) { const t = traces[ri(traces.length)]; pulses.push({ t, d: t.len * (0.35 + i * 0.2), v: 0, col: i % 2 ? "92,225,255" : "255,200,30" }); }
      render(0);
    }
    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
      spawnT -= dt * 1000;
      if (spawnT <= 0 && pulses.length < maxP) { spawn(); spawnT = 250 + Math.random() * 350; }
      render(dt);
      raf = requestAnimationFrame(loop);
    }
    function start() { if (running || reduce || !inView || doc.hidden || !traces.length) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    function setPtr(e) { const r = hero.getBoundingClientRect(); ptr = { x: e.clientX - r.left, y: e.clientY - r.top }; }
    hero.addEventListener("pointermove", setPtr, { passive: true });
    hero.addEventListener("pointerleave", () => { ptr = null; });
    hero.addEventListener("pointerdown", (e) => {
      setPtr(e); const n = nearest(); if (!n || reduce) return;
      traces.map((t) => ({ t, d: Math.hypot(t.pts[0].x - n.x, t.pts[0].y - n.y) })).sort((a, b) => a.d - b.d).slice(0, 3).forEach((o) => spawn(o.t, 0));
    }, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { inView = es[0].isIntersecting; inView ? start() : stop(); }).observe(hero);
    doc.addEventListener("visibilitychange", () => { doc.hidden ? stop() : start(); });
    let rt, lw = 0;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (hero.offsetWidth !== lw || Math.abs(hero.offsetHeight - H) > 120) { stop(); build(); lw = hero.offsetWidth; } }, 220); });
    window.addEventListener("load", () => { stop(); build(); lw = hero.offsetWidth; });
    build(); lw = hero.offsetWidth;
  }

  /* ---------- Hero: osciloscopio, voltaje, tilt ---------- */
  function initHeroExtras() {
    const a = $("#scopeA"), b = $("#scopeB");
    const sine = (period, amp, mid, up) => {
      const c = up ? mid - 2 * amp : mid + 2 * amp; let d = "M0 " + mid + "Q" + period / 4 + " " + c + " " + period / 2 + " " + mid;
      for (let x = period; x <= 1600; x += period / 2) d += "T" + x + " " + mid; return d;
    };
    if (a) a.setAttribute("d", sine(100, 22, 45, true));
    if (b) b.setAttribute("d", sine(160, 16, 45, false));
    const v = $("#volts");
    if (v && !reduce) setInterval(() => { v.textContent = (127 + (Math.random() - 0.5) * 0.6).toFixed(1); }, 900);
    // Tilt del hero por puntero
    const tilt = $("#heroTilt"), hero = $("#inicio");
    if (tilt && hero && canHover && !reduce) {
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.setProperty("--ry", (nx * 16).toFixed(2) + "deg");
        tilt.style.setProperty("--rx", (-ny * 12).toFixed(2) + "deg");
      }, { passive: true });
      hero.addEventListener("pointerleave", () => { tilt.style.setProperty("--ry", "0deg"); tilt.style.setProperty("--rx", "0deg"); });
    }
  }

  /* ---------- Tilt, foco de luz y magnetismo ---------- */
  function initPointerFx() {
    if (!canHover) return;
    $$(".spot").forEach((el) => el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect(); el.style.setProperty("--mx", e.clientX - r.left + "px"); el.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true }));
    if (reduce) return;
    $$("[data-tilt]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = "transform .12s ease-out";
        el.style.transform = "perspective(900px) rotateX(" + (-ny * 8).toFixed(2) + "deg) rotateY(" + (nx * 8).toFixed(2) + "deg)";
      });
      el.addEventListener("pointerleave", () => { el.style.transition = "transform .5s cubic-bezier(.2,.75,.2,1)"; el.style.transform = ""; });
    });
    $$("[data-mag]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = "translate(" + (((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(1) + "px," + (((e.clientY - r.top) / r.height - 0.5) * 12).toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- Menú móvil ---------- */
  function initMenu() {
    const burger = $("#burger"), menu = $("#menu"); if (!burger || !menu) return;
    const set = (open) => {
      burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      menu.classList.toggle("is-open", open); menu.setAttribute("aria-hidden", !open); doc.body.classList.toggle("no-scroll", open);
      if (open && E.header) E.header.classList.remove("is-hidden");
    };
    burger.addEventListener("click", () => set(burger.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => set(false)));
    doc.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
    window.addEventListener("resize", () => { if (window.innerWidth >= 1024) set(false); });
  }

  /* ---------- Alertas del manifiesto ---------- */
  function initAlerts() {
    const cta = $("#manifestCta"), al = $("#alerts"); if (!cta || !al) return;
    const on = () => al.classList.add("is-ok"), offf = () => al.classList.remove("is-ok");
    cta.addEventListener("mouseenter", on); cta.addEventListener("focus", on); cta.addEventListener("mouseleave", offf); cta.addEventListener("blur", offf);
  }

  /* ---------- Chat animado ---------- */
  function initChat() {
    const chat = $("#chat"); if (!chat) return;
    const bubs = $$(".bub:not(.typing)", chat), typ = $(".typing", chat);
    chat.classList.add("js-chat"); bubs.forEach((b) => b.classList.add("show"));
    if (reduce) return;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    (async function loop() {
      await sleep(4500);
      for (;;) {
        bubs.forEach((b) => b.classList.remove("show")); typ.classList.remove("show");
        await sleep(700);
        bubs[0].classList.add("show"); await sleep(1100);
        typ.classList.add("show"); await sleep(1100); typ.classList.remove("show");
        bubs[1].classList.add("show"); await sleep(1300);
        typ.classList.add("show"); await sleep(1100); typ.classList.remove("show");
        bubs[2].classList.add("show"); await sleep(4200);
      }
    })();
  }

  /* ---------- Emergencias: reloj y deslizador ---------- */
  function initEmergency() {
    const clock = $("#clock");
    const upd = () => { const d = new Date(); if (clock) clock.textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
    upd(); setInterval(upd, 20000);
    const slide = $("#slide"), knob = $("#knob"); if (!slide || !knob) return;
    const MSG = "URGENCIA eléctrica: necesito ayuda ahora.";
    let drag = false, startX = 0, sx = 0, max = 1, done = false;
    const setX = (v) => { sx = clamp(v, 0, max); slide.style.setProperty("--sx", sx.toFixed(1)); knob.setAttribute("aria-valuenow", Math.round((sx / max) * 100)); };
    const complete = () => {
      if (done) return; done = true; slide.classList.add("done"); setX(max);
      if (navigator.vibrate) navigator.vibrate([60, 40, 90]);
      openWa(MSG);
      setTimeout(() => { knob.style.transition = "transform .5s cubic-bezier(.2,.75,.2,1)"; setX(0); slide.classList.remove("done"); done = false; setTimeout(() => { knob.style.transition = ""; }, 520); }, 1800);
    };
    knob.addEventListener("pointerdown", (e) => { if (done) return; drag = true; max = slide.clientWidth - 64; startX = e.clientX - sx; knob.setPointerCapture(e.pointerId); knob.classList.add("dragging"); knob.style.transition = "none"; });
    knob.addEventListener("pointermove", (e) => { if (drag) setX(e.clientX - startX); });
    const end = () => {
      if (!drag) return; drag = false; knob.classList.remove("dragging");
      if (sx >= max * 0.92) complete();
      else { knob.style.transition = "transform .4s cubic-bezier(.2,.75,.2,1)"; setX(0); setTimeout(() => { knob.style.transition = ""; }, 420); }
    };
    knob.addEventListener("pointerup", end); knob.addEventListener("pointercancel", end);
    knob.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); max = slide.clientWidth - 64; complete(); }
      else if (e.key === "ArrowRight") { max = slide.clientWidth - 64; setX(sx + max * 0.25); if (sx >= max * 0.92) complete(); }
      else if (e.key === "ArrowLeft") setX(sx - max * 0.25);
    });
    knob.addEventListener("click", (e) => e.preventDefault());
  }

  /* ---------- Zonas ---------- */
  function initZones() {
    const btns = $$("#zlist button"), nodes = $$(".rnode");
    btns.forEach((b) => b.addEventListener("click", () => {
      const z = b.dataset.z, was = b.classList.contains("sel");
      btns.forEach((x) => x.classList.remove("sel")); nodes.forEach((n) => n.classList.remove("sel"));
      if (!was) { b.classList.add("sel"); const n = nodes.find((n) => n.dataset.z === z); if (n) n.classList.add("sel"); }
    }));
  }

  /* ---------- FAQ (un solo abierto, con animación de altura) ---------- */
  function initFaq() {
    const ds = $$("#acc details");
    const open = (d) => { d.open = true; requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("is-open"))); };
    const close = (d) => { d.classList.remove("is-open"); setTimeout(() => { if (!d.classList.contains("is-open")) d.open = false; }, 520); };
    ds.forEach((d) => $("summary", d).addEventListener("click", (e) => {
      e.preventDefault();
      if (d.open && d.classList.contains("is-open")) close(d);
      else { ds.forEach((o) => { if (o !== d && o.open) close(o); }); open(d); }
    }));
  }

  /* ---------- Formulario → WhatsApp ---------- */
  function initForm() {
    const f = $("#form"); if (!f) return;
    const nombre = $("#f-nombre"), err = $("#e-nombre"), note = $("#formNote");
    nombre.addEventListener("input", () => { nombre.classList.remove("invalid"); nombre.removeAttribute("aria-invalid"); err.textContent = ""; });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!nombre.value.trim()) {
        nombre.classList.add("invalid"); nombre.setAttribute("aria-invalid", "true"); err.textContent = "Escribe tu nombre para que sepamos con quién hablamos."; nombre.focus(); return;
      }
      if (!WHATSAPP_NUMBER) { note.textContent = "Por ahora no podemos abrir WhatsApp desde aquí."; return; }
      const tipo = (f.elements.tipo.value === "negocio") ? "mi negocio" : "mi casa";
      const msg = "Hola, soy " + nombre.value.trim() + ". Busco servicio para " + tipo + " en " + f.elements.zona.value + ". Necesito: " + f.elements.necesidad.value + ". " +
        (f.elements.mensaje.value.trim() ? f.elements.mensaje.value.trim() + ". " : "") + "(Mensaje enviado desde la página de Servicios Eléctricos del Valle)";
      note.textContent = "Abriendo WhatsApp con tu mensaje…";
      openWa(msg);
    });
  }

  /* ---------- Botón flotante ---------- */
  function initFloat() {
    const b = $("#waBubble"); if (!b) return;
    setTimeout(() => b.classList.add("show"), 6000);
    setTimeout(() => b.classList.remove("show"), 13000);
  }

  /* ---------- Arranque ---------- */
  safe(initWhatsApp, "wa");
  safe(initLoader, "loader");
  safe(initManifest, "manifest");
  safe(initPins, "pins");
  safe(initReveal, "reveal");
  safe(initCircuit, "circuit");
  safe(initHeroExtras, "hero");
  safe(initPointerFx, "pointer");
  safe(initMenu, "menu");
  safe(initAlerts, "alerts");
  safe(initChat, "chat");
  safe(initEmergency, "emergency");
  safe(initZones, "zones");
  safe(initFaq, "faq");
  safe(initForm, "form");
  safe(initFloat, "float");

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick);
  window.addEventListener("load", () => { requestTick(); revealGeom(); });
  requestTick();
})();
