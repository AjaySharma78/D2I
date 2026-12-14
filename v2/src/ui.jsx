import { useEffect, useRef, useState } from "react";
import {
  animate, motion, useAnimationFrame, useInView, useMotionValue,
  useReducedMotion, useSpring, useTransform,
} from "framer-motion";

export const ease = [0.22, 1, 0.36, 1];

/* Fade + rise + un-blur on enter. */
export function Reveal({ children, delay = 0, y = 24, className, as = "div", ...rest }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease, delay }}
      {...rest}
    >
      {children}
    </M>
  );
}

/* Headline that rises in word by word. Children: array of strings or nodes. */
/* The in-view trigger sits on the outer span: each word starts fully clipped by its
   own overflow wrapper, so an observer on the word itself would never fire. */
export function SplitWords({ words, delay = 0, stagger = 0.06, className }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  return (
    <span ref={ref} className={className}>
      {words.map((w, i) => (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.08em", marginBottom: "-0.08em" }}>
          <motion.span
            className="word"
            initial={{ y: "110%", rotate: 4 }}
            animate={inView ? { y: "0%", rotate: 0 } : { y: "110%", rotate: 4 }}
            transition={{ duration: 1, ease, delay: delay + i * stagger }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

/* Element that leans toward the cursor. */
export function Magnetic({ children, strength = 0.3 }) {
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 200, damping: 15, mass: 0.4 });
  const y = useSpring(0, { stiffness: 200, damping: 15, mass: 0.4 });
  return (
    <motion.div
      ref={ref}
      style={{ x, y, display: "inline-block" }}
      onPointerMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.div>
  );
}

/* Infinite marquee that slows down on hover. */
export function Marquee({ children, speed = 40, reverse = false, gap = 12, hoverSpeed = 0.2 }) {
  const x = useMotionValue(0);
  const trackRef = useRef(null);
  const factor = useRef(1);
  const reduce = useReducedMotion();
  useAnimationFrame((_, delta) => {
    if (reduce || !trackRef.current) return;
    const half = trackRef.current.scrollWidth / 2;
    let next = x.get() + (reverse ? 1 : -1) * speed * factor.current * (delta / 1000);
    if (next <= -half) next += half;
    if (next > 0) next -= half;
    x.set(next);
  });
  return (
    <div
      className="marquee"
      onPointerEnter={() => animate(factor.current, hoverSpeed, { duration: 0.6, onUpdate: (v) => (factor.current = v) })}
      onPointerLeave={() => animate(factor.current, 1, { duration: 0.6, onUpdate: (v) => (factor.current = v) })}
    >
      <motion.div ref={trackRef} className="marquee-track" style={{ x, gap, paddingRight: gap }}>
        {children}
        <div aria-hidden="true" style={{ display: "contents" }}>{children}</div>
      </motion.div>
    </div>
  );
}

/* Number that counts up when it scrolls into view. */
export function Counter({ to, decimals = 0, prefix = "", suffix = "", duration = 1.6 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration, ease, onUpdate: setV });
    return () => c.stop();
  }, [inView, to, duration]);
  return (
    <span ref={ref}>
      {prefix}
      {v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

/* Card with a cursor-following spotlight and subtle 3D tilt. */
export function SpotCard({ children, className, color = "rgba(250,115,21,.12)" }) {
  const mx = useMotionValue(-200);
  const my = useMotionValue(-200);
  const rx = useSpring(0, { stiffness: 150, damping: 18 });
  const ry = useSpring(0, { stiffness: 150, damping: 18 });
  const bg = useTransform([mx, my], ([x, y]) => `radial-gradient(320px circle at ${x}px ${y}px, ${color}, transparent 70%)`);
  return (
    <motion.div
      className={className}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const px = e.clientX - r.left, py = e.clientY - r.top;
        mx.set(px); my.set(py);
        ry.set(((px / r.width) - 0.5) * 8);
        rx.set(-((py / r.height) - 0.5) * 8);
      }}
      onPointerLeave={() => { mx.set(-200); my.set(-200); rx.set(0); ry.set(0); }}
    >
      <motion.div className="spot" style={{ background: bg }} />
      {children}
    </motion.div>
  );
}

export const Arrow = ({ d = "right" }) => (
  <svg className="arr" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d === "right" && <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>}
    {d === "down" && <><path d="M12 5v14" /><path d="m5 12 7 7 7-7" /></>}
    {d === "out" && <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>}
  </svg>
);
