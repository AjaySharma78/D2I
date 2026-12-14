// Eased page scrolling for mouse wheels and trackpads: each wheel step moves a
// target, and the page glides toward it every frame. Touch, keyboard and the
// scrollbar keep native scrolling; scrollable boxes inside the page scroll on
// their own; reduced-motion users get native scrolling.
export function initSmoothScroll({ ease = 0.18, speed = 1.15 } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches) return () => {};

  const root = document.documentElement;
  const prevBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";               // the CSS smooth behaviour would fight the glide

  let target = window.scrollY, current = target, running = false, raf = 0, anchor = null, lastY = 0, lastT = 0;
  const max = () => root.scrollHeight - window.innerHeight;
  const clamp = (v) => Math.max(0, Math.min(max(), v));

  const tick = (now) => {
    const dt = Math.min(64, lastT ? now - lastT : 16.7); lastT = now;
    // Someone else moved the page (a script, find-in-page, focus): let go instead of fighting it.
    if (Math.abs(window.scrollY - lastY) > 2) { running = false; anchor = null; lastT = 0; target = current = window.scrollY; return; }
    if (anchor) target = clamp(anchor.getBoundingClientRect().top + window.scrollY); // follow layout shifts on the way
    current += (target - current) * (1 - Math.pow(1 - ease, dt / 16.7)); // same feel at 60Hz and 120Hz
    if (Math.abs(target - current) < 0.5) { current = target; running = false; anchor = null; lastT = 0; }
    window.scrollTo(0, current);
    lastY = window.scrollY;
    if (running) raf = requestAnimationFrame(tick);
  };
  const glide = (to) => {
    if (!running) current = lastY = window.scrollY;
    target = clamp(to);
    if (!running) { running = true; raf = requestAnimationFrame(tick); }
  };
  const stop = () => { running = false; anchor = null; lastT = 0; cancelAnimationFrame(raf); target = current = window.scrollY; };

  // Inner elements that can still scroll in the wheel's direction handle it themselves.
  const innerScroller = (el, dy) => {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      const oy = getComputedStyle(el).overflowY;
      if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) {
        if ((dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) || (dy < 0 && el.scrollTop > 0)) return true;
      }
    }
    return false;
  };

  const onWheel = (e) => {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (innerScroller(e.target, e.deltaY)) return;
    e.preventDefault();
    const d = (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY) * speed;
    anchor = null;
    glide((running ? target : window.scrollY) + d);
  };
  const onScroll = () => { if (!running) target = current = window.scrollY; };
  const onClick = (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute("href").slice(1);
    const el = id ? document.getElementById(id) : null;
    if (!id) { e.preventDefault(); glide(0); return; }
    if (!el) return;
    e.preventDefault();
    anchor = el;
    glide(el.getBoundingClientRect().top + window.scrollY);
    history.replaceState(null, "", `#${id}`);
  };

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointerdown", stop, { passive: true });  // scrollbar drag, clicks
  window.addEventListener("keydown", stop);
  document.addEventListener("click", onClick);
  return () => {
    stop();
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointerdown", stop);
    window.removeEventListener("keydown", stop);
    document.removeEventListener("click", onClick);
    root.style.scrollBehavior = prevBehavior;
  };
}
