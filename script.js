// @ts-nocheck
(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const header = $("#header");
  const navToggle = $("#navToggle");
  const navMenu = $("#navMenu");
  const navLinks = $$(".nav-link");
  const progress = $("#progress");
  const toTop = $("#toTop");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile navigation ---------- */
  function setMenu(open) {
    navMenu.classList.toggle("open", open);
    navToggle.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    document.body.style.overflow = open ? "hidden" : "";
  }

  navToggle.addEventListener("click", () => setMenu(!navMenu.classList.contains("open")));
  navLinks.forEach((l) => l.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => {
    if (navMenu.classList.contains("open") && !navMenu.contains(e.target) && !navToggle.contains(e.target)) {
      setMenu(false);
    }
  });
  window.addEventListener("resize", () => { if (window.innerWidth > 768) setMenu(false); });

  /* ---------- Smooth scroll (fallback untuk browser lama) ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top: id === "#home" ? 0 : top, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ---------- Scroll: header, progress bar, back-to-top ---------- */
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("scrolled", y > 20);
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    toTop.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- Active nav link ---------- */
  const sections = $$("main section[id]");
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id));
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal on scroll + skill bars + counters ---------- */
  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10) || 0;
    const duration = 1400;
    const start = performance.now();
    (function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }

  function onReveal(el) {
    el.classList.add("visible");
    $$(".skill", el).forEach((s) => {
      const bar = $("i", s);
      if (bar) bar.style.width = s.dataset.level + "%";
    });
    $$("[data-count]", el).forEach(animateCount);
  }

  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            onReveal(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el, i) => {
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      io.observe(el);
    });
  } else {
    revealEls.forEach(onReveal);
  }

  /* ---------- Typing effect ---------- */
  const typed = $("#typed");
  const roles = ["Aspiring Software Engineer", "Web Developer", "Mahasiswa PTIK", "Lulusan RPL"];
  if (reduceMotion) {
    typed.textContent = roles[0];
  } else {
    let r = 0, c = 0, deleting = false;
    (function type() {
      const word = roles[r];
      typed.textContent = word.slice(0, c);
      let delay = deleting ? 40 : 85;
      if (!deleting && c === word.length) { deleting = true; delay = 1600; }
      else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
      c += deleting ? -1 : 1;
      setTimeout(type, delay);
    })();
  }

  /* ---------- Project filter ---------- */
  const filters = $$(".filter");
  const projects = $$(".project");
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      projects.forEach((p) => {
        const show = f === "all" || p.dataset.category === f;
        p.classList.toggle("hide", !show);
        if (show) p.classList.add("visible");
      });
    });
  });

  /* ---------- Placeholder links (Live Demo belum tersedia) ---------- */
  $$("[data-placeholder]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      showToast("Link demo belum tersedia. Ganti href di index.html.");
    });
  });

  /* ---------- Toast sederhana ---------- */
  function showToast(msg) {
    let t = $("#toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.setAttribute("role", "status");
      t.style.cssText =
        "position:fixed;left:50%;bottom:28px;transform:translateX(-50%) translateY(20px);" +
        "background:#23262c;color:#e8eaed;border:1px solid #2f7bff;padding:12px 20px;" +
        "border-radius:999px;font-size:.88rem;z-index:300;opacity:0;" +
        "transition:opacity .3s,transform .3s;max-width:90vw;text-align:center;";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(() => { t.style.opacity = "1"; t.style.transform = "translateX(-50%)"; });
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => {
      t.style.opacity = "0";
      t.style.transform = "translateX(-50%) translateY(20px)";
    }, 2600);
  }

  /* ---------- Contact form (validasi + mailto) ---------- */
  const form = $("#contactForm");
  const note = $("#formNote");
  const EMAIL_TUJUAN = "muhammadfadhlikesunian@gmail.com"; // ganti dengan email asli

  function setError(name, msg) {
    const input = form.elements[name];
    const err = $('.error[data-for="' + name + '"]', form);
    input.closest(".field").classList.toggle("invalid", Boolean(msg));
    err.textContent = msg || "";
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();
    let ok = true;

    setError("name", ""); setError("email", ""); setError("message", "");
    if (name.length < 2) { setError("name", "Nama minimal 2 karakter."); ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("email", "Format email tidak valid."); ok = false; }
    if (message.length < 10) { setError("message", "Pesan minimal 10 karakter."); ok = false; }
    if (!ok) { note.textContent = ""; return; }

    const subject = encodeURIComponent("Pesan dari Portfolio: " + name);
    const body = encodeURIComponent("Nama: " + name + "\nEmail: " + email + "\n\n" + message);
    window.location.href = "mailto:" + EMAIL_TUJUAN + "?subject=" + subject + "&body=" + body;

    note.textContent = "Membuka aplikasi email kamu...";
    form.reset();
  });

  ["name", "email", "message"].forEach((n) => {
    form.elements[n].addEventListener("input", () => setError(n, ""));
  });

  /* ---------- Footer year ---------- */
  $("#year").textContent = new Date().getFullYear();
})();
// ===== RADIAL MENU =====
(function () {
  const radial = document.getElementById("radial");
  const btn = document.getElementById("radialBtn");
  const overlay = document.getElementById("radialOverlay");
  const items = Array.from(radial.querySelectorAll("a"));

  function setRadial(open) {
    radial.classList.toggle("open", open);
    overlay.classList.toggle("show", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  }

  btn.addEventListener("click", () => setRadial(!radial.classList.contains("open")));
  overlay.addEventListener("click", () => setRadial(false));
  items.forEach((a) => a.addEventListener("click", () => setRadial(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setRadial(false); });

  // tandai section yang sedang dilihat
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            items.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));
  }
})();
// ===== LOADING SCREEN =====
(function () {
  var loader = document.getElementById("loader");
  var bar = document.getElementById("loaderBar");
  var pct = document.getElementById("loaderPct");
  if (!loader) return;

  document.body.style.overflow = "hidden";
  var start = Date.now();
  var MIN = 2700;            // lama minimal loading (ms)
  var loaded = document.readyState === "complete";

  window.addEventListener("load", function () { loaded = true; });
  setTimeout(function () { loaded = true; }, 5000); // pengaman

  function finish() {
    loader.classList.add("done");
    document.body.style.overflow = "";
    setTimeout(function () { loader.remove(); }, 700);
  }

  function tick() {
    var target = Math.min(((Date.now() - start) / MIN) * 100, 100);
    if (!loaded) target = Math.min(target, 90);
    bar.style.width = target + "%";
    pct.textContent = Math.round(target) + "%";
    if (target >= 100) { setTimeout(finish, 250); }
    else { requestAnimationFrame(tick); }
  }
  tick();
})();