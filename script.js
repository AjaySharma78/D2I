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
  themeMeta.setAttribute("content", isDark ? "#1c2430" : "#fafafa");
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
    { name: "Construction", color: "#fa7315",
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
    { name: "Healthcare", color: "#4a4b47",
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
    { name: "Finance", color: "#d95d07",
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
    /* Hidden for now: Legal, Manufacturing
    { name: "Legal", color: "#686a64",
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
    { name: "Manufacturing", color: "#e8660c",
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
    */
    { name: "Logistics", color: "#3d3f3c",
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
    { name: "Retail", color: "#fb8a3c",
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
    { name: "Energy", color: "#786e65",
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
    { name: "Semantic Layer", color: "#4a4b47",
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
    { name: "Integration Layer", color: "#d95d07",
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
    { name: "Agentic Understanding Layer", color: "#6e6963",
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

  function createClayBuilder(THREE) {
    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = 128;
    bumpCanvas.height = 128;
    const bctx = bumpCanvas.getContext("2d");
    if (bctx) {
      bctx.fillStyle = "#808080";
      bctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 3200; i++) {
        const x = Math.random() * 128, y = Math.random() * 128, r = 0.5 + Math.random() * 1.9;
        const v = Math.round(96 + Math.random() * 64);
        bctx.fillStyle = `rgb(${v},${v},${v})`;
        bctx.beginPath();
        bctx.arc(x, y, r, 0, Math.PI * 2);
        bctx.fill();
      }
    }
    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(2.5, 2.5);

    const mats = {};
    const getMat = (hex, opts = {}) => {
      const rough = opts.rough ?? 0.84;
      const metal = opts.metal ?? 0.02;
      const key = `${hex}_${opts.glass ? "g" : "c"}_${rough}_${metal}`;
      if (mats[key]) return mats[key];
      mats[key] = opts.glass
        ? new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.08, metalness: 0.04, transparent: true, opacity: opts.opacity ?? 0.46 })
        : new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal, bumpMap: bumpTex, bumpScale: 0.048 });
      return mats[key];
    };

    const P = {
      orange: 0xfa7315,
      peach: 0xfab072,
      cream: 0xf4ecdf,
      sand: 0xe6dac6,
      sage: 0x8cc63f,
      moss: 0x4d8b55,
      sky: 0x3b98d4,
      teal: 0x1e8e8e,
      coral: 0xe85a4f,
      slate: 0x334155,
      charcoal: 0x1e293b,
      gold: 0xf59e0b,
    };

    function bevelBox(w, h, d, r = 0.12) {
      const hw = Math.max(0.03, w / 2 - r), hh = Math.max(0.03, h / 2 - r);
      const shape = new THREE.Shape();
      shape.moveTo(-hw, -hh - r);
      shape.lineTo(hw, -hh - r);
      shape.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
      shape.lineTo(hw + r, hh);
      shape.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
      shape.lineTo(-hw, hh + r);
      shape.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
      shape.lineTo(-hw - r, -hh);
      shape.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);
      const depth = Math.max(0.03, d - r * 2);
      const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 5, curveSegments: 10 });
      geo.center();
      return geo;
    }

    function addMesh(parent, geo, color, pos = [0, 0, 0], rot = [0, 0, 0], matOpts = {}) {
      const m = new THREE.Mesh(geo, getMat(color, matOpts));
      m.position.set(pos[0], pos[1], pos[2]);
      m.rotation.set(rot[0], rot[1], rot[2]);
      m.castShadow = !matOpts.glass && !matOpts.noShadow;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    function clayPipe(parent, pts, radius, color, flareEnds = true) {
      const g = new THREE.Group();
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
      const geo = new THREE.TubeGeometry(curve, 48, radius, 18, false);
      addMesh(g, geo, color);
      if (flareEnds) {
        const ringGeo = new THREE.TorusGeometry(radius * 1.15, radius * 0.28, 12, 24);
        const startT = curve.getTangent(0);
        const endT = curve.getTangent(1);
        const r1 = new THREE.Mesh(ringGeo, getMat(color));
        r1.position.copy(curve.getPoint(0));
        r1.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), startT);
        r1.castShadow = true;
        const r2 = new THREE.Mesh(ringGeo, getMat(color));
        r2.position.copy(curve.getPoint(1));
        r2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), endT);
        r2.castShadow = true;
        g.add(r1, r2);
      }
      parent.add(g);
      return g;
    }

    function addBase(root) {
      // Transparent shadow catcher lets the crisp 2D grid background show right behind & below the 3D scene
      const shadowGeo = new THREE.PlaneGeometry(14, 9);
      const shadowMat = new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.16 });
      const plinth = new THREE.Mesh(shadowGeo, shadowMat);
      plinth.rotation.x = -Math.PI / 2;
      plinth.position.set(0, -2.16, 0);
      plinth.castShadow = false;
      plinth.receiveShadow = true;
      plinth.userData.isPlinth = true;
      root.add(plinth);
      return plinth;
    }

    function prepScatter(root) {
      const pieces = [];
      root.children.forEach((child) => {
        if (child.userData.isPlinth) return;
        child.userData.basePos = child.position.clone();
        child.userData.baseRot = child.rotation.clone();
        child.userData.baseScale = child.scale.clone();
        const dir = child.position.clone().normalize();
        if (dir.lengthSq() < 0.01) dir.set(0, 1, 0.3);
        child.userData.scatter = new THREE.Vector3(
          dir.x * (2.6 + Math.random() * 2.2) + (Math.random() - 0.5) * 2.4,
          dir.y * (1.8 + Math.random() * 1.8) + (Math.random() - 0.5) * 1.6,
          (Math.random() - 0.3) * 4.5
        );
        child.userData.sRot = new THREE.Euler(
          (Math.random() - 0.5) * 1.8,
          (Math.random() - 0.5) * 2.2,
          (Math.random() - 0.5) * 1.6
        );
        child.userData.delay = Math.random() * 0.16;
        pieces.push(child);
      });
      return pieces;
    }

    function addTree(parent, x, z, h = 1.15, col = P.teal) {
      const g = new THREE.Group();
      g.position.set(x, -2.14, z);
      addMesh(g, new THREE.CylinderGeometry(0.06, 0.09, h * 0.36, 10), P.charcoal, [0, h * 0.18, 0]);
      addMesh(g, new THREE.ConeGeometry(h * 0.34, h * 0.72, 16), col, [0, h * 0.62, 0]);
      addMesh(g, new THREE.ConeGeometry(h * 0.25, h * 0.56, 16), col === P.teal ? P.sage : P.teal, [0, h * 0.88, 0]);
      parent.add(g);
      return g;
    }

    function addCrate(parent, x, y, z, w = 0.58, h = 0.48, d = 0.48, col = P.peach, tapeCol = P.cream) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      addMesh(g, bevelBox(w, h, d, 0.08), col);
      addMesh(g, bevelBox(w + 0.02, 0.07, d + 0.02, 0.02), tapeCol);
      addMesh(g, bevelBox(0.07, h + 0.02, d + 0.02, 0.02), tapeCol);
      addMesh(g, bevelBox(w * 0.38, h * 0.24, 0.03, 0.01), P.cream, [w * 0.18, h * 0.12, d * 0.5 + 0.01]);
      parent.add(g);
      return g;
    }

    function addDataCard(parent, x, y, z, col = P.sage, bars = 2) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      addMesh(g, bevelBox(1.42, 0.82, 0.36, 0.1), col);
      addMesh(g, new THREE.SphereGeometry(0.07, 10, 10), P.coral, [-0.46, 0.2, 0.19]);
      addMesh(g, bevelBox(0.68, 0.11, 0.06, 0.02), P.cream, [0.12, 0.2, 0.19]);
      for (let r = 0; r < bars; r++) {
        addMesh(g, bevelBox(0.95 - r * 0.22, 0.09, 0.05, 0.02), P.cream, [-0.05 - r * 0.1, -0.02 - r * 0.18, 0.19]);
      }
      parent.add(g);
      return g;
    }

    function clayPerson(parent, { x = 0, z = 0, shirt = P.teal, pants = P.slate, hat = "helmet", hatCol = P.orange, prop = null, flip = false, walk = 0, speed = 1.4 } = {}) {
      const g = new THREE.Group();
      const baseY = -2.14;
      g.position.set(x, baseY, z);
      g.rotation.y = flip ? -0.52 : 0.42;

      // Boots with soles + cuffs + articulated trousers
      const legGeo = new THREE.CylinderGeometry(0.115, 0.1, 0.46, 14);
      const bootGeo = bevelBox(0.24, 0.13, 0.35, 0.05);
      const soleGeo = bevelBox(0.26, 0.045, 0.37, 0.02);
      const legL = new THREE.Group();
      legL.position.set(-0.14, 0.56, 0);
      addMesh(legL, legGeo, pants, [0, -0.23, 0]);
      addMesh(legL, bootGeo, P.charcoal, [0, -0.47, 0.05]);
      addMesh(legL, soleGeo, P.sand, [0, -0.54, 0.05]);
      const legR = new THREE.Group();
      legR.position.set(0.14, 0.56, 0);
      addMesh(legR, legGeo, pants, [0, -0.23, 0]);
      addMesh(legR, bootGeo, P.charcoal, [0, -0.47, 0.05]);
      addMesh(legR, soleGeo, P.sand, [0, -0.54, 0.05]);
      g.add(legL, legR);

      // Sculpted torso jacket + belt & gold buckle + vest straps or lapels + collar
      addMesh(g, bevelBox(0.58, 0.68, 0.38, 0.13), shirt, [0, 0.92, 0]);
      addMesh(g, bevelBox(0.6, 0.09, 0.4, 0.03), P.charcoal, [0, 0.62, 0]);
      addMesh(g, bevelBox(0.12, 0.11, 0.05, 0.02), P.gold, [0, 0.62, 0.2]);
      if (hat === "helmet" || hat === "cap") {
        addMesh(g, bevelBox(0.6, 0.11, 0.41, 0.04), P.cream, [0, 0.85, 0]);
        addMesh(g, bevelBox(0.1, 0.38, 0.4, 0.03), P.orange, [-0.15, 1.02, 0]);
        addMesh(g, bevelBox(0.1, 0.38, 0.4, 0.03), P.orange, [0.15, 1.02, 0]);
      } else {
        // Neat office jacket placket + pocket badge
        addMesh(g, bevelBox(0.08, 0.44, 0.04, 0.02), P.cream, [0, 0.96, 0.19]);
        addMesh(g, bevelBox(0.14, 0.06, 0.04, 0.015), P.orange, [0.15, 1.04, 0.19]);
      }
      addMesh(g, new THREE.CylinderGeometry(0.12, 0.15, 0.14, 14), P.cream, [0, 1.28, 0]);

      // Articulated rounded shoulders + sleeve cuffs + swinging arms + hands with thumb
      const shGeo = new THREE.SphereGeometry(0.115, 12, 12);
      const armGeo = new THREE.CylinderGeometry(0.088, 0.075, 0.44, 12);
      const cuffGeo = new THREE.TorusGeometry(0.08, 0.024, 8, 14);
      const handGeo = new THREE.SphereGeometry(0.096, 12, 12);
      const thumbGeo = new THREE.SphereGeometry(0.042, 8, 8);
      const armL = new THREE.Group();
      armL.position.set(-0.34, 1.16, 0);
      addMesh(armL, shGeo, shirt, [0, 0, 0]);
      addMesh(armL, armGeo, shirt, [0, -0.21, 0]);
      addMesh(armL, cuffGeo, P.cream, [0, -0.4, 0], [Math.PI / 2, 0, 0]);
      addMesh(armL, handGeo, P.peach, [0, -0.48, 0]);
      addMesh(armL, thumbGeo, P.peach, [0.06, -0.46, 0.07]);
      const armR = new THREE.Group();
      armR.position.set(0.34, 1.16, 0);
      addMesh(armR, shGeo, shirt, [0, 0, 0]);
      addMesh(armR, armGeo, shirt, [0, -0.21, 0]);
      addMesh(armR, cuffGeo, P.cream, [0, -0.4, 0], [Math.PI / 2, 0, 0]);
      addMesh(armR, handGeo, P.peach, [0, -0.48, 0]);
      addMesh(armR, thumbGeo, P.peach, [-0.06, -0.46, 0.07]);
      g.add(armL, armR);

      // Detailed handheld props
      if (prop === "tool") {
        addMesh(armR, new THREE.CylinderGeometry(0.042, 0.042, 0.56, 10), P.charcoal, [0, -0.52, 0.16], [Math.PI / 2.2, 0, 0]);
        addMesh(armR, bevelBox(0.24, 0.12, 0.13, 0.03), P.slate, [0, -0.58, 0.4]);
        addMesh(armR, bevelBox(0.14, 0.08, 0.09, 0.02), P.orange, [0, -0.44, -0.05]);
      } else if (prop === "clip") {
        addMesh(armR, bevelBox(0.34, 0.44, 0.05, 0.03), P.slate, [0.06, -0.42, 0.24], [-0.5, 0, 0]);
        addMesh(armR, bevelBox(0.26, 0.34, 0.04, 0.02), P.cream, [0.06, -0.41, 0.27], [-0.5, 0, 0]);
        addMesh(armR, bevelBox(0.14, 0.06, 0.05, 0.02), P.orange, [0.06, -0.25, 0.18], [-0.5, 0, 0]);
        addMesh(armR, bevelBox(0.18, 0.03, 0.02, 0.01), P.teal, [0.06, -0.37, 0.29], [-0.5, 0, 0]);
        addMesh(armR, bevelBox(0.14, 0.03, 0.02, 0.01), P.slate, [0.04, -0.44, 0.32], [-0.5, 0, 0]);
      } else if (prop === "case") {
        addMesh(armR, bevelBox(0.44, 0.32, 0.16, 0.05), P.charcoal, [0.08, -0.6, 0.04]);
        addMesh(armR, bevelBox(0.46, 0.05, 0.18, 0.02), P.orange, [0.08, -0.56, 0.04]);
        addMesh(armR, bevelBox(0.06, 0.06, 0.04, 0.01), P.gold, [0, -0.54, 0.12]);
        addMesh(armR, bevelBox(0.06, 0.06, 0.04, 0.01), P.gold, [0.16, -0.54, 0.12]);
        addMesh(armR, new THREE.TorusGeometry(0.08, 0.025, 8, 14, Math.PI), P.orange, [0.08, -0.43, 0.04]);
      } else if (prop === "box") {
        addCrate(g, 0, 0.94, 0.38, 0.48, 0.38, 0.42, P.peach, P.orange);
      } else if (prop === "bag") {
        addMesh(armR, bevelBox(0.36, 0.44, 0.22, 0.06), P.coral, [0.06, -0.62, 0.06]);
        addMesh(armR, bevelBox(0.38, 0.08, 0.24, 0.02), P.cream, [0.06, -0.48, 0.06]);
        addMesh(armR, bevelBox(0.14, 0.1, 0.04, 0.01), P.gold, [0.06, -0.64, 0.17]);
        addMesh(armR, new THREE.TorusGeometry(0.1, 0.024, 8, 14, Math.PI), P.cream, [0.06, -0.4, 0.06]);
      }

      // Sculpted spherical head + ears + eyes with catchlights + rosy cheeks + hat/headlamp
      const head = new THREE.Group();
      head.position.set(0, 1.59, 0);
      addMesh(head, new THREE.SphereGeometry(0.295, 24, 24), P.peach);
      addMesh(head, new THREE.SphereGeometry(0.065, 10, 10), P.peach, [-0.28, -0.02, 0]);
      addMesh(head, new THREE.SphereGeometry(0.065, 10, 10), P.peach, [0.28, -0.02, 0]);
      addMesh(head, new THREE.SphereGeometry(0.044, 10, 10), P.charcoal, [-0.1, 0.02, 0.27]);
      addMesh(head, new THREE.SphereGeometry(0.044, 10, 10), P.charcoal, [0.1, 0.02, 0.27]);
      addMesh(head, new THREE.SphereGeometry(0.016, 8, 8), P.cream, [-0.085, 0.036, 0.304]);
      addMesh(head, new THREE.SphereGeometry(0.016, 8, 8), P.cream, [0.115, 0.036, 0.304]);
      addMesh(head, new THREE.SphereGeometry(0.052, 10, 10), P.coral, [0, -0.04, 0.29]);
      addMesh(head, new THREE.SphereGeometry(0.045, 8, 8), P.coral, [-0.17, -0.05, 0.23]);
      addMesh(head, new THREE.SphereGeometry(0.045, 8, 8), P.coral, [0.17, -0.05, 0.23]);
      if (hat === "helmet") {
        addMesh(head, new THREE.SphereGeometry(0.325, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hatCol, [0, 0.05, 0]);
        addMesh(head, bevelBox(0.1, 0.08, 0.42, 0.03), hatCol, [0, 0.34, 0]);
        addMesh(head, new THREE.CylinderGeometry(0.355, 0.355, 0.055, 22), hatCol, [0, 0.05, 0.05]);
        addMesh(head, new THREE.SphereGeometry(0.06, 10, 10), P.sky, [0, 0.2, 0.31], [0, 0, 0], { glass: true });
      } else if (hat === "cap") {
        addMesh(head, new THREE.SphereGeometry(0.315, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hatCol, [0, 0.06, 0]);
        addMesh(head, new THREE.SphereGeometry(0.04, 8, 8), P.cream, [0, 0.38, 0]);
        addMesh(head, bevelBox(0.36, 0.055, 0.28, 0.02), hatCol, [0, 0.07, 0.24]);
      } else {
        addMesh(head, new THREE.SphereGeometry(0.315, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), P.charcoal, [0, 0.04, -0.04]);
        addMesh(head, bevelBox(0.24, 0.1, 0.16, 0.04), P.charcoal, [0.06, 0.22, 0.18]);
        addMesh(head, new THREE.SphereGeometry(0.11, 12, 12), P.charcoal, [-0.14, 0.26, -0.18]);
      }
      g.add(head);
      parent.add(g);

      return (t) => {
        if (!walk) {
          head.rotation.y = Math.sin(t * 1.4) * 0.14;
          armR.rotation.x = -0.25 + Math.sin(t * 1.8) * 0.12;
          return;
        }
        const phase = t * speed * 2.2;
        const swing = Math.sin(phase) * 0.42;
        g.position.x = x + ((1 - Math.cos(t * speed)) / 2) * walk;
        g.position.y = baseY + Math.abs(Math.sin(phase)) * 0.06;
        legL.rotation.x = swing;
        legR.rotation.x = -swing;
        armL.rotation.x = -swing * 0.8;
        armR.rotation.x = prop ? -0.55 + swing * 0.25 : swing * 0.8;
        head.rotation.y = Math.sin(t * 1.2) * 0.16;
      };
    }

    function extractSamples(root, count = 480) {
      const box = new THREE.Box3();
      const meshes = [];
      root.traverse((obj) => {
        if (obj.isMesh && !obj.userData.isPlinth && obj.material && obj.material.color) {
          const b = new THREE.Box3().setFromObject(obj);
          if (!b.isEmpty()) meshes.push({ b, col: obj.material.color.getHex() });
        }
      });
      if (!meshes.length) return [];
      const out = [];
      for (let i = 0; i < count; i++) {
        const m = meshes[i % meshes.length];
        box.copy(m.b);
        out.push({
          x: box.min.x + Math.random() * Math.max(0.05, box.max.x - box.min.x),
          y: box.min.y + Math.random() * Math.max(0.05, box.max.y - box.min.y),
          z: box.min.z + Math.random() * Math.max(0.05, box.max.z - box.min.z),
          col: m.col,
        });
      }
      return out;
    }

    function makeScene(name) {
      const root = new THREE.Group();
      const plinth = addBase(root);
      let anim = () => {};

      if (name === "Construction") {
        // Multi-bay steel lattice crane + cab + stay cables + counterweight + terracotta building with windows, ladder, vents, cones & 2 workers
        addMesh(root, bevelBox(9.4, 0.24, 2.3, 0.08), P.sand, [0.1, -2.06, 0.1]);
        for (let st = -4.0; st <= 4.0; st += 0.9) {
          addMesh(root, bevelBox(0.44, 0.08, 0.1, 0.02), st % 1.8 === 0 ? P.orange : P.charcoal, [st, -2.02, 1.24]);
        }
        [-4.2, -0.75].forEach((cx) => {
          addMesh(root, bevelBox(0.34, 0.06, 0.34, 0.02), P.charcoal, [cx, -1.91, 1.1]);
          addMesh(root, new THREE.ConeGeometry(0.15, 0.42, 14), P.orange, [cx, -1.68, 1.1]);
          addMesh(root, new THREE.CylinderGeometry(0.09, 0.11, 0.1, 14), P.cream, [cx, -1.68, 1.1]);
        });

        const mast = new THREE.Group();
        mast.position.set(-3.2, -0.1, -0.2);
        addMesh(mast, new THREE.CylinderGeometry(0.55, 0.62, 0.22, 20), P.charcoal, [0, -1.85, 0]);
        [[-0.26, -0.26], [0.26, -0.26], [-0.26, 0.26], [0.26, 0.26]].forEach(([cx, cz]) => {
          addMesh(mast, new THREE.CylinderGeometry(0.075, 0.085, 3.85, 10), P.slate, [cx, 0, cz]);
        });
        for (let r = -1.5; r <= 1.5; r += 0.75) {
          addMesh(mast, bevelBox(0.68, 0.09, 0.68, 0.03), P.charcoal, [0, r, 0]);
          addMesh(mast, bevelBox(0.72, 0.07, 0.07, 0.02), P.orange, [0, r + 0.37, 0.26], [0, 0, 0.65]);
          addMesh(mast, bevelBox(0.72, 0.07, 0.07, 0.02), P.orange, [0, r + 0.37, -0.26], [0, 0, -0.65]);
        }
        addMesh(mast, bevelBox(0.98, 0.82, 0.9, 0.11), P.charcoal, [0.16, 1.52, 0.1]);
        addMesh(mast, bevelBox(0.46, 0.44, 0.92, 0.05), P.sky, [0.36, 1.56, 0.1], [0, 0, 0], { glass: true });
        addMesh(mast, new THREE.SphereGeometry(0.11, 12, 12), P.orange, [0.15, 2.0, 0.1]);
        addMesh(mast, new THREE.ConeGeometry(0.4, 0.92, 4), P.orange, [0, 2.58, 0], [0, Math.PI / 4, 0]);
        addMesh(mast, new THREE.CylinderGeometry(0.03, 0.03, 2.65, 8), P.slate, [1.22, 2.48, 0], [0, 0, 1.18]);
        addMesh(mast, new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), P.slate, [-0.72, 2.45, 0], [0, 0, -1.0]);
        root.add(mast);

        const arm = new THREE.Group();
        arm.position.set(-1.15, 1.95, -0.2);
        addMesh(arm, bevelBox(5.45, 0.38, 0.52, 0.08), P.orange);
        addMesh(arm, bevelBox(5.45, 0.14, 0.56, 0.04), P.charcoal, [0, 0.22, 0]);
        addMesh(arm, bevelBox(1.25, 0.68, 0.72, 0.12), P.charcoal, [-2.35, -0.26, 0]);
        addMesh(arm, bevelBox(0.55, 0.68, 0.74, 0.08), P.slate, [-2.68, -0.26, 0]);
        const trolley = addMesh(arm, bevelBox(0.82, 0.3, 0.66, 0.06), P.slate, [0.95, -0.24, 0]);
        addMesh(trolley, new THREE.CylinderGeometry(0.12, 0.12, 0.72, 12), P.gold, [-0.24, -0.1, 0], [Math.PI / 2, 0, 0]);
        addMesh(trolley, new THREE.CylinderGeometry(0.12, 0.12, 0.72, 12), P.gold, [0.24, -0.1, 0], [Math.PI / 2, 0, 0]);
        root.add(arm);

        const hookGroup = new THREE.Group();
        hookGroup.position.set(-0.2, 1.66, 0.1);
        addMesh(hookGroup, new THREE.CylinderGeometry(0.042, 0.042, 1.3, 10), P.charcoal, [-0.08, -0.65, 0]);
        addMesh(hookGroup, new THREE.CylinderGeometry(0.042, 0.042, 1.3, 10), P.charcoal, [0.08, -0.65, 0]);
        addMesh(hookGroup, bevelBox(0.32, 0.24, 0.24, 0.05), P.gold, [0, -1.26, 0]);
        addMesh(hookGroup, new THREE.TorusGeometry(0.13, 0.04, 10, 18, Math.PI * 1.4), P.charcoal, [0, -1.46, 0]);
        addCrate(hookGroup, 0, -1.86, 0, 1.24, 0.68, 0.78, P.peach, P.orange);
        root.add(hookGroup);

        addMesh(root, bevelBox(3.05, 2.42, 1.5, 0.12), P.peach, [2.75, -0.74, -0.35]);
        addMesh(root, bevelBox(3.25, 0.26, 1.66, 0.06), P.charcoal, [2.75, 0.48, -0.35]);
        addMesh(root, bevelBox(0.8, 0.42, 0.62, 0.07), P.slate, [2.15, 0.82, -0.35]);
        for (let wy = -0.02; wy >= -1.16; wy -= 0.74) {
          for (let wx = 1.85; wx <= 3.65; wx += 0.9) {
            addMesh(root, bevelBox(0.5, 0.44, 0.14, 0.04), P.charcoal, [wx, wy, 0.38]);
            addMesh(root, bevelBox(0.38, 0.34, 0.17, 0.03), P.sky, [wx, wy, 0.41], [0, 0, 0], { glass: true });
            addMesh(root, bevelBox(0.56, 0.08, 0.2, 0.02), P.cream, [wx, wy - 0.22, 0.4]);
          }
        }
        [1.12, 1.4].forEach((lx) => addMesh(root, new THREE.CylinderGeometry(0.035, 0.035, 2.25, 8), P.orange, [lx, -0.82, 0.32]));
        for (let ly = -1.75; ly <= 0.15; ly += 0.36) addMesh(root, new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), P.cream, [1.26, ly, 0.32], [0, 0, Math.PI / 2]);
        const orb = addMesh(root, new THREE.SphereGeometry(0.34, 24, 24), P.coral, [3.85, 0.98, -0.25]);
        addTree(root, 4.45, 0.2, 1.05, P.moss);
        const w1 = clayPerson(root, { x: -2.15, z: 0.95, shirt: P.teal, hat: "helmet", hatCol: P.orange, prop: "tool", walk: 1.0, speed: 1.1 });
        const w2 = clayPerson(root, { x: 0.65, z: 1.0, shirt: P.sky, hat: "helmet", hatCol: P.cream, prop: "clip", flip: true });

        anim = (t) => {
          hookGroup.rotation.z = Math.sin(t * 1.4) * 0.1;
          hookGroup.position.y = 1.66 + Math.sin(t * 1.6) * 0.14;
          orb.position.y = 0.98 + Math.abs(Math.sin(t * 2.6)) * 0.42;
          arm.rotation.y = Math.sin(t * 0.7) * 0.04;
          w1(t); w2(t);
        };
      } else if (name === "Finance") {
        // Grand vault facade + entry steps + 4 fluted columns + clock pediment + armored vault door + coin stacks + stepped ledger chart
        addMesh(root, bevelBox(9.2, 0.24, 2.3, 0.08), P.sand, [0, -2.06, 0.1]);
        addMesh(root, bevelBox(5.3, 0.34, 2.35, 0.09), P.slate, [0, -1.78, -0.2]);
        addMesh(root, bevelBox(4.85, 0.28, 2.2, 0.08), P.charcoal, [0, -1.48, -0.2]);
        addMesh(root, bevelBox(1.8, 0.18, 0.62, 0.04), P.cream, [0, -1.68, 1.05]);
        addMesh(root, bevelBox(5.15, 0.36, 2.25, 0.1), P.charcoal, [0, 0.9, -0.2]);
        const roof = addMesh(root, new THREE.ConeGeometry(2.95, 1.32, 4), P.orange, [0, 1.7, -0.2], [0, Math.PI / 4, 0]);
        roof.scale.set(1.28, 1, 0.62);
        addMesh(root, new THREE.CylinderGeometry(0.38, 0.38, 0.18, 24), P.cream, [0, 1.56, 0.45], [Math.PI / 2, 0, 0]);
        addMesh(root, new THREE.TorusGeometry(0.36, 0.045, 10, 24), P.gold, [0, 1.56, 0.54]);
        addMesh(root, bevelBox(0.05, 0.2, 0.05, 0.01), P.charcoal, [0, 1.62, 0.56]);
        const vault = addMesh(root, new THREE.CylinderGeometry(0.76, 0.76, 0.24, 28), P.slate, [0, -0.45, -0.22], [Math.PI / 2, 0, 0]);
        addMesh(vault, new THREE.TorusGeometry(0.72, 0.08, 10, 28), P.gold, [0, 0.13, 0], [Math.PI / 2, 0, 0]);
        for (let sp = 0; sp < 4; sp++) {
          addMesh(vault, bevelBox(0.86, 0.07, 0.08, 0.02), P.cream, [0, 0.16, 0], [Math.PI / 2, 0, (sp * Math.PI) / 4]);
        }
        [-1.8, -0.62, 0.62, 1.8].forEach((px) => {
          addMesh(root, bevelBox(0.68, 0.16, 0.68, 0.04), P.sand, [px, -1.28, 0.12]);
          addMesh(root, new THREE.CylinderGeometry(0.25, 0.29, 2.02, 12), P.cream, [px, -0.25, 0.12]);
          addMesh(root, bevelBox(0.68, 0.18, 0.68, 0.05), P.sand, [px, 0.68, 0.12]);
        });
        const coin = addMesh(root, new THREE.CylinderGeometry(0.58, 0.58, 0.2, 28), P.gold, [0, -0.25, 1.1], [Math.PI / 2, 0, 0]);
        addMesh(coin, new THREE.TorusGeometry(0.42, 0.045, 10, 24), P.cream, [0, 0.1, 0], [Math.PI / 2, 0, 0]);
        addMesh(coin, new THREE.TorusGeometry(0.42, 0.045, 10, 24), P.cream, [0, -0.1, 0], [Math.PI / 2, 0, 0]);
        addMesh(coin, bevelBox(0.12, 0.24, 0.44, 0.03), P.orange, [0, 0, 0]);
        const stack = [0, 1, 2, 3, 4].map((i) => {
          const c = addMesh(root, new THREE.CylinderGeometry(0.46, 0.46, 0.2, 24), i % 2 ? P.peach : P.orange, [-3.45, -1.85 + i * 0.22, 0.65]);
          addMesh(c, new THREE.TorusGeometry(0.36, 0.03, 8, 20), P.cream, [0, 0.1, 0], [Math.PI / 2, 0, 0]);
          return c;
        });
        const ring = addMesh(root, new THREE.TorusGeometry(0.86, 0.16, 16, 32), P.teal, [3.35, -0.45, 0.55], [0.25, -0.3, 0]);
        addMesh(ring, new THREE.TorusGeometry(0.58, 0.09, 12, 28), P.orange, [0, 0, 0]);
        const f1 = clayPerson(root, { x: -2.25, z: 1.25, shirt: P.slate, hat: "hair", prop: "case", walk: 0.75, speed: 0.9 });
        const f2 = clayPerson(root, { x: 2.35, z: 1.2, shirt: P.teal, hat: "hair", prop: "clip", flip: true });

        anim = (t) => {
          coin.rotation.z = t * 1.9;
          coin.position.y = -0.22 + Math.sin(t * 2.2) * 0.2;
          ring.rotation.y = t * 1.1;
          vault.rotation.y = Math.sin(t * 0.8) * 0.25;
          stack.forEach((c, idx) => { c.position.y = -1.85 + idx * 0.22 + Math.max(0, Math.sin(t * 2.5 - idx * 0.4)) * 0.08; });
          f1(t); f2(t);
        };
      } else if (name === "Logistics") {
        // Roadway dashes + sweeping S-chute with traveling parcels + ultra-detailed delivery truck + slatted pallet stack + 2 crew
        addMesh(root, bevelBox(9.4, 0.24, 2.3, 0.08), P.charcoal, [0, -2.06, 0.1]);
        for (let dx = -3.8; dx <= 3.8; dx += 1.25) {
          addMesh(root, bevelBox(0.58, 0.05, 0.14, 0.02), P.cream, [dx, -1.94, 0.4]);
        }
        const chutePts = [[-3.85, 1.5, -0.7], [-1.5, 1.78, 0.15], [0.25, 0.52, 0.35], [1.65, 1.58, -0.35], [3.85, 1.02, 0.1]];
        const chuteCurve = new THREE.CatmullRomCurve3(chutePts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
        clayPipe(root, chutePts, 0.36, P.sky, true);
        addMesh(root, new THREE.CylinderGeometry(0.11, 0.14, 2.95, 12), P.slate, [-3.35, 0.1, -0.55]);
        addMesh(root, new THREE.CylinderGeometry(0.11, 0.14, 2.85, 12), P.slate, [3.35, -0.2, -0.05]);
        const chuteBox = addMesh(root, bevelBox(0.46, 0.4, 0.4, 0.08), P.orange, [0, 1.2, 0]);

        const truck = new THREE.Group();
        truck.position.set(-0.15, -1.04, 0.42);
        addMesh(truck, bevelBox(2.96, 1.62, 1.46, 0.18), P.cream, [-0.65, 0.2, 0]);
        addMesh(truck, bevelBox(3.0, 0.24, 1.5, 0.05), P.orange, [-0.65, 0.16, 0]);
        [-1.3, -0.65, 0.0].forEach((rx) => addMesh(truck, bevelBox(0.08, 1.32, 1.5, 0.02), P.sand, [rx, 0.22, 0]));
        addMesh(truck, bevelBox(0.75, 0.42, 1.34, 0.1), P.orange, [0.85, 0.72, 0]);
        addMesh(truck, bevelBox(1.34, 1.14, 1.36, 0.16), P.orange, [1.4, 0, 0]);
        addMesh(truck, bevelBox(0.64, 0.52, 1.4, 0.06), P.sky, [1.58, 0.2, 0], [0, 0, 0], { glass: true });
        addMesh(truck, bevelBox(0.1, 0.26, 0.08, 0.02), P.charcoal, [1.38, 0.16, 0.76]);
        addMesh(truck, bevelBox(0.1, 0.26, 0.08, 0.02), P.charcoal, [1.38, 0.16, -0.76]);
        addMesh(truck, bevelBox(0.08, 0.28, 0.72, 0.02), P.slate, [2.05, -0.18, 0]);
        addMesh(truck, bevelBox(0.2, 0.16, 1.42, 0.04), P.cream, [2.06, -0.32, 0]);
        addMesh(truck, new THREE.SphereGeometry(0.11, 12, 12), P.gold, [2.04, -0.15, 0.46]);
        addMesh(truck, new THREE.SphereGeometry(0.11, 12, 12), P.gold, [2.04, -0.15, -0.46]);
        const wheels = [-1.48, -0.15, 1.42].map((wx) => {
          const w = new THREE.Group();
          w.position.set(wx, -0.76, 0.74);
          addMesh(w, new THREE.TorusGeometry(0.32, 0.13, 12, 22), P.charcoal);
          addMesh(w, new THREE.CylinderGeometry(0.16, 0.16, 0.22, 14), P.cream, [0, 0, 0], [Math.PI / 2, 0, 0]);
          addMesh(w, bevelBox(0.08, 0.28, 0.24, 0.02), P.slate, [0, 0, 0]);
          addMesh(w, new THREE.SphereGeometry(0.06, 8, 8), P.orange, [0, 0, 0.12]);
          truck.add(w);
          return w;
        });
        root.add(truck);

        addMesh(root, bevelBox(2.2, 0.16, 0.9, 0.03), P.sand, [-3.3, -1.9, 1.15]);
        const parcels = [0, 1, 2].map((i) => addCrate(root, -3.72 + i * 0.82, -1.6, 1.15, 0.56, 0.46, 0.46, i === 1 ? P.coral : P.peach, P.cream));
        const l1 = clayPerson(root, { x: -3.2, z: 1.5, shirt: P.sky, hat: "cap", hatCol: P.orange, prop: "box" });
        const l2 = clayPerson(root, { x: 2.95, z: 1.35, shirt: P.slate, hat: "cap", hatCol: P.teal, prop: "clip", flip: true, walk: 0.6 });

        anim = (t) => {
          truck.position.y = -1.04 + Math.abs(Math.sin(t * 5.2)) * 0.07;
          wheels.forEach((w) => { w.rotation.z = -t * 4.5; });
          parcels.forEach((b, i) => { b.position.y = -1.6 + Math.abs(Math.sin(t * 2.4 + i * 0.9)) * 0.14; });
          const p = (t * 0.35) % 1;
          const pos = chuteCurve.getPointAt(p);
          chuteBox.position.set(pos.x, pos.y + 0.42, pos.z);
          chuteBox.rotation.z = Math.sin(t * 3) * 0.2;
          l1(t); l2(t);
        };
      } else if (name === "Retail") {
        // Boutique storefront + rooftop bag badge + sconce lanterns + scalloped awning + glass showcase with gift displays + arched door + topiary
        addMesh(root, bevelBox(8.8, 0.24, 2.3, 0.08), P.sand, [0, -2.06, 0.1]);
        addMesh(root, bevelBox(1.15, 0.06, 0.55, 0.02), P.orange, [1.18, -1.92, 1.18]);
        addMesh(root, bevelBox(4.6, 2.6, 2.08, 0.16), P.cream, [0, -0.76, -0.25]);
        addMesh(root, bevelBox(4.9, 0.36, 2.25, 0.1), P.sand, [0, 0.64, -0.2]);
        [-2.18, 0.28, 2.18].forEach((px) => addMesh(root, bevelBox(0.24, 2.48, 0.16, 0.04), P.sand, [px, -0.76, 0.78]));
        addMesh(root, bevelBox(2.55, 0.62, 0.24, 0.08), P.charcoal, [0, 1.14, -0.15]);
        addMesh(root, bevelBox(1.9, 0.28, 0.28, 0.05), P.orange, [-0.15, 1.14, -0.12]);
        addMesh(root, new THREE.SphereGeometry(0.14, 12, 12), P.gold, [0.95, 1.14, -0.05]);
        for (let i = 0; i < 7; i++) {
          const ax = -1.95 + i * 0.65;
          const col = i % 2 ? P.cream : P.orange;
          addMesh(root, bevelBox(0.62, 0.42, 1.1, 0.12), col, [ax, 0.42, 0.68], [0.35, 0, 0]);
          addMesh(root, new THREE.SphereGeometry(0.31, 14, 14), col, [ax, 0.2, 1.16]);
        }
        [0.42, 1.92].forEach((lx) => addMesh(root, new THREE.SphereGeometry(0.13, 12, 12), P.gold, [lx, -0.25, 0.88]));
        addMesh(root, bevelBox(2.04, 1.4, 0.16, 0.08), P.slate, [-0.95, -0.72, 0.74]);
        addMesh(root, bevelBox(1.86, 1.24, 0.2, 0.08), P.sky, [-0.95, -0.72, 0.8], [0, 0, 0], { glass: true });
        addCrate(root, -1.32, -1.04, 0.6, 0.44, 0.42, 0.34, P.coral, P.cream);
        addCrate(root, -0.64, -0.94, 0.6, 0.38, 0.58, 0.34, P.peach, P.orange);
        addMesh(root, bevelBox(1.16, 1.82, 0.16, 0.1), P.slate, [1.18, -1.12, 0.75]);
        addMesh(root, bevelBox(1.0, 1.66, 0.18, 0.1), P.orange, [1.18, -1.16, 0.79]);
        addMesh(root, bevelBox(0.56, 0.56, 0.2, 0.06), P.sky, [1.18, -0.68, 0.8], [0, 0, 0], { glass: true });
        addMesh(root, new THREE.SphereGeometry(0.1, 14, 14), P.gold, [0.84, -1.16, 0.92]);
        addMesh(root, new THREE.CylinderGeometry(0.34, 0.24, 0.48, 16), P.coral, [-2.55, -1.72, 0.55]);
        addMesh(root, new THREE.SphereGeometry(0.36, 14, 14), P.sage, [-2.55, -1.34, 0.55]);
        addMesh(root, new THREE.SphereGeometry(0.24, 12, 12), P.moss, [-2.55, -1.0, 0.55]);
        addTree(root, 3.3, -0.3, 1.25, P.moss);
        const s1 = clayPerson(root, { x: -3.4, z: 1.1, shirt: P.coral, hat: "hair", prop: "bag", walk: 1.0, speed: 1.0 });
        const s2 = clayPerson(root, { x: 2.85, z: 1.15, shirt: P.teal, hat: "hair", prop: "bag", flip: true, walk: 0.7, speed: 0.85 });

        anim = (t) => { s1(t); s2(t); };
      } else if (name === "Understanding Layer") {
        // Funnel overflowing with geometric shapes -> orange U-trough -> twin green braided bars + magnifying lens + data sinkhole + schema cards + tree
        const fPts = [[0.32, 0], [0.36, 0.74], [1.65, 1.92], [1.82, 2.12], [1.62, 2.16], [0.26, 0.82], [0.22, 0]];
        const funnel = addMesh(root, new THREE.LatheGeometry(fPts.map((p) => new THREE.Vector2(p[0], p[1])), 36), P.cream, [-1.95, 0.14, -0.15]);
        addMesh(funnel, new THREE.TorusGeometry(1.72, 0.11, 12, 36), P.sand, [0, 2.12, 0], [Math.PI / 2, 0, 0]);
        const tokens = [
          addMesh(root, new THREE.SphereGeometry(0.28, 18, 18), P.orange, [-2.35, 2.34, 0.1]),
          addMesh(root, bevelBox(0.46, 0.46, 0.46, 0.09), P.sky, [-1.85, 2.42, -0.15], [0.4, 0.5, 0.2]),
          addMesh(root, new THREE.ConeGeometry(0.28, 0.54, 18), P.coral, [-1.4, 2.34, 0.1], [0.2, 0, -0.3]),
          addMesh(root, bevelBox(0.42, 0.42, 0.42, 0.09), P.sage, [-2.05, 2.26, 0.4], [-0.3, 0.2, 0.4]),
          addMesh(root, new THREE.CylinderGeometry(0.22, 0.22, 0.44, 6), P.gold, [-1.58, 2.4, -0.35], [0.3, 0.2, 0.3]),
        ];
        clayPipe(root, [[-3.55, -0.22, -0.25], [-0.5, -0.35, -0.1], [2.4, -0.52, 0.05]], 0.34, P.orange, true);
        clayPipe(root, [[-2.75, -1.16, 0.18], [-0.4, -1.28, 0.3], [1.95, -1.42, 0.4]], 0.21, P.sage, false);
        clayPipe(root, [[-2.75, -1.4, 0.34], [-0.4, -1.52, 0.46], [1.95, -1.66, 0.56]], 0.21, P.moss, false);
        addMesh(root, new THREE.CylinderGeometry(0.46, 0.46, 0.06, 24), P.charcoal, [0.45, -2.12, 1.35]);
        const ball = addMesh(root, new THREE.SphereGeometry(0.24, 18, 18), P.orange, [-0.15, -1.9, 1.32]);

        const mag = new THREE.Group();
        mag.position.set(0.85, -0.45, 1.0);
        addMesh(mag, new THREE.TorusGeometry(1.06, 0.16, 16, 36), P.cream);
        addMesh(mag, new THREE.TorusGeometry(0.92, 0.04, 10, 32), P.sand);
        addMesh(mag, new THREE.CircleGeometry(0.92, 32), P.sky, [0, 0, 0], [0, 0, 0], { glass: true });
        addMesh(mag, new THREE.CylinderGeometry(0.2, 0.2, 0.18, 14), P.slate, [0, -1.04, 0]);
        addMesh(mag, new THREE.CylinderGeometry(0.15, 0.19, 1.24, 16), P.sand, [0, -1.68, 0]);
        root.add(mag);

        [0, 1, 2].forEach((idx) => {
          addDataCard(root, 3.0, -1.52 + idx * 0.92, -0.25, idx === 1 ? P.orange : P.sage, 2);
        });
        addTree(root, 4.35, -0.35, 1.15, P.teal);
        const u1 = clayPerson(root, { x: -3.25, z: 1.05, shirt: P.sky, hat: "hair", prop: "clip", walk: 0.7, speed: 0.95 });
        const u2 = clayPerson(root, { x: 2.35, z: 1.2, shirt: P.slate, hat: "hair", prop: "case", flip: true });

        anim = (t) => {
          funnel.rotation.y = Math.sin(t * 0.9) * 0.12;
          tokens.forEach((tk, idx) => { tk.position.y = 2.32 + Math.sin(t * 2.4 + idx * 1.1) * 0.13; tk.rotation.y = t * (0.8 + idx * 0.2); });
          mag.position.x = 0.85 + Math.sin(t * 1.2) * 0.5;
          mag.rotation.z = Math.sin(t * 1.2) * 0.08;
          ball.position.x = -0.15 + Math.sin(t * 1.7) * 0.22;
          u1(t); u2(t);
        };
      } else if (name === "Semantic Layer") {
        // Fluted pedestal + precision seesaw + dual orbital rings with orbiting nodes + stepped bar chart + crest sphere + 2 engineers
        addMesh(root, new THREE.CylinderGeometry(0.48, 0.82, 1.56, 24), P.teal, [-0.6, -1.4, 0]);
        addMesh(root, new THREE.TorusGeometry(0.76, 0.08, 10, 24), P.cream, [-0.6, -2.1, 0], [Math.PI / 2, 0, 0]);
        addMesh(root, new THREE.CylinderGeometry(0.14, 0.14, 0.65, 12), P.gold, [-0.6, -0.62, 0.2], [Math.PI / 2, 0, 0]);
        const beam = new THREE.Group();
        beam.position.set(-0.6, -0.62, 0.2);
        addMesh(beam, bevelBox(4.4, 0.36, 0.52, 0.13), P.sage, [0, 0, 0]);
        addMesh(beam, bevelBox(0.72, 0.72, 0.72, 0.14), P.sky, [-1.55, 0.56, 0], [0.2, 0.4, 0.1]);
        addMesh(beam, bevelBox(0.36, 0.36, 0.36, 0.07), P.cream, [-1.25, 0.96, 0.15]);
        addMesh(beam, new THREE.SphereGeometry(0.42, 22, 22), P.orange, [1.55, 0.56, 0]);
        root.add(beam);

        const orbRing = addMesh(root, new THREE.TorusGeometry(1.48, 0.11, 14, 42), P.orange, [-0.6, 1.15, -0.35], [0.55, 0.2, 0]);
        addMesh(orbRing, new THREE.SphereGeometry(0.2, 14, 14), P.sky, [1.48, 0, 0]);
        addMesh(orbRing, new THREE.SphereGeometry(0.2, 14, 14), P.sage, [-1.48, 0, 0]);
        const orbRing2 = addMesh(root, new THREE.TorusGeometry(1.08, 0.08, 12, 36), P.teal, [-0.6, 1.15, -0.35], [-0.45, 0.3, 0]);
        const coreOrb = addMesh(root, new THREE.SphereGeometry(0.56, 26, 26), P.cream, [-0.6, 1.15, -0.35]);

        const stepCols = [P.orange, 0xfb8b38, 0xfca55d, P.peach, P.cream];
        [0.85, 1.35, 1.85, 2.35, 2.82].forEach((h, i) => {
          addMesh(root, bevelBox(0.54, h, 0.72, 0.08), stepCols[i], [1.75 + i * 0.56, -2.14 + h / 2, 0.15]);
        });
        const topOrb = addMesh(root, new THREE.SphereGeometry(0.28, 20, 20), P.coral, [4.0, 0.96, 0.15]);
        addTree(root, -4.15, -0.35, 1.1, P.moss);
        const s1 = clayPerson(root, { x: -2.85, z: 1.2, shirt: P.orange, hat: "hair", prop: "clip", walk: 0.6 });
        const s2 = clayPerson(root, { x: 1.15, z: 1.25, shirt: P.slate, hat: "hair", prop: "case", flip: true });

        anim = (t) => {
          beam.rotation.z = Math.sin(t * 1.35) * 0.14;
          orbRing.rotation.z = t * 0.9;
          orbRing.rotation.x = 0.55 + Math.sin(t * 0.8) * 0.18;
          orbRing2.rotation.z = -t * 1.1;
          coreOrb.position.y = 1.15 + Math.sin(t * 2.0) * 0.1;
          topOrb.position.y = 0.96 + Math.abs(Math.sin(t * 2.4)) * 0.24;
          s1(t); s2(t);
        };
      } else if (name === "Integration Layer") {
        // Color-coded pipes + blue loop horn + hub with glass core & antennas + banded warehouse drum + mailbox + 2 engineers
        clayPipe(root, [[-3.7, 1.35, -0.2], [-2.05, 1.25, 0.25], [-0.55, 0.22, 0.1]], 0.24, P.sky, true);
        clayPipe(root, [[-3.7, 0.0, 0.25], [-1.95, -0.1, -0.1], [-0.55, 0.0, 0.1]], 0.24, P.orange, true);
        clayPipe(root, [[-3.7, -1.3, -0.1], [-2.05, -1.1, 0.3], [-0.55, -0.22, 0.1]], 0.24, P.sage, true);
        clayPipe(root, [[0.55, 0.1, 0.1], [1.4, 1.45, -0.25], [2.25, 0.95, 0.35], [1.65, 0.1, 0.2], [2.85, 0.12, 0.05]], 0.24, P.sky, true);

        const hub = new THREE.Group();
        hub.position.set(0, 0, 0.1);
        addMesh(hub, bevelBox(1.52, 1.52, 1.4, 0.22), P.orange);
        addMesh(hub, new THREE.TorusGeometry(0.46, 0.09, 12, 24), P.cream, [0, 0, 0.72]);
        addMesh(hub, new THREE.SphereGeometry(0.28, 16, 16), P.sky, [0, 0, 0.74], [0, 0, 0], { glass: true });
        addMesh(hub, bevelBox(0.7, 0.12, 0.1, 0.03), P.cream, [0, 0.82, 0]);
        addMesh(hub, new THREE.CylinderGeometry(0.05, 0.05, 0.42, 8), P.slate, [0, 1.02, 0]);
        addMesh(hub, new THREE.SphereGeometry(0.12, 10, 10), P.coral, [0, 1.25, 0]);
        root.add(hub);

        const drum = addMesh(root, new THREE.CylinderGeometry(1.18, 1.18, 2.45, 32), P.cream, [3.35, -0.5, 0]);
        addMesh(drum, new THREE.TorusGeometry(1.19, 0.1, 12, 36), P.slate, [0, 0.65, 0], [Math.PI / 2, 0, 0]);
        addMesh(drum, new THREE.TorusGeometry(1.19, 0.1, 12, 36), P.slate, [0, 0.0, 0], [Math.PI / 2, 0, 0]);
        addMesh(drum, new THREE.TorusGeometry(1.19, 0.1, 12, 36), P.slate, [0, -0.65, 0], [Math.PI / 2, 0, 0]);
        addMesh(drum, new THREE.CylinderGeometry(0.95, 1.18, 0.35, 32), P.sand, [0, 1.38, 0]);
        addMesh(drum, new THREE.TorusGeometry(0.32, 0.06, 10, 20), P.orange, [0, 1.62, 0], [Math.PI / 2, 0, 0]);
        [-0.3, 0, 0.3].forEach((bx, bi) => addMesh(drum, new THREE.SphereGeometry(0.09, 10, 10), bi === 1 ? P.sage : P.orange, [bx, 0.32, 1.18]));

        const mail = new THREE.Group();
        mail.position.set(-1.35, -1.68, 1.25);
        addMesh(mail, new THREE.CylinderGeometry(0.08, 0.1, 0.46, 10), P.charcoal, [0, -0.26, 0]);
        addMesh(mail, bevelBox(0.95, 0.56, 0.62, 0.14), P.sky);
        addMesh(mail, bevelBox(0.16, 0.44, 0.58, 0.04), P.charcoal, [-0.44, 0, 0]);
        addMesh(mail, bevelBox(0.08, 0.44, 0.08, 0.02), P.coral, [0.15, 0.38, 0.32]);
        addMesh(mail, bevelBox(0.28, 0.13, 0.08, 0.02), P.coral, [0.05, 0.54, 0.32]);
        root.add(mail);

        const packet = addMesh(root, new THREE.SphereGeometry(0.24, 18, 18), P.coral, [1.5, 0.25, 0.28]);
        const packetIn = addMesh(root, new THREE.SphereGeometry(0.22, 16, 16), P.gold, [-2.5, 0, 0.25]);
        const i1 = clayPerson(root, { x: -2.4, z: 1.25, shirt: P.teal, hat: "helmet", hatCol: P.orange, prop: "tool", walk: 0.65 });
        const i2 = clayPerson(root, { x: 1.75, z: 1.25, shirt: P.sky, hat: "cap", hatCol: P.cream, prop: "box", flip: true });

        anim = (t) => {
          hub.rotation.y = Math.sin(t * 1.1) * 0.2;
          hub.position.y = Math.sin(t * 1.8) * 0.09;
          const p = (t * 0.85) % 1;
          packet.position.set(0.55 + p * 2.3, Math.sin(p * Math.PI) * 0.95, 0.2 + Math.sin(p * Math.PI) * 0.22);
          packetIn.position.set(-3.6 + p * 3.0, Math.sin(p * Math.PI * 2) * 0.15, 0.1);
          i1(t); i2(t);
        };
      } else {
        // Agentic Understanding Layer: Spinning pinwheel + detailed AI co-pilot with visor, glowing chest bars & arms + dual insight cards + pine tree
        const turbine = new THREE.Group();
        turbine.position.set(-2.65, 0.68, -0.5);
        addMesh(root, new THREE.CylinderGeometry(0.15, 0.24, 2.84, 16), P.teal, [-2.65, -0.74, -0.5]);
        addMesh(root, new THREE.CylinderGeometry(0.38, 0.44, 0.2, 16), P.charcoal, [-2.65, -2.05, -0.5]);
        for (let b = 0; b < 4; b++) {
          const blade = addMesh(turbine, bevelBox(0.42, 1.2, 0.14, 0.07), b % 2 ? P.sky : P.teal, [0, 0, 0]);
          blade.rotation.z = (b * Math.PI) / 2;
          blade.position.set(Math.cos((b * Math.PI) / 2 + Math.PI / 2) * 0.62, Math.sin((b * Math.PI) / 2 + Math.PI / 2) * 0.62, 0);
        }
        addMesh(turbine, new THREE.SphereGeometry(0.24, 16, 16), P.cream, [0, 0, 0.08]);
        root.add(turbine);

        const bot = new THREE.Group();
        bot.position.set(0.2, -0.25, 0.3);
        addMesh(bot, bevelBox(1.78, 1.48, 1.38, 0.26), P.cream, [0, 0.5, 0]);
        addMesh(bot, bevelBox(1.38, 0.78, 0.22, 0.14), P.charcoal, [0, 0.52, 0.62]);
        addMesh(bot, new THREE.CylinderGeometry(0.22, 0.22, 0.18, 14), P.teal, [-0.94, 0.5, 0], [0, 0, Math.PI / 2]);
        addMesh(bot, new THREE.CylinderGeometry(0.22, 0.22, 0.18, 14), P.teal, [0.94, 0.5, 0], [0, 0, Math.PI / 2]);
        addMesh(bot, bevelBox(1.18, 1.12, 1.02, 0.2), P.orange, [0, -0.92, 0]);
        addMesh(bot, bevelBox(0.76, 0.42, 0.16, 0.06), P.charcoal, [0, -0.84, 0.48]);
        const eqBars = [-0.2, 0, 0.2].map((ex, ei) => addMesh(bot, bevelBox(0.11, 0.22, 0.08, 0.02), ei === 1 ? P.sage : P.sky, [ex, -0.84, 0.56]));
        const botArmL = addMesh(bot, bevelBox(0.28, 0.72, 0.28, 0.1), P.cream, [-0.92, -0.82, 0.1], [0, 0, 0.2]);
        const botArmR = addMesh(bot, bevelBox(0.28, 0.72, 0.28, 0.1), P.cream, [0.92, -0.82, 0.1], [0, 0, -0.2]);
        addMesh(bot, new THREE.SphereGeometry(0.18, 16, 16), P.orange, [-0.36, 0.54, 0.72]);
        addMesh(bot, new THREE.SphereGeometry(0.18, 16, 16), P.orange, [0.36, 0.54, 0.72]);
        addMesh(bot, new THREE.CylinderGeometry(0.055, 0.055, 0.58, 10), P.slate, [0, 1.4, 0]);
        const antOrb = addMesh(bot, new THREE.SphereGeometry(0.24, 18, 18), P.coral, [0, 1.8, 0]);
        root.add(bot);

        const cardR = new THREE.Group();
        cardR.position.set(3.08, 0.48, 0.15);
        addMesh(cardR, bevelBox(1.62, 1.18, 0.36, 0.14), P.peach);
        addMesh(cardR, bevelBox(1.1, 0.14, 0.08, 0.03), P.cream, [-0.1, 0.36, 0.19]);
        addMesh(cardR, bevelBox(0.22, 0.36, 0.12, 0.03), P.orange, [-0.42, -0.15, 0.19]);
        addMesh(cardR, bevelBox(0.22, 0.56, 0.12, 0.03), P.orange, [-0.06, -0.05, 0.19]);
        addMesh(cardR, bevelBox(0.22, 0.74, 0.12, 0.03), P.coral, [0.3, 0.04, 0.19]);
        root.add(cardR);
        addTree(root, -3.85, -0.45, 1.05, P.moss);
        const a1 = clayPerson(root, { x: -1.7, z: 1.25, shirt: P.sky, hat: "hair", prop: "clip", walk: 0.7 });
        const a2 = clayPerson(root, { x: 2.35, z: 1.2, shirt: P.teal, hat: "hair", prop: "case", flip: true });

        anim = (t) => {
          turbine.rotation.z = -t * 1.9;
          bot.position.y = -0.25 + Math.sin(t * 2.0) * 0.12;
          bot.rotation.y = Math.sin(t * 1.0) * 0.16;
          botArmL.rotation.z = 0.2 + Math.sin(t * 2.6) * 0.18;
          botArmR.rotation.z = -0.2 - Math.sin(t * 2.6) * 0.18;
          eqBars.forEach((b, i) => { b.scale.y = 0.7 + Math.abs(Math.sin(t * 4 + i * 0.9)) * 0.7; });
          antOrb.scale.setScalar(1 + Math.sin(t * 4.5) * 0.12);
          cardR.position.y = 0.48 + Math.cos(t * 2.1) * 0.18;
          a1(t); a2(t);
        };
      }

      const pieces = prepScatter(root);
      const samples = extractSamples(root, 480);
      return { root, plinth, pieces, samples, animate: anim };
    }

    return { makeScene, P };
  }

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

    let renderer = null;
    let threeScene = null;
    let camera = null;
    let scenePivot = null;
    let transMesh = null;
    let keyLight = null;
    let clay = null;
    let dioramas = [];
    let bgCanvas = null;
    let bgCtx = null;
    let ctx = null;
    const THREE_LIB = window.THREE;
    const FOV = 36;
    const MAX_TRANS = 540;

    if (THREE_LIB) {
      try {
        renderer = new THREE_LIB.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
        renderer.setClearColor(0x000000, 0);
        renderer.outputEncoding = THREE_LIB.sRGBEncoding;
        renderer.toneMapping = THREE_LIB.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE_LIB.PCFSoftShadowMap;

        threeScene = new THREE_LIB.Scene();
        camera = new THREE_LIB.PerspectiveCamera(FOV, 1, 10, 4500);

        const hemi = new THREE_LIB.HemisphereLight(0xfffaf2, 0x475569, 0.92);
        keyLight = new THREE_LIB.DirectionalLight(0xfff6ea, 1.02);
        keyLight.position.set(320, 440, 560);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.radius = 4;
        keyLight.shadow.camera.left = -650;
        keyLight.shadow.camera.right = 650;
        keyLight.shadow.camera.top = 450;
        keyLight.shadow.camera.bottom = -450;
        keyLight.shadow.camera.near = 50;
        keyLight.shadow.camera.far = 1800;
        keyLight.shadow.camera.updateProjectionMatrix();
        const rim = new THREE_LIB.DirectionalLight(0xdbeafe, 0.38);
        rim.position.set(-340, -140, 260);
        const front = new THREE_LIB.DirectionalLight(0xffffff, 0.28);
        front.position.set(0, 60, 420);
        threeScene.add(hemi, keyLight, rim, front);

        scenePivot = new THREE_LIB.Group();
        keyLight.target = scenePivot;
        threeScene.add(scenePivot);

        const transGeo = new THREE_LIB.BoxGeometry(1, 1, 1);
        const transMat = new THREE_LIB.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.03 });
        transMesh = new THREE_LIB.InstancedMesh(transGeo, transMat, MAX_TRANS);
        transMesh.instanceMatrix.setUsage(THREE_LIB.DynamicDrawUsage);
        transMesh.frustumCulled = false;
        threeScene.add(transMesh);

        clay = createClayBuilder(THREE_LIB);
        dioramas = scenes.map((sc) => {
          const d = clay.makeScene(sc.name);
          d.root.visible = false;
          scenePivot.add(d.root);
          return d;
        });

        // Dedicated crisp 2D canvas behind the 3D WebGL canvas for the classic square pixel grid background
        bgCanvas = document.createElement("canvas");
        bgCanvas.className = "ps-bg";
        bgCanvas.setAttribute("aria-hidden", "true");
        canvas.parentNode.insertBefore(bgCanvas, canvas);
        bgCtx = bgCanvas.getContext("2d");
      } catch (_) {
        renderer = null;
      }
    }

    if (!renderer) {
      ctx = canvas.getContext("2d");
      if (!ctx) return;
    }

    const N = scenes.length;
    scenes.forEach((s) => {
      s.lightPalette = ["#111111", mix([250, 250, 250], s.color, 0.38), mix([250, 250, 250], s.color, 0.6), mix([250, 250, 250], s.color, 0.88)];
      s.darkPalette = ["#f1f5f9", mix([38, 45, 55], s.color, 0.35), mix([38, 45, 55], s.color, 0.6), mix([38, 45, 55], s.color, 0.9)];
    });

    let W = 0, H = 0, cell = 6, ox = 0, oy = 0, stageCx = 0, stageCy = 0, sc3d = 60, dust = [], gridSwirl = [];
    let shown = 0, jump = null, pair = null, rest = null, transPair = null;
    let textIndex = -1, lastNow = 0, autoLast = 0, onScreen = true;
    let pointerX = 0, pointerY = 0, smoothPX = 0, smoothPY = 0;

    function makeTransPair(a, b) {
      const sA = dioramas[a].samples;
      const sB = dioramas[b].samples;
      const n = Math.min(MAX_TRANS, Math.max(sA.length, sB.length));
      const zSpread = Math.max(220, Math.min(W, H) * 0.72);
      const pts = Array.from({ length: n }, (_, idx) => ({
        a: sA[idx % sA.length],
        b: sB[(idx * 7 + 13) % sB.length],
        sx: (Math.random() - 0.5) * W * 1.05,
        sy: (Math.random() - 0.5) * H * 1.05,
        sz: (Math.random() - 0.5) * zSpread,
        rx: (Math.random() - 0.5) * 6,
        ry: (Math.random() - 0.5) * 6,
        rz: (Math.random() - 0.5) * 5,
        delay: Math.random() * 0.2,
      }));
      return { a, b, pts };
    }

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
      W = canvas.clientWidth; H = canvas.clientHeight;
      if (!W || !H) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const cr = canvas.getBoundingClientRect();
      const sr = stageEl.getBoundingClientRect();
      cell = Math.max(2.5, Math.floor(2 * Math.min(sr.width / COLS, sr.height / ROWS)) / 2);
      ox = (sr.left - cr.left) + (sr.width - COLS * cell) / 2;
      oy = (sr.top - cr.top) + (sr.height - ROWS * cell) / 2;
      stageCx = sr.left - cr.left + sr.width / 2 - W / 2;
      stageCy = H / 2 - (sr.top - cr.top + sr.height / 2);

      if (renderer && camera) {
        renderer.setPixelRatio(dpr);
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.position.set(0, 0, (H / 2) / Math.tan((FOV * Math.PI / 180) / 2));
        camera.updateProjectionMatrix();
        scenePivot.position.set(stageCx, stageCy, 0);
        sc3d = Math.max(42, Math.min(sr.width / 8.8, sr.height / 5.4));
        scenePivot.scale.setScalar(sc3d);
        if (keyLight) keyLight.position.set(stageCx + 280, stageCy + 420, 560);
        if (bgCanvas && bgCtx) {
          bgCanvas.width = W * dpr;
          bgCanvas.height = H * dpr;
          bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      } else if (ctx) {
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      // Build the classic crisp 2D pixel grid across the full viewport
      dust = [];
      for (let y = (oy % cell) - cell; y < H; y += cell) {
        for (let x = (ox % cell) - cell; x < W; x += cell) {
          dust.push(roll({ x, y, density: Math.pow(clamp(x / W), 3) * 0.72 + 0.025 }));
        }
      }
      gridSwirl = Array.from({ length: 180 }, () => ({
        x0: sr.left - cr.left + Math.random() * sr.width,
        y0: sr.top - cr.top + Math.random() * sr.height,
        sx: Math.random() * W,
        sy: Math.random() * H,
        delay: Math.random() * 0.22,
        palIdx: 1 + Math.floor(Math.random() * 3),
      }));
      pair = rest = transPair = null;
    }

    const dummy = THREE_LIB ? new THREE_LIB.Object3D() : null;
    const tmpColor = THREE_LIB ? new THREE_LIB.Color() : null;
    const colA = THREE_LIB ? new THREE_LIB.Color() : null;
    const colB = THREE_LIB ? new THREE_LIB.Color() : null;

    function poseDiorama(d, amt, burst, t) {
      d.root.visible = amt > 0.01;
      if (!d.root.visible) return;
      d.pieces.forEach((p) => {
        p.position.copy(p.userData.basePos);
        p.rotation.copy(p.userData.baseRot);
        p.scale.copy(p.userData.baseScale);
      });
      d.animate(t);
      if (amt >= 0.999) return;
      d.pieces.forEach((p) => {
        const m = clamp((amt - p.userData.delay) / (1 - p.userData.delay));
        const e = ease(m);
        const sBurst = Math.sin(Math.PI * m) * burst;
        p.position.x += p.userData.scatter.x * (1 - e + sBurst * 0.45);
        p.position.y += p.userData.scatter.y * (1 - e + sBurst * 0.45);
        p.position.z += p.userData.scatter.z * (1 - e + sBurst * 0.45);
        p.rotation.x += p.userData.sRot.x * (1 - e);
        p.rotation.y += p.userData.sRot.y * (1 - e);
        p.rotation.z += p.userData.sRot.z * (1 - e);
        p.scale.multiplyScalar(Math.max(0.001, e));
      });
    }

    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
      if (!onScreen || !W || !H) return;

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
      const ca = rgbOf(A.color), cb = rgbOf(B.color);
      const blendRgb = ca.map((c, i) => lerp(c, cb[i], k));

      if (renderer && dummy && tmpColor) {
        // 1. Render crisp old 2D square pixel grid on bgCtx behind the 3D WebGL stage
        if (bgCtx) {
          bgCtx.clearRect(0, 0, W, H);
          bgCtx.fillStyle = toRgb(blendRgb);
          for (const d of dust) {
            if (!reduceMotion && Math.random() < TWINKLE * dt) roll(d);
            if (!d.a) continue;
            bgCtx.globalAlpha = d.a;
            bgCtx.fillRect(d.x, d.y, size, size);
          }
          if (k > 0 && k < 1) {
            for (const q of gridSwirl) {
              const m = clamp((k - q.delay) / (1 - q.delay));
              const burst = Math.sin(Math.PI * m);
              const px = lerp(q.x0, q.sx, burst);
              const py = lerp(q.y0, q.sy, burst);
              const gx = Math.round(px / cell) * cell;
              const gy = Math.round(py / cell) * cell;
              bgCtx.globalAlpha = burst * 0.55;
              bgCtx.fillStyle = m < 0.5 ? palA[q.palIdx] : palB[q.palIdx];
              bgCtx.fillRect(gx, gy, size, size);
            }
          }
          bgCtx.globalAlpha = 1;
        }

        // 2. Render 3D clay object + 3D scatter particles transparently on top
        smoothPX = reduceMotion ? 0 : lerp(smoothPX, pointerX, 1 - Math.exp(-dt * 6));
        smoothPY = reduceMotion ? 0 : lerp(smoothPY, pointerY, 1 - Math.exp(-dt * 6));
        const sway = reduceMotion ? 0 : Math.sin(now * 0.00075) * 0.03;
        scenePivot.rotation.set(0.12 + smoothPY * 0.07, -0.18 + sway + smoothPX * 0.12, 0);

        const isDark = document.documentElement.dataset.theme === "dark";
        const tSec = reduceMotion ? 0 : now / 1000;
        const shadowOpacity = isDark ? 0.34 : 0.16;
        dioramas.forEach((d) => { d.plinth.material.opacity = shadowOpacity; });

        if (k === 0 || k === 1) {
          transPair = null;
          transMesh.count = 0;
          const activeIdx = k === 0 ? a : b;
          dioramas.forEach((d, idx) => poseDiorama(d, idx === activeIdx ? 1 : 0, 0, tSec));
        } else {
          if (!transPair || transPair.a !== a || transPair.b !== b) transPair = makeTransPair(a, b);
          const outAmt = clamp(1 - k / 0.34);
          const inAmt = clamp((k - 0.66) / 0.34);
          dioramas.forEach((d, idx) => {
            if (idx === a) poseDiorama(d, outAmt, 0.75, tSec);
            else if (idx === b) poseDiorama(d, inAmt, 0.75, tSec);
            else d.root.visible = false;
          });

          const cubeSz = Math.max(8, size * 1.45);
          let tCount = 0;
          for (let idx = 0; idx < transPair.pts.length && tCount < MAX_TRANS; idx++) {
            const q = transPair.pts[idx];
            const m = clamp((k - q.delay) / (1 - q.delay));
            const e = ease(m);
            const burst = Math.sin(Math.PI * m);
            const ax = stageCx + q.a.x * sc3d, ay = stageCy + q.a.y * sc3d, az = q.a.z * sc3d;
            const bx = stageCx + q.b.x * sc3d, by = stageCy + q.b.y * sc3d, bz = q.b.z * sc3d;
            const wx = lerp(ax, bx, e) + (q.sx - (ax + bx) * 0.5) * burst;
            const wy = lerp(ay, by, e) + (q.sy - (ay + by) * 0.5) * burst;
            const wz = lerp(az, bz, e) + q.sz * burst;
            const pScale = cubeSz * (0.35 + burst * 0.95);
            dummy.position.set(wx, wy, wz);
            dummy.rotation.set(q.rx * burst, q.ry * burst, q.rz * burst);
            dummy.scale.set(pScale, pScale, pScale);
            dummy.updateMatrix();
            transMesh.setMatrixAt(tCount, dummy.matrix);
            colA.setHex(q.a.col);
            colB.setHex(q.b.col);
            tmpColor.copy(colA).lerp(colB, e);
            transMesh.setColorAt(tCount, tmpColor);
            tCount++;
          }
          transMesh.count = tCount;
          transMesh.instanceMatrix.needsUpdate = true;
          if (transMesh.instanceColor) transMesh.instanceColor.needsUpdate = true;
        }

        renderer.render(threeScene, camera);
        return;
      }

      /* 2D Canvas fallback */
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = toRgb(blendRgb);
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

    if (renderer) {
      section.addEventListener("pointermove", (e) => {
        const r = section.getBoundingClientRect();
        pointerX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
        pointerY = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      }, { passive: true });
      section.addEventListener("pointerleave", () => {
        pointerX = 0;
        pointerY = 0;
      }, { passive: true });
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

    const scanBeam = h("div", { class: "ds-ab ds-scan", style: "display:none;" });
    stage.appendChild(scanBeam);

    /* Step 0: Sources -> DataToInsights -> Destination Warehouse & Transient Storage -> Mapped Schemas */
    const connSvg = svgEl("svg", { class: "ds-ab ds-mv", width: 1100, height: 560, viewBox: "0 0 1100 560", style: "left:0;top:0;z-index:1;", "aria-hidden": "true" }, [
      svgEl("path", { class: "ds-flowl", d: "M234 114 C264 114 264 238 294 238", fill: "none", stroke: "var(--orange)", "stroke-width": 1.6 }),
      svgEl("path", { class: "ds-flowl", d: "M234 210 C264 210 264 252 294 252", fill: "none", stroke: "var(--orange)", "stroke-width": 1.6 }),
      svgEl("path", { class: "ds-flowl", d: "M234 306 C264 306 264 266 294 266", fill: "none", stroke: "var(--orange)", "stroke-width": 1.6 }),
      svgEl("path", { class: "ds-flowl", d: "M234 402 C264 402 264 280 294 280", fill: "none", stroke: "var(--orange)", "stroke-width": 1.6 }),
      svgEl("path", { class: "ds-flowl", d: "M426 244 C456 244 456 171 486 171", fill: "none", stroke: "var(--orange)", "stroke-width": 1.7 }),
      svgEl("path", { class: "ds-flowl", d: "M426 274 C456 274 456 354 486 354", fill: "none", stroke: "#3b82f6", "stroke-width": 1.7 }),
      svgEl("path", { class: "ds-flowl", d: "M732 171 C756 171 756 218 784 218", fill: "none", stroke: "var(--orange)", "stroke-width": 1.6 }),
      svgEl("path", { class: "ds-flowl", d: "M732 354 C756 354 756 286 784 286", fill: "none", stroke: "#3b82f6", "stroke-width": 1.6 }),
    ]);
    const srcCards = [
      ["PostgreSQL", "assets/integrations/postgresql.png", "postgres · orders"],
      ["MS SQL Server", "assets/integrations/ms-sql-server.png", "erp · shipments"],
      ["Excel", "assets/integrations/excel.png", "skus_q4.xlsx"],
      ["CSV", "assets/integrations/csv.png", "customers.csv"],
    ].map(([name, iconSrc, sub], i) => {
      const card = h("div", { class: "ds-ab ds-mv dti-node", style: `left:24px;top:${80 + i * 96}px;width:210px;height:68px;padding:10px 12px;display:flex;align-items:center;gap:10px;z-index:2;` }, [
        h("span", { style: "width:34px;height:34px;border:1px solid var(--line);border-radius:7px;background:var(--page);display:grid;place-items:center;flex:none;" }, [
          h("img", { src: iconSrc, alt: "", width: 19, height: 19, style: "object-fit:contain;" }),
        ]),
        h("span", { style: "flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;" }, [
          h("span", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;" }, [
            h("strong", { style: "font-size:12.5px;font-weight:600;", text: name }),
            h("span", { class: "dti-badge", style: "background:color-mix(in srgb,#16a34a 14%,transparent);color:#15803d;", text: "Live" }),
          ]),
          h("span", { class: "ds-mono", style: "font-size:10px;color:var(--ink-faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;", text: sub }),
        ]),
      ]);
      stage.appendChild(card);
      return card;
    });
    const dtiHub = h("div", { class: "ds-ab ds-mv dti-node dti-node--focus", style: "left:294px;top:202px;width:132px;height:114px;padding:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;z-index:3;text-align:center;" }, [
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

    const destCard = h("div", { class: "ds-ab ds-mv dti-node", style: "left:486px;top:88px;width:246px;height:166px;padding:12px 13px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;z-index:3;" }, [
      h("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;" }, [
        h("span", { class: "ds-lab", style: "color:var(--ink-faint);font-size:10px;", text: "Destination" }),
        destBadge,
      ]),
      h("div", { style: "font-size:13px;font-weight:600;color:var(--ink);line-height:1.2;", text: "Destination Warehouse" }),
      destHint,
      h("div", { style: "display:flex;gap:6px;" }, [btnManaged, btnOwn]),
      destRoute,
    ]);

    const transCard = h("div", { class: "ds-ab ds-mv dti-node", style: "left:486px;top:276px;width:246px;height:152px;padding:12px 13px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;z-index:3;" }, [
      h("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;" }, [
        h("span", { class: "ds-lab", style: "color:var(--ink-faint);font-size:10px;", text: "Transient Storage" }),
        h("span", { class: "dti-badge", style: "background:var(--surface-soft);color:var(--ink-muted);border:1px solid var(--line);", text: "Ephemeral" }),
      ]),
      h("div", { style: "font-size:13px;font-weight:600;color:var(--ink);line-height:1.2;", text: "Transient Data Buffer" }),
      h("div", { style: "font-size:11px;line-height:1.4;color:var(--ink-muted);", text: "Encrypted temporary staging holds raw syncs during transforms, then auto-purges." }),
      h("div", { style: "display:flex;gap:6px;flex-wrap:wrap;" }, [
        h("span", { class: "ds-mono", style: "font-size:10px;padding:3px 8px;border-radius:999px;border:1px solid var(--line);background:var(--surface-soft);color:var(--ink-muted);", text: "Encrypted buffer" }),
        h("span", { class: "ds-mono", style: "font-size:10px;padding:3px 8px;border-radius:999px;border:1px solid var(--line);background:var(--surface-soft);color:var(--ink-muted);", text: "Auto-purge" }),
      ]),
    ]);
    stage.append(connSvg, dtiHub, destCard, transCard);

    /* ER links (matching app blue connectors & cardinality tags) */
    const LK = [
      ["M280 109 C350 109 350 135 420 135", 280, 109, 420, 135, 286, 102, 404, 128],
      ["M820 109 C730 109 730 161 640 161", 820, 109, 640, 161, 806, 102, 646, 154],
      ["M420 109 C340 109 360 375 280 375", 420, 109, 280, 375, 404, 102, 286, 368],
    ];
    const erSvg = svgEl("svg", { class: "ds-ab", width: 1100, height: 560, viewBox: "0 0 1100 560", style: "left:0;top:0;z-index:1;", "aria-hidden": "true" }, []);
    const linkEls = LK.map(([d, x1, y1, x2, y2, tx1, ty1, tx2, ty2]) => {
      const path = svgEl("path", { class: "ds-ln", d, fill: "none", stroke: "#3b82f6", "stroke-width": 1.8, "stroke-dasharray": 700, "stroke-dashoffset": 700, opacity: 0 });
      const c1 = svgEl("circle", { class: "ds-ln", cx: x1, cy: y1, r: 4, fill: "var(--surface)", stroke: "#3b82f6", "stroke-width": 1.6, opacity: 0 });
      const c2 = svgEl("circle", { class: "ds-ln", cx: x2, cy: y2, r: 4, fill: "#3b82f6", opacity: 0 });
      const t1 = Object.assign(svgEl("text", { class: "ds-ln", x: tx1, y: ty1, fill: "var(--ink-faint)", "font-family": "var(--font-body)", "font-size": 10, opacity: 0 }), { textContent: "1" });
      const t2 = Object.assign(svgEl("text", { class: "ds-ln", x: tx2, y: ty2, fill: "var(--ink-faint)", "font-family": "var(--font-body)", "font-size": 10, opacity: 0 }), { textContent: "N·100%" });
      erSvg.append(path, c1, c2, t1, t2);
      return { path, ends: [c1, c2, t1, t2] };
    });
    stage.appendChild(erSvg);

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
      stage.appendChild(el);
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
    stage.appendChild(dqPanel);

    /* Clean phase: animated flow lines -> 4 App KPI widgets -> 2 App Segment chart widgets */
    const feedSvg = svgEl("svg", { class: "ds-ab", width: 1100, height: 560, viewBox: "0 0 1100 560", style: "left:0;top:0;z-index:1;", "aria-hidden": "true" });
    const feedPaths = [
      ["M420 150 C420 172 160 168 160 190", false],
      ["M420 150 L420 190", false],
      ["M960 98 C960 150 420 140 420 190", false],
      ["M960 98 C960 150 680 150 680 190", false],
      ["M420 150 C420 172 940 168 940 190", false],
      ["M690 98 C690 140 940 150 940 190", false],
      ["M150 124 C150 220 290 240 290 330", true],
      ["M150 124 C150 170 810 180 810 330", true],
    ].map(([d, isSeg]) => {
      const p = svgEl("path", { class: "ds-flowl ds-ln", d, fill: "none", stroke: "var(--orange)", "stroke-width": 1.5, opacity: 0 });
      feedSvg.appendChild(p);
      return { p, isSeg };
    });
    stage.appendChild(feedSvg);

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
      stage.appendChild(el);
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
    stage.append(regCard, custCard);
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
    stage.appendChild(askPopup);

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
    const actChart = h("div", { class: "ds-ab ds-mv dti-wgt", style: "left:40px;top:32px;width:520px;height:300px;overflow:hidden;z-index:2;padding:14px 16px 12px;display:flex;flex-direction:column;justify-content:space-between;" }, [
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
      h("div", { class: "ds-ab", style: "left:482px;top:91px;width:10px;height:10px;border-radius:999px;background:var(--orange);border:1.5px solid var(--surface);" }, [actPulse]),
    ]);
    stage.appendChild(actChart);

    const flowEls = [["Trigger", "North turnaround above 4 days", ICONS.clock], ["Condition", "Open POs with SP-3 are late", ICONS.filter], ["Action", "Draft: expedite 3 purchase orders", ICONS.doc]].map(([k, t, icon], i) => {
      const el = h("div", { class: "ds-ab ds-mv ds-mc", style: `left:620px;top:${32 + i * 100}px;width:440px;height:64px;display:flex;align-items:center;gap:12px;padding:0 14px;z-index:2;transition-delay:${(i * 0.14).toFixed(2)}s;` }, [
        h("span", { style: "width:36px;height:36px;border-radius:7px;display:grid;place-items:center;background:var(--surface-soft);color:var(--ink);flex:none;" }, [svgIcon(icon)]),
        h("span", { style: "display:flex;flex-direction:column;" }, [h("span", { class: "ds-lab", style: "color:var(--ink-faint);", text: k }), h("span", { style: "font-size:15px;font-weight:500;", text: t })]),
      ]);
      stage.appendChild(el);
      return el;
    });
    const connEls = [0, 1].map((i) => {
      const el = h("div", { class: "ds-ab ds-mv", style: `left:839px;top:${96 + i * 100}px;width:1px;height:36px;background:var(--line);` }, [h("span", { class: "ds-dotv" })]);
      stage.appendChild(el);
      return el;
    });
    const fanEls = [["Team chat · #ops-north", "Posted summary with trace and approval", ICONS.chat, 40], ["Email · supplier SP-3", "Expedite request sent for 3 POs", ICONS.mail, 390], ["ERP · purchase_orders", "3 POs updated · priority raised", ICONS.erp, 740]].map(([k, t, icon, tx], i) => {
      const el = h("div", { class: "ds-ab ds-mv ds-mc", style: `width:320px;height:88px;padding:14px 16px;display:flex;gap:12px;z-index:3;transition-delay:${(i * 0.12).toFixed(2)}s;` }, [
        h("span", { style: "width:36px;height:36px;border-radius:7px;display:grid;place-items:center;background:var(--surface-soft);color:var(--ink);flex:none;" }, [svgIcon(icon)]),
        h("span", { style: "display:flex;flex-direction:column;gap:4px;" }, [h("span", { class: "ds-mono", style: "font-size:11px;color:var(--ink-faint);", text: k }), h("span", { style: "font-size:14px;line-height:20px;", text: t })]),
      ]);
      stage.appendChild(el);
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
    stage.append(backdrop, modal, auditBar);

    const DQ_THRESHOLDS = {
      "shipments.ship_date": 220,
      "orders.order_id": 490,
      "orders.unit_price": 545,
      "orders.order_date": 600,
    };

    function syncPrepareScan(pos) {
      const scanT = reduceMotion ? (s >= 3 ? 1 : 0.5) : Math.min(1, Math.max(0, (pos - 2.0) / 1.75));
      const scanX = scanT * 1098;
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
          const fixed = scanX >= (DQ_THRESHOLDS[key] || 550);
          row.style.background = fixed ? "color-mix(in srgb,#16a34a 10%,transparent)" : "color-mix(in srgb,var(--ds-amber) 12%,transparent)";
          label.style.color = fixed ? "#15803d" : "var(--ds-amber)";
          iconHolder.style.opacity = "1";
          iconHolder.style.color = fixed ? "#16a34a" : "var(--ds-amber)";
          iconHolder.replaceChildren(svgIcon(fixed ? ICONS.check : ICONS.warn, 13, "currentColor", 2.2));
        });
      });

      dqEls.forEach((p, idx) => {
        const triggerX = DQ[idx][3] + DQ[idx][5] * 0.45 + idx * 14;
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
        path.setAttribute("stroke-dashoffset", lv ? "0" : "700");
        path.setAttribute("opacity", lv ? "1" : "0");
        ends.forEach((e) => e.setAttribute("opacity", lv ? "1" : "0"));
      });

      /* 4 tables with app layer accents (SOURCE -> SILVER -> GOLD) */
      tableEls.forEach(({ wrap, layerBadge, spec, fieldEls }, i) => {
        let x, y, tf, o = "1";
        if (s === 0) { x = spec.p0[0]; y = spec.p0[1]; tf = `rotate(${spec.p0[2]}deg)`; }
        else if (s <= 3) { x = spec.p1[0]; y = spec.p1[1]; tf = "none"; }
        else if (s <= 6) { x = [40, 310, 580, 850][i]; y = 36; tf = "none"; o = s === 6 ? "0.45" : "1"; }
        else { x = [40, 310, 580, 850][i]; y = 20; tf = "scale(.9)"; o = "0"; }
        wrap.style.left = x + "px";
        wrap.style.top = y + "px";
        wrap.style.transform = tf;
        wrap.style.opacity = o;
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
      feedPaths.forEach(({ p, isSeg }) => {
        p.setAttribute("opacity", (isSeg ? F5 : F4) ? "0.85" : "0");
      });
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
      fanEls.forEach(({ el, tx }) => {
        el.style.left = (s === 8 ? tx : 680) + "px";
        el.style.top = (s === 8 ? 360 : 240) + "px";
        el.style.opacity = s === 8 ? "1" : "0";
        el.style.transform = `scale(${s === 8 ? 1 : 0.5})`;
      });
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
      const availW = wrap ? wrap.clientWidth : window.innerWidth - 48;
      const pinPad = parseFloat(getComputedStyle(pin).paddingTop) + parseFloat(getComputedStyle(pin).paddingBottom);
      const headH = (head ? head.offsetHeight : 84) + (subbar ? subbar.offsetHeight + 8 : 0);
      const availH = Math.max(240, pin.clientHeight - pinPad - headH - 12);
      sc = Math.max(0.28, Math.min(availW / 1100, availH / 560, 1.55));
      outer.style.width = Math.round(1100 * sc) + "px";
      outer.style.height = Math.round(560 * sc) + "px";
      stage.style.transform = `scale(${sc})`;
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
