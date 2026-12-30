/* Solsona · movimiento: revelados al hacer scroll, titular por palabras y parallax suave de portada */
(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  // Titular por palabras
  $$("[data-split]").forEach((h) => {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute("aria-label", h.textContent.trim());
    h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true" style="--i:${i}"><span>${w}</span></span>`).join(" ");
    requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add("in")));
  });

  // Elementos que aparecen al entrar en pantalla
  const textSel = ".section-title, .lead-text, .about-hero h1, .page-banner h1, h2.h2-lg, .cta-close h2, .cta-close p, .cta-parallax h2, .cta-parallax p, .pull, .hero-actions, .svc-card, .defs > div, .course-list li, .list-title, .contact-form, .contact-aside, .item-card, .why-box, .big-card";
  const imgSel = ".story-figure, .why-photo, .split-media";
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(textSel).forEach((el) => {
    if (el.closest("[data-split]") || el.classList.contains("rv")) return;
    const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches(textSel)) : [];
    el.style.setProperty("--d", Math.min(sibs.indexOf(el), 5) * 0.09 + "s");
    el.classList.add("rv"); io.observe(el);
  });
  $$(imgSel).forEach((el) => { el.classList.add("rv-img"); io.observe(el); });

  // Parallax suave de la foto de portada
  const bg = document.querySelector(".hero-bg");
  if (bg) {
    let ticking = false;
    const run = () => { const y = Math.min(window.scrollY, 900); bg.style.transform = `translate3d(0, ${y * 0.18}px, 0)`; ticking = false; };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  }
})();

