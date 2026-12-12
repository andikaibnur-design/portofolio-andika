/**
 * script.js
 * Interaksi untuk website portofolio.
 * Setiap fitur dibuat sebagai fungsi terpisah, lalu dijalankan dari init().
 */
(function () {
  "use strict";

  /* ---------- Konfigurasi ---------- */
  const TYPING_WORDS = ["Web Developer", "Front-end Developer", "UI Designer"];
  const TYPING_SPEED = { type: 90, erase: 45, pause: 1600 };
  const MIN_LENGTH = { nama: 2, pesan: 10 };
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* ---------- Helper ---------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Menu navigasi (mobile) ---------- */
  function initMobileMenu() {
    const burger = $("#burger");
    const menu = $("#menu");

    const setOpen = (isOpen) => {
      menu.classList.toggle("open", isOpen);
      burger.setAttribute("aria-expanded", String(isOpen));
      burger.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
    };

    burger.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });
  }

  /* ---------- 2. Menu aktif mengikuti scroll ---------- */
  function initScrollSpy() {
    const links = $$("#menu a");
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry) => {
            links.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
            });
          });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    links
      .map((link) => $(link.getAttribute("href")))
      .filter(Boolean)
      .forEach((section) => observer.observe(section));
  }

  /* ---------- 3. Teks mengetik di beranda ---------- */
  function initTypingEffect() {
    const target = $("#typed");
    if (!target || prefersReducedMotion) return;

    let wordIndex = 0;
    let charCount = 0;
    let isErasing = false;

    const tick = () => {
      const word = TYPING_WORDS[wordIndex];
      target.textContent = word.slice(0, charCount);

      if (!isErasing && charCount === word.length) {
        isErasing = true;
        setTimeout(tick, TYPING_SPEED.pause);
        return;
      }
      if (isErasing && charCount === 0) {
        isErasing = false;
        wordIndex = (wordIndex + 1) % TYPING_WORDS.length;
      }

      charCount += isErasing ? -1 : 1;
      setTimeout(tick, isErasing ? TYPING_SPEED.erase : TYPING_SPEED.type);
    };

    tick();
  }

  /* ---------- 4. Bar kemampuan terisi saat terlihat ---------- */
  function initSkillBars() {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.style.width = `${entry.target.dataset.w}%`;
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );

    $$(".bar i").forEach((bar) => observer.observe(bar));
  }

  /* ---------- 5. Validasi formulir kontak ---------- */
  const validators = {
    nama: (value) =>
      value.trim().length >= MIN_LENGTH.nama ? "" : `Nama minimal ${MIN_LENGTH.nama} karakter.`,
    email: (value) =>
      EMAIL_PATTERN.test(value) ? "" : "Masukkan alamat email yang valid.",
    pesan: (value) =>
      value.trim().length >= MIN_LENGTH.pesan ? "" : `Pesan minimal ${MIN_LENGTH.pesan} karakter.`,
  };

  function initContactForm() {
    const form = $("#form");
    const status = $("#status");
    const fields = Object.keys(validators);

    const validateField = (id) => {
      const input = document.getElementById(id);
      const message = validators[id](input.value);
      $(`[data-for="${id}"]`, form).textContent = message;
      input.classList.toggle("bad", Boolean(message));
      return !message;
    };

    const showStatus = (text) => {
      status.textContent = text;
      status.classList.add("show");
    };

    fields.forEach((id) => {
      document.getElementById(id).addEventListener("blur", () => validateField(id));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const isValid = fields.map(validateField).every(Boolean);

      if (isValid) {
        showStatus("Terima kasih, pesan Anda sudah diterima. Saya akan segera membalas.");
        form.reset();
      } else {
        showStatus("Periksa kembali kolom yang ditandai.");
      }
    });
  }

  /* ---------- 6. Tahun di footer ---------- */
  function initFooterYear() {
    $("#year").textContent = new Date().getFullYear();
  }

  /* ---------- Jalankan semua fitur ---------- */
  function init() {
    initMobileMenu();
    initScrollSpy();
    initTypingEffect();
    initSkillBars();
    initContactForm();
    initFooterYear();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
