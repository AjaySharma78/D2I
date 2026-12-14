import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/* Twinkling orange pixel field, denser toward the edges (ported from the original site). */
export function PixelField({ color = "250,115,21", cell = 13, maxAlpha = 0.09, density = 0.48, className = "pixel-field" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, cells = [], raf = 0, last = 0, on = true;
    const seed = (d) => {
      const lowMax = Math.min(0.14, maxAlpha * 0.85), lowMin = Math.min(0.03, lowMax * 0.45);
      d.a = Math.random() < d.density ? (Math.random() < 0.06 ? maxAlpha : lowMin + Math.random() * (lowMax - lowMin)) : 0;
      return d;
    };
    const layout = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cells = [];
      for (let y = 0; y < H; y += cell) for (let x = 0; x < W; x += cell) {
        const edge = Math.pow(Math.abs(x / Math.max(1, W) - 0.5) * 2, 2.2) * 0.65 + 0.03;
        cells.push(seed({ x, y, density: edge * density }));
      }
    };
    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!on || !W) return;
      const s = cell - Math.max(1, cell * 0.14);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = `rgb(${color})`;
      for (const d of cells) {
        if (!reduce && Math.random() < 0.9 * dt) seed(d);
        if (!d.a) continue;
        ctx.globalAlpha = d.a;
        ctx.fillRect(d.x, d.y, s, s);
      }
      ctx.globalAlpha = 1;
    };
    const io = new IntersectionObserver((e) => { on = e[0].isIntersecting; });
    io.observe(canvas);
    const ro = new ResizeObserver(layout);
    ro.observe(canvas);
    layout();
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [cell, color, density, maxAlpha, reduce]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

/* Sparse 3D perspective table of raw values with a diagonal orange wave. */
const VALS = ["SO-1041", "12", "4.20", "2026-11-02", "SK-77", "C-208", "null", "18.50", "SP-3", "Road", "30", "11/02/26", "SH-89", "9,999.00", "SK-12", "0.90", "C-311", "2026-11-09"];
const ROWS = 13, COLS = 18;

export function DataGrid({ target }) {
  const { scrollYProgress } = useScroll({ target, offset: ["start start", "end start"] });
  const rotateX = useTransform(scrollYProgress, [0, 0.5], [46, 56]);
  const y = useTransform(scrollYProgress, [0, 0.5], [-18, -60]);
  const opacity = useTransform(scrollYProgress, [0.25, 0.55], [1, 0]);

  // Hover: the cell under the cursor lights up and a ripple spreads to its
  // neighbours, then each fades back on its own CSS transition.
  const gridRef = useRef(null);
  const light = (e) => {
    const cell = e.target.closest?.(".dgrid-cell");
    if (!cell) return;
    const cells = gridRef.current.children;
    const i = [...cells].indexOf(cell), r = Math.floor(i / COLS), c = i % COLS;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      const rr = r + dr, cc = c + dc, d = Math.abs(dr) + Math.abs(dc);
      if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || d > 2) continue;
      const el = cells[rr * COLS + cc];
      const cls = d === 0 ? "is-hot" : d === 1 ? "is-warm" : "is-near";
      el.classList.remove("is-hot", "is-warm", "is-near");
      void el.offsetWidth;                         // restart the fade
      el.classList.add(cls);
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove(cls), d === 0 ? 260 : 140 + d * 60);
    }
  };

  return (
    <div className="dgrid-stage" aria-hidden="true">
      <motion.div className="dgrid-persp" style={{ opacity }}>
        <motion.div ref={gridRef} className="dgrid" style={{ rotateX, y, x: "-50%" }} onPointerOver={light}>
          {Array.from({ length: ROWS * COLS }, (_, i) => {
            const r = Math.floor(i / COLS), c = i % COLS;
            return (
              <motion.div key={i} className="dgrid-cell"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 + r * 0.06 + Math.abs(c - COLS / 2) * 0.015, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
                {VALS[(c * 7 + r * 5) % VALS.length]}
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>
    </div>
  );
}