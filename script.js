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
  themeMeta.setAttribute("content", isDark ? "#05070b" : "#fafafa");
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
    /* Hidden for now: Healthcare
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
    */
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
    /* Hidden for now: Legal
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
    */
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
    /* Hidden for now: Energy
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
    */
  ];

  const STACK_SCENES = [
    { name: "Understanding Layer", color: "#fa7315",
      lead: "Where it all begins. AI deeply analyzes your datasets to detect structure, meaning, and relationships — creating a unified understanding across sources.",
      points: ["Detects tables, schemas and keys automatically", "Maps relationships across scattered sources", "Builds a single catalog of your business data"],
      draw(t) {
        ground();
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
    { name: "Agentic Understanding Layer", color: "#78b91e",
      lead: "Your autonomous data co-pilot. Agentic intelligence interprets intent, orchestrates tasks, and adapts to your workflows — ensuring dynamic, contextual decision-making.",
      points: ["Interprets intent and decomposes complex questions", "Orchestrates SQL, charts and alerts automatically", "Adapts continuously to how your teams work"],
      draw(t) {
        ground();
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
      s.lightPalette = ["#111111", mix([250, 250, 250], s.color, 0.38), mix([250, 250, 250], s.color, 0.6), mix([250, 250, 250], s.color, 0.88)];
      s.darkPalette = ["#f1f5f9", mix([7, 10, 15], s.color, 0.35), mix([7, 10, 15], s.color, 0.6), mix([7, 10, 15], s.color, 0.9)];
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

  function createAmbientPixelBg(selector, { color = "#fa7315", cellSize = 11, bias = "right", maxAlpha = 0.24, densityScale = 1 } = {}) {
    const el = document.querySelector(selector);
    if (!el) return;
    const canvas = document.createElement("canvas");
    canvas.className = "px-bg-canvas";
    canvas.setAttribute("aria-hidden", "true");
    el.prepend(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0, H = 0, cells = [], last = 0, on = true;
    const baseRgb = rgbOf(color);
    const fillCol = toRgb(baseRgb);
    const seedAlpha = (d) => {
      const lowMax = Math.min(0.14, maxAlpha * 0.85);
      const lowMin = Math.min(0.03, lowMax * 0.45);
      d.a = Math.random() < d.density
        ? (Math.random() < 0.06 ? maxAlpha : lowMin + Math.random() * (lowMax - lowMin))
        : 0;
      return d;
    };

    function layout() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = el.clientWidth;
      H = el.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cells = [];
      for (let y = 0; y < H; y += cellSize) {
        for (let x = 0; x < W; x += cellSize) {
          const nx = clamp(x / Math.max(1, W));
          const rawDensity = bias === "edge"
            ? Math.pow(Math.abs(nx - 0.5) * 2, 2.2) * 0.65 + 0.03
            : Math.pow(nx, 2.6) * 0.55 + 0.01;
          cells.push(seedAlpha({ x, y, density: rawDensity * densityScale }));
        }
      }
    }

    function draw(now) {
      requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!on || !W || !H) return;
      const s = cellSize - Math.max(1, cellSize * 0.14);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = fillCol;
      for (const d of cells) {
        if (!reduceMotion && Math.random() < TWINKLE * dt) seedAlpha(d);
        if (!d.a) continue;
        ctx.globalAlpha = d.a;
        ctx.fillRect(d.x, d.y, s, s);
      }
      ctx.globalAlpha = 1;
    }

    new IntersectionObserver((e) => { on = e[0].isIntersecting; }).observe(el);
    window.addEventListener("resize", layout);
    layout();
    requestAnimationFrame(draw);
  }

  createPixelShowcase({ sectionId: "industries", prefix: "ind", scenes: IND_SCENES });
  createPixelShowcase({ sectionId: "stack", prefix: "hs", scenes: STACK_SCENES });
  createAmbientPixelBg("#main .landing-hero", { color: "#fa7315", cellSize: 13, bias: "edge", maxAlpha: 0.09, densityScale: 0.48 });
  createAmbientPixelBg("#main .closing-cta", { color: "#fa7315", cellSize: 12, bias: "edge", maxAlpha: 0.24, densityScale: 0.85 });
  createAmbientPixelBg(".site-footer", { color: "#fa7315", cellSize: 12, bias: "edge", maxAlpha: 0.14, densityScale: 0.55 });

  /* Populate 18x13 hero perspective table cells */
  const heroCells = document.getElementById("hero-cells");
  if (heroCells) {
    const vals = ["SO-1041", "12", "4.20", "2026-11-02", "SK-77", "C-208", "null", "18.50", "SP-3", "Road", "30", "11/02/26", "SH-89", "9,999.00", "SK-12", "0.90", "C-311", "2026-11-09"];
    const frag = document.createDocumentFragment();
    for (let r = 0; r < 13; r++) {
      for (let c = 0; c < 18; c++) {
        const cell = document.createElement("div");
        cell.className = "hero-cell";
        cell.textContent = vals[(c * 7 + r * 5) % vals.length];
        cell.style.animationDelay = ((c + r) * 0.11).toFixed(2) + "s";
        frag.appendChild(cell);
      }
    }
    heroCells.replaceChildren(frag);
  }
})();

/* recompute scroll positions once the pinned demo section has added its spacing */
window.addEventListener("load", () => { [300, 1200].forEach((t) => setTimeout(() => window.ScrollTrigger && window.ScrollTrigger.refresh(), t)); });

/* ---------- Variant E Unified Scroll Story (#s-story), Industry Redefined (#s-industry) & Ask Sandbox (#s-ask) ---------- */
(() => {
  const storySec = document.getElementById("s-story");
  const redefSec = document.getElementById("s-industry");
  const askRoot = document.getElementById("ds-ask-root");
  if (!storySec || !redefSec || !askRoot) return;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const h = (tag, attrs = {}, children = []) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (k === "style") el.style.cssText = v;
      else if (k === "class") el.className = v;
      else el.setAttribute(k, v);
    }
    for (const c of children) if (c != null) el.append(typeof c === "string" ? document.createTextNode(c) : c);
    return el;
  };
  const svgEl = (tag, attrs = {}, children = []) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    for (const c of children) el.appendChild(c);
    return el;
  };
  const svgIcon = (d, size = 18, stroke = "currentColor", sw = 1.8) =>
    svgEl("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, [
      svgEl("path", { d }),
    ]);

  const ICONS = {
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
    filter: "M3 5h18l-7 8v6l-4 2v-8z",
    doc: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5",
    chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    mail: "M3 6h18v12H3zM3 7l9 6 9-6",
    erp: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01",
    warn: "M12 4 2 20h20zM12 10v4M12 17h.01",
    table: "M3 5h18v14H3zM3 10h18M9 10v9",
    check: "M5 12l4 4 10-10",
    db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
    bars: "M4 20V10M10 20V4M16 20v-7M22 20H2",
    bolt: "M13 2 4 14h7l-1 8 9-12h-7z",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  };

  const smoothScrollTo = (y) => {
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 0.7 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  /* ---------- 1. ONE UNIFIED SCROLL STORY: CONNECT -> PREPARE -> CLEAN -> ASK -> ACT ---------- */
  (() => {
    const outer = document.getElementById("ds-story-outer");
    const stage = document.getElementById("ds-story-stage");
    const tabsEl = document.getElementById("ds-story-tabs");
    const kickerEl = document.getElementById("ds-story-kicker");
    const titleEl = document.getElementById("ds-story-title");
    const pin = storySec.querySelector(".ds-pin");
    if (!outer || !stage || !tabsEl || !pin || !kickerEl || !titleEl) return;

    const PH = [
      ["01", "Connect", "var(--orange)", 0, 1, "Every table, mapped."],
      ["02", "Prepare", "var(--ds-teal)", 2, 3, "Every field, checked."],
      ["03", "Clean", "var(--ds-purple)", 4, 5, "Organized into numbers that matter."],
      ["04", "Ask", "var(--ds-amber)", 6, 6, "One question. A traced answer."],
      ["05", "Act", "var(--ds-pink)", 7, 8, "Then it acts."],
    ];
    const STATS = [
      "Connecting sources · Configure your own destination or DTI storage + transient buffer",
      "18 fields · 3 relations mapped",
      "Running 128 quality checks",
      "4 issues fixed · lineage kept",
      "Computing 4 metrics from clean fields",
      "Segmenting by region and customer",
      "Answered · traced to 3 sources",
      "Trigger fired · waiting for approval",
      "Done · 3 actions logged",
    ];
    const BUSY_STEPS = new Set([0, 2, 4, 5, 7]);

    let s = -1;
    let curPos = 0;
    let sc = 1;
    const go = (step) => {
      const r = storySec.getBoundingClientRect();
      const total = Math.max(1, r.height - pin.offsetHeight);
      const frac = step === 2 ? 2.2 : step + 0.5;
      const y = window.scrollY + r.top + total * frac / 9;
      smoothScrollTo(y);
      setStep(step, frac);
    };

    const phaseBtns = PH.map(([n, name, c, start]) => {
      const fillEl = h("span", { class: "ds-phase-fill" });
      const btn = h("button", { type: "button", role: "tab", class: "ds-phase", "aria-selected": "false", style: `--ph-c:${c}` }, [
        h("span", { class: "ds-phase-top" }, [h("em", { text: n }), h("span", { text: name })]),
        h("span", { class: "ds-phase-track" }, [fillEl]),
      ]);
      btn.addEventListener("click", () => go(start));
      tabsEl.appendChild(btn);
      return { btn, fillEl };
    });

    /* Top status + sample data badge aligned with section header */
    const statusWrap = h("div", { class: "ds-mono", style: "display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ink-muted);" });
    const statusIcon = h("span");
    const statusText = h("span");
    statusWrap.append(statusIcon, statusText);
    const subbar = h("div", { class: "ds-subbar" }, [
      statusWrap,
      h("span", { class: "ds-lab", style: "border:1px solid var(--line);border-radius:999px;padding:4px 16px;", text: "Sample data" }),
    ]);
    outer.before(subbar);

    function createWireGroup(x1, y1, cx1, cy1, cx2, cy2, x2, y2, dur, delay, extraAttr = {}) {
      const d = `M${x1} ${y1} C${cx1} ${cy1} ${cx2} ${cy2} ${x2} ${y2}`;
      const wireCol = "color-mix(in srgb, var(--ink) 20%, transparent)";
      const portCol = "color-mix(in srgb, var(--ink) 28%, transparent)";
      return svgEl("g", extraAttr, [
        svgEl("path", { d, fill: "none", stroke: wireCol, "stroke-width": 1.25 }),
        svgEl("circle", { cx: x1, cy: y1, r: 3, fill: "var(--page)", stroke: portCol, "stroke-width": 1.2 }),
        svgEl("circle", { cx: x2, cy: y2, r: 3, fill: "var(--page)", stroke: portCol, "stroke-width": 1.2 }),
        svgEl("circle", { class: "ds-pkt", r: 2.8, fill: "var(--orange)" }, [
          svgEl("animateMotion", { path: d, dur: `${dur}s`, begin: `${delay}s`, repeatCount: "indefinite" }),
        ]),
      ]);
    }

    let virtW = 1100;
    const stepLayer = h("div", { class: "ds-ab", style: "left:0;top:0;width:100%;height:560px;pointer-events:none;" });
    const scanBeam = h("div", { class: "ds-ab ds-scan", style: "display:none;" });
    stepLayer.appendChild(scanBeam);

    /* Step 0: 6 Sources -> DataToInsights -> Destination Warehouse & Transient Storage -> Mapped Schemas */
    const SRC_ITEMS = [
      ["PostgreSQL", "assets/integrations/postgresql.png", "postgres · orders"],
      ["Snowflake", "assets/integrations/snowflake.png", "wh_prod · retail_sales"],
      ["Salesforce", "assets/integrations/salesforce.png", "crm · accounts"],
      ["MS SQL Server", "assets/integrations/ms-sql-server.png", "erp · shipments"],
      ["Excel", "assets/integrations/excel.png", "skus_q4.xlsx"],
      ["CSV", "assets/integrations/csv.png", "customers.csv"],
    ];
    const connSvg = svgEl("svg", { class: "ds-ab ds-mv", width: 1100, height: 560, viewBox: "0 0 1100 560", style: "left:0;top:0;z-index:1;pointer-events:none;", "aria-hidden": "true" }, []);
    const srcCards = SRC_ITEMS.map(([name, iconSrc, sub], i) => {
      const card = h("div", { class: "ds-ab ds-mv dti-node", style: `left:4px;top:${46 + i * 78}px;width:210px;height:50px;padding:5px 9px;display:flex;align-items:center;gap:8px;z-index:2;` }, [
        h("span", { style: "width:30px;height:30px;border:1px solid var(--line);border-radius:6px;background:var(--page);display:grid;place-items:center;flex:none;" }, [
          h("img", { src: iconSrc, alt: "", width: 16, height: 16, style: "object-fit:contain;" }),
        ]),
        h("span", { style: "flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;" }, [
          h("span", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;" }, [
            h("strong", { style: "font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;", text: name }),
            h("span", { class: "dti-badge", style: "background:color-mix(in srgb,#16a34a 14%,transparent);color:#15803d;", text: "Live" }),
          ]),
          h("span", { class: "ds-mono", style: "font-size:9.5px;color:var(--ink-faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;", text: sub }),
        ]),
      ]);
      stage.appendChild(card);
      return card;
    });
    const dtiHub = h("div", { class: "ds-ab ds-mv dti-node dti-node--focus", style: "left:314px;top:216px;width:148px;height:124px;padding:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;z-index:3;text-align:center;" }, [
      h("span", { style: "width:38px;height:38px;border:1px solid var(--line);border-radius:8px;background:var(--page);display:grid;place-items:center;" }, [
        h("img", { src: "assets/logo-mark.svg", alt: "", width: 22, height: 22 }),
      ]),
      h("span", { style: "font-size:12px;font-weight:600;line-height:1.2;", text: "DataToInsights" }),
      h("span", { class: "ds-mono", style: "font-size:9.5px;color:var(--orange);", text: "Auto-mapping" }),
    ]);

    let destMode = "managed";
    const destBadge = h("span", { class: "dti-badge", style: "background:color-mix(in srgb,var(--orange) 14%,transparent);color:var(--orange);", text: "Managed" });
    const destRoute = h("div", { class: "ds-mono", style: "font-size:10px;color:var(--ink-faint);padding:5px 8px;border-radius:6px;background:var(--surface-soft);border:1px solid var(--line);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;", text: "-> dti_lakehouse.prod_gold" });
    const destHint = h("div", { style: "font-size:11px;line-height:1.35;color:var(--ink-muted);", text: "Use our managed warehouse or connect your own." });
    const btnManaged = h("button", { type: "button", style: "flex:1;padding:5px 8px;border-radius:999px;border:1px solid var(--orange);background:color-mix(in srgb,var(--orange) 14%,transparent);color:var(--ink);font-size:10.5px;font-weight:600;cursor:pointer;", text: "Use ours" });
    const btnOwn = h("button", { type: "button", style: "flex:1;padding:5px 8px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--ink-muted);font-size:10.5px;font-weight:500;cursor:pointer;", text: "Own warehouse" });

    function syncDestCard() {
      const own = destMode === "own";
      destBadge.textContent = own ? "BYO WH" : "Managed";
      destRoute.textContent = own ? "-> snowflake_prod.analytics" : "-> dti_lakehouse.prod_gold";
      destHint.textContent = own ? "Writes directly to your Trino, Snowflake, BigQuery, or Postgres." : "Zero-setup DataToInsights managed warehouse ready out of the box.";
      btnManaged.style.borderColor = own ? "var(--line)" : "var(--orange)";
      btnManaged.style.background = own ? "transparent" : "color-mix(in srgb,var(--orange) 14%,transparent)";
      btnManaged.style.color = own ? "var(--ink-muted)" : "var(--ink)";
      btnManaged.style.fontWeight = own ? "500" : "600";
      btnOwn.style.borderColor = own ? "var(--orange)" : "var(--line)";
      btnOwn.style.background = own ? "color-mix(in srgb,var(--orange) 14%,transparent)" : "transparent";
      btnOwn.style.color = own ? "var(--ink)" : "var(--ink-muted)";
      btnOwn.style.fontWeight = own ? "600" : "500";
    }
    btnManaged.addEventListener("click", () => { destMode = "managed"; syncDestCard(); });
    btnOwn.addEventListener("click", () => { destMode = "own"; syncDestCard(); });

    const destCard = h("div", { class: "ds-ab ds-mv dti-node", style: "left:522px;top:76px;width:258px;height:184px;padding:14px 15px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;z-index:3;" }, [
      h("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;" }, [
        h("span", { class: "ds-lab", style: "color:var(--ink-faint);font-size:10px;", text: "Destination" }),
        destBadge,
      ]),
      h("div", { style: "font-size:13.5px;font-weight:600;color:var(--ink);line-height:1.2;", text: "Destination Warehouse" }),
      destHint,
      h("div", { style: "display:flex;gap:6px;" }, [btnManaged, btnOwn]),
      destRoute,
    ]);

    const transCard = h("div", { class: "ds-ab ds-mv dti-node", style: "left:522px;top:292px;width:258px;height:168px;padding:14px 15px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;z-index:3;" }, [
      h("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;" }, [
        h("span", { class: "ds-lab", style: "color:var(--ink-faint);font-size:10px;", text: "Transient Storage" }),
        h("span", { class: "dti-badge", style: "background:var(--surface-soft);color:var(--ink-muted);border:1px solid var(--line);", text: "Ephemeral" }),
      ]),
      h("div", { style: "font-size:13.5px;font-weight:600;color:var(--ink);line-height:1.2;", text: "Transient Data Buffer" }),
      h("div", { style: "font-size:11px;line-height:1.4;color:var(--ink-muted);", text: "Encrypted temporary staging holds raw syncs during transforms, then auto-purges." }),
      h("div", { style: "display:flex;gap:6px;flex-wrap:wrap;" }, [
        h("span", { class: "ds-mono", style: "font-size:10px;padding:3px 8px;border-radius:999px;border:1px solid var(--line);background:var(--surface-soft);color:var(--ink-muted);", text: "Encrypted buffer" }),
        h("span", { class: "ds-mono", style: "font-size:10px;padding:3px 8px;border-radius:999px;border:1px solid var(--line);background:var(--surface-soft);color:var(--ink-muted);", text: "Auto-purge" }),
      ]),
    ]);
    stage.append(connSvg, dtiHub, destCard, transCard, stepLayer);

    /* ER links (matching app blue connectors & cardinality tags) */
    const LK = [
      ["M280 109 C350 109 350 135 420 135", 280, 109, 420, 135, 286, 102, 404, 128],
      ["M820 109 C730 109 730 161 640 161", 820, 109, 640, 161, 806, 102, 646, 154],
      ["M420 109 C340 109 360 375 280 375", 420, 109, 280, 375, 404, 102, 286, 368],
    ];
    const erSvg = svgEl("svg", { class: "ds-ab", width: 1100, height: 560, viewBox: "0 0 1100 560", style: "left:0;top:0;z-index:1;", "aria-hidden": "true" }, []);
    const linkEls = LK.map(([d, x1, y1, x2, y2, tx1, ty1, tx2, ty2]) => {
      const path = svgEl("path", { class: "ds-ln", d, fill: "none", stroke: "#3b82f6", "stroke-width": 1.8, "stroke-dasharray": 1200, "stroke-dashoffset": 1200, opacity: 0 });
      const c1 = svgEl("circle", { class: "ds-ln", cx: x1, cy: y1, r: 4, fill: "var(--surface)", stroke: "#3b82f6", "stroke-width": 1.6, opacity: 0 });
      const c2 = svgEl("circle", { class: "ds-ln", cx: x2, cy: y2, r: 4, fill: "#3b82f6", opacity: 0 });
      const t1 = Object.assign(svgEl("text", { class: "ds-ln", x: tx1, y: ty1, fill: "var(--ink-faint)", "font-family": "var(--font-body)", "font-size": 10, opacity: 0 }), { textContent: "1" });
      const t2 = Object.assign(svgEl("text", { class: "ds-ln", x: tx2, y: ty2, fill: "var(--ink-faint)", "font-family": "var(--font-body)", "font-size": 10, opacity: 0 }), { textContent: "N·100%" });
      erSvg.append(path, c1, c2, t1, t2);
      return { path, c1, c2, t1, t2, ends: [c1, c2, t1, t2] };
    });
    stepLayer.appendChild(erSvg);

    /* 4 morphing ER tables with authentic app card chrome (top accent bar + layer badge) */
    const TB = [
      { name: "customers", src: "CSV", p0: [774, 146, -4], p1: [60, 60], fields: [["customer_id", "PK"], ["name", ""], ["region", ""], ["segment", ""]] },
      { name: "orders", src: "Postgres", p0: [836, 86, 3], p1: [420, 60], fields: [["order_id", "PK"], ["customer_id", "FK"], ["sku_id", "FK"], ["qty", ""], ["unit_price", ""], ["order_date", ""]] },
      { name: "skus", src: "Excel", p0: [858, 194, -3], p1: [820, 60], fields: [["sku_id", "PK"], ["name", ""], ["supplier_id", "FK"], ["list_price", ""]] },
      { name: "shipments", src: "SQL Server", p0: [786, 282, 4], p1: [60, 300], fields: [["ship_id", "PK"], ["order_id", "FK"], ["ship_date", ""], ["carrier", ""]] },
    ];
    const FLAGGED = new Set(["orders.order_id", "orders.unit_price", "orders.order_date", "shipments.ship_date"]);
    const KEEP = new Set(["customers.region", "customers.segment", "orders.qty", "orders.unit_price", "orders.order_date", "skus.sku_id", "shipments.ship_date"]);
    const SKEL_W = ["72%", "48%", "60%", "40%", "66%", "52%"];

    const tableEls = TB.map((t, i) => {
      const wrap = h("div", { class: "ds-ab ds-mv dti-node", style: `width:220px;border-top:3px solid #475569;overflow:hidden;z-index:2;transition-delay:${(i * 0.06).toFixed(2)}s;` });
      const layerBadge = h("span", { class: "dti-badge dti-badge--src", text: "SOURCE" });
      wrap.appendChild(h("div", { class: "ds-mono", style: "height:38px;display:flex;align-items:center;gap:7px;padding:0 11px;font-size:11.5px;border-bottom:1px solid var(--line);background:var(--surface);" }, [
        layerBadge,
        h("strong", { style: "font-family:var(--font-body);font-size:12.5px;font-weight:600;", text: t.name }),
        h("span", { style: "margin-left:auto;color:var(--ink-faint);font-size:9.5px;", text: t.src }),
      ]));
      const fieldEls = t.fields.map(([name, k], j) => {
        const skel = h("span", { class: "ds-mv", style: `position:absolute;left:12px;top:9px;height:8px;width:${SKEL_W[(i + j) % SKEL_W.length]};border-radius:3px;background:var(--line);` });
        const label = h("span", { class: "ds-mono ds-mv", style: "font-size:11px;flex:1;", text: name });
        const badge = h("span", { class: "ds-mono ds-mv", style: `font-size:9px;padding:1px 5px;border-radius:4px;border:1px solid ${k === "PK" ? "#3b82f6" : "var(--orange)"};color:${k === "PK" ? "#3b82f6" : "var(--orange)"};`, text: k || "·" });
        const iconHolder = h("span", { class: "ds-mv", style: "width:14px;height:14px;display:grid;place-items:center;" });
        const row = h("div", { class: "ds-mv", style: "position:relative;overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 12px;border-bottom:1px solid var(--line);" }, [skel, label, badge, iconHolder]);
        wrap.appendChild(row);
        return { row, skel, label, badge, iconHolder, key: `${t.name}.${name}`, hasKey: Boolean(k) };
      });
      stage.appendChild(wrap);
      return { wrap, layerBadge, spec: t, fieldEls };
    });

    /* DQ popups + Quality Score Panel */
    const DQ = [
      ["Duplicate key", "214 rows share order_id", "Merged · kept latest", 420, 6, 220, "50% 100%"],
      ["Price outlier", "unit_price 1,000× list · 3 rows", "Set to list price", 660, 206, 270, "0% 50%"],
      ["Mixed date formats", "1,902 rows in MM/DD/YY", "Normalized to ISO 8601", 660, 260, 270, "0% 50%"],
      ["Missing ship_date", "38 rows are null", "Filled from shipment events", 300, 410, 250, "0% 50%"],
    ];
    const dqEls = DQ.map(([title, det, fix, x, y, w, org], i) => {
      const iconBox = h("span", { class: "ds-mv", style: "width:24px;height:24px;flex:none;border-radius:6px;display:grid;place-items:center;color:#ffffff;" });
      const titleEl = h("span", { style: "font-size:13px;font-weight:600;white-space:nowrap;" });
      const detEl = h("span", { class: "ds-mono", style: "font-size:10px;color:var(--ink-muted);white-space:nowrap;" });
      const el = h("div", { class: "ds-ab ds-mv ds-mc", style: `left:${x}px;top:${y}px;width:${w}px;transform-origin:${org};z-index:5;padding:9px 12px;display:flex;align-items:center;gap:10px;` }, [
        iconBox,
        h("span", { style: "display:flex;flex-direction:column;min-width:0;" }, [titleEl, detEl]),
      ]);
      stepLayer.appendChild(el);
      return { el, iconBox, titleEl, detEl, title, det, fix, i };
    });

    const qCircle = svgEl("circle", { class: "ds-ln", cx: 60, cy: 60, r: 50, fill: "none", stroke: "var(--ds-amber)", "stroke-width": 9, "stroke-linecap": "round", "stroke-dasharray": 315, "stroke-dashoffset": 91, transform: "rotate(-90 60 60)" });
    const qValEl = h("span", { class: "ds-mono", style: "font-size:34px;line-height:38px;", text: "71" });
    const qBadgeEl = h("span", { class: "ds-mv ds-mono", style: "align-self:flex-start;margin-top:4px;padding:4px 10px;border-radius:999px;font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;" });
    const qRows = [["Completeness", "94.1%"], ["Uniqueness", "214 dup"], ["Validity", "3 outliers"], ["Consistency", "2 formats"]].map(([n, v]) => {
      const valEl = h("span", { class: "ds-mono ds-mv", style: "font-size:11px;", text: v });
      return { raw: v, valEl, row: h("div", { style: "display:flex;justify-content:space-between;align-items:center;font-size:13px;" }, [h("span", { style: "color:var(--ink-muted);", text: n }), valEl]) };
    });
    const dqPanel = h("div", { class: "ds-ab ds-mv ds-mc", style: "left:690px;top:320px;width:370px;height:200px;padding:16px 18px;z-index:3;display:flex;gap:18px;align-items:center;" }, [
      h("div", { style: "position:relative;width:120px;height:120px;flex:none;" }, [
        svgEl("svg", { width: 120, height: 120, viewBox: "0 0 120 120", "aria-hidden": "true" }, [
          svgEl("circle", { cx: 60, cy: 60, r: 50, fill: "none", stroke: "var(--line)", "stroke-width": 9 }),
          qCircle,
        ]),
        h("div", { style: "position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;" }, [qValEl, h("span", { class: "ds-lab", style: "font-size:10px;", text: "Quality" })]),
      ]),
      h("div", { style: "flex:1;display:flex;flex-direction:column;gap:8px;" }, [...qRows.map((r) => r.row), qBadgeEl]),
    ]);
    stepLayer.appendChild(dqPanel);

    /* Clean & Ask phase: solid hairline threads + port dots + flowing packets -> KPIs, Segment charts & Ask answer */
    const feedSvg = svgEl("svg", { class: "ds-ab", width: 1100, height: 560, viewBox: "0 0 1100 560", style: "left:0;top:0;z-index:1;pointer-events:none;", "aria-hidden": "true" });
    let feedWires = [];
    stepLayer.appendChild(feedSvg);

    const MC = [
      ["TOTAL SALES", "$15.3M", "↗ 4.2%", true, "Sum of order revenue across regions", true],
      ["TURNAROUND", "3.4 days", "↗ +0.6d", false, "Avg shipping days across orders", true],
      ["ON-TIME SHIP", "93.1%", "− N/A", false, "Orders delivered by promised date", false],
      ["AVG ORDER VALUE", "$83", "↗ 5.1%", true, "Mean value per distinct order", true],
    ];
    const mCardEls = MC.map(([label, v, d, pos, sub, hasSpark], i) => {
      const sparkPath = pos
        ? "M2 20 C12 19,20 14,30 14 C38 14,44 9,52 9 C58 9,62 5,68 4"
        : "M2 8 C12 9,20 13,30 12 C40 11,48 16,58 17 L68 19";
      const sparkArea = sparkPath + " L68 23 L2 23 Z";
      const sparkCol = pos ? "#16a34a" : "var(--orange)";
      const gid = "kpiSpk" + i;
      const pinSvg = svgEl("svg", { width: 11, height: 11, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", "stroke-width": 1.4, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, [
        svgEl("path", { d: "M9.8 2.2 13.8 6.2 12 8l-1-.3-2.7 2.7.5 1.8-1.4 1.4-2.5-2.5L2 14l2.9-2.9-2.5-2.5L3.8 7.2l1.8.5L8.3 5l-.3-1Z" }),
      ]);
      const chevSvg = svgEl("svg", { width: 10, height: 10, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, [
        svgEl("path", { d: "m4 6 4 4 4-4" }),
      ]);
      const spkArea = hasSpark ? svgEl("path", { d: sparkArea, fill: `url(#${gid})`, style: `opacity:${0};transition:opacity .6s ease ${(0.25 + i * 0.12).toFixed(2)}s;` }) : null;
      const spkLine = hasSpark ? svgEl("path", { d: sparkPath, fill: "none", stroke: sparkCol, "stroke-width": 1.8, "stroke-linecap": "round", "stroke-dasharray": 96, "stroke-dashoffset": 96, style: `transition:stroke-dashoffset .85s cubic-bezier(.22,1,.36,1) ${(0.15 + i * 0.12).toFixed(2)}s;` }) : null;
      const el = h("div", { class: "ds-ab ds-mv dti-wgt", style: `left:${40 + i * 260}px;top:180px;width:240px;height:122px;z-index:3;display:flex;flex-direction:column;justify-content:space-between;padding:12px 14px;` }, [
        h("div", { class: "dti-wgt-head" }, [
          h("div", { style: "min-width:0;" }, [
            h("div", { class: "dti-wgt-kicker", text: label }),
            h("div", { class: "dti-wgt-sub", text: sub }),
          ]),
          h("span", { style: "flex:none;display:inline-flex;align-items:center;gap:4px;padding:3px 6px;border:1px solid var(--line);border-radius:6px;background:var(--page);color:var(--ink-muted);" }, [pinSvg, chevSvg]),
        ]),
        h("div", { style: "font-family:var(--font-display);font-size:24px;line-height:28px;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums;", text: v }),
        h("div", { style: "display:flex;align-items:flex-end;justify-content:space-between;gap:6px;" }, [
          h("div", { style: "display:inline-flex;align-items:center;gap:5px;min-width:0;" }, [
            hasSpark
              ? h("span", { class: `dti-delta-pill${pos ? "" : " dti-delta-pill--warn"}`, text: d })
              : h("span", { style: "padding:2px 7px;border:1px solid var(--line);border-radius:999px;font-size:9.5px;font-weight:600;color:var(--ink-muted);", text: d }),
            h("span", { style: "font-size:9.5px;color:var(--ink-faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;", text: hasSpark ? "vs last period" : "No comparison" }),
          ]),
          hasSpark
            ? svgEl("svg", { width: 68, height: 22, viewBox: "0 0 70 24", style: "flex:none;", "aria-hidden": "true" }, [
                svgEl("defs", {}, [
                  svgEl("linearGradient", { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, [
                    svgEl("stop", { offset: "0%", "stop-color": sparkCol, "stop-opacity": "0.22" }),
                    svgEl("stop", { offset: "100%", "stop-color": sparkCol, "stop-opacity": "0" }),
                  ]),
                ]),
                spkArea,
                spkLine,
              ])
            : null,
        ]),
      ]);
      stepLayer.appendChild(el);
      return { el, spkArea, spkLine };
    });

    /* Two App Dashboard Chart Cards: Horizontal Bar Chart (By Region) + Donut Chart (By Customer) */
    const regRowsData = [
      ["North", 4.1, "4.1M", "5.1 d"],
      ["South", 3.5, "3.5M", "3.0 d"],
      ["East", 3.1, "3.1M", "2.9 d"],
      ["West", 2.6, "2.6M", "3.2 d"],
      ["Online", 2.0, "2.0M", "2.4 d"],
    ];
    const regCard = h("div", { class: "ds-ab ds-mv dti-wgt", style: "left:40px;top:318px;width:500px;height:228px;padding:14px 16px 12px;z-index:3;display:flex;flex-direction:column;justify-content:space-between;" }, [
      h("div", { class: "dti-wgt-head" }, [
        h("div", { style: "min-width:0;" }, [
          h("div", { style: "font-size:12.5px;font-weight:600;color:var(--ink);", text: "Total Sales by Region" }),
          h("div", { class: "dti-wgt-sub", text: "Shows how revenue allocation breaks down across regions" }),
        ]),
        h("span", { style: "color:var(--ink-faint);font-size:12px;", text: "···" }),
      ]),
    ]);
    const regPlot = h("div", { style: "position:relative;flex:1;margin:8px 0 4px;padding:4px 0 18px;display:flex;flex-direction:column;justify-content:space-between;background-image:repeating-linear-gradient(90deg,transparent 0,transparent calc(25% - 1px),color-mix(in srgb,var(--line) 75%,transparent) calc(25% - 1px),color-mix(in srgb,var(--line) 75%,transparent) 25%);background-position:76px 0;background-size:calc(100% - 118px) 100%;background-repeat:no-repeat;" });
    const regRowEls = regRowsData.map(([name, val, v, t], j) => {
      const nameEl = h("span", { class: "ds-mv", style: "flex:0 0 68px;text-align:right;font-size:10.5px;color:var(--ink-muted);", text: name });
      const barEl = h("span", { class: "ds-mv", style: `display:block;height:18px;width:0;border-radius:0 4px 4px 0;transition-delay:${(j * 0.06).toFixed(2)}s;` });
      const valEl = h("span", { class: "ds-mv", style: "font-size:10px;font-weight:600;color:var(--ink);white-space:nowrap;", text: v });
      const timeEl = h("span", { class: "ds-mono ds-mv", style: "margin-left:auto;font-size:9.5px;color:var(--ink-faint);", text: t });
      const row = h("div", { class: "ds-mv", style: "display:flex;align-items:center;gap:8px;padding:1px 4px;border-radius:4px;" }, [
        nameEl,
        h("div", { style: "flex:1;display:flex;align-items:center;gap:6px;" }, [barEl, valEl]),
        timeEl,
      ]);
      regPlot.appendChild(row);
      return { row, nameEl, barEl, timeEl, pct: Math.round((val / 4.5) * 86) + "%", j };
    });
    regPlot.appendChild(h("div", { style: "position:absolute;left:76px;right:42px;bottom:0;display:flex;justify-content:space-between;font-size:9.5px;color:var(--ink-faint);border-top:1px solid var(--line);padding-top:3px;" }, [
      h("span", { text: "0" }), h("span", { text: "1.5M" }), h("span", { text: "3.0M" }), h("span", { text: "4.5M" }),
    ]));
    regCard.append(
      regPlot,
      h("div", { class: "dti-wgt-foot" }, [
        h("span", { html: "Total <b>15.3M</b>" }),
        h("span", { html: "Average <b>3.1M</b>" }),
        h("span", { html: "Top <b>North (27%)</b>" }),
      ])
    );

    const donutArcs = [
      ["#fa7315", "140 301.6", "0", 0.14],
      ["#8c2d04", "98 301.6", "-141.5", 0.3],
      ["#f8b664", "59 301.6", "-241", 0.46],
    ].map(([stroke, dash, off, dly]) => ({
      el: svgEl("circle", {
        cx: 70, cy: 70, r: 48, fill: "none", stroke, "stroke-width": 23,
        "stroke-dasharray": "0 301.6", "stroke-dashoffset": off,
        transform: "rotate(-90 70 70)",
        style: `transition:stroke-dasharray .65s cubic-bezier(.22,1,.36,1) ${dly}s;`,
      }),
      dash,
    }));
    const donutPctEls = [
      [112, 58, "47%", 0.36],
      [35, 102, "33%", 0.5],
      [42, 36, "20%", 0.62],
    ].map(([x, y, txt, dly]) =>
      Object.assign(svgEl("text", {
        x, y, "text-anchor": "middle", fill: "#ffffff", "font-size": 8.5, "font-weight": 700,
        style: `opacity:0;transition:opacity .35s ease ${dly}s;`,
      }), { textContent: txt })
    );
    const custBars = [];
    const custCard = h("div", { class: "ds-ab ds-mv dti-wgt", style: "left:560px;top:318px;width:500px;height:228px;padding:14px 16px 12px;z-index:3;display:flex;flex-direction:column;justify-content:space-between;" }, [
      h("div", { class: "dti-wgt-head" }, [
        h("div", { style: "min-width:0;" }, [
          h("div", { style: "font-size:12.5px;font-weight:600;color:var(--ink);", text: "Sales by Customer Segment" }),
          h("div", { class: "dti-wgt-sub", text: "Quickly visualizes distribution across Enterprise, Mid-market..." }),
        ]),
        h("span", { style: "color:var(--ink-faint);font-size:12px;", text: "···" }),
      ]),
      h("div", { style: "display:grid;grid-template-columns:138px 1fr;gap:16px;align-items:center;" }, [
        svgEl("svg", { width: 132, height: 132, viewBox: "0 0 140 140", style: "display:block;margin-inline:auto;" }, [
          ...donutArcs.map((a) => a.el),
          Object.assign(svgEl("text", { x: 70, y: 69, "text-anchor": "middle", fill: "var(--ink)", "font-size": 15, "font-weight": 700 }), { textContent: "$15.3M" }),
          Object.assign(svgEl("text", { x: 70, y: 83, "text-anchor": "middle", fill: "var(--ink-faint)", "font-size": 8.5 }), { textContent: "Total sales" }),
          ...donutPctEls,
        ]),
        h("div", { style: "display:grid;gap:10px;" }, [
          ["Enterprise", "$7.2M", "47%", "#fa7315"],
          ["Mid-market", "$5.0M", "33%", "#8c2d04"],
          ["Small business", "$3.1M", "20%", "#f8b664"],
        ].map(([k, val, pct, c], j) => {
          const fill = h("span", { style: `display:block;height:100%;width:0%;background:${c};border-radius:2px;transition:width .7s cubic-bezier(.22,1,.36,1) ${(0.2 + j * 0.1).toFixed(2)}s;` });
          custBars.push({ el: fill, pct });
          return h("div", {}, [
            h("div", { style: "display:flex;justify-content:space-between;font-size:11px;" }, [
              h("span", { style: "display:inline-flex;align-items:center;gap:6px;color:var(--ink-muted);" }, [
                h("i", { style: `width:8px;height:8px;border-radius:2px;background:${c};display:inline-block;` }),
                k,
              ]),
              h("span", { style: "display:inline-flex;gap:8px;font-variant-numeric:tabular-nums;" }, [h("span", { style: "color:var(--ink-faint);", text: val }), h("b", { text: pct })]),
            ]),
            h("div", { style: "margin-top:4px;height:3.5px;border-radius:2px;background:var(--line);overflow:hidden;" }, [fill]),
          ]);
        })),
      ]),
      h("div", { class: "dti-wgt-foot" }, [
        h("span", { html: "Total <b>$15.3M</b>" }),
        h("span", { html: "Categories <b>3</b>" }),
        h("span", { html: "Top <b>Enterprise (47%)</b>" }),
      ]),
    ]);
    stepLayer.append(regCard, custCard);
    const segEls = [
      { card: regCard, rowEls: regRowEls, g: 0 },
      { card: custCard, rowEls: [], g: 1 },
    ];

    /* Ask popup (step 6) */
    const askPopup = h("div", { class: "ds-ab ds-mv", style: "left:600px;top:172px;width:460px;z-index:6;display:flex;flex-direction:column;gap:10px;" }, [
      h("div", { style: "align-self:flex-end;background:color-mix(in srgb,var(--orange) 18%,var(--surface));border:1px solid color-mix(in srgb,var(--orange) 26%,transparent);padding:10px 14px;border-radius:12px 12px 4px 12px;font-size:14px;color:var(--ink);", text: "Why is turnaround slow in the North?" }),
      h("div", { class: "ds-mc dti-node--focus", style: "padding:16px 18px;display:flex;flex-direction:column;gap:10px;" }, [
        h("div", { style: "display:flex;justify-content:space-between;" }, [h("span", { class: "ds-lab", style: "color:var(--ds-amber);", text: "Answer · North region" }), h("span", { class: "ds-lab", text: "0.8s" })]),
        h("div", { html: 'North ships in <span class="ds-mono" style="color:var(--ds-teal);font-weight:600;">5.1 days</span>, 2 days slower. Late receipts from supplier SP-3.', style: "font-family:var(--font-display);font-weight:600;font-size:21px;line-height:27px;letter-spacing:-.02em;" }),
        h("div", { style: "display:flex;flex-wrap:wrap;gap:6px;" }, ["orders · order_date", "shipments · ship_date", "ERP · purchase_orders"].map((txt) => h("span", { class: "ds-mono", style: "font-size:11px;padding:3px 8px;border:1px solid var(--ds-teal);border-radius:6px;color:var(--ds-teal);", text: txt }))),
      ]),
    ]);
    stepLayer.appendChild(askPopup);

    /* Act stage (steps 7-8): Line/Area Chart widget matching uploaded app style + Workflow + Modal */
    const actCurveD = "M44 148 C82 145,112 138,142 138 C168 138,194 146,222 132 C252 118,280 124,310 112 C340 100,364 98,388 84 C418 68,448 48,492 38";
    const actLine = svgEl("path", { class: "ds-ln", d: actCurveD, fill: "none", stroke: "#f7a146", "stroke-width": 2.4, "stroke-linejoin": "round", "stroke-linecap": "round", "stroke-dasharray": 700, "stroke-dashoffset": 700, style: "transition:stroke-dashoffset 1.05s cubic-bezier(.22,1,.36,1) .15s;" });
    const actArea = svgEl("path", { d: actCurveD + " L492 178 L44 178 Z", fill: "url(#actAreaGrad)", style: "clip-path:inset(0 100% 0 0);opacity:0;transition:clip-path 1.05s cubic-bezier(.22,1,.36,1) .15s, opacity .4s ease .15s;" });
    const actLowPt = svgEl("g", { style: "opacity:0;transition:opacity .35s ease .18s;" }, [
      svgEl("circle", { cx: 44, cy: 148, r: 3.5, fill: "#f7a146", stroke: "var(--surface)", "stroke-width": 1.5 }),
      Object.assign(svgEl("text", { x: 52, y: 146, fill: "var(--ink)", "font-size": 9.5, "font-weight": 600 }), { textContent: "Low 1.8d" }),
    ]);
    const actHighPt = svgEl("g", { style: "opacity:0;transition:opacity .4s ease .95s;" }, [
      svgEl("circle", { cx: 492, cy: 38, r: 4, fill: "var(--orange)", stroke: "var(--surface)", "stroke-width": 1.8 }),
      Object.assign(svgEl("text", { x: 482, y: 34, "text-anchor": "end", fill: "var(--ink)", "font-size": 9.5, "font-weight": 600 }), { textContent: "High 5.1d" }),
    ]);
    const actPulse = h("span", { class: "ds-pulse" });
    const actPulseWrap = h("div", { class: "ds-ab", style: "left:482px;top:91px;width:10px;height:10px;border-radius:999px;background:var(--orange);border:1.5px solid var(--surface);" }, [actPulse]);
    const actChart = h("div", { class: "ds-ab ds-mv dti-wgt", style: "left:0px;top:32px;width:520px;height:300px;overflow:hidden;z-index:2;padding:14px 16px 12px;display:flex;flex-direction:column;justify-content:space-between;" }, [
      h("div", { class: "dti-wgt-head" }, [
        h("div", {}, [
          h("div", { style: "font-size:12.5px;font-weight:600;color:var(--ink);", text: "Turnaround · North Over Time" }),
          h("div", { class: "dti-wgt-sub", text: "Tracks north_turnaround_days against 4-day SLA threshold" }),
        ]),
        h("span", { class: "ds-mono", style: "display:flex;align-items:center;gap:6px;font-size:10.5px;color:#15803d;flex:none;" }, [h("span", { style: "width:7px;height:7px;border-radius:999px;background:#16a34a;" }), "Live"]),
      ]),
      svgEl("svg", { width: "100%", height: 204, viewBox: "0 0 510 204", "aria-hidden": "true", style: "display:block;" }, [
        svgEl("defs", {}, [
          svgEl("linearGradient", { id: "actAreaGrad", x1: 0, y1: 0, x2: 0, y2: 1 }, [
            svgEl("stop", { offset: "0%", "stop-color": "#f79f44", "stop-opacity": "0.24" }),
            svgEl("stop", { offset: "100%", "stop-color": "#f79f44", "stop-opacity": "0.02" }),
          ]),
        ]),
        ...[22, 61, 100, 139, 178].map((gy) => svgEl("line", { x1: 38, y1: gy, x2: 496, y2: gy, stroke: "var(--line)", "stroke-dasharray": "3 3" })),
        ...[["6.0", 25], ["4.5", 64], ["3.0", 103], ["1.5", 142], ["0", 181]].map(([t, ty]) =>
          Object.assign(svgEl("text", { x: 31, y: ty, "text-anchor": "end", fill: "var(--ink-faint)", "font-size": 9.5 }), { textContent: t })
        ),
        svgEl("line", { x1: 38, y1: 74, x2: 496, y2: 74, stroke: "var(--ds-red)", "stroke-width": 1.1, "stroke-dasharray": "4 4" }),
        Object.assign(svgEl("text", { x: 44, y: 67, fill: "var(--ds-red)", "font-family": "var(--font-body)", "font-size": 9.5, "font-weight": 600 }), { textContent: "MAX 4.0 DAYS" }),
        Object.assign(svgEl("text", { x: 492, y: 108, "text-anchor": "end", fill: "var(--ink-faint)", "font-size": 9.5 }), { textContent: "Avg 3.4d" }),
        actArea,
        actLine,
        actLowPt,
        actHighPt,
        ...[["Jul 24", 48], ["Sep 24", 138], ["Nov 24", 228], ["Jan 25", 318], ["Mar 25", 408], ["Nov 25", 488]].map(([t, tx]) =>
          Object.assign(svgEl("text", { x: tx, y: 196, "text-anchor": "middle", fill: "var(--ink-faint)", "font-size": 9.5 }), { textContent: t })
        ),
      ]),
      h("div", { class: "dti-wgt-foot" }, [
        h("span", { html: "Latest <b>5.1d</b>" }),
        h("span", { html: "High <b>5.1d</b>" }),
        h("span", { html: "Low <b>1.8d</b>" }),
        h("span", { html: "Average <b>3.4d</b>" }),
      ]),
      actPulseWrap,
    ]);
    stepLayer.appendChild(actChart);

    const flowEls = [["Trigger", "North turnaround above 4 days", ICONS.clock], ["Condition", "Open POs with SP-3 are late", ICONS.filter], ["Action", "Draft: expedite 3 purchase orders", ICONS.doc]].map(([k, t, icon], i) => {
      const el = h("div", { class: "ds-ab ds-mv ds-mc", style: `left:620px;top:${32 + i * 100}px;width:440px;height:64px;display:flex;align-items:center;gap:12px;padding:0 14px;z-index:2;transition-delay:${(i * 0.14).toFixed(2)}s;` }, [
        h("span", { style: "width:36px;height:36px;border-radius:7px;display:grid;place-items:center;background:var(--surface-soft);color:var(--ink);flex:none;" }, [svgIcon(icon)]),
        h("span", { style: "display:flex;flex-direction:column;" }, [h("span", { class: "ds-lab", style: "color:var(--ink-faint);", text: k }), h("span", { style: "font-size:15px;font-weight:500;", text: t })]),
      ]);
      stepLayer.appendChild(el);
      return el;
    });
    const connEls = [0, 1].map((i) => {
      const el = h("div", { class: "ds-ab ds-mv", style: `left:839px;top:${96 + i * 100}px;width:1px;height:36px;background:var(--line);` }, [h("span", { class: "ds-dotv" })]);
      stepLayer.appendChild(el);
      return el;
    });
    const fanEls = [["Team chat · #ops-north", "Posted summary with trace and approval", ICONS.chat, 40], ["Email · supplier SP-3", "Expedite request sent for 3 POs", ICONS.mail, 390], ["ERP · purchase_orders", "3 POs updated · priority raised", ICONS.erp, 740]].map(([k, t, icon, tx], i) => {
      const el = h("div", { class: "ds-ab ds-mv ds-mc", style: `width:320px;height:88px;padding:14px 16px;display:flex;gap:12px;z-index:3;transition-delay:${(i * 0.12).toFixed(2)}s;` }, [
        h("span", { style: "width:36px;height:36px;border-radius:7px;display:grid;place-items:center;background:var(--surface-soft);color:var(--ink);flex:none;" }, [svgIcon(icon)]),
        h("span", { style: "display:flex;flex-direction:column;gap:4px;" }, [h("span", { class: "ds-mono", style: "font-size:11px;color:var(--ink-faint);", text: k }), h("span", { style: "font-size:14px;line-height:20px;", text: t })]),
      ]);
      stepLayer.appendChild(el);
      return { el, tx };
    });

    const backdrop = h("div", { class: "ds-ab ds-mv", style: "inset:0;background:rgba(29,34,43,.62);border-radius:8px;pointer-events:none;z-index:7;" });
    const rejectBtn = h("button", { type: "button", class: "ds-btn", text: "Reject" });
    const approveBtn = h("button", { type: "button", class: "ds-btn ds-btn--primary", text: "Approve" });
    rejectBtn.addEventListener("click", () => go(6));
    approveBtn.addEventListener("click", () => go(8));
    const modal = h("div", { class: "ds-ab ds-mv ds-mc dti-node--focus", style: "left:330px;top:130px;width:440px;z-index:8;padding:22px;display:flex;flex-direction:column;gap:14px;" }, [
      h("div", { style: "display:flex;align-items:center;gap:12px;" }, [
        h("span", { class: "ds-mono", style: "width:40px;height:40px;border-radius:8px;background:var(--ds-pink);color:#ffffff;display:grid;place-items:center;font-weight:700;", text: "MR" }),
        h("span", { style: "display:flex;flex-direction:column;" }, [h("span", { class: "ds-lab", style: "color:var(--ds-pink);", text: "Approval needed" }), h("span", { style: "font-size:14px;color:var(--ink-muted);", text: "Ops lead · requested 06:01" })]),
      ]),
      h("div", { style: "font-family:var(--font-display);font-weight:600;font-size:21px;line-height:27px;letter-spacing:-.02em;", text: "Expedite 3 purchase orders with supplier SP-3" }),
      h("div", { class: "ds-mono", style: "display:flex;gap:16px;font-size:12px;color:var(--ink-muted);" }, [h("span", { text: "3 POs" }), h("span", { text: "North region" }), h("span", { text: "[$ impact]" })]),
      h("div", { style: "display:flex;gap:10px;justify-content:flex-end;" }, [rejectBtn, approveBtn]),
    ]);
    const auditBar = h("div", { class: "ds-ab ds-mv ds-mc", style: "left:40px;top:476px;width:1020px;height:56px;display:flex;align-items:center;padding:0 18px;z-index:3;" }, [
      h("span", { class: "ds-lab", style: "margin-right:18px;", text: "Audit" }),
      ...[["06:00", "Detected"], ["06:01", "Drafted"], ["06:14", "Approved by MR"], ["06:14", "3 POs updated"]].map(([t, l]) =>
        h("span", { style: "display:flex;align-items:center;gap:8px;flex:1;font-size:13px;" }, [h("span", { class: "ds-mono", style: "color:var(--ink-faint);font-size:11px;", text: t }), l])),
      h("span", { class: "ds-mono", style: "padding:5px 12px;border-radius:999px;border:1px solid color-mix(in srgb,#16a34a 36%,var(--line));color:#15803d;font-size:12px;font-weight:600;display:flex;align-items:center;gap:6px;", text: "✓ POs expedited" }),
    ]);
    stage.appendChild(backdrop);
    stepLayer.append(modal, auditBar);

    let step0Tables = TB.map((t) => [...t.p0]);
    let step1Tables = TB.map((t) => [...t.p1]);
    let step4Tables = [0, 279, 558, 880];
    let step1TableW = 220;
    let step4TableW = 220;
    let dqBoxes = DQ.map((d) => [d[3], d[5]]);
    let dqThresholds = {
      "shipments.ship_date": 220,
      "orders.order_id": 490,
      "orders.unit_price": 545,
      "orders.order_date": 600,
    };
    let fanHomeX = Math.round(1100 * 0.53);

    function syncStageLayout(w) {
      /* Step 0: Connect (0 .. w, zero x-padding) */
      const srcX = 0;
      const srcW = Math.max(198, Math.min(244, Math.round(w * 0.168)));
      const hubW = 148;
      const hubH = 124;
      const hubX = Math.round(w * 0.275);
      const hubY = 210;
      const midX = Math.round(w * 0.455);
      const midW = Math.max(256, Math.min(340, Math.round(w * 0.24)));

      srcCards.forEach((card, i) => {
        card.style.left = srcX + "px";
        card.style.top = (46 + i * 78) + "px";
        card.style.width = srcW + "px";
      });
      dtiHub.style.left = hubX + "px";
      dtiHub.style.top = hubY + "px";
      dtiHub.style.width = hubW + "px";
      dtiHub.style.height = hubH + "px";

      destCard.style.left = midX + "px";
      destCard.style.width = midW + "px";
      transCard.style.left = midX + "px";
      transCard.style.width = midW + "px";

      const rMin = midX + midW + Math.max(36, Math.round((w - (midX + midW) - 224) * 0.14));
      const rMax = Math.max(rMin + 24, w - 224);
      const shipX = Math.round(rMin + (rMax - rMin) * 0.18);
      step0Tables = [
        [rMin, 152, -3.5],
        [Math.round(rMin + (rMax - rMin) * 0.62), 62, 2.5],
        [rMax, 220, -2.5],
        [shipX, 328, 3.5],
      ];

      const srcRight = srcX + srcW;
      const srcSpan = hubX - srcRight;
      const hubRight = hubX + hubW;
      const midSpan = midX - hubRight;
      const midRight = midX + midW;

      const threads = [
        ...SRC_ITEMS.map((_, i) => [
          srcRight,
          46 + i * 78 + 25,
          Math.round(srcRight + srcSpan * 0.5),
          hubX,
          hubY + 22 + i * 16,
          +(2.4 + (i % 3) * 0.2).toFixed(2),
          +(i * 0.35).toFixed(2),
        ]),
        [hubRight, hubY + 46, Math.round(hubRight + midSpan * 0.5), midX, 168, 2.2, 0.3],
        [hubRight, hubY + 78, Math.round(hubRight + midSpan * 0.5), midX, 376, 2.4, 0.9],
        [midRight, 168, Math.round((midRight + rMin) * 0.5), rMin, 224, 2.1, 0.6],
        [midRight, 376, Math.round((midRight + shipX) * 0.5), shipX, 400, 2.1, 1.2],
      ];

      connSvg.setAttribute("width", String(w));
      connSvg.setAttribute("viewBox", `0 0 ${w} 560`);
      connSvg.replaceChildren(
        ...threads.map(([x1, y1, mx, x2, y2, dur, delay]) =>
          createWireGroup(x1, y1, mx, y1, mx, y2, x2, y2, dur, delay)
        )
      );

      /* Steps 1-3: Prepare (ER tables + links + DQ checks, flush 0 .. w) */
      step1TableW = Math.max(220, Math.min(276, Math.round(w * 0.215)));
      const ordX = Math.round((w - step1TableW) * 0.41);
      const skuX = w - step1TableW;
      step1Tables = [
        [0, 60],
        [ordX, 60],
        [skuX, 60],
        [0, 300],
      ];
      erSvg.setAttribute("width", String(w));
      erSvg.setAttribute("viewBox", `0 0 ${w} 560`);
      const erSpecs = [
        [
          `M${step1TableW} 109 C${Math.round((step1TableW + ordX) / 2)} 109 ${Math.round((step1TableW + ordX) / 2)} 135 ${ordX} 135`,
          step1TableW, 109, ordX, 135, step1TableW + 6, 102, ordX - 16, 128,
        ],
        [
          `M${skuX} 109 C${Math.round((skuX + ordX + step1TableW) / 2)} 109 ${Math.round((skuX + ordX + step1TableW) / 2)} 161 ${ordX + step1TableW} 161`,
          skuX, 109, ordX + step1TableW, 161, skuX - 14, 102, ordX + step1TableW + 6, 154,
        ],
        [
          `M${ordX} 109 C${Math.round(ordX * 0.55)} 109 ${Math.round(step1TableW + (ordX - step1TableW) * 0.45)} 375 ${step1TableW} 375`,
          ordX, 109, step1TableW, 375, ordX - 16, 102, step1TableW + 6, 368,
        ],
      ];
      erSpecs.forEach(([d, x1, y1, x2, y2, tx1, ty1, tx2, ty2], idx) => {
        const ln = linkEls[idx];
        ln.path.setAttribute("d", d);
        ln.c1.setAttribute("cx", String(x1));
        ln.c1.setAttribute("cy", String(y1));
        ln.c2.setAttribute("cx", String(x2));
        ln.c2.setAttribute("cy", String(y2));
        ln.t1.setAttribute("x", String(tx1));
        ln.t1.setAttribute("y", String(ty1));
        ln.t2.setAttribute("x", String(tx2));
        ln.t2.setAttribute("y", String(ty2));
      });

      const dqPopW = Math.min(290, Math.max(250, Math.round(w * 0.22)));
      dqBoxes = [
        [ordX, Math.max(220, step1TableW)],
        [ordX + step1TableW + 18, dqPopW],
        [ordX + step1TableW + 18, dqPopW],
        [step1TableW + 18, Math.min(270, Math.max(230, ordX - step1TableW - 24))],
      ];
      dqEls.forEach((p, idx) => {
        p.el.style.left = dqBoxes[idx][0] + "px";
        p.el.style.width = dqBoxes[idx][1] + "px";
      });
      const dqPanelW = Math.round(Math.min(440, Math.max(370, w * 0.34)));
      dqPanel.style.left = (w - dqPanelW) + "px";
      dqPanel.style.width = dqPanelW + "px";
      dqThresholds = {
        "shipments.ship_date": Math.round(step1TableW * 0.85),
        "orders.order_id": Math.round(ordX + step1TableW * 0.32),
        "orders.unit_price": Math.round(ordX + step1TableW * 0.57),
        "orders.order_date": Math.round(ordX + step1TableW * 0.82),
      };

      /* Steps 4-6: Clean & Ask (Gold tables, KPIs, Charts & Ask card flush 0 .. w) */
      const g4 = 16;
      step4TableW = Math.floor((w - 3 * g4) / 4);
      step4Tables = [0, step4TableW + g4, (step4TableW + g4) * 2, w - step4TableW];
      const kpiW = step4TableW;
      const kpiX = step4Tables;
      mCardEls.forEach(({ el }, i) => {
        el.style.left = kpiX[i] + "px";
        el.style.width = kpiW + "px";
      });

      const segW = Math.floor((w - g4) / 2);
      regCard.style.left = "0px";
      regCard.style.width = segW + "px";
      custCard.style.left = (w - segW) + "px";
      custCard.style.width = segW + "px";

      const askX = Math.max(segW + 40, Math.round(w * 0.54));
      const askW = w - askX;
      askPopup.style.left = askX + "px";
      askPopup.style.width = askW + "px";

      const tCenters = step4Tables.map((x) => Math.round(x + step4TableW / 2));
      const kCenters = kpiX.map((x) => Math.round(x + kpiW / 2));
      const gap1X = Math.round((kpiX[0] + kpiW + kpiX[1]) / 2);
      const gap2X = Math.round((kpiX[2] + kpiW + kpiX[3]) / 2);

      const feedSpecs = [
        [tCenters[1] - 10, 152, tCenters[1] - 10, 168, kCenters[0], 162, kCenters[0], 180, 2.4, 0, "kpi", true],
        [tCenters[1] + 2, 152, tCenters[1] + 2, 166, kCenters[1] - 8, 166, kCenters[1] - 8, 180, 1.8, 0.35, "kpi", true],
        [tCenters[3] - 10, 100, tCenters[3] - 10, 148, kCenters[1] + 12, 144, kCenters[1] + 12, 180, 2.7, 0.65, "kpi", true],
        [tCenters[3] + 4, 100, tCenters[3] + 4, 144, kCenters[2], 138, kCenters[2], 180, 2.3, 0.25, "kpi", false],
        [tCenters[1] + 14, 152, tCenters[1] + 14, 168, kCenters[3] - 12, 150, kCenters[3] - 12, 180, 2.6, 0.9, "kpi", false],
        [tCenters[2], 100, tCenters[2], 142, kCenters[3] + 12, 140, kCenters[3] + 12, 180, 2.3, 0.5, "kpi", false],
        [tCenters[0] - 6, 126, gap1X, 132, gap1X, 190, gap1X, 318, 2.5, 0.2, "seg", true],
        [tCenters[0] + 12, 126, Math.round(w * 0.38), 158, gap2X, 152, gap2X, 318, 2.9, 0.75, "seg", false],
        [kpiX[1] + kpiW, 241, Math.round((kpiX[1] + kpiW + askX) / 2), 241, Math.round((kpiX[1] + kpiW + askX) / 2), 276, askX, 276, 1.9, 0.15, "ask", true],
        [segW, 392, Math.round((segW + askX) / 2), 392, Math.round((segW + askX) / 2), 316, askX, 316, 2.1, 0.65, "ask", true],
      ];
      feedSvg.setAttribute("width", String(w));
      feedSvg.setAttribute("viewBox", `0 0 ${w} 560`);
      feedWires = feedSpecs.map(([x1, y1, cx1, cy1, cx2, cy2, x2, y2, dur, delay, group, ask]) => {
        const g = createWireGroup(x1, y1, cx1, cy1, cx2, cy2, x2, y2, dur, delay, { class: "ds-mv", opacity: 0 });
        return { g, group, ask };
      });
      feedSvg.replaceChildren(...feedWires.map((f) => f.g));

      /* Steps 7-8: Act (Chart, Workflow, Outcome fan & Audit bar flush 0 .. w) */
      const actW = Math.round((w - 28) * 0.49);
      const flowX = actW + 28;
      const flowW = w - flowX;
      fanHomeX = Math.round(flowX + flowW * 0.15);

      actChart.style.left = "0px";
      actChart.style.width = actW + "px";
      const svgBoxW = actW - 32;
      const sSvg = Math.min(1, svgBoxW / 510);
      const offX = Math.max(0, (svgBoxW - 510 * sSvg) / 2);
      actPulseWrap.style.left = Math.round(16 + offX + 492 * sSvg - 5) + "px";

      flowEls.forEach((el) => {
        el.style.left = flowX + "px";
        el.style.width = flowW + "px";
      });
      connEls.forEach((el) => {
        el.style.left = Math.round(flowX + flowW / 2) + "px";
      });

      const fanW = Math.floor((w - 32) / 3);
      const fanXs = [0, fanW + 16, w - fanW];
      fanEls.forEach((f, i) => {
        f.tx = fanXs[i];
        f.el.style.width = fanW + "px";
      });

      modal.style.left = Math.round((w - 440) / 2) + "px";
      auditBar.style.left = "0px";
      auditBar.style.width = w + "px";
    }

    function applyTablePositions() {
      tableEls.forEach(({ wrap, spec }, i) => {
        let x, y, tw, tf, o = "1";
        if (s === 0) {
          const p0 = step0Tables[i] || spec.p0;
          x = p0[0]; y = p0[1]; tw = 220; tf = `rotate(${p0[2]}deg)`;
        }
        else if (s <= 3) {
          const p1 = step1Tables[i] || spec.p1;
          x = p1[0]; y = p1[1]; tw = step1TableW; tf = "none";
        }
        else if (s <= 6) {
          x = step4Tables[i]; y = 36; tw = step4TableW; tf = "none"; o = s === 6 ? "0.45" : "1";
        }
        else {
          x = step4Tables[i]; y = 20; tw = step4TableW; tf = "scale(.9)"; o = "0";
        }
        wrap.style.left = x + "px";
        wrap.style.top = y + "px";
        wrap.style.width = tw + "px";
        wrap.style.transform = tf;
        wrap.style.opacity = o;
      });
    }

    function syncFeedOpacity() {
      const F4 = s === 4 || s === 5 || s === 6;
      const F5 = s === 5 || s === 6;
      feedWires.forEach(({ g, group, ask }) => {
        const show = group === "ask" ? s === 6 : group === "seg" ? F5 : F4;
        g.setAttribute("opacity", show ? (s === 6 && !ask ? "0.22" : "1") : "0");
      });
    }

    function syncActFanPositions() {
      fanEls.forEach(({ el, tx }) => {
        el.style.left = (s === 8 ? tx : fanHomeX) + "px";
        el.style.top = (s === 8 ? 360 : 240) + "px";
        el.style.opacity = s === 8 ? "1" : "0";
        el.style.transform = `scale(${s === 8 ? 1 : 0.5})`;
      });
    }

    function syncPrepareScan(pos) {
      const scanT = reduceMotion ? (s >= 3 ? 1 : 0.5) : Math.min(1, Math.max(0, (pos - 2.0) / 1.75));
      const scanX = scanT * (virtW - 2);
      const dqOn = s === 2 || s === 3;
      const allFixed = scanT >= 0.92;

      scanBeam.style.display = dqOn ? "block" : "none";
      scanBeam.style.left = Math.round(scanX) + "px";

      if (dqOn) {
        statusText.textContent = allFixed ? STATS[3] : STATS[2];
        statusIcon.replaceChildren(
          allFixed
            ? svgIcon(ICONS.check, 14, "#16a34a", 2.4)
            : h("span", { class: "ds-spin", style: "color:var(--orange);" })
        );
      }

      tableEls.forEach(({ fieldEls }) => {
        fieldEls.forEach(({ row, label, iconHolder, key }) => {
          const isF = FLAGGED.has(key) && dqOn;
          if (!isF) return;
          const fixed = scanX >= (dqThresholds[key] || Math.round(virtW * 0.5));
          row.style.background = fixed ? "color-mix(in srgb,#16a34a 10%,transparent)" : "color-mix(in srgb,var(--ds-amber) 12%,transparent)";
          label.style.color = fixed ? "#15803d" : "var(--ds-amber)";
          iconHolder.style.opacity = "1";
          iconHolder.style.color = fixed ? "#16a34a" : "var(--ds-amber)";
          iconHolder.replaceChildren(svgIcon(fixed ? ICONS.check : ICONS.warn, 13, "currentColor", 2.2));
        });
      });

      dqEls.forEach((p, idx) => {
        const box = dqBoxes[idx] || [DQ[idx][3], DQ[idx][5]];
        const triggerX = box[0] + box[1] * 0.45 + idx * 14;
        const fixed = scanX >= triggerX;
        p.el.style.borderColor = fixed ? "color-mix(in srgb,#16a34a 36%,var(--line))" : "color-mix(in srgb,var(--ds-amber) 36%,var(--line))";
        p.iconBox.style.background = fixed ? "#16a34a" : "var(--ds-amber)";
        p.iconBox.replaceChildren(svgIcon(fixed ? ICONS.check : ICONS.warn, 14, "currentColor", 2.4));
        p.titleEl.textContent = fixed ? "Fixed · " + p.title.toLowerCase() : p.title;
        p.detEl.textContent = fixed ? p.fix : p.det;
      });

      qValEl.textContent = String(Math.round(71 + 27 * scanT));
      qCircle.setAttribute("stroke", scanT >= 0.65 ? "#16a34a" : "var(--ds-amber)");
      qCircle.setAttribute("stroke-dashoffset", String(Math.round(91 - 85 * scanT)));
      qBadgeEl.textContent = allFixed ? "AI-ready" : "Running 128 checks";
      qBadgeEl.style.background = allFixed ? "#16a34a" : "var(--surface-soft)";
      qBadgeEl.style.color = allFixed ? "#ffffff" : "var(--ds-amber)";
      const rowThresholds = [0.28, 0.48, 0.70, 0.86];
      qRows.forEach((r, idx) => {
        const fixed = scanT >= rowThresholds[idx];
        r.valEl.textContent = fixed ? "Pass" : r.raw;
        r.valEl.style.color = fixed ? "#15803d" : "var(--ds-amber)";
      });
    }

    function setStep(next, pos = next + 0.5) {
      curPos = pos;
      if (next === s) {
        if (s === 2 || s === 3) syncPrepareScan(pos);
        return;
      }
      s = next;
      const curPhase = PH.findIndex((p) => s >= p[3] && s <= p[4]);
      const [n, name, color, , , headline] = PH[curPhase];

      kickerEl.textContent = `${n} ${name}`;
      kickerEl.style.setProperty("--ds-c", color);
      titleEl.textContent = headline;

      phaseBtns.forEach(({ btn, fillEl }, i) => {
        const [, , , a, b] = PH[i];
        const fill = s > b ? 100 : s < a ? 0 : Math.round(((s - a + 1) / (b - a + 1)) * 100);
        btn.setAttribute("aria-selected", String(i === curPhase));
        fillEl.style.width = fill + "%";
      });

      const busy = BUSY_STEPS.has(s);
      statusText.textContent = STATS[s];
      statusIcon.replaceChildren(busy ? h("span", { class: "ds-spin", style: `color:${color};` }) : svgIcon(ICONS.check, 14, "#16a34a", 2.4));

      /* Step 0 source connector cards + DataToInsights hub + Destination Warehouse & Transient Buffer */
      const cOn = s === 0;
      connSvg.style.opacity = cOn ? "1" : "0";
      dtiHub.style.opacity = cOn ? "1" : "0";
      dtiHub.style.transform = `scale(${cOn ? 1 : 0.9})`;
      [destCard, transCard].forEach((card, idx) => {
        card.style.opacity = cOn ? "1" : "0";
        card.style.transform = `translateY(${cOn ? 0 : 14}px) scale(${cOn ? 1 : 0.96})`;
        card.style.pointerEvents = cOn ? "auto" : "none";
        card.style.transitionDelay = cOn ? (0.08 + idx * 0.08).toFixed(2) + "s" : "0s";
      });
      srcCards.forEach((c, idx) => {
        c.style.opacity = cOn ? "1" : "0";
        c.style.transform = `translateX(${cOn ? 0 : -24}px)`;
        c.style.transitionDelay = cOn ? (idx * 0.05).toFixed(2) + "s" : "0s";
      });

      /* ER links */
      const lv = s >= 1 && s <= 3;
      linkEls.forEach(({ path, ends }) => {
        path.setAttribute("stroke-dashoffset", lv ? "0" : "1200");
        path.setAttribute("opacity", lv ? "1" : "0");
        ends.forEach((e) => e.setAttribute("opacity", lv ? "1" : "0"));
      });

      /* 4 tables with app layer accents (SOURCE -> SILVER -> GOLD) */
      applyTablePositions();
      tableEls.forEach(({ wrap, layerBadge, fieldEls }) => {
        wrap.style.borderColor = "var(--line)";
        wrap.style.borderTopColor = "var(--line)";
        layerBadge.className = "dti-badge " + (s === 0 ? "dti-badge--src" : s >= 4 ? "dti-badge--gld" : "dti-badge--slv");
        layerBadge.textContent = s === 0 ? "SOURCE" : s >= 4 ? "GOLD" : "SILVER";

        const org = s >= 4;
        fieldEls.forEach(({ row, skel, label, badge, iconHolder, key, hasKey }) => {
          const isF = FLAGGED.has(key) && (s === 2 || s === 3);
          const warn = isF && s === 2;
          const fix = isF && s === 3;
          const keep = KEEP.has(key);
          row.style.height = org && !keep ? "0px" : "26px";
          row.style.opacity = org && !keep ? "0" : "1";
          row.style.borderBottomWidth = org && !keep ? "0px" : "1px";
          row.style.background = warn ? "color-mix(in srgb,var(--ds-amber) 12%,transparent)" : fix ? "color-mix(in srgb,#16a34a 10%,transparent)" : org ? "color-mix(in srgb,var(--orange) 6%,transparent)" : "transparent";
          skel.style.opacity = s === 0 ? "1" : "0";
          label.style.opacity = s >= 1 ? "1" : "0";
          label.style.color = warn ? "var(--ds-amber)" : fix ? "#15803d" : "var(--ink)";
          badge.style.opacity = hasKey && s >= 1 ? "1" : "0";
          iconHolder.style.opacity = isF ? "1" : "0";
          iconHolder.style.color = warn ? "var(--ds-amber)" : "#16a34a";
          if (isF) iconHolder.replaceChildren(svgIcon(warn ? ICONS.warn : ICONS.check, 13, "currentColor", 2.2));
        });
      });

      /* DQ popups & panel */
      const dqOn = s === 2 || s === 3;
      dqEls.forEach((p) => {
        p.el.style.opacity = dqOn ? "1" : "0";
        p.el.style.transform = `scale(${dqOn ? 1 : 0.7})`;
        p.el.style.transitionDelay = dqOn ? (p.i * 0.08).toFixed(2) + "s" : "0s";
      });
      dqPanel.style.opacity = dqOn ? "1" : "0";
      dqPanel.style.transform = `translateY(${dqOn ? 0 : 16}px)`;
      syncPrepareScan(curPos);

      /* Clean feeds, metrics, segments, Ask popup */
      const F4 = s === 4 || s === 5 || s === 6;
      const F5 = s === 5 || s === 6;
      syncFeedOpacity();
      mCardEls.forEach(({ el, spkArea, spkLine }, i) => {
        el.style.opacity = F4 ? (s === 6 && i >= 2 ? "0.3" : "1") : "0";
        el.style.transform = `translateY(${F4 ? 0 : 18}px)`;
        el.style.transitionDelay = s === 4 ? (i * 0.12).toFixed(2) + "s" : "0s";
        el.style.borderColor = s === 6 && i === 1 ? "var(--ds-amber)" : "var(--line)";
        if (spkLine) spkLine.style.strokeDashoffset = F4 ? "0" : "96";
        if (spkArea) spkArea.style.opacity = F4 ? "1" : "0";
      });
      donutArcs.forEach(({ el, dash }) => {
        el.style.strokeDasharray = F5 ? dash : "0 301.6";
      });
      donutPctEls.forEach((tEl) => {
        tEl.style.opacity = F5 ? "1" : "0";
      });
      custBars.forEach(({ el, pct }) => {
        el.style.width = F5 ? pct : "0%";
      });
      segEls.forEach(({ card, rowEls, g }) => {
        card.style.opacity = F5 ? (s === 6 && g === 1 ? "0.3" : "1") : "0";
        card.style.transform = `translateY(${F5 ? 0 : 18}px)`;
        card.style.transitionDelay = s === 5 ? (g * 0.15).toFixed(2) + "s" : "0s";
        rowEls.forEach(({ row, nameEl, barEl, timeEl, pct, j }) => {
          const hi = s === 6 && g === 0 && j === 0;
          row.style.background = hi ? "color-mix(in srgb,var(--ds-amber) 12%,transparent)" : "transparent";
          nameEl.style.color = hi ? "var(--ds-amber)" : "var(--ink)";
          barEl.style.width = F5 ? pct : "0";
          barEl.style.background = hi ? "var(--orange)" : "linear-gradient(90deg,rgba(247,159,68,.28),#f79f44)";
          timeEl.style.color = hi ? "var(--ds-amber)" : "var(--ink-muted)";
        });
      });
      askPopup.style.opacity = s === 6 ? "1" : "0";
      askPopup.style.transform = `translateY(${s === 6 ? 0 : 20}px) scale(${s === 6 ? 1 : 0.95})`;

      /* Act */
      const av = s >= 7;
      actChart.style.opacity = av ? "1" : "0";
      actChart.style.transform = `translateY(${av ? 0 : 16}px)`;
      actLine.style.strokeDashoffset = av ? "0" : "700";
      actArea.style.clipPath = av ? "inset(0 0 0 0)" : "inset(0 100% 0 0)";
      actArea.style.opacity = av ? "1" : "0";
      actLowPt.style.opacity = av ? "1" : "0";
      actHighPt.style.opacity = av ? "1" : "0";
      actPulse.style.display = av ? "block" : "none";
      flowEls.forEach((el) => {
        el.style.opacity = av ? "1" : "0";
        el.style.transform = `translateX(${av ? 0 : 30}px)`;
      });
      connEls.forEach((el) => { el.style.opacity = av ? "1" : "0"; });
      syncActFanPositions();
      backdrop.style.opacity = s === 7 ? "1" : "0";
      modal.style.opacity = s === 7 ? "1" : "0";
      modal.style.pointerEvents = s === 7 ? "auto" : "none";
      modal.style.transform = `translateY(${s === 7 ? 0 : 24}px) scale(${s === 7 ? 1 : 0.92})`;
      modal.style.transitionDelay = s === 7 ? "0.7s" : "0s";
      backdrop.style.transitionDelay = s === 7 ? "0.7s" : "0s";
      auditBar.style.opacity = s === 8 ? "1" : "0";
      auditBar.style.transform = `translateY(${s === 8 ? 0 : 12}px)`;
    }

    function layout() {
      const wrap = storySec.querySelector(".ds-wrap");
      const head = storySec.querySelector(".ds-head");
      const availW = wrap ? wrap.clientWidth : window.innerWidth;
      const pinPad = parseFloat(getComputedStyle(pin).paddingTop) + parseFloat(getComputedStyle(pin).paddingBottom);
      const headH = (head ? head.offsetHeight : 84) + (subbar ? subbar.offsetHeight + 8 : 0);
      const availH = Math.max(240, pin.clientHeight - pinPad - headH - 12);
      sc = Math.max(0.28, Math.min(availW / 1100, availH / 560, 1.55));
      virtW = Math.max(1100, Math.round(availW / sc));
      outer.style.width = Math.round(virtW * sc) + "px";
      outer.style.height = Math.round(560 * sc) + "px";
      stage.style.width = virtW + "px";
      stage.style.transform = `scale(${sc})`;
      syncStageLayout(virtW);
      syncFeedOpacity();
      syncActFanPositions();
      applyTablePositions();
    }

    function measure() {
      const r = storySec.getBoundingClientRect();
      const total = Math.max(1, r.height - pin.offsetHeight);
      const p = Math.min(1, Math.max(0, -r.top / total));
      const pos = p * 9;
      setStep(Math.min(8, Math.floor(pos)), pos);
    }

    layout();
    setStep(0, 0);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", () => { layout(); measure(); });
  })();

  /* ---------- 2. INDUSTRY REDEFINED: THREE JOBS, REBUILT AROUND AI ---------- */
  (() => {
    const tabsEl = document.getElementById("ds-redef-tabs");
    const panelEl = document.getElementById("ds-redef-panel");
    if (!tabsEl || !panelEl) return;

    const DI = [
      {
        name: "Reporting", c: "var(--ds-pink)", icon: ICONS.doc, bt: "[n] days a cycle", at: "Runs itself",
        before: [["Export from ERP", 2], ["Clean in spreadsheets", 4], ["Build the deck", 3], ["Review and email", 2]],
        after: [["Scheduled report", 2.1], ["Alert on change", 1.9]], free: 8.0,
        shifts: [["Monthly deck", "Live report"], ["Static numbers", "Traced numbers"], ["You pull it", "It comes to you"]],
        sl: "Monthly reporting", sv: "[n]d → [n]h",
      },
      {
        name: "Data engineering", c: "var(--ds-teal)", icon: ICONS.db, bt: "[n] weeks per source", at: "Hours per source",
        before: [["Hand-build pipelines", 4], ["Write quality checks", 3], ["Fix broken jobs", 3], ["Document lineage", 2]],
        after: [["Managed connector", 2.1], ["Auto checks & fixes", 2.0]], free: 7.9,
        shifts: [["Hand-built ETL", "Managed pipelines"], ["Broken-job tickets", "Fixes you approve"], ["Wiki lineage", "Lineage by default"]],
        sl: "New source live", sv: "[n]w → [n]h",
      },
      {
        name: "Analytics", c: "var(--ds-amber)", icon: ICONS.bars, bt: "[n] days per question", at: "Minutes per question",
        before: [["Ticket to data team", 3], ["Wait in queue", 4], ["Write SQL", 2], ["Back-and-forth", 3]],
        after: [["Ask in plain English", 2.2], ["Traced answer", 1.8]], free: 8.0,
        shifts: [["A queue", "An answer"], ["SQL", "Plain English"], ["An insight", "An action"]],
        sl: "Time to answer", sv: "[n]d → [n]m",
      },
    ];

    let cur = 0;
    const btns = DI.map((d, i) => {
      const btn = h("button", { type: "button", role: "tab", class: "ds-redef-tab", "aria-selected": String(i === 0), style: `--tab-c:${d.c}` }, [
        svgIcon(d.icon, 16),
        d.name,
      ]);
      btn.addEventListener("click", () => select(i));
      tabsEl.appendChild(btn);
      return btn;
    });

    function select(idx) {
      cur = idx;
      btns.forEach((b, i) => b.setAttribute("aria-selected", String(i === idx)));
      const d = DI[idx];
      panelEl.replaceChildren(h("div", { class: "ds-redef-card" }, [
        h("div", {}, [
          h("div", { class: "ds-redef-rowhead" }, [h("span", { class: "ds-lab", text: "The old way" }), h("span", { class: "ds-mono", style: "font-size:12px;color:var(--ink-faint);", text: d.bt })]),
          h("div", { class: "ds-redef-bars" }, d.before.map(([n, f], j) =>
            h("div", { class: "ds-redef-bar ds-redef-old", style: `flex:${f} 1 0;animation-delay:${(j * 0.1).toFixed(2)}s;` }, [svgIcon(ICONS.user, 15), h("span", { text: n })]))),
        ]),
        h("div", {}, [
          h("div", { class: "ds-redef-rowhead" }, [h("span", { class: "ds-lab", style: `color:${d.c};`, text: "With DataToInsights" }), h("span", { class: "ds-mono", style: `font-size:12px;color:${d.c};font-weight:600;`, text: d.at })]),
          h("div", { class: "ds-redef-bars" }, [
            ...d.after.map(([n, f], j) => h("div", { class: "ds-redef-bar ds-redef-new", style: `flex:${f} 1 0;background:${d.c};animation-delay:${(0.4 + j * 0.1).toFixed(2)}s;` }, [svgIcon(ICONS.bolt, 15), h("span", { text: n })])),
            h("div", { class: "ds-redef-free", style: `flex:${d.free} 1 0;color:${d.c};` }, [svgIcon(ICONS.clock, 16), h("span", { text: "Time back to your team" })]),
          ]),
        ]),
        h("div", { class: "ds-redef-shifts" }, [
          ...d.shifts.map(([from, to], j) => h("div", { class: "ds-redef-shift", style: `animation-delay:${(0.35 + j * 0.08).toFixed(2)}s;` }, [
            h("span", { class: "ds-redef-from", text: from }),
            h("span", { class: "ds-redef-to" }, [h("span", { style: `color:${d.c};`, text: "→" }), to]),
          ])),
          h("div", { class: "ds-redef-stat" }, [
            h("span", { class: "ds-lab", style: `color:${d.c};`, text: d.sl }),
            h("span", { class: "ds-mono", style: "font-size:26px;line-height:32px;font-weight:600;", text: d.sv }),
          ]),
        ]),
      ]));
    }

    select(0);
  })();

  /* ---------- 3. ASK ANYTHING SANDBOX (#s-ask) ---------- */
  const ASK_ICONS = {
    brain: "M9.5 4A3.5 3.5 0 0 0 6 7.5c0 .4.07.78.2 1.13A3.5 3.5 0 0 0 5 15.2a3.5 3.5 0 0 0 4.5 3.3V20M14.5 4A3.5 3.5 0 0 1 18 7.5c0 .4-.07.78-.2 1.13A3.5 3.5 0 0 1 19 15.2a3.5 3.5 0 0 1-4.5 3.3V20M12 4v16",
    tag: "M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01",
    bulb: "M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2h6c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z",
    sql: "M16 18 22 12 16 6M8 6 2 12 8 18",
    chevron: "m6 9 6 6 6-6",
  };

  const QUESTIONS = [
    {
      q: "Why did fill rate drop last quarter?",
      time: "2.4s",
      rowsLabel: "4 rows",
      topics: ["fill_rate", "late_receipt", "orders", "shipments", "supplier_sp3", "last_quarter"],
      kb: "Fill rate = shipped_on_time ÷ ordered_units · Late receipt flagged when received_date > promised_date + 2d.",
      sqlLines: [
        [["kw", "WITH"], ["", " receipts "], ["kw", "AS"], ["", " ("]],
        [["", "  "], ["kw", "SELECT"], ["", " supplier_id, sku_id, "], ["fn", "AVG"], ["", "(fill_rate) "], ["kw", "AS"], ["", " avg_fill_rate"]],
        [["", "  "], ["kw", "FROM"], ["", " "], ["str", "\"warehouse\".\"orders\""], ["", " o"]],
        [["", "  "], ["kw", "JOIN"], ["", " "], ["str", "\"warehouse\".\"shipments\""], ["", " s "], ["kw", "USING"], ["", " (order_id)"]],
        [["", "  "], ["kw", "WHERE"], ["", " o.order_date >= "], ["str", "'2026-07-01'"]],
        [["", "  "], ["kw", "GROUP BY"], ["", " 1, 2 "], ["kw", "ORDER BY"], ["", " avg_fill_rate "], ["kw", "ASC LIMIT"], ["", " 5"]],
        [["", ")"], ["", " "], ["kw", "SELECT"], ["", " * "], ["kw", "FROM"], ["", " receipts;"]],
      ],
      editorSql: [
        [["kw", "SELECT"], ["", " "], ["str", "\"supplier_id\""], ["", ", "], ["fn", "COUNT"], ["", "(*) "], ["kw", "AS"], ["", " order_count,"]],
        [["", "  "], ["fn", "AVG"], ["", "("], ["str", "\"fill_rate\""], ["", ") "], ["kw", "AS"], ["", " avg_fill_rate,"]],
        [["", "  "], ["fn", "MIN"], ["", "("], ["str", "\"fill_rate\""], ["", ") "], ["kw", "AS"], ["", " min_fill_rate,"]],
        [["", "  "], ["fn", "MAX"], ["", "("], ["str", "\"fill_rate\""], ["", ") "], ["kw", "AS"], ["", " max_fill_rate,"]],
        [["", "  "], ["fn", "SUM"], ["", "("], ["str", "\"late_units\""], ["", ") "], ["kw", "AS"], ["", " total_late_units"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"supply\".\"orders_q3\""]],
        [["kw", "GROUP BY"], ["", " "], ["str", "\"supplier_id\""], ["", " "], ["kw", "ORDER BY"], ["", " avg_fill_rate "], ["kw", "ASC"]],
      ],
      sources: ["orders", "shipments", "inventory.stock_daily"],
      summaryPre: "Overall fill rate dropped by ",
      fig: "6.2 pts",
      summaryPost: " last quarter. The decline is concentrated in 3 core SKUs from supplier SP-3 where average transit delays exceeded 4.5 days during August and September.",
      act: "Expedite 3 delayed POs and notify procurement lead",
      chartTitle: "On-Time Fill Rate by Supplier",
      chartSub: "Compares Q3 average fill rate across primary warehouse suppliers.",
      series: [
        { label: "SP-3 (Delayed)", val: "61.4%", pct: 61 },
        { label: "SP-7 (West)", val: "83.2%", pct: 83 },
        { label: "SP-2 (North)", val: "88.9%", pct: 89 },
        { label: "SP-1 (Core)", val: "94.6%", pct: 95 },
      ],
      foot: [["Total SKUs", "142"], ["Average", "82.0%"], ["Lowest", "SP-3 (61.4%)"]],
      lineTitle: "Weekly Fill Rate Trend (Q3)",
      lineSub: "Tracks aggregate on-time fill rate week over week from Jul through Sep.",
      linePts: [88.4, 89.1, 87.6, 86.8, 84.5, 76.2, 74.8, 79.4],
      lineLabels: ["Jul W1", "Jul W3", "Aug W1", "Aug W3", "Sep W1", "Sep W2", "Sep W3", "Sep W4"],
      lineMin: 70,
      lineMax: 95,
      lineUnit: "%",
      lineFoot: [["Start", "88.4%"], ["Trough", "74.8%"], ["Net Shift", "-6.2 pts"]],
      tableCols: ["supplier_id", "order_count", "avg_fill_rate", "min_fill_rate", "late_units"],
      tableRows: [
        ["SP-3", "184", "61.4%", "42.1%", "1,420"],
        ["SP-7", "210", "83.2%", "71.8%", "418"],
        ["SP-2", "195", "88.9%", "80.4%", "205"],
        ["SP-1", "260", "94.6%", "89.2%", "84"],
      ],
      codeSql: [
        [["cm", "-- Chart 1 (Bar): On-Time Fill Rate by Supplier"]],
        [["kw", "SELECT"]],
        [["", "  "], ["str", "\"supplier_id\""], ["", " "], ["kw", "AS"], ["", " supplier_id,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"fill_rate\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " avg_fill_rate"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"supply\".\"orders_q3\""]],
        [["kw", "GROUP BY"], ["", " "], ["str", "\"supplier_id\""]],
        [["kw", "ORDER BY"], ["", " avg_fill_rate "], ["kw", "ASC"]],
        [["kw", "LIMIT"], ["", " "], ["num", "20"]],
        [[""]],
        [["cm", "-- Chart 2 (Line): Weekly Fill Rate Trend (Q3)"]],
        [["kw", "SELECT"]],
        [["", "  "], ["fn", "DATE_TRUNC"], ["", "("], ["str", "'week'"], ["", ", "], ["str", "\"order_date\""], ["", ") "], ["kw", "AS"], ["", " week_bucket,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"fill_rate\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " weekly_fill_rate"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"supply\".\"orders_q3\""]],
        [["kw", "GROUP BY"], ["", " week_bucket"]],
        [["kw", "ORDER BY"], ["", " week_bucket "], ["kw", "ASC"]],
      ],
    },
    {
      q: "Why did yield drop on Line 3 last week?",
      time: "1.9s",
      rowsLabel: "4 rows",
      topics: ["yield_pct", "scrap_rate", "line_3", "material_lots", "quality_inspections"],
      kb: "Yield = good_units ÷ started_units · Scrap anomalies trace lot_id through MES line_events and final inspection logs.",
      sqlLines: [
        [["kw", "SELECT"], ["", " lot_id, shift, "], ["fn", "ROUND"], ["", "(good_units * 100.0 / started_units, 1) "], ["kw", "AS"], ["", " yield_pct"]],
        [["kw", "FROM"], ["", " "], ["str", "\"mes\".\"line_events\""], ["", " e"]],
        [["kw", "JOIN"], ["", " "], ["str", "\"erp\".\"material_lots\""], ["", " l "], ["kw", "USING"], ["", " (lot_id)"]],
        [["kw", "WHERE"], ["", " e.line_name = "], ["str", "'Line 3'"], ["", " "], ["kw", "AND"], ["", " e.week_num = 46"]],
        [["kw", "GROUP BY"], ["", " 1, 2 "], ["kw", "ORDER BY"], ["", " yield_pct "], ["kw", "ASC"], ["", ";"]],
      ],
      editorSql: [
        [["kw", "SELECT"], ["", " "], ["str", "\"lot_id\""], ["", ", "], ["fn", "COUNT"], ["", "(*) "], ["kw", "AS"], ["", " batch_count,"]],
        [["", "  "], ["fn", "AVG"], ["", "("], ["str", "\"yield_pct\""], ["", ") "], ["kw", "AS"], ["", " avg_yield_pct,"]],
        [["", "  "], ["fn", "MIN"], ["", "("], ["str", "\"yield_pct\""], ["", ") "], ["kw", "AS"], ["", " min_yield_pct,"]],
        [["", "  "], ["fn", "MAX"], ["", "("], ["str", "\"yield_pct\""], ["", ") "], ["kw", "AS"], ["", " max_yield_pct,"]],
        [["", "  "], ["fn", "SUM"], ["", "("], ["str", "\"scrap_units\""], ["", ") "], ["kw", "AS"], ["", " total_scrap_units"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"mes\".\"line_events\""]],
        [["kw", "WHERE"], ["", " "], ["str", "\"line_name\""], ["", " = "], ["str", "'Line 3'"], ["", " "], ["kw", "GROUP BY"], ["", " "], ["str", "\"lot_id\""]],
      ],
      sources: ["mes.line_events", "quality.inspections", "erp.material_lots"],
      summaryPre: "Line 3 scrap spiked immediately after resin lot ",
      fig: "#4471",
      summaryPost: " entered production on Tuesday, pulling shift yield down to 74.2% while other resin lots held steady above 91%.",
      act: "Quarantine lot #4471 and alert quality engineering",
      chartTitle: "Line 3 Yield by Resin Lot (Week 46)",
      chartSub: "Highlights yield consistency across active production lots on Line 3.",
      series: [
        { label: "Lot #4471", val: "74.2%", pct: 74 },
        { label: "Lot #4469", val: "89.8%", pct: 90 },
        { label: "Lot #4473", val: "92.1%", pct: 92 },
        { label: "Lot #4470", val: "93.4%", pct: 93 },
      ],
      foot: [["Inspected", "38,410"], ["Average", "87.4%"], ["Outlier", "Lot #4471 (74.2%)"]],
      lineTitle: "Daily Yield % — Line 3 (Week 46)",
      lineSub: "Shows the Tuesday drop when resin lot #4471 entered production.",
      linePts: [92.4, 74.2, 76.8, 88.5, 91.2, 92.6, 93.1],
      lineLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      lineMin: 70,
      lineMax: 96,
      lineUnit: "%",
      lineFoot: [["Baseline", "92.4%"], ["Tue Low", "74.2%"], ["Recovered", "93.1%"]],
      tableCols: ["lot_id", "batch_count", "avg_yield_pct", "min_yield_pct", "scrap_units"],
      tableRows: [
        ["#4471", "18", "74.2%", "68.5%", "1,840"],
        ["#4469", "24", "89.8%", "86.1%", "412"],
        ["#4473", "22", "92.1%", "89.4%", "290"],
        ["#4470", "26", "93.4%", "90.8%", "218"],
      ],
      codeSql: [
        [["cm", "-- Chart 1 (Bar): Line 3 Yield by Resin Lot (Week 46)"]],
        [["kw", "SELECT"]],
        [["", "  "], ["str", "\"lot_id\""], ["", " "], ["kw", "AS"], ["", " lot_id,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"yield_pct\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " avg_yield_pct"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"mes\".\"line_events\""]],
        [["kw", "WHERE"], ["", " "], ["str", "\"line_name\""], ["", " = "], ["str", "'Line 3'"]],
        [["kw", "GROUP BY"], ["", " "], ["str", "\"lot_id\""], ["", " "], ["kw", "ORDER BY"], ["", " avg_yield_pct "], ["kw", "ASC"]],
        [[""]],
        [["cm", "-- Chart 2 (Line): Daily Yield % — Line 3 (Week 46)"]],
        [["kw", "SELECT"]],
        [["", "  "], ["fn", "DATE_TRUNC"], ["", "("], ["str", "'day'"], ["", ", "], ["str", "\"event_ts\""], ["", ") "], ["kw", "AS"], ["", " prod_day,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"yield_pct\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " daily_yield"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"mes\".\"line_events\""]],
        [["kw", "WHERE"], ["", " "], ["str", "\"line_name\""], ["", " = "], ["str", "'Line 3'"], ["", " "], ["kw", "AND"], ["", " week_num = "], ["num", "46"]],
        [["kw", "GROUP BY"], ["", " prod_day "], ["kw", "ORDER BY"], ["", " prod_day "], ["kw", "ASC"]],
      ],
    },
    {
      q: "Which stores will run out of top SKUs before Friday?",
      time: "2.1s",
      rowsLabel: "4 rows",
      topics: ["days_of_cover", "top_50_skus", "on_hand", "store_inventory", "pos_sales"],
      kb: "Days of cover = current_on_hand ÷ trailing_14d_velocity · Filtered to top 50 revenue SKUs with < 3 days remaining.",
      sqlLines: [
        [["kw", "SELECT"], ["", " store_id, sku_id, "], ["fn", "ROUND"], ["", "(on_hand / avg_daily_units, 1) "], ["kw", "AS"], ["", " days_cover"]],
        [["kw", "FROM"], ["", " "], ["str", "\"inventory\".\"on_hand\""], ["", " i"]],
        [["kw", "JOIN"], ["", " "], ["str", "\"pos\".\"sales_velocity\""], ["", " v "], ["kw", "USING"], ["", " (store_id, sku_id)"]],
        [["kw", "WHERE"], ["", " v.revenue_rank <= 50 "], ["kw", "AND"], ["", " (on_hand / avg_daily_units) < 3.0"]],
        [["kw", "ORDER BY"], ["", " days_cover "], ["kw", "ASC LIMIT"], ["", " 7;"]],
      ],
      editorSql: [
        [["kw", "SELECT"], ["", " "], ["str", "\"store_id\""], ["", ", "], ["fn", "COUNT"], ["", "(*) "], ["kw", "AS"], ["", " at_risk_skus,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"days_cover\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " avg_days_cover,"]],
        [["", "  "], ["fn", "MIN"], ["", "("], ["str", "\"days_cover\""], ["", ") "], ["kw", "AS"], ["", " min_days_cover,"]],
        [["", "  "], ["fn", "SUM"], ["", "("], ["str", "\"units_short\""], ["", ") "], ["kw", "AS"], ["", " projected_shortfall"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"inventory\".\"store_cover\""]],
        [["kw", "WHERE"], ["", " "], ["str", "\"days_cover\""], ["", " < "], ["num", "3.0"], ["", " "], ["kw", "GROUP BY"], ["", " "], ["str", "\"store_id\""]],
        [["kw", "ORDER BY"], ["", " avg_days_cover "], ["kw", "ASC"]],
      ],
      sources: ["pos.sales_daily", "inventory.on_hand", "ecom.orders"],
      summaryPre: "",
      fig: "7 stores",
      summaryPost: " are projected to stock out of 4 top-selling SKUs before Friday afternoon, led by Austin North and Chicago Loop with under 1.5 days of cover.",
      act: "Draft 7 store-to-store rebalancing transfers",
      chartTitle: "Lowest Days of Cover (Top 50 SKUs)",
      chartSub: "Stores projected to hit zero stock before Friday close.",
      series: [
        { label: "Austin N.", val: "1.1d", pct: 28 },
        { label: "Chicago Loop", val: "1.4d", pct: 35 },
        { label: "Seattle S.", val: "1.9d", pct: 48 },
        { label: "Denver W.", val: "2.4d", pct: 60 },
      ],
      foot: [["At Risk", "7 stores"], ["Avg Cover", "1.7 days"], ["Critical", "Austin N. (1.1d)"]],
      lineTitle: "Projected Top-SKU Cover Depletion (Mon–Sun)",
      lineSub: "Forecasted average days of stock remaining across at-risk flagship stores.",
      linePts: [4.2, 3.5, 2.7, 1.9, 1.1, 0.4, 0.2],
      lineLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      lineMin: 0,
      lineMax: 5,
      lineUnit: "d",
      lineFoot: [["Mon Stock", "4.2d"], ["Fri Close", "1.1d"], ["Threshold", "< 3.0d"]],
      tableCols: ["store_id", "at_risk_skus", "avg_cover", "min_cover", "units_short"],
      tableRows: [
        ["Austin North", "6", "1.1d", "0.7d", "320"],
        ["Chicago Loop", "5", "1.4d", "0.9d", "275"],
        ["Seattle South", "4", "1.9d", "1.2d", "190"],
        ["Denver West", "3", "2.4d", "1.8d", "140"],
      ],
      codeSql: [
        [["cm", "-- Chart 1 (Bar): Lowest Days of Cover (Top 50 SKUs)"]],
        [["kw", "SELECT"]],
        [["", "  "], ["str", "\"store_id\""], ["", " "], ["kw", "AS"], ["", " store_id,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"days_cover\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " days_cover"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"inventory\".\"store_cover\""]],
        [["kw", "WHERE"], ["", " "], ["str", "\"days_cover\""], ["", " < "], ["num", "3.0"]],
        [["kw", "GROUP BY"], ["", " "], ["str", "\"store_id\""], ["", " "], ["kw", "ORDER BY"], ["", " days_cover "], ["kw", "ASC LIMIT"], ["", " "], ["num", "20"]],
        [[""]],
        [["cm", "-- Chart 2 (Line): Projected Cover Depletion (Mon–Sun)"]],
        [["kw", "SELECT"]],
        [["", "  forecast_day,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"projected_cover_days\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " avg_cover_days"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"inventory\".\"cover_forecast_7d\""]],
        [["kw", "GROUP BY"], ["", " forecast_day "], ["kw", "ORDER BY"], ["", " forecast_day "], ["kw", "ASC"]],
      ],
    },
  ];

  const qBox = document.getElementById("ds-ask-q");
  const picksBox = document.getElementById("ds-ask-picks");
  const gridBox = document.getElementById("ds-ask-grid");
  const ansBox = document.getElementById("ds-ask-ans");
  const sideBox = document.getElementById("ds-ask-side");
  const rerunBtn = document.getElementById("ds-ask-rerun");
  if (!qBox || !picksBox || !gridBox || !ansBox || !sideBox || !rerunBtn) return;

  const chatShell = sideBox.closest(".dti-chat-shell");
  let activeQ = 0, askStep = reduceMotion ? 5 : 0, askTimer = null, isInView = false;
  let cotOpen = true, sideTab = "query", sideOpen = reduceMotion, tableFilter = "";

  const pickBtns = QUESTIONS.map((item, idx) => {
    const btn = h("button", { type: "button", class: "ds-ask-pick", "aria-pressed": "false", text: item.q });
    btn.addEventListener("click", () => runAsk(idx));
    picksBox.appendChild(btn);
    return btn;
  });

  function renderSqlCode(sqlLines) {
    return h("pre", { class: "dti-sql-card" }, [
      h("code", {}, sqlLines.flatMap((parts, idx) => {
        const nodes = parts.map(([kind, txt]) =>
          kind ? h("span", { class: `dti-sql-${kind}`, text: txt }) : document.createTextNode(txt));
        if (idx < sqlLines.length - 1) nodes.push(document.createTextNode("\n"));
        return nodes;
      })),
    ]);
  }

  function renderNumberedEditor(lines, labelText) {
    const plain = lines.map((parts) => parts.map(([, txt]) => txt).join("")).join("\n");
    return h("div", { class: "dti-editor", role: "region", "aria-label": labelText }, [
      h("span", { class: "dti-editor-lock", title: "Read-only query", "aria-hidden": "true" }, [
        svgIcon("M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z", 13, "currentColor"),
      ]),
      h("div", { class: "dti-editor-scroll" }, lines.map((parts, idx) =>
        h("div", { class: "dti-editor-line" }, [
          h("span", { class: "dti-editor-ln", text: String(idx + 1) }),
          h("span", { class: "dti-editor-code" }, parts.map(([kind, txt]) =>
            kind ? h("span", { class: `dti-ed-${kind}`, text: txt }) : document.createTextNode(txt))),
        ]))),
      h("span", { "data-plain": plain, hidden: "" }),
    ]);
  }

  function renderLineChartSvg(cq) {
    const W = 380, H = 122, padL = 32, padR = 12, padT = 12, padB = 10;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const span = Math.max(1, cq.lineMax - cq.lineMin);
    const coords = cq.linePts.map((v, i) => {
      const x = padL + (i / Math.max(1, cq.linePts.length - 1)) * plotW;
      const y = padT + (1 - (v - cq.lineMin) / span) * plotH;
      return [Number(x.toFixed(1)), Number(y.toFixed(1)), v];
    });
    const lineD = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
    const areaD = `${lineD} L${coords[coords.length - 1][0]} ${padT + plotH} L${coords[0][0]} ${padT + plotH} Z`;
    const gridVals = [cq.lineMax, Math.round((cq.lineMax + cq.lineMin) / 2), cq.lineMin];

    return svgEl("svg", { class: "dti-linechart-box", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${cq.lineTitle} line chart` }, [
      svgEl("defs", {}, [
        svgEl("linearGradient", { id: "dti-line-fill", x1: "0", y1: "0", x2: "0", y2: "1" }, [
          svgEl("stop", { offset: "0%", "stop-color": "#fa7315", "stop-opacity": "0.32" }),
          svgEl("stop", { offset: "100%", "stop-color": "#fa7315", "stop-opacity": "0.02" }),
        ]),
      ]),
      ...gridVals.map((gv) => {
        const gy = padT + (1 - (gv - cq.lineMin) / span) * plotH;
        const txt = svgEl("text", { x: padL - 6, y: gy + 3, "text-anchor": "end", fill: "var(--ink-faint)", "font-family": "var(--font-mono)", "font-size": "9.5" });
        txt.textContent = `${gv}${cq.lineUnit}`;
        return svgEl("g", {}, [
          svgEl("line", { x1: padL, y1: gy, x2: W - padR, y2: gy, stroke: "var(--line)", "stroke-dasharray": "3 3" }),
          txt,
        ]);
      }),
      svgEl("path", { d: areaD, fill: "url(#dti-line-fill)" }),
      svgEl("path", { class: "ds-draw", d: lineD, fill: "none", stroke: "var(--orange)", "stroke-width": 2.2, "stroke-linecap": "round", "stroke-linejoin": "round" }),
      ...coords.map(([cx, cy]) =>
        svgEl("circle", { cx, cy, r: 3.3, fill: "var(--surface)", stroke: "var(--orange)", "stroke-width": 2 })),
    ]);
  }

  function renderSide() {
    const cq = QUESTIONS[activeQ];
    const ready = askStep >= 5;
    const sqlReady = askStep >= 4;
    const tabReady = sideTab === "query" ? sqlReady : ready;
    const tabs = [["query", "Query"], ["table", "Table"], ["charts", "Charts"], ["code", "Code"]];
    const titles = {
      query: "DTIs AI Generated SQL Query",
      table: "Query Result Table",
      charts: "AI Generated Charts",
      code: "Chart Configuration Code",
    };

    const tabBar = h("div", { class: "dti-side-tabs", role: "tablist", "aria-label": "AI output view" }, tabs.map(([id, label]) => {
      const b = h("button", { type: "button", role: "tab", class: "dti-side-tab", "aria-selected": String(sideTab === id), text: label });
      b.addEventListener("click", () => {
        sideTab = id;
        renderSide();
        syncArtifactButtons();
      });
      return b;
    }));

    const headActions = [];
    if (tabReady && (sideTab === "query" || sideTab === "code")) {
      const sourceLines = sideTab === "query" ? cq.editorSql : cq.codeSql;
      const plainText = sourceLines.map((parts) => parts.map(([, txt]) => txt).join("")).join("\n");
      const copyBtn = h("button", { type: "button", class: "dti-side-iconbtn", text: "Copy" });
      copyBtn.addEventListener("click", () => {
        if (navigator.clipboard) navigator.clipboard.writeText(plainText).catch(() => {});
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => { copyBtn.textContent = "Copy"; }, 1200);
      });
      if (sideTab === "query") {
        const runBtn = h("button", { type: "button", class: "dti-side-iconbtn", title: "View query results" }, [
          svgIcon("M7 5v14l11-7z", 12, "currentColor"),
        ]);
        runBtn.addEventListener("click", () => {
          sideTab = "table";
          renderSide();
          syncArtifactButtons();
        });
        headActions.push(runBtn);
      }
      headActions.push(copyBtn);
    }

    let bodyNode;
    if (!tabReady) {
      bodyNode = h("div", { class: "dti-side-card" }, [
        h("div", {}, [
          h("div", { class: "dti-chart-title", text: cq.chartTitle }),
          h("div", { class: "dti-chart-sub", text: "Waiting for Chain of Thought to finish query execution..." }),
        ]),
        h("div", { style: "display:flex;flex-direction:column;gap:14px;padding:12px 0;" }, ["78%", "92%", "64%", "85%"].map((w) => h("div", { class: "dti-sk", style: `width:${w};height:16px;` }))),
      ]);
    } else if (sideTab === "charts") {
      bodyNode = h("div", { class: "dti-charts-stack" }, [
        h("div", { class: "dti-chart-card" }, [
          h("div", { class: "dti-chart-head" }, [
            h("div", {}, [
              h("div", { class: "dti-chart-title", text: cq.chartTitle }),
              h("div", { class: "dti-chart-sub", text: cq.chartSub }),
            ]),
            h("span", { class: "dti-cot-pill", text: "Bar" }),
          ]),
          h("div", { class: "dti-hbars", role: "img", "aria-label": `${cq.chartTitle} horizontal bar chart` }, cq.series.map((row, j) =>
            h("div", { class: "dti-hbar-row" }, [
              h("span", { class: "dti-hbar-lbl", text: row.label }),
              h("div", { class: "dti-hbar-track" }, [
                h("div", { class: "dti-hbar-fill", style: `width:${row.pct}%;animation-delay:${(j * 0.08).toFixed(2)}s;` }),
              ]),
              h("span", { class: "dti-hbar-val", text: row.val }),
            ]))),
          h("div", { class: "dti-chart-foot" }, cq.foot.map(([k, v]) =>
            h("span", {}, [document.createTextNode(k), h("strong", { text: v })]))),
        ]),
        h("div", { class: "dti-chart-card" }, [
          h("div", { class: "dti-chart-head" }, [
            h("div", {}, [
              h("div", { class: "dti-chart-title", text: cq.lineTitle }),
              h("div", { class: "dti-chart-sub", text: cq.lineSub }),
            ]),
            h("span", { class: "dti-cot-pill", text: "Line" }),
          ]),
          renderLineChartSvg(cq),
          h("div", { class: "dti-linechart-x" }, cq.lineLabels.map((lbl) => h("span", { text: lbl }))),
          h("div", { class: "dti-chart-foot" }, cq.lineFoot.map(([k, v]) =>
            h("span", {}, [document.createTextNode(k), h("strong", { text: v })]))),
        ]),
      ]);
    } else if (sideTab === "table") {
      const qTerm = tableFilter.trim().toLowerCase();
      const filteredRows = qTerm
        ? cq.tableRows.filter((row) => row.some((cell) => String(cell).toLowerCase().includes(qTerm)))
        : cq.tableRows;
      const searchInput = h("input", {
        type: "search",
        value: tableFilter,
        placeholder: `Search in current view, from 1 to ${cq.tableRows.length}`,
        "aria-label": "Filter query results",
      });
      const tbody = h("tbody", {}, filteredRows.map((row) => h("tr", {}, row.map((cell) => h("td", { text: cell })))));
      const countLbl = h("span", { text: filteredRows.length ? `1 to ${filteredRows.length} of ${cq.tableRows.length} entries` : "0 matching entries" });

      searchInput.addEventListener("input", () => {
        tableFilter = searchInput.value;
        const term = tableFilter.trim().toLowerCase();
        const nextRows = term
          ? cq.tableRows.filter((row) => row.some((cell) => String(cell).toLowerCase().includes(term)))
          : cq.tableRows;
        tbody.replaceChildren(...nextRows.map((row) => h("tr", {}, row.map((cell) => h("td", { text: cell })))));
        countLbl.textContent = nextRows.length ? `1 to ${nextRows.length} of ${cq.tableRows.length} entries` : "0 matching entries";
      });

      bodyNode = h("div", { class: "dti-table-shell" }, [
        h("div", { class: "dti-table-search" }, [
          svgIcon("M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35", 13, "currentColor"),
          searchInput,
          h("span", { class: "dti-kbd", text: "⌘ 1" }),
        ]),
        h("div", { class: "dti-table-scroll" }, [
          h("table", { class: "dti-side-table" }, [
            h("thead", {}, [h("tr", {}, cq.tableCols.map((col) => h("th", { text: col })))]),
            tbody,
          ]),
        ]),
        h("div", { class: "dti-table-foot" }, [
          countLbl,
          h("div", { class: "dti-table-pager" }, [
            h("span", { class: "dti-pager-pill", text: "50 ⌄" }),
            h("span", { class: "dti-pager-pill", text: "«" }),
            h("span", { class: "dti-pager-pill", text: "‹" }),
            h("span", { class: "dti-pager-pill is-cur", text: "1" }),
          ]),
        ]),
      ]);
    } else if (sideTab === "query") {
      bodyNode = renderNumberedEditor(cq.editorSql, "DTIs AI Generated SQL Query");
    } else {
      bodyNode = renderNumberedEditor(cq.codeSql, "Chart Configuration Code");
    }

    const closeBtn = h("button", { type: "button", class: "dti-side-close", "aria-label": "Close details panel", title: "Close panel" }, [
      svgIcon("M18 6 6 18M6 6l12 12", 14, "currentColor"),
    ]);
    closeBtn.addEventListener("click", () => {
      sideOpen = false;
      if (chatShell) chatShell.classList.remove("has-side");
      syncArtifactButtons();
    });

    sideBox.replaceChildren(
      h("div", { class: "dti-side-head" }, [
        h("span", { class: "dti-side-title", text: titles[sideTab] }),
        h("div", { class: "dti-side-actions" }, [
          h("span", { class: "dti-cot-pill", text: ready ? "Verified" : "SQL Ready" }),
          closeBtn,
        ]),
      ]),
      h("div", { class: "dti-side-subrow" }, [
        tabBar,
        headActions.length ? h("div", { class: "dti-side-actions" }, headActions) : null,
      ].filter(Boolean)),
      bodyNode
    );
  }

  function syncArtifactButtons() {
    ansBox.querySelectorAll("[data-side-target]").forEach((btn) => {
      btn.classList.toggle("is-active", sideOpen && btn.getAttribute("data-side-target") === sideTab);
    });
  }

  function renderAsk() {
    const cq = QUESTIONS[activeQ];
    pickBtns.forEach((b, i) => b.setAttribute("aria-pressed", String(i === activeQ)));
    if (askStep === 0 || !qBox.firstChild || qBox.textContent !== cq.q) {
      qBox.replaceChildren(h("span", { class: askStep === 0 && !reduceMotion ? "ds-ask-typ" : "", text: cq.q }));
    }

    const done = askStep >= 5;
    const brainSvg = svgIcon(ASK_ICONS.brain, 16, done ? "var(--orange)" : "currentColor");
    brainSvg.setAttribute("class", `dti-cot-brain${done ? "" : " is-thinking"}`);
    const chevSvg = svgIcon(ASK_ICONS.chevron, 14, "currentColor");
    chevSvg.setAttribute("class", "dti-cot-chevron");

    const cotToggle = h("button", {
      type: "button",
      class: "dti-cot-toggle",
      "aria-expanded": String(cotOpen),
    }, [
      brainSvg,
      done
        ? h("span", { html: `<strong>Chain of Thought</strong> · Thought for ${cq.time}` })
        : h("span", { html: `<strong>Thinking...</strong> · Analyzing your request` }),
      chevSvg,
    ]);

    const timeline = h("div", { class: "dti-cot-timeline" });
    const collapseWrap = h("div", { class: "dti-cot-collapse", "data-open": String(cotOpen) }, [
      h("div", { class: "dti-cot-collapse-inner" }, [timeline]),
    ]);

    cotToggle.addEventListener("click", () => {
      cotOpen = !cotOpen;
      cotToggle.setAttribute("aria-expanded", String(cotOpen));
      collapseWrap.setAttribute("data-open", String(cotOpen));
    });

    const addStep = (stepNum, iconPath, stateClass, labelNode, extraNode) => {
      const animate = !reduceMotion && askStep === stepNum;
      timeline.appendChild(h("div", { class: `dti-cot-step${animate ? " is-entering" : ""}` }, [
        h("span", { class: `dti-cot-ico ${stateClass}` }, [svgIcon(iconPath, 13, "currentColor")]),
        h("div", { class: "dti-cot-body" }, [labelNode, extraNode].filter(Boolean)),
      ]));
    };

    if (askStep === 0) {
      addStep(
        0,
        ASK_ICONS.bulb,
        "is-active",
        h("div", { class: "dti-cot-label is-strong", text: "Analyzing your request..." }),
        h("div", { class: "dti-sk", style: "width:68%;" })
      );
    }

    if (askStep >= 1) {
      const chipAnim = !reduceMotion && askStep === 1;
      addStep(
        1,
        ASK_ICONS.tag,
        askStep === 1 ? "is-active" : "is-done",
        h("div", { class: "dti-cot-label is-strong", text: "Picked up on" }),
        h("div", { class: "dti-cot-chips" }, cq.topics.map((t, j) =>
          h("span", {
            class: `dti-topic-chip${chipAnim ? " is-entering" : ""}`,
            style: chipAnim ? `animation-delay:${(j * 0.045).toFixed(3)}s;` : "",
            text: t,
          })))
      );
    }

    if (askStep >= 2) {
      addStep(
        2,
        ASK_ICONS.bulb,
        askStep === 2 ? "is-active" : "is-done",
        h("div", { class: "dti-cot-label", text: "Searching your knowledge base for context..." }),
        h("div", { class: "dti-kb-note", text: cq.kb })
      );
    }

    if (askStep >= 3) {
      const gotData = askStep >= 4;
      addStep(
        3,
        gotData ? ICONS.check : ICONS.db,
        gotData ? "is-done" : "is-active",
        h("div", { class: "dti-cot-label" }, [
          h("span", { text: gotData ? "Got the data — processing results" : "Querying the database..." }),
          gotData ? h("span", { class: "dti-cot-pill", text: cq.rowsLabel }) : null,
        ])
      );
    }

    if (askStep >= 4) {
      addStep(
        4,
        ASK_ICONS.sql,
        askStep === 4 ? "is-active" : "is-done",
        h("div", { class: "dti-cot-label is-strong", text: "Generated SQL query" }),
        renderSqlCode(cq.sqlLines)
      );
    }

    gridBox.replaceChildren(cotToggle, collapseWrap);

    if (done) {
      const makeArtifact = (targetTab, iconPath, title, sub) => {
        const btn = h("button", {
          type: "button",
          class: `dti-artifact-btn${sideOpen && sideTab === targetTab ? " is-active" : ""}`,
          "data-side-target": targetTab,
        }, [
          h("span", { class: "dti-artifact-left" }, [
            h("span", { class: "dti-artifact-ico" }, [svgIcon(iconPath, 15, "currentColor")]),
            h("span", { class: "dti-artifact-meta" }, [
              h("strong", { text: title }),
              h("span", { text: sub }),
            ]),
          ]),
          svgIcon(ICONS.table, 14, "var(--ink-faint)"),
        ]);
        btn.addEventListener("click", () => {
          sideOpen = true;
          sideTab = targetTab;
          if (chatShell) chatShell.classList.add("has-side");
          renderSide();
          syncArtifactButtons();
        });
        return btn;
      };

      ansBox.replaceChildren(h("div", { class: "dti-summary-wrap" }, [
        h("div", { class: "dti-summary-h", text: "Executive Summary" }),
        h("p", {
          class: "dti-summary-p",
          html: `${cq.summaryPre}<span class="dti-ans-fig">${cq.fig}</span>${cq.summaryPost}`,
        }),
        h("div", { class: "dti-sources-row" }, [
          h("span", { text: "Sources:" }),
          ...cq.sources.map((src) => h("span", { class: "dti-src-tag", text: src })),
        ]),
        h("div", { class: "dti-artifacts" }, [
          makeArtifact("query", ASK_ICONS.sql, "Query Runner", "View and inspect the generated SQL query."),
          makeArtifact("charts", ICONS.bars, "Chart Viewer", "Inspect AI generated visualizations and metrics."),
        ]),
      ]));
    } else {
      ansBox.replaceChildren();
    }

    if (askStep === 4) sideOpen = true;
    if (chatShell) chatShell.classList.toggle("has-side", sideOpen);
    renderSide();
  }

  function runAsk(i) {
    activeQ = i;
    cotOpen = true;
    tableFilter = "";
    clearInterval(askTimer);
    if (reduceMotion) {
      askStep = 5;
      sideOpen = true;
      sideTab = "query";
      renderAsk();
      return;
    }
    askStep = 0;
    sideOpen = false;
    sideTab = "query";
    renderAsk();
    askTimer = setInterval(() => {
      askStep++;
      renderAsk();
      if (askStep >= 5) clearInterval(askTimer);
    }, 820);
  }

  const composerInput = document.getElementById("ds-ask-input");
  const triggerFromComposer = () => {
    const val = composerInput ? composerInput.value.trim().toLowerCase() : "";
    let idx = activeQ;
    if (val.includes("yield") || val.includes("line")) idx = 1;
    else if (val.includes("store") || val.includes("sku") || val.includes("friday")) idx = 2;
    else if (val) idx = 0;
    if (composerInput) composerInput.value = "";
    runAsk(idx);
  };
  rerunBtn.addEventListener("click", triggerFromComposer);
  if (composerInput) {
    composerInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        triggerFromComposer();
      }
    });
  }
  if (reduceMotion) {
    renderAsk();
  } else {
    renderAsk();
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !isInView) {
        isInView = true;
        runAsk(activeQ);
      } else if (!entry.isIntersecting && isInView) {
        isInView = false;
        clearInterval(askTimer);
        askStep = 0;
        sideOpen = false;
        sideTab = "query";
        renderAsk();
      }
    }, { rootMargin: "-15% 0px -25% 0px", threshold: 0.05 }).observe(chatShell || askRoot);
  }
})();
