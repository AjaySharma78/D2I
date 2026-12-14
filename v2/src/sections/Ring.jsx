import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { A, SOURCES } from "../data";
import { Arrow, Magnetic, Reveal, SplitWords } from "../ui";

/* "Your stack. One brain." Logos step along the lower arc of a ring and pass
   through the pill under the brand mark, as on the original site. */
const ARC = 3.84;               // radians of visible arc, centered on the bottom
const STEP = ARC / SOURCES.length;
const HOLD = 1400, MOVE = 1000; // ms
const LOGO = 70;

export default function Ring() {
  const stageRef = useRef(null);
  const [R, setR] = useState(370);
  const [mobile, setMobile] = useState(false);
  const offset = useMotionValue(0);
  const inView = useInView(stageRef, { margin: "100px" });
  const reduce = useReducedMotion();
  const CY = 155;

  useEffect(() => {
    const fit = () => {
      setR(Math.min(370, window.innerWidth * 0.4));
      setMobile(window.innerWidth <= 760);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    if (!inView || reduce || mobile) return;
    let stopped = false, ctrl, timer;
    const next = () => {
      if (stopped) return;
      const from = offset.get();
      ctrl = animate(offset, from + STEP, {
        duration: MOVE / 1000,
        ease: [0.65, 0, 0.35, 1],
        onComplete: () => { timer = setTimeout(next, HOLD); },
      });
    };
    timer = setTimeout(next, HOLD);
    return () => { stopped = true; clearTimeout(timer); ctrl?.stop(); };
  }, [inView, reduce, mobile, offset]);

  return (
    <section id="integrations" className="ring-section">
      <div className="ring-stage" ref={stageRef} style={{ "--R": `${R}px`, "--cy": `${CY}px` }}>
        <div className="ring-copy">
          <h2>
            <SplitWords words={["Your", "stack."]} />
            <br />
            <span className="ring-muted"><SplitWords words={["One", "brain."]} delay={0.15} /></span>
          </h2>
          <Reveal delay={0.25}><p>100+ sources, warehouses and BI tools. Bring them all.</p></Reveal>
          <p className="sr-only">Integrations shown: {SOURCES.map((s) => s.name).join(", ")}.</p>
          <Reveal delay={0.35}>
            <Magnetic><a className="btn ring-cta" href="https://app.datatoinsights.ai/login/">Connect your data <Arrow /></a></Magnetic>
          </Reveal>
        </div>

        <div className="ring" aria-hidden="true">
          <motion.svg className="ring-line" viewBox="0 0 100 100" fill="none"
            initial={{ opacity: 0, scale: 0.92 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
            <motion.circle cx="50" cy="50" r="49.8" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }}
              transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }} />
          </motion.svg>
          <motion.div className="ring-pill"
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}>
            <div className="ring-brand"><img src={A("logo-mark.svg")} alt="" /></div>
          </motion.div>
          <div className="ring-logos">
            {SOURCES.map((s, i) => (
              mobile
                ? <div key={s.name} className="ring-logo" title={s.name}><img src={A(s.src)} alt="" /></div>
                : <RingLogo key={s.name} s={s} i={i} offset={offset} R={R} cy={CY} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function RingLogo({ s, i, offset, R, cy }) {
  // wrap the angle into [-ARC/2, ARC/2]; 0 is the bottom of the ring
  const angle = useTransform(offset, (o) => {
    const a = i * STEP + o;
    return ((((a + ARC / 2) % ARC) + ARC) % ARC) - ARC / 2;
  });
  const x = useTransform(angle, (a) => R * Math.sin(a) - LOGO / 2);
  const y = useTransform(angle, (a) => cy + R * Math.cos(a) - LOGO / 2);
  const scale = useTransform(angle, (a) => {
    const d = Math.abs(a);
    return 0.8 + 0.45 * Math.exp(-((d / 0.42) ** 2)) - 0.1 * (d / (ARC / 2)) ** 2;
  });
  const opacity = useTransform(angle, (a) => Math.min(1, Math.max(0, (ARC / 2 - Math.abs(a)) / 0.42)));
  const zIndex = useTransform(angle, (a) => 100 - Math.round(Math.abs(a) * 10));
  const glow = useTransform(angle, (a) => {
    const k = Math.max(0, 1 - Math.abs(a) / (STEP * 0.6));
    return `0 0 0 ${5 * k}px rgba(250,115,21,${0.1 * k}), 0 10px 30px rgba(20,12,4,${0.04 + 0.08 * k})`;
  });
  const border = useTransform(angle, (a) => {
    const k = Math.max(0, 1 - Math.abs(a) / (STEP * 0.6));
    return `rgba(250,115,21,${0.12 + 0.48 * k})`;
  });
  return (
    <motion.div className="ring-logo" title={s.name}
      style={{ x, y, scale, opacity, zIndex, boxShadow: glow, borderColor: border, left: "50%" }}>
      <img src={A(s.src)} alt="" />
    </motion.div>
  );
}
