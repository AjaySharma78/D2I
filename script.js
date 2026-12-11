document.documentElement.classList.add("js");
const root = document.documentElement;
const themeButton = document.querySelector(".theme-toggle");
const menuButton = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function setTheme(theme) {
  root.dataset.theme = theme;
  const isDark = theme === "dark";
  themeButton.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  themeButton.setAttribute("title", `Switch to ${isDark ? "light" : "dark"} theme`);
  themeMeta.setAttribute("content", isDark ? "#0a0a0a" : "#ffffff");
}

const savedTheme = localStorage.getItem("dti-theme");
if (savedTheme === "light" || savedTheme === "dark") {
  setTheme(savedTheme);
}

themeButton.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(nextTheme);
  localStorage.setItem("dti-theme", nextTheme);
});

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
  primaryNav.classList.toggle("is-open", !isOpen);
});

/* ---------- Nav dropdowns (Resources / Industries) ---------- */
const navDrops = [...document.querySelectorAll(".nav-drop")];
function closeDrops(except) {
  navDrops.forEach((drop) => {
    if (drop === except) return;
    drop.classList.remove("is-open");
    drop.querySelector(".nav-drop-btn").setAttribute("aria-expanded", "false");
  });
}
navDrops.forEach((drop) => {
  const btn = drop.querySelector(".nav-drop-btn");
  const hoverable = window.matchMedia("(hover: hover) and (min-width: 761px)");
  btn.addEventListener("click", () => {
    const open = !drop.classList.contains("is-open");
    closeDrops(drop);
    drop.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
  });
  drop.addEventListener("mouseenter", () => { if (hoverable.matches) { closeDrops(drop); drop.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); } });
  drop.addEventListener("mouseleave", () => { if (hoverable.matches) { drop.classList.remove("is-open"); btn.setAttribute("aria-expanded", "false"); } });
});
document.addEventListener("click", (event) => { if (!event.target.closest(".nav-drop")) closeDrops(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeDrops(); });

/* ---------- Header: hide on scroll down, reveal on scroll up (like datatoinsights.ai) ---------- */
(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    const menuOpen = primaryNav.classList.contains("is-open") || header.querySelector(".nav-drop.is-open");
    header.classList.toggle("is-scrolled", y > 8);
    if (!menuOpen && y > lastY && y > 120) header.classList.add("is-hidden");
    else if (y < lastY - 2 || y <= 120) header.classList.remove("is-hidden");
    lastY = y;
  }, { passive: true });
})();

primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    closeDrops();
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
    primaryNav.classList.remove("is-open");
  }
});

/* ---------- Promo video: loops muted; the only control is sound on/off ---------- */
const promoVideo = document.querySelector(".promo-player");
const promoSound = document.querySelector(".promo-sound");
const promoSoundLabel = promoSound?.querySelector(".promo-sound-label");

if (promoVideo && promoSound) {
  promoVideo.muted = true;

  promoSound.addEventListener("click", () => {
    const unmute = promoVideo.muted;
    promoVideo.muted = !unmute;
    promoSound.setAttribute("aria-pressed", String(unmute));
    promoSound.setAttribute("aria-label", unmute ? "Mute video" : "Unmute video");
    promoSoundLabel.textContent = unmute ? "Sound on" : "Sound off";
    if (promoVideo.paused) {
      promoVideo.play().catch(() => {});
    }
  });

  // No pause control for users, but don't burn bandwidth/CPU while it's off screen.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        promoVideo.play().catch(() => {});
      } else {
        promoVideo.pause();
      }
    }, { threshold: 0.15 }).observe(promoVideo);
  }

  // Block the browser's right-click / double-click media controls.
  promoVideo.addEventListener("contextmenu", (event) => event.preventDefault());
}

/* ---------- Testimonials: endless right-to-left train, centre card in focus ---------- */
const marquee = document.querySelector(".t-marquee");
const track = marquee?.querySelector(".t-track");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (marquee && track) {
  const originals = Array.from(track.children);
  let cards = originals;
  let setWidth = 0;
  let offset = 0;
  let lastTime = 0;
  let paused = false;
  let visible = true;
  const speed = 55; // px per second

  function measure() {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    setWidth = originals.reduce((total, card) => total + card.offsetWidth + gap, 0);
  }

  function fillTrack() {
    // Repeat the set until it can cover the viewport plus one full set, so the loop never shows a gap.
    track.querySelectorAll("[data-clone]").forEach((clone) => clone.remove());
    measure();
    const copies = Math.max(1, Math.ceil((marquee.clientWidth + setWidth) / setWidth));
    for (let i = 0; i < copies; i += 1) {
      originals.forEach((card) => {
        const clone = card.cloneNode(true);
        clone.dataset.clone = "";
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
      });
    }
    cards = Array.from(track.children);
  }

  function updateFocus() {
    const center = marquee.clientWidth / 2;
    const reach = (originals[0]?.offsetWidth || 400) * 1.15;
    cards.forEach((card) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2 - offset;
      const focus = Math.max(0, 1 - Math.abs(cardCenter - center) / reach);
      card.style.setProperty("--focus", focus.toFixed(3));
    });
  }

  function tick(time) {
    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.1) : 0;
    lastTime = time;
    if (!paused && visible && setWidth) {
      offset = (offset + speed * dt) % setWidth;
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      updateFocus();
    }
    requestAnimationFrame(tick);
  }

  if (reduceMotion.matches) {
    // Still list, scrollable by hand; highlight follows the scroll position.
    marquee.addEventListener("scroll", () => { offset = marquee.scrollLeft; updateFocus(); }, { passive: true });
    updateFocus();
  } else {
    fillTrack();
    updateFocus();
    marquee.addEventListener("mouseenter", () => { paused = true; });
    marquee.addEventListener("mouseleave", () => { paused = false; });
    marquee.addEventListener("focusin", () => { paused = true; });
    marquee.addEventListener("focusout", () => { paused = false; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(marquee);
    }
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { fillTrack(); offset %= setWidth; updateFocus(); }, 150);
    });
    document.fonts?.ready.then(() => { measure(); updateFocus(); });
    requestAnimationFrame(tick);
  }
}

/* ---------- Fade-up reveal on scroll ---------- */
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion.matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-in"));
}



/* ---------- Hero fills exactly one screen: shrink the card on short viewports so all of it shows ---------- */
const siteHeader = document.querySelector(".site-header");
const landingHero = document.querySelector(".landing-hero");
const landingCard = document.querySelector(".landing-card");

function fitHero() {
  if (!landingHero || !landingCard) {
    return;
  }
  const headerHeight = siteHeader ? siteHeader.offsetHeight : 0;
  root.style.setProperty("--header-h", `${headerHeight}px`);
  landingCard.style.zoom = "";
  if (window.innerWidth <= 1080) {
    return; // stacked layout on tablets/phones scrolls normally
  }
  const heroStyles = getComputedStyle(landingHero);
  const available = window.innerHeight - headerHeight - parseFloat(heroStyles.paddingTop) - parseFloat(heroStyles.paddingBottom);
  const natural = landingCard.offsetHeight;
  const scale = Math.min(1, available / natural);
  if (scale < 1) {
    landingCard.style.zoom = scale.toFixed(4);
  }
}

fitHero();
window.addEventListener("resize", fitHero);
window.addEventListener("load", fitHero);
document.fonts?.ready.then(fitHero);

