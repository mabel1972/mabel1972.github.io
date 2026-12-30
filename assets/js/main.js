/* Solsona Consultoría · comportamiento de la web (sobre la plantilla FlexStart) */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;

  /* ---- Cabecera con sombra al hacer scroll y botón "volver arriba" ---- */
  const scrollTop = $("#scroll-top");
  const onScroll = () => {
    body.classList.toggle("scrolled", window.scrollY > 40);
    if (scrollTop) scrollTop.classList.toggle("active", window.scrollY > 300);
  };
  onScroll();
  document.addEventListener("scroll", onScroll, { passive: true });
  if (scrollTop) {
    scrollTop.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---- Modo claro / oscuro ---- */
  const themeBtn = $("#theme-toggle");
  if (themeBtn) {
    const root = document.documentElement;
    const sync = () => {
      const dark = root.getAttribute("data-theme") === "dark";
      themeBtn.setAttribute("aria-checked", String(dark));
      themeBtn.setAttribute("aria-label", dark ? "Activar modo claro" : "Activar modo oscuro");
    };
    sync();
    themeBtn.addEventListener("click", () => {
      const dark = root.getAttribute("data-theme") !== "dark";
      if (dark) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) { /* sin almacenamiento */ }
      sync();
    });
  }

  /* ---- Menú móvil ---- */
  const toggle = $(".mobile-nav-toggle");
  const setMenu = (open) => {
    if (!toggle) return;
    body.classList.toggle("mobile-nav-active", open);
    toggle.classList.toggle("bi-list", !open);
    toggle.classList.toggle("bi-x", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  const onKey = (fn) => (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(e); } };
  if (toggle) {
    toggle.addEventListener("click", () => setMenu(!body.classList.contains("mobile-nav-active")));
    toggle.addEventListener("keydown", onKey(() => setMenu(!body.classList.contains("mobile-nav-active"))));
  }
  $$("#navmenu a").forEach((a) => a.addEventListener("click", () => { if (body.classList.contains("mobile-nav-active")) setMenu(false); }));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && body.classList.contains("mobile-nav-active")) { setMenu(false); toggle.focus(); }
  });
  window.matchMedia("(min-width: 1200px)").addEventListener("change", () => setMenu(false));

  /* ---- Submenú de servicios (móvil: se abre con la flecha) ---- */
  $$(".navmenu .toggle-dropdown").forEach((icon) => {
    const open = (e) => {
      e.preventDefault();
      e.stopPropagation();
      icon.parentNode.classList.toggle("active");
      icon.parentNode.nextElementSibling.classList.toggle("dropdown-active");
    };
    icon.addEventListener("click", open);
    icon.addEventListener("keydown", onKey(open));
  });

  /* ---- Animaciones al hacer scroll (AOS) y contadores ---- */
  if (window.AOS) {
    AOS.init({ duration: 700, easing: "ease-out-cubic", once: true, offset: 60, disable: reduceMotion });
  }
  if (window.PureCounter && !reduceMotion) new PureCounter();

  /* ---- Parallax suave en las bandas con foto ---- */
  const bands = $$("[data-parallax]");
  if (bands.length && !reduceMotion) {
    let ticking = false;
    const update = () => {
      ticking = false;
      bands.forEach((band) => {
        const r = band.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const bg = $(".parallax-bg", band);
        const max = r.height * 0.16;
        const offset = (r.top + r.height / 2 - window.innerHeight / 2) * -0.18;
        bg.style.transform = `translate3d(0, ${Math.max(-max, Math.min(max, offset)).toFixed(1)}px, 0)`;
      });
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    update();
  }

  /* ---- Mapa: se carga solo tras el clic (sin terceros previos) ---- */
  const mapBtn = $("[data-load-map]");
  if (mapBtn) {
    mapBtn.addEventListener("click", () => {
      const box = mapBtn.closest(".map-box");
      const iframe = document.createElement("iframe");
      iframe.src = box.dataset.mapSrc;
      iframe.title = "Mapa de la ubicación de la oficina en Granada (OpenStreetMap)";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer";
      box.appendChild(iframe);
      box.classList.add("is-loaded");
    });
  }

  /* ---- Formulario de contacto ---- */
  const form = $("#contact-form");
  if (form) {
    const status = $("#form-status");
    const submit = $("button[type=submit]", form);
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const rules = {
      name: (v) => (v.trim().length >= 2 ? "" : "Indica tu nombre."),
      email: (v) => (!v.trim() ? "Indica tu correo electrónico." : emailRe.test(v.trim()) ? "" : "El correo no parece válido (ejemplo: nombre@empresa.es)."),
      phone: (v) => (!v.trim() || /^[+\d][\d\s().-]{6,}$/.test(v.trim()) ? "" : "Revisa el teléfono: solo números, espacios y el prefijo +."),
      message: (v) => (v.trim().length >= 10 ? "" : "Cuéntame brevemente tu consulta (mínimo 10 caracteres)."),
      privacy: (_v, el) => (el.checked ? "" : "Debes aceptar la política de privacidad para enviar el mensaje."),
    };
    const check = (el) => {
      const rule = rules[el.name];
      if (!rule) return true;
      const msg = rule(el.value, el);
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      const err = $(`#${el.id}-error`);
      if (err) err.textContent = msg;
      return !msg;
    };
    $$("input, textarea", form).forEach((el) => {
      if (!rules[el.name]) return;
      el.addEventListener("blur", () => { if (el.value || el.type === "checkbox") check(el); });
      el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") check(el); });
      el.addEventListener("change", () => { if (el.type === "checkbox") check(el); });
    });

    const show = (type, html) => {
      status.className = "form-status" + (type ? " is-" + type : "");
      status.innerHTML = html ? `<div>${html}</div>` : "";
    };
    const emailTo = form.dataset.mailTo;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      show("", "");
      const fields = $$("input, textarea", form).filter((el) => rules[el.name]);
      const invalid = fields.filter((el) => !check(el));
      if (invalid.length) {
        invalid[0].focus();
        show("error", "Revisa los campos marcados antes de enviar.");
        return;
      }

      const val = (n) => (form.elements[n] ? form.elements[n].value.trim() : "");
      if (val("_honey")) return; // honeypot: lo ha rellenado un robot

      const topic = val("topic") || "Consulta general";
      const data = {
        name: val("name"), email: val("email"), phone: val("phone"), company: val("company"),
        topic, message: val("message"), privacy: "sí",
        access_key: form.dataset.formKey || "", subject: "Nueva consulta web · " + topic, from_name: "Web Solsona Consultoría", replyto: val("email"), botcheck: "",
      };

      // Plan B: abrir el correo del usuario con el mensaje ya escrito
      const subject = "Nueva consulta web · " + topic;
      const mailto = "mailto:" + emailTo + "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(`Nombre: ${data.name}\nCorreo: ${data.email}\nTeléfono: ${data.phone}\nEmpresa: ${data.company}\n\n${data.message}`);
      const fallback = `No se ha podido enviar el mensaje desde la web. Puedes <a href="${mailto}">enviarlo desde tu correo con un clic</a> (el texto ya está escrito) o escribirme a <a href="mailto:${emailTo}">${emailTo}</a>.`;

      submit.disabled = true;
      const label = submit.innerHTML;
      submit.textContent = "Enviando…";
      try {
        // Envío "simple" (sin JSON) para evitar la comprobación previa CORS, que es lenta;
        // si en 25 s no hay respuesta, se ofrece el plan B del correo.
        const body = new URLSearchParams();
        Object.entries(data).forEach(([k, v]) => body.append(k, String(v)));
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 25000);
        submit.textContent = "Enviando… (puede tardar unos segundos)";
        const res = await fetch(form.getAttribute("action"), {
          method: "POST",
          headers: { Accept: "application/json" },
          body,
          signal: ctrl.signal,
        }).finally(() => clearTimeout(timer));
        const json = await res.json().catch(() => ({}));
        if (res.ok && (json.ok === true || json.success === true || json.success === "true")) {
          form.reset();
          $$("[aria-invalid]", form).forEach((el) => el.setAttribute("aria-invalid", "false"));
          show("ok", "¡Gracias! He recibido tu mensaje y te responderé lo antes posible.");
        } else if (res.status === 429) {
          show("error", json.message || "Demasiados envíos seguidos. Inténtalo de nuevo en unos minutos.");
        } else if (res.status === 422) {
          show("error", "Revisa los datos del formulario: alguno no es válido.");
        } else if (json.message && /activat/i.test(json.message)) {
          show("error", "El formulario está pendiente de activar: revisa el correo de " + emailTo + " (también «no deseado») y pulsa «Activate Form» en el mensaje de FormSubmit. Después vuelve a enviarlo.");
        } else {
          show("error", fallback + (json.message ? `<br><small>Detalle: ${String(json.message).replace(/[<>&]/g, "")} (código ${res.status})</small>` : `<br><small>Código ${res.status}</small>`));
        }
      } catch (err) {
        show("error", fallback + `<br><small>Detalle: ${err.name === "AbortError" ? "el servicio de envío no respondió a tiempo" : "no se pudo conectar con el servicio de envío"}</small>`);
      } finally {
        submit.disabled = false;
        submit.innerHTML = label;
      }
    });
  }
})();
