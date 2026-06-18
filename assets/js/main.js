/* =========================================================================
   ECO CURAGE URGENCE — main.js (vanilla, sans dépendance)
   Menu mobile · header scroll · sticky call-bar · scroll-reveal ·
   parallax hero · compteurs · micro-interactions ·
   EFFET SIGNATURE : feuilles/brins organiques qui flottent (eco doux)
   ========================================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------------------------------------------- MENU MOBILE */
  var toggle = $(".nav-toggle");
  var menu = $("#mobile-menu");
  if (toggle && menu) {
    var closeMenu = function () {
      toggle.setAttribute("aria-expanded", "false");
      menu.classList.remove("open");
      document.body.style.overflow = "";
    };
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      menu.classList.toggle("open", !open);
      document.body.style.overflow = !open ? "hidden" : "";
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) { closeMenu(); toggle.focus(); }
    });
  }

  /* ---------------------------------------- HEADER SCROLLED + CALL BAR */
  var header = $(".site-header");
  var callBar = $(".call-bar");
  var lastY = 0, ticking = false;
  function onScroll() {
    var y = window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 12);
    if (callBar) callBar.classList.toggle("show", y > 480);
    lastY = y;
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ------------------------------------------------ SCROLL REVEAL */
  var revealEls = $$(".reveal, .reveal-stagger, .grow-line");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in-view", "visible");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view", "visible"); });
  }

  /* ------------------------------------------------ COMPTEURS ANIMÉS */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var dec = (el.getAttribute("data-decimals") || "0") | 0;
    var dur = 1500;
    if (reduceMotion) { el.textContent = target.toFixed(dec); return; }
    var start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(dec);
    }
    requestAnimationFrame(tick);
  }
  var counters = $$("[data-count]");
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { cio.observe(el); });
    } else {
      counters.forEach(animateCount);
    }
  }

  /* ------------------------------------------------ PARALLAX HERO */
  var heroMedia = $(".hero__media");
  if (heroMedia && !reduceMotion) {
    var pTicking = false;
    function parallax() {
      var y = window.pageYOffset;
      if (y < window.innerHeight) {
        heroMedia.style.transform = "translate3d(0," + (y * 0.18).toFixed(1) + "px,0) scale(1.02)";
      }
      pTicking = false;
    }
    window.addEventListener("scroll", function () {
      if (!pTicking) { requestAnimationFrame(parallax); pTicking = true; }
    }, { passive: true });
  }

  /* ============================================================
     EFFET SIGNATURE — feuilles / brins organiques qui flottent
     (eco doux : motifs organiques en mouvement léger, accents lime)
     Canvas léger, rAF, désactivé si reduced-motion.
     ============================================================ */
  var field = $(".leaf-field");
  if (field && !reduceMotion && window.requestAnimationFrame) {
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
    field.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var W, H, DPR = Math.min(window.devicePixelRatio || 1, 2);
    var colors = ["#B7E04B", "#7fc59c", "#d8f08c", "#3E9B6D"];
    var leaves = [];
    var COUNT = 18;

    function resize() {
      W = field.offsetWidth; H = field.offsetHeight;
      canvas.width = W * DPR; canvas.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }

    function spawn() {
      return {
        x: rnd(0, W), y: rnd(0, H),
        size: rnd(7, 18),
        speed: rnd(0.15, 0.55),
        drift: rnd(-0.35, 0.35),
        rot: rnd(0, Math.PI * 2),
        vr: rnd(-0.012, 0.012),
        sway: rnd(0.4, 1.2),
        phase: rnd(0, Math.PI * 2),
        alpha: rnd(0.12, 0.4),
        color: colors[(Math.random() * colors.length) | 0]
      };
    }
    function init() {
      resize();
      leaves = [];
      for (var i = 0; i < COUNT; i++) leaves.push(spawn());
    }

    function drawLeaf(l) {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.globalAlpha = l.alpha;
      ctx.fillStyle = l.color;
      ctx.beginPath();
      // forme de feuille simple (deux courbes)
      ctx.moveTo(0, -l.size);
      ctx.quadraticCurveTo(l.size * 0.8, 0, 0, l.size);
      ctx.quadraticCurveTo(-l.size * 0.8, 0, 0, -l.size);
      ctx.fill();
      // nervure
      ctx.globalAlpha = l.alpha * 0.5;
      ctx.strokeStyle = "#173D2C";
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, -l.size * 0.85);
      ctx.lineTo(0, l.size * 0.85);
      ctx.stroke();
      ctx.restore();
    }

    var t = 0, raf;
    function frame() {
      ctx.clearRect(0, 0, W, H);
      t += 0.01;
      for (var i = 0; i < leaves.length; i++) {
        var l = leaves[i];
        l.y += l.speed;
        l.x += l.drift + Math.sin(t + l.phase) * l.sway * 0.4;
        l.rot += l.vr;
        if (l.y - l.size > H) { l.y = -l.size; l.x = rnd(0, W); }
        if (l.x < -30) l.x = W + 20;
        if (l.x > W + 30) l.x = -20;
        drawLeaf(l);
      }
      raf = requestAnimationFrame(frame);
    }

    var ready = false;
    function start() { if (!ready) { ready = true; init(); frame(); } }
    // démarre quand le hero est visible / au load
    if ("IntersectionObserver" in window) {
      var fio = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { start(); }
        else if (raf) { cancelAnimationFrame(raf); raf = null; ready = false; }
        if (e[0].isIntersecting) { /* keep */ }
      }, { threshold: 0.02 });
      fio.observe(field);
    } else { start(); }
    window.addEventListener("resize", function () { if (ready) resize(); });
    // restart si quitté/revenu via IO simple :
    setTimeout(start, 300);
  }

  /* ------------------------------------------------ ANNÉE DYNAMIQUE */
  $$("[data-year]").forEach(function (el) { el.textContent = "2026"; });

  /* ------------------------------------------ POINTER GLOW micro-inter */
  if (!reduceMotion) {
    $$(".card, .step").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (e.clientX - r.left) + "px");
        el.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }
})();