/* ---------- Capa premium: entrada, progreso, parallax de fotos y frutas, botones magnéticos ---------- */
(() => {
  "use strict";
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Entrada con el logo (una vez por sesión)
  const intro = document.querySelector(".intro");
  if (intro && root.classList.contains("intro-on")) {
    try { sessionStorage.setItem("intro", "1"); } catch (e) { /* sin almacenamiento */ }
    setTimeout(() => { intro.classList.add("done"); root.classList.add("intro-gone"); }, 1250);
    setTimeout(() => { intro.remove(); }, 2500);
  }
  if (reduce) return;

  // Barra de progreso
  const bar = document.createElement("div");
  bar.className = "progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  const imgs = Array.from(document.querySelectorAll("[data-parallax-img]"));
  const fruits = Array.from(document.querySelectorAll(".fr[data-speed]"));
  let ticking = false;
  const frame = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", max > 0 ? Math.min(scrollY / max, 1).toFixed(4) : 0);
    const vh = innerHeight;
    imgs.forEach((img) => {
      const host = img.parentElement.getBoundingClientRect();
      if (host.bottom < -100 || host.top > vh + 100) return;
      const d = (host.top + host.height / 2 - vh / 2) / vh;
      img.style.translate = `0 ${(-d * 7).toFixed(2)}%`;
    });
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) fruits.forEach((f) => { f.style.translate = `0 ${(scrollY * parseFloat(f.dataset.speed)).toFixed(1)}px`; });
    ticking = false;
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", req);
  frame();

  // Botones magnéticos (solo con ratón)
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".btn-main, .btn-outline-main, .btn-gold").forEach((b) => {
      b.style.transition = (b.style.transition ? b.style.transition + "," : "") + "translate .25s cubic-bezier(.16,1,.3,1)";
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 10}px ${((e.clientY - r.top) / r.height - .5) * 8}px`;
      });
      b.addEventListener("mouseleave", () => { b.style.translate = ""; });
    });
  }
})();

/* ---------- Cuarta capa: ratón y transiciones ---------- */
(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const lerp = (a, b, t) => a + (b - a) * t;

  // Transición entre páginas (cortina de agua)
  if (!reduce) {
    const wipe = document.createElement("div");
    wipe.className = "wipe"; wipe.setAttribute("aria-hidden", "true");
    document.body.appendChild(wipe);
    document.addEventListener("click", (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      if (a.target && a.target !== "_self") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.hash) return;
      e.preventDefault();
      wipe.classList.remove("out"); wipe.classList.add("in");
      setTimeout(() => { location.href = url.href; }, 520);
    });
    addEventListener("pageshow", (ev) => { if (ev.persisted) { wipe.classList.remove("in"); } });
  }

  if (reduce || !fine) return;

  // Cursor propio con inercia
  const dot = document.createElement("div"); dot.className = "cur-dot";
  const ring = document.createElement("div"); ring.className = "cur-ring"; ring.innerHTML = "<span></span>";
  document.body.append(ring, dot);
  const label = ring.firstChild;
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, seen = false;
  addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; rx = mx; ry = my; document.documentElement.classList.add("cur-ready"); }
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
  }, { passive: true });
  document.addEventListener("mouseleave", () => { dot.classList.add("is-hidden"); ring.classList.add("is-hidden"); });
  document.addEventListener("mouseenter", () => { dot.classList.remove("is-hidden"); ring.classList.remove("is-hidden"); });
  const cursorTargets = [[".svc-card", "Ver"], [".bento .b", "Ver"], [".course-feature .btn-main", ""], ["a.svc-link", "Ver"]];
  const setRing = (el) => {
    ring.classList.remove("is-link", "is-btn");
    label.textContent = "";
    if (!el) return;
    const t = el.closest && el.closest(".svc-card, .bento .b");
    if (t) { ring.classList.add("is-link"); label.textContent = t.matches(".svc-card") ? "Ver" : "·"; return; }
    if (el.closest("a, button, .btn-main, .btn-outline-main, .btn-gold, [role=button]")) ring.classList.add("is-btn");
  };
  addEventListener("mouseover", (e) => setRing(e.target), { passive: true });
  const loop = () => {
    rx = lerp(rx, mx, 0.16); ry = lerp(ry, my, 0.16);
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();

  // Inclinación 3D y brillo en tarjetas y galería
  $$(".svc-card, .bento .b").forEach((el) => {
    const max = el.matches(".bento .b") ? 4 : 6;
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.classList.add("is-tilting");
      el.style.setProperty("--ry", ((px - .5) * 2 * max).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((.5 - py) * 2 * max).toFixed(2) + "deg");
      el.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
      el.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
    });
    el.addEventListener("mouseleave", () => {
      el.classList.remove("is-tilting");
      el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
    });
  });

  // Foco de luz que sigue al ratón en secciones oscuras y en filas
  const track = (el, ax, ay) => el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty(ax, (e.clientX - r.left) + "px"); el.style.setProperty(ay, (e.clientY - r.top) + "px");
  });
  $$(".course-feature, .cta-close, .cta-parallax, .quote-band").forEach((el) => { el.classList.add("spot"); track(el, "--sx", "--sy"); });
  $$(".defs > div, .course-list:not(.course-list-dark) li").forEach((el) => track(el, "--lx", "--ly"));

  // Parallax de portada con el ratón: foto y frutas a distintas profundidades
  const hero = document.querySelector(".hero-full");
  if (hero) {
    const bg = hero.querySelector(".hero-bg");
    const fr = $$(".fr", hero);
    let tx = 0, ty = 0, cx = 0, cy = 0, active = false;
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; active = true;
    });
    hero.addEventListener("mouseleave", () => { tx = 0; ty = 0; });
    const tick = () => {
      cx = lerp(cx, tx, 0.07); cy = lerp(cy, ty, 0.07);
      if (bg) bg.style.translate = `${(-cx * 26).toFixed(1)}px ${(-cy * 18).toFixed(1)}px`;
      fr.forEach((f, i) => {
        const d = 40 + i * 22; // profundidad distinta por fruta
        const sy = scrollY * parseFloat(f.dataset.speed || 0);
        f.style.translate = `${(cx * d).toFixed(1)}px ${(cy * d + sy).toFixed(1)}px`;
      });
      requestAnimationFrame(tick);
    };
    tick();
  }
})();

/* ---------- Línea de tiempo con scroll ---------- */
(() => {
  "use strict";
  const tl = document.querySelector(".tl");
  if (!tl || matchMedia("(prefers-reduced-motion: reduce)").matches) { if (tl) tl.querySelectorAll(":scope > div").forEach((d) => d.classList.add("on")); return; }
  const items = Array.from(tl.querySelectorAll(":scope > div"));
  const upd = () => {
    const r = tl.getBoundingClientRect(), vh = innerHeight;
    const p = Math.max(0, Math.min(1, (vh * 0.6 - r.top) / r.height));
    tl.style.setProperty("--tlp", (p * 100).toFixed(1) + "%");
    items.forEach((d) => { const b = d.getBoundingClientRect(); d.classList.toggle("on", b.top < vh * 0.6); });
  };
  addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
})();

/* ---------- Sexta capa: palabra en degradado y cuadro que escribe ---------- */
(() => {
  "use strict";
  // Última palabra de los titulares grandes en degradado
  document.querySelectorAll(".section-title h2, h2.h2-lg, .cta-close h2, .cta-parallax h2, .page-banner h1, .about-hero h1").forEach((h) => {
    if (h.querySelector(".grad") || h.children.length) return;
    const txt = h.textContent.trim();
    const m = txt.match(/^(.*\s)(\S+)$/);
    if (!m) return;
    h.innerHTML = "";
    h.append(document.createTextNode(m[1]));
    const s = document.createElement("span"); s.className = "grad"; s.textContent = m[2];
    h.append(s);
  });
  // Cuadro que escribe frases solo
  const el = document.querySelector("[data-typer]");
  if (!el) return;
  const phrases = el.dataset.typer.split("|");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = phrases[0]; return; }
  let p = 0, i = 0, del = false;
  const step = () => {
    const w = phrases[p];
    if (!del) { i++; el.textContent = w.slice(0, i); if (i === w.length) { del = true; return setTimeout(step, 1900); } return setTimeout(step, 42 + Math.random() * 50); }
    i -= 2; el.textContent = w.slice(0, Math.max(i, 0));
    if (i <= 0) { del = false; p = (p + 1) % phrases.length; return setTimeout(step, 350); }
    setTimeout(step, 18);
  };
  setTimeout(step, 1400);
})();

/* ---------- Octava capa: portada editorial, asunto del formulario y barra del curso ---------- */
(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Palabra gigante de la portada: entra letra a letra y se inclina en 3D con el ratón
  const word = document.querySelector(".he-word span") || document.querySelector(".he-logo");
  if (word) {
    if (word.tagName !== "IMG") {
      const txt = word.textContent;
      word.textContent = "";
      [...txt].forEach((ch, i) => { const s = document.createElement("i"); s.textContent = ch; s.style.setProperty("--i", i); word.append(s); });
    }
    const hero = word.closest(".hero-full");
    if (hero && !reduce && matchMedia("(pointer: fine)").matches) {
      let tx = 0, ty = 0, cx = 0, cy = 0;
      hero.addEventListener("mousemove", (e) => { const r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; });
      hero.addEventListener("mouseleave", () => { tx = 0; ty = 0; });
      const tick = () => {
        cx += (tx - cx) * .06; cy += (ty - cy) * .06;
        word.style.transform = `rotateY(${(cx * 12).toFixed(2)}deg) rotateX(${(-cy * 8).toFixed(2)}deg) translate3d(${(cx * 14).toFixed(1)}px, ${(cy * 8).toFixed(1)}px, 0)`;
        requestAnimationFrame(tick);
      };
      tick();
    }
  }
  // Formulario: asunto preseleccionado desde los botones (?asunto=formacion)
  const topic = document.getElementById("f-topic");
  const asunto = new URLSearchParams(location.search).get("asunto");
  if (topic && asunto) {
    const opt = Array.from(topic.options).find((o) => o.dataset.asunto === asunto);
    if (opt) topic.value = opt.value;
  }
  // Barra fija del curso: aparece al pasar la cabecera y se oculta al llegar al cierre
  const bar = document.querySelector(".sticky-cta");
  if (bar) {
    const banner = document.querySelector(".page-banner");
    const close = document.querySelector(".cta-close");
    const upd = () => {
      const past = banner ? banner.getBoundingClientRect().bottom < 0 : scrollY > 500;
      const atEnd = close ? close.getBoundingClientRect().top < innerHeight : false;
      bar.classList.toggle("show", past && !atEnd);
    };
    addEventListener("scroll", upd, { passive: true }); upd();
  }
})();

/* ---------- Séptima capa: dinamismo ligado al scroll ---------- */
(() => {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // Los titulares grandes también aparecen (enfoque + subida)
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.2 });
  document.querySelectorAll(".section-title h2, .course-feature h2, .quote-band blockquote p, .story h2").forEach((h) => { if (!h.classList.contains("rv")) { h.classList.add("rv"); io.observe(h); } });

  const heroIn = document.querySelector(".hero-full .hero-inner");
  const prompt = document.querySelector(".prompt-box");
  const cards = Array.from(document.querySelectorAll(".svc-img img"));
  const track = document.querySelector(".marquee-track");
  let lastY = scrollY, vel = 0, x = 0, ticking = false;
  const frame = () => {
    const y = scrollY, vh = innerHeight;
    // Portada: el texto sube y se desvanece al bajar
    if (heroIn && y < vh * 1.2) {
      const p = Math.min(y / (vh * 0.9), 1);
      heroIn.style.translate = `0 ${(-p * 90).toFixed(1)}px`;
      heroIn.style.opacity = (1 - p * 1.1).toFixed(3);
      if (prompt) { prompt.style.translate = `0 ${(-p * 140).toFixed(1)}px`; prompt.style.opacity = (1 - p * 1.2).toFixed(3); }
    }
    // Fotos de tarjetas: zoom de 1.18 a 1 al entrar en pantalla
    cards.forEach((img) => {
      const r = img.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = Math.min(Math.max((vh - r.top) / (vh + r.height * 0.4), 0), 1);
      img.style.setProperty("--zs", (1.18 - p * 0.18).toFixed(4));
    });
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();
  // Rótulo de normas: acelera con la velocidad del scroll
  if (track) {
    track.style.animation = "none";
    const loop = () => {
      const y = scrollY; vel = vel * 0.9 + Math.abs(y - lastY) * 0.1; lastY = y;
      x -= 0.55 + Math.min(vel, 60) * 0.18;
      const half = track.scrollWidth / 2;
      if (-x >= half) x += half;
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
  }
})();
