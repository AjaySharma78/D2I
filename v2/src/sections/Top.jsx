import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { A, NAV, SOURCES, TRUSTED } from "../data";
import { Arrow, Magnetic, Marquee, ease } from "../ui";
import { DataGrid, PixelField } from "../Pixels";

function NavIcon({ d }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">{d.map((p) => <path key={p} d={p} />)}</svg>;
}

function NavDrop({ n, open, setOpen, hover, setHover }) {
  const isOpen = open === n.label;
  const timer = useRef(0);
  const show = () => { clearTimeout(timer.current); setOpen(n.label); setHover(n.label); };
  const hide = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen((o) => (o === n.label ? null : o)), 140); };
  return (
    <div className="nav-drop" onPointerEnter={show} onPointerLeave={hide}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null); }}>
      <button type="button" className="nav-link" aria-expanded={isOpen} aria-haspopup="true"
        onClick={() => setOpen(isOpen ? null : n.label)}>
        <HoverPill on={n.label} hover={hover} />
        {n.label}
        <svg className="nav-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div className="nav-menu" role="menu"
            initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.2, ease }}>
            {n.items.map((it, k) => (
              <motion.a key={it.label} role="menuitem" className="nav-item" href={it.href}
                initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * k, duration: 0.25, ease }}>
                <span className="nav-item-icon"><NavIcon d={it.icon} /></span>
                <span className="nav-item-text"><strong>{it.label}</strong><small>{it.sub}</small></span>
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "light");
  const flip = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("dti-theme", next); } catch { /* private mode */ }
    setTheme(next);
  };
  const dark = theme === "dark";
  return (
    <button type="button" className="theme-toggle" onClick={flip}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} title={dark ? "Light theme" : "Dark theme"}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg key={theme} viewBox="0 0 24 24" aria-hidden="true"
          initial={{ rotate: -90, scale: 0.5, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.25, ease }}>
          {dark
            ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>
            : <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />}
        </motion.svg>
      </AnimatePresence>
    </button>
  );
}

// Shared hover pill that slides between nav items; rendered by the item under the pointer.
function HoverPill({ on, hover }) {
  return hover === on ? (
    <motion.span layoutId="nav-hover" className="nav-hover"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 32 }} />
  ) : null;
}

export function Nav() {
  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  // Full section width at the top, slimming as you scroll (as before).
  const maxWidth = useSpring(useTransform(scrollY, [0, 240], [1440, 1120]), { stiffness: 220, damping: 34 });
  const [hover, setHover] = useState(null);
  const [open, setOpen] = useState(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
    <motion.header
      className="nav"
      style={{ maxWidth }}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, ease, delay: 0.2 }}
    >
      <div className="nav-bg" />
      <a href="#top" aria-label="DataToInsights home">
        <img className="nav-logo nav-logo--light" src={A("logo-original.svg")} alt="DataToInsights" />
        <img className="nav-logo nav-logo--dark" src={A("logo-white.svg")} alt="" aria-hidden="true" />
      </a>
      <nav className="nav-links" onPointerLeave={() => setHover(null)}>
        {NAV.map((n) => n.items ? (
          <NavDrop key={n.label} n={n} open={open} setOpen={setOpen} hover={hover} setHover={setHover} />
        ) : (
          <a key={n.label} href={n.href} className="nav-link" onPointerEnter={() => { setHover(n.label); setOpen(null); }}>
            <HoverPill on={n.label} hover={hover} />
            {n.label}
          </a>
        ))}
      </nav>
      <div className="nav-actions">
        <ThemeToggle />
        <a className="btn btn--dark btn--sm" href="https://app.datatoinsights.ai/login/">Get started <Arrow /></a>
      </div>
    </motion.header>
    <motion.div className="page-progress" style={{ scaleX: progress }} aria-hidden="true" />
    </>
  );
}
const HEAD = [
  { t: "The" }, { t: "AI" }, { t: "analyst" }, { t: "that" },
  { t: "shows", serif: true }, { t: "its", serif: true }, { t: "work.", serif: true },
];

export function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 0.5], [0, -80]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);

  return (
    <section id="top" ref={ref} className="hero">
      <PixelField />
      <div className="wrap hero-inner">
        <motion.div style={{ y: textY, opacity: textOpacity }} className="hero-inner">
          <motion.div className="pill" initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, ease, delay: 0.3 }}>
            <b>New</b> For operations teams without a data team
          </motion.div>
          <h1>
            {HEAD.map((w, i) => (
              <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.1em", marginBottom: "-0.1em" }}>
                <motion.span
                  className={`word ${w.serif ? "serif accent" : ""}`}
                  initial={{ y: "105%", filter: "blur(10px)" }}
                  animate={{ y: "0%", filter: "blur(0px)" }}
                  transition={{ duration: 1.1, ease, delay: 0.4 + i * 0.07 }}
                >
                  {w.t}
                </motion.span>
                {i < HEAD.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
          <motion.p className="hero-sub" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 1 }}>
            Connect your data once. Ask in plain English. Get answers traced back to the exact tables they came from.
          </motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 1.15 }}>
            <Magnetic><a className="btn btn--dark" href="https://app.datatoinsights.ai/login">See it on your data <Arrow /></a></Magnetic>
            <Magnetic><a className="btn btn--ghost" href="#ask">Ask a question <Arrow d="down" /></a></Magnetic>
          </motion.div>
        </motion.div>

        <DataGrid target={ref} />

        <div className="trusted">
          <span>Trusted by operators at</span>
          <div className="trusted-row">
            {TRUSTED.map((t, i) => (
              <motion.img key={t.name} src={A(t.src)} alt={t.name} className={t.dark ? "dark" : t.solid ? "solid" : ""}
                initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 0.65, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.7, ease }} />
            ))}
          </div>
        </div>
      </div>
      <div className="strip">
        <Marquee speed={36} gap={24}>
          {SOURCES.slice(0, 5).map((s) => <span key={s.name} className="chip"><img src={A(s.src)} alt="" />{s.name}</span>)}
          {SOURCES.slice(0, 5).map((s) => <span key={s.name + "2"} className="chip"><img src={A(s.src)} alt="" />{s.name}</span>)}
        </Marquee>
        <Marquee speed={30} reverse gap={24}>
          {SOURCES.slice(5).map((s) => <span key={s.name} className="chip"><img src={A(s.src)} alt="" />{s.name}</span>)}
          {SOURCES.slice(5).map((s) => <span key={s.name + "2"} className="chip"><img src={A(s.src)} alt="" />{s.name}</span>)}
        </Marquee>
      </div>
    </section>
  );
}

/* Word-by-word ink-in tied to scroll. */
export function Statement() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  // *word* = orange; trailing punctuation stays ink
  const text = "Connect your data *once*. See every number, | ask in simple English, share what you find, | then let it *run* *itself*.";
  const words = text.split(" ");
  return (
    <section className="statement" ref={ref}>
      <div className="wrap">
        <p>
          {words.map((w, i) => {
            const start = i / words.length;
            if (w === "|") return <br key={i} className="st-br" />;
            const m = w.match(/^\*(.+)\*(.*)$/);
            return (
              <Word key={i} progress={scrollYProgress} range={[start, start + 1 / words.length]}>
                {m ? <><span className="accent">{m[1]}</span>{m[2]}</> : w}
              </Word>
            );
          })}
        </p>
      </div>
    </section>
  );
}

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return <motion.span className="sw" style={{ opacity, y }}>{children}</motion.span>;
}
