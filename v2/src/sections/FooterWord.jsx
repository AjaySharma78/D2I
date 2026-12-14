import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

/* Big extruded "DataToInsights" wordmark. Letters near the cursor hop up,
   tilt and lean back in 3D, then spring home as it moves on. Near letters warm toward orange. */

const WORD = "DataToInsights";
const RANGE = 1.6;                    // reach of the cursor, in letter widths

function Letter({ ch, i, mx, centers, width }) {
  // 0 … 1: how close the cursor is to this letter
  const near = useTransform(mx, (x) => {
    const c = centers.current[i];
    if (c == null || x == null) return 0;
    const d = Math.abs(x - c) / (width.current * RANGE);
    return Math.max(0, 1 - d) ** 1.6;
  });
  const side = useTransform(mx, (x) => (x == null ? 0 : Math.sign((centers.current[i] ?? 0) - x)));
  const spring = { stiffness: 260, damping: 14, mass: 0.7 };
  const y = useSpring(useTransform(near, [0, 1], ["0%", "-26%"]), spring);
  const rotate = useSpring(useTransform([near, side], ([n, s]) => n * s * 10), spring);
  const rotateX = useSpring(useTransform(near, [0, 1], [0, 28]), spring);
  const scale = useSpring(useTransform(near, [0, 1], [1, 1.06]), spring);
  const hot = useSpring(near, { stiffness: 200, damping: 26 });   // drives the orange warm-up in CSS

  return (
    <motion.span className="fw-letter" style={{ y, rotate, rotateX, scale, "--hot": hot }}
      initial={{ opacity: 0, y: "60%" }} whileInView={{ opacity: 1, y: "0%" }} viewport={{ once: true, amount: 0.4 }}
      transition={{ delay: i * 0.04, type: "spring", stiffness: 180, damping: 16 }}>
      {ch}
    </motion.span>
  );
}

export default function FooterWord() {
  const ref = useRef(null);
  const centers = useRef([]);
  const width = useRef(1);
  const mx = useMotionValue(null);

  useEffect(() => {
    const el = ref.current;
    const measure = () => {
      const spans = [...el.children];
      centers.current = spans.map((s) => s.offsetLeft + s.offsetWidth / 2);
      width.current = spans.reduce((a, s) => a + s.offsetWidth, 0) / spans.length || 1;
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const move = (e) => mx.set(e.clientX - ref.current.getBoundingClientRect().left);

  return (
    <div className="footer-word" ref={ref} aria-label={WORD} role="img"
      onPointerMove={move} onPointerLeave={() => mx.set(null)}>
      {[...WORD].map((ch, i) => <Letter key={i} ch={ch} i={i} mx={mx} centers={centers} width={width} />)}
    </div>
  );
}