// Integrations: logos travel around the ring and pass through the pill under the brand mark
(() => {
  const ring = document.querySelector(".int-ring");
  if (!ring) return;
  const line = ring.querySelector(".int-ring-line");
  const logos = [...ring.querySelectorAll(".ring-logo")];
  const count = logos.length;
  if (!count) return;
  // the logos run along the visible arc only and wrap round, so all of them are always on screen
  const ARC = 3.84;
  const step = ARC / count;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 760px)");
  const HOLD = 1400, MOVE = 1000;
  let geo = null, offset = 0, from = 0, to = 0, moveStart = 0, nextAt = 0, visible = true, raf = 0;

  const measure = () => {
    const box = ring.getBoundingClientRect();
    const c = line.getBoundingClientRect();
    geo = { cx: c.left - box.left + c.width / 2, cy: c.top - box.top + c.height / 2, r: c.width / 2 };
  };
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const place = () => {
    if (!geo) measure();
    logos.forEach((el, i) => {
      let a = i * step + offset;
      a = ((((a + ARC / 2) % ARC) + ARC) % ARC) - ARC / 2;
      const d = Math.abs(a);
      const x = geo.cx + geo.r * Math.sin(a);
      const y = geo.cy + geo.r * Math.cos(a);
      const s = 0.8 + 0.45 * Math.exp(-((d / 0.42) ** 2)) - 0.1 * (d / (ARC / 2)) ** 2;
      const o = Math.min(1, Math.max(0, (ARC / 2 - d) / 0.42));
      el.style.transform = `translate(${(x - 35).toFixed(1)}px, ${(y - 35).toFixed(1)}px) scale(${s.toFixed(3)})`;
      el.style.opacity = o.toFixed(3);
      el.classList.toggle("is-active", d < step * 0.3);
      el.classList.toggle("is-near", d >= step * 0.3 && d < step * 1.3);
      el.style.zIndex = String(100 - Math.round(d * 10));
    });
  };
  const tick = (now) => {
    raf = 0;
    if (!visible || mobile.matches) return;
    if (!moveStart && now >= nextAt) { moveStart = now; from = offset; to = offset + step; }
    if (moveStart) {
      const t = Math.min(1, (now - moveStart) / MOVE);
      offset = from + (to - from) * ease(t);
      if (t >= 1) { moveStart = 0; nextAt = now + HOLD; offset = to % ARC; }
      place();
    }
    raf = requestAnimationFrame(tick);
  };
  const start = () => {
    if (raf || reduce.matches || mobile.matches || !visible) return;
    nextAt = performance.now() + HOLD;
    raf = requestAnimationFrame(tick);
  };
  const refresh = () => {
    if (mobile.matches) { logos.forEach((el) => { el.style.transform = ""; el.style.opacity = ""; }); return; }
    measure(); place(); start();
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: "100px" }).observe(ring);
  window.addEventListener("resize", refresh);
  mobile.addEventListener?.("change", refresh);
  refresh();
})();

/* ---------- Hero: "Ask DataToInsights" demo loop ---------- */
(() => {
  const demo = document.querySelector(".dti-demo");
  if (!demo) return;
  const typed = demo.querySelector(".demo-typed");
  const steps = [...demo.querySelectorAll(".demo-step")];
  const counts = [...demo.querySelectorAll(".demo-count")];
  const question = "Why did revenue dip in March?";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timers = [], visible = true, running = false;

  const fmt = (el, v) => {
    const dec = +el.dataset.dec || 0;
    const sign = v < 0 ? "−" : (el.dataset.prefix || "");
    el.textContent = `${sign}${Math.abs(v).toFixed(dec)}${el.dataset.suffix || ""}`;
  };
  const countUp = (els, ms = 900) => {
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - t, 3);
      els.forEach((el) => fmt(el, parseFloat(el.dataset.to) * e));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const setStep = (n) => { demo.dataset.step = String(n); };
  const finalState = () => {
    typed.textContent = question;
    steps.forEach((s) => s.classList.add("is-on", "is-done"));
    counts.forEach((el) => fmt(el, parseFloat(el.dataset.to)));
    setStep(5);
  };
  const reset = () => {
    timers.forEach(clearTimeout); timers = [];
    typed.textContent = "";
    steps.forEach((s) => s.classList.remove("is-on", "is-done"));
    counts.forEach((el) => fmt(el, 0));
    setStep(0);
  };
  const run = () => {
    if (!visible) { running = false; return; }
    running = true;
    reset();
    [...question].forEach((ch, i) => at(300 + i * 38, () => { typed.textContent += ch; }));
    const qEnd = 300 + question.length * 38 + 250;
    const quality = demo.querySelector(".demo-quality .demo-count");
    at(qEnd, () => { setStep(1); steps[0].classList.add("is-on"); });
    at(qEnd + 900, () => { steps[0].classList.add("is-done"); setStep(2); steps[1].classList.add("is-on"); countUp([quality]); });
    at(qEnd + 1800, () => { steps[1].classList.add("is-done"); setStep(3); steps[2].classList.add("is-on"); });
    at(qEnd + 2700, () => { steps[2].classList.add("is-done"); setStep(4); countUp(counts.filter((c) => c !== quality)); });
    at(qEnd + 3700, () => setStep(5));
    at(qEnd + 7600, () => demo.classList.add("is-resetting"));
    at(qEnd + 8000, () => { demo.classList.remove("is-resetting"); run(); });
  };

  if (reduce) { finalState(); return; }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !running) run();
  }, { threshold: 0.15 }).observe(demo);
})();

