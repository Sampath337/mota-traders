(function () {
  const cfg = window.MOTA_CONFIG || {};
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- contact details from config.js ---------- */
  function renderContacts() {
    const box = $("#contact-list");
    if (!box) return;
    const lang = window.MotaI18n.lang;
    const t = window.MotaI18n.t;
    const rows = [];
    (cfg.phones || (cfg.phone ? [cfg.phone] : [])).forEach((phone, index) => {
      rows.push([t(index === 0 ? "call1" : "call2"), phone, "tel:" + phone.replace(/\s/g, "")]);
    });
    if (cfg.whatsapp) rows.push([t("whatsapp"), "+" + cfg.whatsapp, "https://wa.me/" + cfg.whatsapp]);
    if (cfg.email) rows.push([t("email"), cfg.email, "mailto:" + cfg.email]);
    const address = cfg.address && (cfg.address[lang] || cfg.address.en);
    if (address) rows.push([
      t("address"),
      address,
      "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(cfg.mapQuery || address),
    ]);

    box.replaceChildren();
    if (!rows.length) {
      const p = document.createElement("p");
      p.textContent = t("contactMissing");
      box.append(p);
      return;
    }
    rows.forEach(([label, value, href]) => {
      const item = document.createElement("a");
      item.className = "contact-item";
      item.href = href;
      item.target = "_blank";
      item.rel = "noopener";
      const l = document.createElement("span"); l.textContent = label;
      const v = document.createElement("strong"); v.textContent = value;
      item.append(l, v);
      box.append(item);
    });
  }

  const pagePhoto = document.body.dataset.titleKey === "feedTitle"
    ? cfg.feedPhoto
    : document.body.dataset.titleKey === "truckTitle" ? cfg.truckPhoto : "";
  if (pagePhoto) {
    document.body.style.setProperty("--page-background", `url("${new URL(pagePhoto, document.baseURI).href}")`);
    document.body.classList.add("image-page");
  }

  /* ---------- language ---------- */
  document.addEventListener("languagechange:mota", renderContacts);
  $$("[data-lang]").forEach((b) => b.addEventListener("click", () => window.MotaI18n.set(b.dataset.lang)));
  window.MotaI18n.apply();

  /* ---------- card photos from config.js ---------- */
  [["feed", cfg.feedPhoto], ["truck", cfg.truckPhoto]].forEach(([name, src]) => {
    const scene = $(`[data-scene="${name}"]`);
    if (!scene || !src) return;
    const img = new Image();
    img.alt = "";
    img.className = "layer photo";
    img.onload = () => scene.replaceChildren(img); // a bad link keeps the placeholder
    img.src = src;
  });

  /* ---------- mobile menu ---------- */
  const menuBtn = $("#menu-btn");
  const nav = $("#site-nav");
  function closeMenu() { nav?.classList.remove("open"); menuBtn?.setAttribute("aria-expanded", "false"); }
  menuBtn?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  nav?.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- opening animation ---------- */
  const intro = $("#intro");
  let introTimer;
  function endIntro() {
    clearTimeout(introTimer);
    if (!root.classList.contains("intro-on")) return;
    root.classList.remove("intro-on");
    root.classList.add("intro-done"); // starts the 3D entrance
    try { sessionStorage.setItem("mota-intro", "1"); } catch (e) { /* storage blocked */ }
  }
  if (root.classList.contains("intro-on")) {
    introTimer = setTimeout(endIntro, 1700);
    intro?.addEventListener("click", endIntro);
    document.addEventListener("keydown", endIntro, { once: true });
  }

  /* ---------- 3D tilt and layer parallax ---------- */
  $$(".card").forEach((card) => {
    const reset = () => ["--rx", "--ry", "--px", "--py"].forEach((p) => card.style.removeProperty(p));
    card.addEventListener("pointermove", (e) => {
      if (reduced.matches || !finePointer.matches || card.classList.contains("zooming")) return;
      // measure the un-tilted wrapper so the numbers stay steady
      const r = card.parentElement.getBoundingClientRect();
      const x = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
      const y = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
      card.style.setProperty("--rx", (-y * 9).toFixed(2) + "deg");
      card.style.setProperty("--ry", (x * 11).toFixed(2) + "deg");
      card.style.setProperty("--px", x.toFixed(3));
      card.style.setProperty("--py", y.toFixed(3));
    });
    card.addEventListener("pointerleave", reset);

    /* ---------- click: zoom forward, then open the page ---------- */
    card.addEventListener("click", (e) => {
      // let Ctrl/Shift/middle clicks open a new tab as usual
      if (reduced.matches || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (document.body.classList.contains("leaving")) return;
      reset();
      const r = card.getBoundingClientRect();
      card.style.setProperty("--zx", window.innerWidth / 2 - (r.left + r.width / 2) + "px");
      card.style.setProperty("--zy", window.innerHeight / 2 - (r.top + r.height / 2) + "px");
      card.classList.add("zooming");
      card.parentElement.classList.add("front");
      document.body.classList.add("leaving");
      setTimeout(() => { window.location.href = card.href; }, 520);
    });
  });

  // When the visitor presses Back, undo the zoom.
  window.addEventListener("pageshow", () => {
    document.body.classList.remove("leaving");
    $$(".card").forEach((c) => { c.classList.remove("zooming"); c.parentElement.classList.remove("front"); });
  });

  /* ---------- scroll reveals ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduced.matches) {
    root.classList.add("can-reveal");
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("seen"); io.unobserve(en.target); }
    }), { threshold: 0.15 });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- background: drifting grain, shifts with scroll ---------- */
  const canvas = $("#grain");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let w, h, grains = [], frame = 0;
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      grains = Array.from({ length: Math.min(60, Math.round(w / 22)) }, () => ({
        x: Math.random() * w, y: Math.random() * h, z: 0.3 + Math.random() * 0.7, a: Math.random() * Math.PI,
      }));
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      grains.forEach((g) => {
        const y = (((g.y - window.scrollY * g.z * 0.25) % h) + h) % h;
        ctx.beginPath();
        ctx.ellipse(g.x, y, 6 * g.z, 2.6 * g.z, g.a, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(227,178,60,${0.15 + g.z * 0.35})`;
        ctx.fill();
      });
    }
    function tick() {
      grains.forEach((g) => { g.y -= g.z * 0.25; g.a += 0.004; });
      draw();
      frame = requestAnimationFrame(tick);
    }
    function run() {
      cancelAnimationFrame(frame);
      if (!reduced.matches && !document.hidden) tick(); else draw();
    }
    size(); run();
    window.addEventListener("resize", () => { size(); run(); });
    document.addEventListener("visibilitychange", run);
    reduced.addEventListener?.("change", run);
  }
})();