/* ---------- Features: start each section's animation while it is on screen ---------- */
(() => {
  const sections = [...document.querySelectorAll(".fx[data-fx]")];
  if (!sections.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CYCLE = 10000;
  const fmt = (el, v) => {
    const dec = +el.dataset.dec || 0;
    const num = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    el.textContent = `${el.dataset.prefix || ""}${num}${el.dataset.suffix || ""}`;
  };
  const final = (sec) => sec.querySelectorAll("[data-count]").forEach((el) => fmt(el, parseFloat(el.dataset.to)));
  const countUp = (el) => {
    const to = parseFloat(el.dataset.to), t0 = performance.now(), ms = 1100;
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      fmt(el, to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const state = new Map();
  const cycle = (sec) => {
    const timers = [];
    sec.querySelectorAll("[data-count]").forEach((el) => {
      fmt(el, 0);
      timers.push(setTimeout(() => countUp(el), +el.dataset.delay || 0));
    });
    state.get(sec).timers = timers;
  };
  const start = (sec) => {
    if (state.has(sec)) return;
    sec.classList.add("is-live");
    state.set(sec, { timers: [] });
    cycle(sec);
    state.get(sec).iv = setInterval(() => cycle(sec), CYCLE);
  };
  const stop = (sec) => {
    const s = state.get(sec);
    if (!s) return;
    clearInterval(s.iv);
    s.timers.forEach(clearTimeout);
    state.delete(sec);
    sec.classList.remove("is-live");
    final(sec);
  };
  if (reduce) { sections.forEach(final); return; }
  sections.forEach((s) => {
    s.addEventListener("fx:on", () => start(s));
    s.addEventListener("fx:off", () => stop(s));
  });
  const io = new IntersectionObserver((entries) => {
    if (document.documentElement.classList.contains("fx-pin-on")) return;
    entries.forEach((e) => (e.isIntersecting ? start(e.target) : stop(e.target)));
  }, { threshold: 0.3 });
  sections.forEach((s) => io.observe(s));
})();

/* =========================================================================
   Motion: Lenis smooth scroll, scrubbed statement, and the o11.ai-style
   features section (sticky list on the left, scenes scrolling on the right)
   ========================================================================= */
(() => {
  const g = window.gsap, ST = window.ScrollTrigger;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pad = (v) => String(v).padStart(2, "0");
  if (g && ST) g.registerPlugin(ST);

  /* ---- smooth scroll ---- */
  let lenis = null;
  if (!reduce.matches && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, anchors: { offset: -72 } });
    window.__lenis = lenis;
    if (g && ST) {
      lenis.on("scroll", ST.update);
      g.ticker.add((t) => lenis.raf(t * 1000));
      g.ticker.lagSmoothing(0);
    } else {
      const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }
  const scrollToY = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.2 }) : window.scrollTo({ top: y, behavior: "smooth" }));

  /* ---- scrubbed statement: words fill in as you scroll ---- */
  const statement = document.querySelector(".fx-statement-text");
  if (statement && g && ST && !reduce.matches) {
    const frag = document.createDocumentFragment();
    const walk = (node, cls) => {
      node.childNodes.forEach((c) => {
        if (c.nodeType === 3) {
          c.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(" ")); return; }
            const s = document.createElement("span");
            s.className = "sw" + (cls ? " " + cls : "");
            s.textContent = tok;
            frag.appendChild(s);
          });
        } else if (c.nodeType === 1) walk(c, c.className);
      });
    };
    statement.setAttribute("aria-label", statement.textContent.trim());
    walk(statement, "");
    statement.textContent = "";
    statement.appendChild(frag);
    const words = statement.querySelectorAll(".sw");
    words.forEach((w) => w.setAttribute("aria-hidden", "true"));
    g.fromTo(words, { opacity: 0.16 }, { opacity: 1, ease: "none", stagger: 0.12, scrollTrigger: { trigger: statement, start: "top 82%", end: "bottom 42%", scrub: 0.8, refreshPriority: -1 } });
  }

  /* ---- features: the scene closest to the middle of the screen is the active one ---- */
  const story = document.getElementById("fx-story");
  if (story) {
    const items = [...story.querySelectorAll(".fo-item")];
    const lis = [...story.querySelectorAll(".fo-li")];
    const texts = [...story.querySelectorAll(".fo-text")];
    const n = items.length;
    const cn = story.querySelector(".fo-cn");
    const bar = story.querySelector(".fo-bar");
    const list = story.querySelector(".fo-list");
    const wide = () => window.matchMedia("(min-width: 1024px)").matches;
    let cur = -1, raf = 0;

    // wrap each product window so it can be scaled up to fill its card
    const fits = [...story.querySelectorAll(".fx-vis")].filter((vis) => vis.querySelector(".fx-win")).map((vis) => {
      const win = vis.querySelector(".fx-win");
      const fit = document.createElement("div");
      fit.className = "fo-fit";
      win.parentNode.insertBefore(fit, win);
      fit.appendChild(win);
      return { vis, fit };
    });
    const layoutFit = () => {
      fits.forEach(({ vis, fit }) => {
        if (!wide()) { fit.style.removeProperty("--s"); return; }
        const natW = 780, natH = fit.offsetHeight || 480;
        const availW = vis.clientWidth - 60, availH = vis.clientHeight - 86;
        fit.style.setProperty("--s", clamp(Math.min(availW / natW, availH / natH), 0.7, 1.5).toFixed(3));
      });
    };
    window.addEventListener("resize", layoutFit);
    window.addEventListener("load", layoutFit);
    document.fonts?.ready.then(layoutFit);
    layoutFit();

    const setActive = (i) => {
      if (i === cur) return;
      cur = i;
      lis.forEach((li, k) => {
        const on = k === i;
        li.classList.toggle("is-on", on);
        li.querySelector(".fo-btn")?.setAttribute("aria-expanded", String(on));
      });
      items.forEach((it, k) => it.classList.toggle("is-active", k === i));
      texts.forEach((t, k) => { t.classList.toggle("is-on", k === i); t.setAttribute("aria-hidden", String(k !== i)); });
      if (list && lis[i] && list.scrollHeight > list.clientHeight + 2) list.scrollTo({ top: Math.max(0, lis[i].offsetTop - 6), behavior: "smooth" });
      if (cn) cn.textContent = pad(i + 1);
      bar?.style.setProperty("--p", ((i + 1) / n).toFixed(3));
    };
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      let best = 0, bd = Infinity;
      items.forEach((it, k) => {
        const r = it.getBoundingClientRect();
        const d = Math.abs((r.top + r.bottom) / 2 - vh * 0.5);
        if (d < bd) { bd = d; best = k; }
      });
      setActive(best);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };

    // when scrolling settles, glide the nearest scene to the middle of the screen (fills the view)
    let snapT = 0, snapping = false;
    const snap = () => {
      if (reduce.matches || !wide() || snapping) return;
      const vh = window.innerHeight, sr = story.getBoundingClientRect();
      if (sr.top > vh * 0.3 || sr.bottom < vh * 0.8) return;
      let best = null, bd = Infinity;
      items.forEach((it) => {
        const r = it.getBoundingClientRect();
        const d = (r.top + r.bottom) / 2 - vh * 0.5;
        if (Math.abs(d) < Math.abs(bd)) { bd = d; best = it; }
      });
      if (!best || Math.abs(bd) < 6) return;
      snapping = true;
      scrollToY(window.scrollY + bd);
      setTimeout(() => { snapping = false; }, 1300);
    };
    const onScrollSnap = () => { clearTimeout(snapT); snapT = setTimeout(snap, 150); };
    window.addEventListener("scroll", onScrollSnap, { passive: true });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("load", queue);
    update();

    // clicking a name (or a chip above) scrolls that scene to the middle of the screen
    const jump = (i) => {
      const r = items[i].getBoundingClientRect();
      const y = window.scrollY + (wide() ? (r.top + r.bottom) / 2 - window.innerHeight * 0.5 : r.top - 90);
      scrollToY(Math.max(0, y));
    };
    story.addEventListener("click", (e) => {
      const b = e.target.closest(".fo-btn");
      if (b) jump(+b.dataset.i);
    });
    document.querySelector(".fx-chips")?.addEventListener("click", (e) => {
      const a = e.target.closest("a[href^='#fx-']");
      if (!a) return;
      const i = items.findIndex((s) => "#" + s.id === a.getAttribute("href"));
      if (i < 0) return;
      e.preventDefault(); e.stopPropagation();
      jump(i);
    }, true);

    // pointer tilt + glare on the product windows (mouse only)
    story.querySelectorAll(".fx-vis").forEach((vis) => {
      const win = vis.querySelector(".fx-win");
      if (!win) return;
      vis.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse" || reduce.matches) return;
        const r = win.getBoundingClientRect();
        const x = clamp((e.clientX - r.left) / r.width, 0, 1);
        const y = clamp((e.clientY - r.top) / r.height, 0, 1);
        win.style.setProperty("--ry", `${((x - 0.5) * 8).toFixed(2)}deg`);
        win.style.setProperty("--rx", `${((0.5 - y) * 6).toFixed(2)}deg`);
        win.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        win.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        win.style.setProperty("--gl", "1");
      });
      vis.addEventListener("pointerleave", () => ["--rx", "--ry", "--gl"].forEach((p) => win.style.removeProperty(p)));
    });
  }

  if (g && ST) {
    window.addEventListener("load", () => ST.refresh());
    document.fonts?.ready.then(() => ST.refresh());
  }
})();


/* ---------- Demo diagram: animate only while it is on screen ---------- */
(() => {
  const sec = document.querySelector(".fl-section");
  if (!sec) return;
  const io = new IntersectionObserver(([e]) => sec.classList.toggle("is-live", e.isIntersecting), { threshold: 0.15 });
  io.observe(sec);
})();


/* ---------- Demo section: one screen. The big heading shrinks to the top while the diagram and cards rise in ---------- */
(() => {
  const g = window.gsap, ST = window.ScrollTrigger;
  const sec = document.querySelector(".fl-section");
  if (!g || !ST || !sec) return;
  g.registerPlugin(ST);
  const mm = g.matchMedia();
  mm.add("(min-width: 961px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)", () => {
    sec.classList.add("is-pin");
    const head = sec.querySelector(".fl-head"), inner = sec.querySelector(".fl-head-in");
    const h2 = sec.querySelector(".fl-head h2"), eb = sec.querySelector(".fl-eyebrow");
    const stage = sec.querySelector(".fl-stage"), cards = sec.querySelectorAll(".fl-card");
    const compact = () => Math.min(44, Math.max(30, window.innerWidth * 0.031));
    g.set([stage, cards], { autoAlpha: 0 });
    const tl = g.timeline({
      defaults: { ease: "power2.inOut" },
      scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${Math.round(window.innerHeight * 1.0)}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true, snap: { snapTo: [0, 1], duration: { min: 0.25, max: 0.6 }, delay: 0.06 } },
    });
    // start: the big heading sits in the middle of the screen
    tl.fromTo(inner, { y: () => Math.max(0, window.innerHeight * 0.5 - 110 - (head.offsetTop || 72)) }, { y: 0, duration: 0.55 }, 0);
    tl.to(h2, { fontSize: compact, duration: 0.55 }, 0);
    tl.to(eb, { fontSize: 12, marginBottom: 8, duration: 0.55 }, 0);
    tl.fromTo(stage, { autoAlpha: 0, y: 100, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }, 0.3);
    tl.fromTo(cards, { autoAlpha: 0, y: 80 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power3.out" }, 0.5);
    tl.to({}, { duration: 0.25 }, 1.0);
    return () => { sec.classList.remove("is-pin"); };
  });
  window.addEventListener("load", () => ST.refresh());
})();


/* ---------- Screenshots: feature cards cycle every 3 s; Connect zooms from picture 1 into picture 2; hero reel ---------- */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // feature cards
  const figs = [...document.querySelectorAll(".fo-shot")];
  figs.forEach((fig) => {
    const imgs = [...fig.querySelectorAll(".shot-img")];
    const dots = [...fig.querySelectorAll(".shot-dots i")];
    const zoom = fig.classList.contains("fo-shot--zoom");
    const n = zoom ? 2 : imgs.length;
    let k = 0, timer = 0;
    const show = (i) => {
      k = i;
      if (zoom) fig.classList.toggle("is-zoomed", i === 1);
      else imgs.forEach((im, j) => im.classList.toggle("is-cur", j === i));
      dots.forEach((d, j) => d.classList.toggle("is-on", j === i));
    };
    const start = () => {
      if (timer || reduce.matches) return;
      if (n > 1) timer = setInterval(() => show((k + 1) % n), 3000);
      else show(0);
    };
    const stop = () => {
      clearInterval(timer); timer = 0;
      if (!zoom && n > 1) show(0);
      else if (zoom) show(0);
      else imgs[0]?.classList.remove("is-cur");
    };
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.4 }).observe(fig);
  });

  // hero reel
  const reel = document.querySelector(".reel");
  if (reel) {
    const imgs = [...reel.querySelectorAll(".reel-img")];
    const segs = [...reel.querySelectorAll(".reel-seg i")];
    const label = reel.querySelector(".reel-label");
    const count = reel.querySelector(".reel-count");
    const n = imgs.length, STEP = 2600;
    let k = 0, timer = 0, visible = true;
    const pad = (v) => String(v).padStart(2, "0");
    const show = (i) => {
      const prev = k;
      k = i;
      imgs.forEach((im, j) => {
        im.classList.toggle("is-cur", j === i);
        im.classList.toggle("is-prev", j === prev && j !== i);
      });
      segs.forEach((s, j) => { s.classList.toggle("is-done", j < i); s.classList.toggle("is-now", false); });
      // restart the fill of the current segment
      void segs[i].offsetWidth;
      segs[i].classList.add("is-now");
      label.textContent = imgs[i].dataset.label;
      count.textContent = `${pad(i + 1)} / ${pad(n)}`;
    };
    const run = () => {
      if (timer || reduce.matches) return;
      show(k);
      timer = setInterval(() => show((k + 1) % n), STEP);
    };
    const halt = () => { clearInterval(timer); timer = 0; };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(); else halt(); }, { threshold: 0.2 }).observe(reel);
    if (reduce.matches) { segs.forEach((s) => s.classList.add("is-done")); }
  }
})();


/* ---------- Logo strip: always enough copies to fill the screen, so it never runs empty at the right ---------- */
document.querySelectorAll(".logo-marquee").forEach((mq) => {
  const track = mq?.querySelector(".logo-marquee-track");
  const groups = track ? [...track.querySelectorAll(".logo-marquee-group:not([data-clone])")] : [];
  if (!groups.length) return;
  const build = () => {
    track.querySelectorAll("[data-clone]").forEach((n) => n.remove());
    const g = groups[0].getBoundingClientRect().width;
    if (!g) return;
    const total = Math.ceil(mq.clientWidth / g) + 1;
    for (let i = groups.length; i < total + 1; i++) {
      const c = groups[groups.length - 1].cloneNode(true);
      c.setAttribute("data-clone", "");
      c.setAttribute("aria-hidden", "true");
      track.appendChild(c);
    }
    track.style.setProperty("--g", `${g}px`);
    track.style.setProperty("--dur", `${(g / 44).toFixed(2)}s`);
  };
  build();
  window.addEventListener("resize", build);
  window.addEventListener("load", build);
  if ("ResizeObserver" in window) new ResizeObserver(build).observe(groups[0]);
});


/* ---------- Shared pixel-art scroll-pinned showcase engine (Industries & Intelligence Stack) ---------- */
(() => {
  const AUTOPLAY = false;
  const AUTO_SECONDS = 5;
  const SCROLL_PER_STEP = 60;
  const SMOOTHING = 14;
  const SNAP = true;
  const JUMP_SECONDS = 1;
  const TWINKLE = 0.7;
  const WINDOW_SPEED = 1.6;
  const DETAIL = 1.5;
  const COLS = Math.round(64 * DETAIL);
  const ROWS = Math.round(36 * DETAIL);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (v) => v * v * (3 - 2 * v);
  const lerp = (a, b, k) => a + (b - a) * k;

  /* Shared synchronous grid buffer & pixel drawing helpers */
  let G;
  const F = (v) => Math.round(v * DETAIL);
  const set = (x, y, c) => { if (x >= 0 && x < COLS && y >= 0 && y < ROWS) G[y * COLS + x] = c; };
  const block = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) set(x, y, c); };
  const fill = (x, y, w, h, c) => block(F(x), F(y), F(x + w), F(y + h), c);
  const box = (x, y, w, h, c) => { fill(x, y, w, h, 0); block(F(x) + 1, F(y) + 1, F(x + w) - 1, F(y + h) - 1, c); };
  const line = (x1, y1, x2, y2, c, thick = 1) => {
    const ax = x1 * DETAIL, ay = y1 * DETAIL, bx = x2 * DETAIL, by = y2 * DETAIL;
    const n = Math.max(Math.ceil(Math.abs(bx - ax)), Math.ceil(Math.abs(by - ay)), 1);
    for (let i = 0; i <= n; i++) for (let j = 0; j < thick; j++)
      set(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n) + j, c);
  };
  const disc = (cx, cy, r, c) => {
    const x0 = Math.round(cx * DETAIL), y0 = Math.round(cy * DETAIL), R = F(r);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R + R * 0.6) set(x0 + x, y0 + y, c);
  };
  const ground = () => { fill(0, 31, COLS, 1, 0); fill(0, 32, COLS, 3, 1); };
  function lamp(t, x, y, w, h, seed) {
    const step = Math.floor(t * WINDOW_SPEED + (seed * 0.37) % 1);
    const noise = Math.abs(Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453) % 1;
    if (noise < 0.72) fill(x, y, w, h, 0);
  }
  function cloud(t, x, y, speed = 1) {
    const cx = (x + t * speed) % 76 - 8;
    fill(cx + 2, y, 5, 1, 1); fill(cx, y + 1, 10, 2, 1);
  }
  function roll(d) {
    d.a = Math.random() < d.density ? (Math.random() < 0.05 ? 0.32 : 0.07 + Math.random() * 0.08) : 0;
    return d;
  }

  const BODY = ["..kkk..", ".k111k.", ".k111k.", "..kkk..", ".k333k.", "k33333k", "k33333k", "k.333.k", ".k333k.", "..kkk.."];
  const STAND = ["..k.k..", "..k.k..", ".kk.kk."];
  const STEP = ["..k.k..", ".k...k.", "kk...kk"];
  const HATS = {
    helmet: ["..333..", ".33333.", "kkkkkkk"],
    nurse: [".kkkkk.", ".k131k.", ".k333k."],
    cap: ["..kkk..", ".kkkkk.", ".k111kk"],
    hair: [".kkkkk.", "kkkkkkk", "kk111kk"],
  };
  const PROPS = {
    case: [5, 8, ["kkkk", "k22k", "kkkk"]],
    bag: [5, 8, [".kk.", "k33k", "k33k", "kkkk"]],
    box: [3, 5, ["kkkkk", "k222k", "k222k", "kkkkk"]],
    clip: [4, 5, ["kkkk", "k11k", "k11k", "kkkk"]],
    tool: [6, 6, [".k.k", ".kkk", "..k.", "..k.", "..k."]],
  };

  function person(t, x, { hat = "hair", prop, walk = 0, speed = 0.5, flip = false } = {}) {
    const offset = walk ? (1 - Math.cos(t * speed * 2)) / 2 * walk : 0;
    const legs = walk && Math.floor(t * 5) % 2 ? STEP : STAND;
    const rows = [...BODY, ...legs];
    HATS[hat].forEach((r, i) => { rows[i] = r; });
    const left = F(x + offset), top = F(31) - rows.length;
    const paint = (art, dx, dy, halo) => art.forEach((r, j) => [...r].forEach((ch, i) => {
      if (ch === ".") return;
      const gx = left + (flip ? 6 - (dx + i) : dx + i), gy = top + dy + j;
      if (halo) {
        for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (gy + v < F(31)) set(gx + u, gy + v, -1);
      } else set(gx, gy, ch === "k" ? 0 : +ch);
    }));
    const item = prop && PROPS[prop];
    paint(rows, 0, 0, true); if (item) paint(item[2], item[0], item[1], true);
    paint(rows, 0, 0); if (item) paint(item[2], item[0], item[1]);
  }

  const rgbOf = (hex) => { const v = parseInt(hex.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const toRgb = (a) => "rgb(" + a.map(Math.round).join(",") + ")";
  const mix = (base, hex, amount) => toRgb(rgbOf(hex).map((c, i) => lerp(base[i], c, amount)));
  const getPalette = (s) => (document.documentElement.dataset.theme === "dark" ? s.darkPalette : s.lightPalette);

  const IND_SCENES = [
    { name: "Construction", color: "#6a45e0",
      lead: "Keep plans, paperwork and site updates in one place, so crews build from the latest version.",
      points: ["Find answers in drawings and specs", "Track approvals before work starts", "Turn site notes into daily reports"],
      draw(t) {
        ground();
        cloud(t, 52, 8);
        box(9, 4, 5, 27, 2);
        for (let y = 7; y < 29; y += 4) line(10, y, 12, y + 2, 0);
        box(4, 3, 44, 3, 3); fill(4, 6, 5, 3, 0);
        const drop = 15 + Math.round(Math.sin(t * 1.4) * 4);
        line(25, 6, 25, drop, 0); box(22, drop, 7, 4, 3);
        box(32, 15, 27, 17, 2);
        for (let y = 18; y < 28; y += 5) for (let x = 35; x < 56; x += 6) lamp(t, x, y, 3, 2, x * 7 + y);
        person(t, 16, { hat: "helmet", prop: "tool", walk: 6 });
        person(t, 58, { hat: "helmet", prop: "clip", flip: true });
      } },
    { name: "Healthcare", color: "#d63f86",
      lead: "Give staff more time with patients by handling the forms and follow-ups around each visit.",
      points: ["Prepare intake paperwork", "Send referrals to the right team", "Summarise records before appointments"],
      draw(t) {
        ground();
        cloud(t, 50, 5, 0.8);
        box(8, 13, 17, 19, 1); box(39, 13, 17, 19, 1); box(23, 6, 18, 26, 2);
        for (let y = 16; y < 28; y += 5) for (const x of [11, 17, 43, 49]) lamp(t, x, y, 3, 3, x * 7 + y);
        for (let y = 16; y < 24; y += 5) for (const x of [26, 31, 36]) lamp(t, x, y, 2, 3, x * 7 + y);
        const c = Math.sin(t * 4) > 0 ? 0 : 3;
        fill(31, 8, 2, 6, c); fill(29, 10, 6, 2, c);
        box(28, 25, 8, 7, 3);
        person(t, 1, { hat: "nurse", prop: "clip" });
        const van = 56 + (t * 3) % 14;
        box(van, 26, 8, 4, 1); fill(van + 3, 27, 2, 2, 3);
        fill(van + 1, 30, 2, 1, 0); fill(van + 5, 30, 2, 1, 0);
        person(t, 18, { hat: "nurse", walk: 6, speed: 0.35 });
      } },
    { name: "Finance", color: "#3b98d4",
      lead: "Close the books faster, with every figure linked back to where it came from.",
      points: ["Match transactions every day", "Explain changes in the numbers", "Draft the monthly report"],
      draw(t) {
        ground();
        cloud(t, 48, 3);
        for (let r = 0; r < 8; r++) fill(30 - r * 3, 4 + r, 4 + r * 6, 1, 2);
        disc(31.5, 8, 2, Math.sin(t * 3) > 0.5 ? 3 : 1);
        fill(7, 12, 50, 2, 0);
        for (let x = 11; x < 52; x += 9) { fill(x, 14, 5, 13, 1); fill(x + 1, 14, 1, 13, 2); }
        fill(9, 27, 46, 1, 0); fill(8, 28, 48, 2, 2); fill(6, 30, 52, 1, 0);
        [[12, 0], [30, 2.1], [48, 4.2]].forEach(([x, phase]) =>
          fill(x + 1, 19 + Math.sin(t * 1.5 + phase) * 6, 2, 2, 0));
        person(t, 1, { prop: "case", walk: 4 });
        person(t, 58, { prop: "case", flip: true });
      } },
    { name: "Legal", color: "#8cc63f",
      lead: "Review contracts against your own rules and see each suggested change with a reason.",
      points: ["Compare clauses with your standards", "Flag risky terms before signing", "Answer policy questions with sources"],
      draw(t) {
        ground();
        cloud(t, 62, 1, 0.7);
        for (let r = 0; r < 4; r++) fill(25 - r * 4, 27 + r, 14 + r * 8, 1, 3);
        fill(31, 5, 2, 22, 0); disc(31.5, 4, 2, 3);
        const tilt = Math.sin(t * 1.3) * 3;
        line(11, 8 + tilt, 52, 8 - tilt, 3, 3);
        for (const [x, y] of [[11, 9 + tilt], [52, 9 - tilt]]) {
          const b = Math.round(y);
          line(x, b, x - 7, b + 10, 0); line(x, b, x + 7, b + 10, 0);
          fill(x - 8, b + 11, 17, 1, 0); fill(x - 7, b + 12, 15, 1, 2); fill(x - 5, b + 13, 11, 1, 1);
        }
        person(t, 21, { prop: "case" });
        person(t, 38, { prop: "clip", flip: true });
      } },
    { name: "Manufacturing", color: "#5b4bd0",
      lead: "Ask questions about quality, repairs and supply, and get answers from your own factory records.",
      points: ["Trace faults through repair logs", "Draft requests to suppliers", "Watch for changes in quality"],
      draw(t) {
        ground();
        for (let s = 0; s < 3; s++) for (let i = 0; i < 12; i++) fill(10 + s * 15 + i, 11 + Math.floor(i * 0.75), 1, 19 - Math.floor(i * 0.75), 1);
        box(13, 5, 5, 15, 3); box(23, 8, 5, 12, 3);
        for (let i = 0; i < 3; i++) {
          const k = (t * 0.6 + i / 3) % 1;
          disc(16 + k * 7, 4 - k * 3, 1, 1); disc(26 + k * 7, 7 - k * 5, 1, 1);
        }
        box(9, 19, 47, 13, 2); fill(10, 28, 45, 1, 0);
        for (let i = 0; i < 6; i++) fill(12 + ((i * 7 + Math.floor(t * 5)) % 40), 24, 3, 4, 3);
        box(46, 22, 8, 10, 0);
        person(t, 1, { hat: "helmet", prop: "clip" });
        person(t, 55, { hat: "helmet", prop: "tool", walk: 4 });
      } },
    { name: "Logistics", color: "#4aa8d8",
      lead: "Spot late shipments early and keep customers informed before they need to call.",
      points: ["Sort delivery problems", "Answer order status questions", "Replan routes around delays"],
      draw(t) {
        ground();
        cloud(t, 6, 2, 2); cloud(t, 54, 5, 3);
        const b = Math.sin(t * 9) > 0.6 ? 1 : 0;
        box(7, 8 + b, 36, 19, 1);
        for (let i = 0; i < 9; i++) fill(43, 14 + i + b, Math.min(8 + i, 13), 1, 2);
        fill(45, 16 + b, 6, 4, 1); fill(43, 23 + b, 14, 4, 2); fill(43, 23 + b, 14, 1, 0);
        for (const x of [14, 24, 49]) {
          disc(x, 27, 4, 0); disc(x, 27, 2, 1);
          const a = t * 5;
          line(x - Math.cos(a) * 2, 27 - Math.sin(a) * 2, x + Math.cos(a) * 2, 27 + Math.sin(a) * 2, 0);
        }
        for (let x = -(Math.floor(t * 10) % 8); x < COLS; x += 8) fill(x, 33, 4, 1, 3);
        person(t, 0, { hat: "cap", prop: "box" });
        person(t, 58, { hat: "cap", prop: "clip", flip: true });
      } },
    { name: "Retail", color: "#e0569a",
      lead: "Help shoppers and staff with answers that match your products and your store rules.",
      points: ["Handle returns by your policy", "Write product descriptions", "Warn before items run out"],
      draw(t) {
        ground();
        cloud(t, 60, 1);
        box(11, 13, 42, 19, 1);
        box(10, 5, 44, 6, 3);
        for (let x = 14; x < 50; x += 5) fill(x, 7, 2, 2, Math.floor(t * 3 + x) % 3 ? 1 : 0);
        for (let i = 0; i < 11; i++) { fill(10 + i * 4, 11, 4, 3, i % 2 ? 1 : 3); fill(11 + i * 4, 14, 2, 1, i % 2 ? 1 : 3); }
        box(14, 18, 17, 11, 1); fill(17, 24, 4, 4, 3); fill(23, 22, 5, 6, 2);
        box(35, 18, 9, 14, 3); fill(37, 25, 1, 1, 0);
        box(46, 18, 5, 9, 2);
        person(t, 1, { prop: "bag", walk: 6 });
        person(t, 55, { prop: "bag", walk: 3, speed: 0.35, flip: true });
      } },
    { name: "Energy", color: "#72b530",
      lead: "Plan field work and share clear updates using the data your operations already collect.",
      points: ["Prepare compliance documents", "Schedule crews from work orders", "Update customers during outages"],
      draw(t) {
        ground();
        cloud(t, 8, 6, 1.4); cloud(t, 52, 3);
        box(5, 24, 12, 8, 1); for (let r = 0; r < 4; r++) fill(10 - r * 2, 20 + r, 2 + r * 4, 1, 3);
        fill(9, 27, 3, 5, 0);
        for (const [x, y, len, speed] of [[30, 11, 10, 1.6], [50, 18, 7, 2.3]]) {
          fill(x, y, 2, 31 - y, 2);
          for (let i = 0; i < 3; i++) {
            const a = t * speed + i * Math.PI * 2 / 3;
            line(x + 0.5, y, x + 0.5 + Math.cos(a) * len, y + Math.sin(a) * len, 3);
          }
          fill(x - 1, y - 1, 4, 3, 0);
        }
        person(t, 19, { hat: "helmet", prop: "tool", walk: 5 });
        person(t, 39, { hat: "helmet", prop: "clip" });
      } },
  ];

  const STACK_SCENES = [
    { name: "Understanding Layer", color: "#e65b12",
      lead: "Where it all begins. AI deeply analyzes your datasets to detect structure, meaning, and relationships — creating a unified understanding across sources.",
      points: ["Detects tables, schemas and keys automatically", "Maps relationships across scattered sources", "Builds a single catalog of your business data"],
      draw(t) {
        ground();
        /* Three stacked schema tables connected by a live scanner sweep */
        for (let col = 0; col < 3; col++) {
          const bx = 9 + col * 17;
          box(bx, 7, 13, 18, 1);
          fill(bx + 1, 8, 11, 3, col === 1 ? 3 : 2);
          for (let r = 0; r < 3; r++) fill(bx + 2, 13 + r * 4, 9, 2, (Math.floor(t * 2.4) + col + r) % 4 === 0 ? 3 : 0);
        }
        const beamY = 10 + Math.round((Math.sin(t * 2.2) * 0.5 + 0.5) * 12);
        line(7, beamY, 56, beamY, 3, 2);
        disc(31, 4, 2, Math.sin(t * 4) > 0 ? 3 : 2);
        line(15, 7, 31, 5, 0); line(31, 7, 31, 5, 0); line(48, 7, 31, 5, 0);
        person(t, 3, { prop: "clip", walk: 4 });
        person(t, 56, { prop: "case", flip: true });
      } },
    { name: "Semantic Layer", color: "#6a45e0",
      lead: "Transforms raw data into context-aware knowledge. Every column, metric, and relationship is semantically mapped, making it ready for natural-language querying and intelligent reasoning.",
      points: ["Translates raw columns into plain business terms", "Locks in consistent metric definitions company-wide", "Grounds natural-language questions in verified logic"],
      draw(t) {
        ground();
        /* Central meaning core linked to four semantic concept nodes with travelling signals */
        const nodes = [[14, 10], [49, 10], [12, 22], [51, 22]];
        nodes.forEach(([nx, ny], idx) => {
          line(32, 15, nx, ny, 0);
          const p = (t * 0.9 + idx * 0.25) % 1;
          disc(lerp(nx, 32, p), lerp(ny, 15, p), 1, 3);
          box(nx - 5, ny - 3, 10, 6, idx % 2 ? 2 : 1);
          fill(nx - 3, ny - 1, 6, 2, 3);
        });
        box(24, 9, 16, 12, 2);
        fill(26, 11, 12, 2, 0);
        disc(32, 17, 3, Math.sin(t * 3.5) > 0 ? 3 : 1);
        person(t, 20, { prop: "clip", walk: 3 });
        person(t, 41, { flip: true });
      } },
    { name: "Integration Layer", color: "#3b98d4",
      lead: "Seamlessly connect to databases, warehouses, APIs, or files. This layer normalizes and synchronizes data pipelines so insights stay consistent across your ecosystem.",
      points: ["Connects warehouses, APIs and spreadsheets in minutes", "Normalizes schemas without brittle manual ETL", "Keeps pipelines synchronized and always fresh"],
      draw(t) {
        ground();
        /* Left data silos feeding packets through a normalized bridge into the unified core */
        for (let r = 0; r < 3; r++) {
          box(6, 5 + r * 8, 12, 6, r === 1 ? 2 : 1);
          line(18, 8 + r * 8, 28, 15, 0);
        }
        fill(27, 13, 16, 4, 2);
        box(28, 12, 14, 7, 3);
        line(42, 15, 51, 15, 0, 2);
        for (let i = 0; i < 4; i++) {
          const p = (t * 0.8 + i * 0.25) % 1;
          fill(19 + Math.round(p * 30), 14, 2, 2, 3);
        }
        box(49, 7, 10, 20, 2);
        for (let y = 10; y < 24; y += 4) fill(51, y, 6, 2, (Math.floor(t * 4) + y) % 3 ? 3 : 1);
        person(t, 22, { hat: "helmet", prop: "tool", walk: 5 });
        person(t, 44, { prop: "box", flip: true });
      } },
    { name: "Agentic Understanding Layer", color: "#72b530",
      lead: "Your autonomous data co-pilot. Agentic intelligence interprets intent, orchestrates tasks, and adapts to your workflows — ensuring dynamic, contextual decision-making.",
      points: ["Interprets intent and decomposes complex questions", "Orchestrates SQL, charts and alerts automatically", "Adapts continuously to how your teams work"],
      draw(t) {
        ground();
        /* Autonomous bot co-pilot in center orchestrating action cards for human teammates */
        line(32, 4, 32, 8, 0);
        disc(32, 3, 2, Math.sin(t * 5) > 0 ? 3 : 1);
        box(23, 8, 18, 13, 2);
        fill(26, 12, 4, 3, 0); fill(34, 12, 4, 3, 0);
        const blink = Math.sin(t * 4) > 0.85 ? 0 : 3;
        fill(27, 13, 2, 2, blink); fill(35, 13, 2, 2, blink);
        for (let b = 0; b < 4; b++) fill(25 + b * 4, 17, 2, 2, Math.floor(t * 5 + b) % 2 ? 3 : 1);
        box(27, 21, 10, 10, 1);
        const bob = Math.round(Math.sin(t * 2.5) * 2);
        box(7, 10 + bob, 11, 8, 3); fill(9, 13 + bob, 7, 1, 0); fill(9, 15 + bob, 5, 1, 0);
        box(46, 10 - bob, 11, 8, 3); fill(48, 13 - bob, 7, 1, 0); fill(48, 15 - bob, 5, 1, 0);
        line(18, 14 + bob, 23, 14, 0); line(41, 14, 46, 14 - bob, 0);
        person(t, 14, { prop: "clip", walk: 5 });
        person(t, 50, { prop: "case", flip: true });
      } },
  ];

  function createPixelShowcase({ sectionId, prefix, scenes }) {
    const section = document.getElementById(sectionId);
    const canvas = document.getElementById(`${prefix}-fx`);
    const stageEl = document.getElementById(`${prefix}-stage`);
    const titleEl = document.getElementById(`${prefix}-title`);
    const leadEl = document.getElementById(`${prefix}-lead`);
    const listEl = document.getElementById(`${prefix}-list`);
    const countEl = document.getElementById(`${prefix}-count`);
    const tabsEl = document.getElementById(`${prefix}-tabs`);
    const barEl = document.getElementById(`${prefix}-bar`);
    const moreEl = section?.querySelector(".ps-more");
    if (!section || !canvas || !stageEl || !tabsEl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const N = scenes.length;
    scenes.forEach((s) => {
      s.lightPalette = ["#111111", mix([255, 255, 255], s.color, 0.38), mix([255, 255, 255], s.color, 0.6), mix([255, 255, 255], s.color, 0.88)];
      s.darkPalette = ["#f4efe9", mix([16, 16, 16], s.color, 0.35), mix([16, 16, 16], s.color, 0.6), mix([16, 16, 16], s.color, 0.9)];
    });

    let W, H, cell, ox, oy, dust = [];
    let shown = 0, jump = null, pair = null, rest = null;
    let textIndex = -1, lastNow = 0, autoLast = 0, onScreen = true;

    function cellsOf(i, t) {
      G = new Array(COLS * ROWS).fill(-1);
      scenes[i].draw(t);
      const out = [];
      for (let k = 0; k < G.length; k++) if (G[k] >= 0)
        out.push({ x: ox + (k % COLS) * cell, y: oy + Math.floor(k / COLS) * cell, c: G[k] });
      return out;
    }

    function makePair(a, b) {
      const get = (i) => (rest && rest.i === i ? rest.cells : cellsOf(i, 0));
      const A = get(a), B = get(b).sort(() => Math.random() - 0.5);
      const n = Math.max(A.length, B.length);
      const squares = Array.from({ length: n }, (_, k) => ({
        a: A[k % A.length], b: B[k % B.length],
        fadeA: k >= A.length, fadeB: k >= B.length,
        sx: Math.random() * W, sy: Math.random() * H,
        delay: Math.random(),
      }));
      return { a, b, squares };
    }

    function setText(i) {
      if (i === textIndex) return;
      textIndex = i;
      const s = scenes[i];
      section.style.setProperty("--ps-accent", s.color);
      titleEl.textContent = s.name;
      leadEl.textContent = s.lead;
      listEl.replaceChildren(...s.points.map((text) => Object.assign(document.createElement("li"), { textContent: text })));
      [titleEl, leadEl, ...listEl.children, ...(moreEl ? [moreEl] : [])].forEach((el, k) => {
        el.classList.remove("ps-in"); void el.offsetWidth;
        el.style.animationDelay = k * 0.04 + "s"; el.classList.add("ps-in");
      });
      countEl.textContent = String(i + 1).padStart(2, "0") + " / " + String(N).padStart(2, "0");
      [...tabsEl.children].forEach((b, k) => b.setAttribute("aria-current", String(k === i)));
      const tab = tabsEl.children[i];
      tabsEl.scrollTo({ left: tab.offsetLeft - tabsEl.clientWidth / 2, behavior: "smooth" });
    }

    function scrollPosition() {
      const r = section.getBoundingClientRect();
      return clamp(-r.top / (r.height - canvas.clientHeight)) * (N - 1);
    }
    function pageY(i) {
      return section.getBoundingClientRect().top + scrollY + (section.offsetHeight - canvas.clientHeight) * i / (N - 1);
    }
    function smoothScrollTo(y, instant) {
      if (window.__lenis) {
        window.__lenis.scrollTo(y, instant ? { immediate: true } : { duration: 0.7 });
      } else {
        window.scrollTo({ top: y, behavior: instant ? "instant" : "smooth" });
      }
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cr = canvas.getBoundingClientRect();
      const sr = stageEl.getBoundingClientRect();
      cell = Math.max(2.5, Math.floor(2 * Math.min(sr.width / COLS, sr.height / ROWS)) / 2);
      ox = (sr.left - cr.left) + (sr.width - COLS * cell) / 2;
      oy = (sr.top - cr.top) + (sr.height - ROWS * cell) / 2;
      dust = [];
      for (let y = (oy % cell) - cell; y < H; y += cell) for (let x = (ox % cell) - cell; x < W; x += cell) {
        const density = Math.pow(clamp(x / W), 3) * 0.75 + 0.02;
        dust.push(roll({ x, y, density }));
      }
      pair = rest = null;
    }

    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
      if (!onScreen) return;

      if (AUTOPLAY && now - autoLast > AUTO_SECONDS * 1000) {
        if (autoLast) goTo((Math.round(shown) + 1) % N);
        autoLast = now;
      }

      let a, b, k;
      if (jump) {
        jump.k = reduceMotion ? 1 : Math.min(1, jump.k + dt / JUMP_SECONDS);
        a = jump.a; b = jump.b; k = jump.k;
        shown = k < 0.5 ? a : b;
        if (k === 1) { shown = b; jump = null; }
      } else {
        if (!AUTOPLAY) {
          const target = reduceMotion ? Math.round(scrollPosition()) : scrollPosition();
          shown = reduceMotion ? target : lerp(shown, target, 1 - Math.exp(-dt * SMOOTHING));
          if (Math.abs(target - shown) < 0.002) shown = target;
        }
        a = Math.min(N - 2, Math.floor(shown)); b = a + 1; k = shown - a;
      }
      k = clamp((k - 0.03) / 0.94);
      setText(k < 0.5 ? a : b);
      barEl.style.width = ((shown + 1) / N) * 100 + "%";

      const size = cell - Math.max(0.8, cell * 0.12);
      const A = scenes[a], B = scenes[b];
      const palA = getPalette(A), palB = getPalette(B);
      ctx.clearRect(0, 0, W, H);
      const ca = rgbOf(A.color), cb = rgbOf(B.color);
      ctx.fillStyle = toRgb(ca.map((c, i) => lerp(c, cb[i], k)));
      for (const d of dust) {
        if (!reduceMotion && Math.random() < TWINKLE * dt) roll(d);
        if (!d.a) continue;
        ctx.globalAlpha = d.a;
        ctx.fillRect(d.x, d.y, size, size);
      }

      const draw = (x, y, color, alpha) => {
        ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fillRect(x, y, size, size);
      };

      if (k === 0 || k === 1) {
        const i = k === 0 ? a : b;
        if (!rest || rest.i !== i) rest = { i, since: now };
        rest.cells = cellsOf(i, reduceMotion ? 0 : (now - rest.since) / 1000);
        pair = null;
        const pal = getPalette(scenes[i]);
        for (const p of rest.cells) draw(p.x, p.y, pal[p.c], 1);
      } else {
        if (!pair || pair.a !== a || pair.b !== b) pair = makePair(a, b);
        rest = null;
        for (const q of pair.squares) {
          const m = clamp((k - q.delay * 0.18) / 0.82), e = ease(m), burst = Math.sin(Math.PI * m);
          const x = lerp(q.a.x, q.b.x, e) + (q.sx - (q.a.x + q.b.x) / 2) * burst;
          const y = lerp(q.a.y, q.b.y, e) + (q.sy - (q.a.y + q.b.y) / 2) * burst;
          const color = m < 0.5 ? palA[q.a.c] : palB[q.b.c];
          draw(x, y, color, lerp(q.fadeA ? 0 : 1, q.fadeB ? 0 : 1, e) * (1 - burst * 0.25) + (q.fadeA || q.fadeB ? burst * 0.5 : 0));
        }
      }
      ctx.globalAlpha = 1;
    }

    function goTo(i) {
      const here = Math.round(shown);
      if (!AUTOPLAY) smoothScrollTo(pageY(i), true);
      if (i !== here) { pair = null; jump = { a: here, b: i, k: 0 }; }
    }

    let lastY = scrollY, direction = 1, idle, touching = false;
    function settle() {
      if (AUTOPLAY || reduceMotion || touching || !SNAP) return;
      const sr = section.getBoundingClientRect();
      if (sr.top > 0 || sr.bottom < canvas.clientHeight) return;
      const pos = scrollPosition();
      if (pos <= 0 || pos >= N - 1 || Math.abs(pos - Math.round(pos)) < 0.01) return;
      const i = Math.floor(pos), f = pos - i;
      const next = direction > 0 ? (f > 0.05 ? i + 1 : i) : (f < 0.95 ? i : i + 1);
      smoothScrollTo(pageY(next), false);
    }
    function waitThenSettle() { clearTimeout(idle); idle = setTimeout(settle, 120); }
    window.addEventListener("scroll", () => {
      if (scrollY !== lastY) direction = Math.sign(scrollY - lastY);
      lastY = scrollY;
      waitThenSettle();
    }, { passive: true });
    window.addEventListener("touchstart", () => { touching = true; }, { passive: true });
    window.addEventListener("touchend", () => { touching = false; waitThenSettle(); }, { passive: true });
    window.addEventListener("touchcancel", () => { touching = false; waitThenSettle(); }, { passive: true });

    scenes.forEach((s, i) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.textContent = s.name; btn.style.setProperty("--c", s.color);
      btn.onclick = () => goTo(i);
      tabsEl.appendChild(btn);
    });

    section.style.height = AUTOPLAY ? "100vh" : 100 + (N - 1) * SCROLL_PER_STEP + "vh";
    new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; }).observe(section);
    window.addEventListener("resize", resize);
    resize();
    if (!AUTOPLAY) shown = scrollPosition();
    requestAnimationFrame(frame);
  }

  createPixelShowcase({ sectionId: "industries", prefix: "ind", scenes: IND_SCENES });
  createPixelShowcase({ sectionId: "stack", prefix: "hs", scenes: STACK_SCENES });
})();

/* recompute scroll positions once the pinned demo section has added its spacing */
window.addEventListener("load", () => { [300, 1200].forEach((t) => setTimeout(() => window.ScrollTrigger && window.ScrollTrigger.refresh(), t)); });

/* ---------- Scattered sources diagram: curves and travelling dots, measured from the real layout ---------- */
(() => {
  const dg = document.querySelector(".fd-diagram");
  const svg = dg?.querySelector(".fd-lines");
  if (!svg) return;
  const NS = "http://www.w3.org/2000/svg";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const draw = () => {
    svg.textContent = "";
    const brainEl = dg.querySelector(".fd-brain");
    brainEl?.querySelectorAll(".fd-brain-dot").forEach((d) => d.remove());
    if (window.innerWidth <= 900 || !brainEl) return;
    const b = dg.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${b.width} ${b.height}`);
    const pos = (el, side) => { const r = el.getBoundingClientRect(); return [(side === "r" ? r.right : r.left) - b.left, r.top + r.height / 2 - b.top]; };
    const brain = brainEl.getBoundingClientRect();
    const rowEls = [...dg.querySelectorAll(".fd-row")];
    const rows = rowEls.map((r) => r.getBoundingClientRect());
    const midY = (rows[1].bottom + rows[2].top) / 2 - b.top;
    const srcs = [...dg.querySelectorAll(".fd-pill")], ans = [...dg.querySelectorAll(".fd-card")];
    const paths = [];
    srcs.forEach((s, i) => paths.push([pos(s, "r"), [brain.left - b.left, midY - 6 + (i - 2.5) * 10]]));
    ans.forEach((a, j) => {
      const outY = midY + (j - 1) * 34;
      paths.push([[brain.right - b.left, outY], pos(a, "l")]);
      const dot = document.createElement("i");
      dot.className = "fd-brain-dot";
      dot.setAttribute("aria-hidden", "true");
      dot.style.top = `${(outY - (brain.top - b.top)).toFixed(1)}px`;
      brainEl.appendChild(dot);
    });
    paths.forEach(([[x1, y1], [x2, y2]], k) => {
      const xm = (x1 + x2) / 2, d = `M${x1} ${y1} C${xm} ${y1} ${xm} ${y2} ${x2} ${y2}`;
      const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("class", "fd-path"); svg.appendChild(p);
      if (reduce.matches) return;
      const c = document.createElementNS(NS, "circle"); c.setAttribute("r", "3"); c.setAttribute("class", "fd-pkt");
      const m = document.createElementNS(NS, "animateMotion"); m.setAttribute("dur", "3.6s"); m.setAttribute("begin", `${(k * 0.45).toFixed(2)}s`); m.setAttribute("repeatCount", "indefinite"); m.setAttribute("path", d);
      const o = document.createElementNS(NS, "animate"); o.setAttribute("attributeName", "opacity"); o.setAttribute("values", "0;1;1;0"); o.setAttribute("keyTimes", "0;.12;.88;1"); o.setAttribute("dur", "3.6s"); o.setAttribute("begin", `${(k * 0.45).toFixed(2)}s`); o.setAttribute("repeatCount", "indefinite");
      c.append(m, o); svg.appendChild(c);
    });
  };
  draw();
  window.addEventListener("resize", draw);
  window.addEventListener("load", draw);
  document.fonts?.ready.then(draw);
  if ("ResizeObserver" in window) new ResizeObserver(draw).observe(dg);

  /* Sequential highlight: 01 Understanding -> 02 Semantic -> 03 Integration -> 04 Agentic -> Answers */
  const rowEls = [...dg.querySelectorAll(".fd-row")];
  const ansEls = [...dg.querySelectorAll(".fd-card")];
  if (rowEls.length && ansEls.length) {
    let timers = [], visible = false, running = false;
    const clearAll = () => {
      timers.forEach(clearTimeout);
      timers = [];
      rowEls.forEach((el) => el.classList.remove("is-active"));
      ansEls.forEach((el) => el.classList.remove("is-active"));
    };
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const runCycle = () => {
      if (!visible) { running = false; return; }
      running = true;
      clearAll();
      rowEls.forEach((row, i) => {
        at(i * 900, () => {
          rowEls.forEach((r) => r.classList.remove("is-active"));
          row.classList.add("is-active");
        });
      });
      const ansStart = rowEls.length * 900;
      at(ansStart, () => rowEls.forEach((r) => r.classList.remove("is-active")));
      ansEls.forEach((card, j) => {
        at(ansStart + j * 220, () => card.classList.add("is-active"));
      });
      at(ansStart + 1850, () => {
        clearAll();
        at(300, runCycle);
      });
    };

    if (reduce.matches) {
      rowEls[0].classList.add("is-active");
    } else if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !running) runCycle();
        else if (!visible) { running = false; clearAll(); }
      }, { threshold: 0.2 }).observe(dg);
    } else {
      visible = true;
      runCycle();
    }
  }
})();
