import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useRef } from "react";
import { STACK } from "../data";
import { ease } from "../ui";
import { usePalette } from "../theme";

/* Intelligence stack: one pinned stage, one animated diagram per layer.
   Integration: sources stream into one model. Understanding: tables link up.
   Semantic: raw columns become business terms. Agentic: a question is
   worked through step by step into a chart and an alert. */

const ACCENT = "#fa7315";              // one accent for every layer: keep it calm

const draw = (delay, duration = 0.7) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { pathLength: { delay, duration, ease }, opacity: { delay, duration: 0.01 } },
});
const pop = (delay, from = {}) => ({
  initial: { opacity: 0, ...from },
  animate: { opacity: 1, x: 0, y: 0, scale: 1 },
  transition: { delay, duration: 0.5, ease },
});

const SOURCES = [
  { n: "Postgres", img: "/assets/integrations/postgresql.png" },
  { n: "Snowflake", img: "/assets/integrations/snowflake.png" },
  { n: "Salesforce", img: "/assets/integrations/salesforce.png" },
  { n: "Google Sheets", icon: "sheets" },
  { n: "SQL Server", img: "/assets/integrations/ms-sql-server.png" },
];
// 22px brand mark; Google Sheets has no logo file, so it's drawn.
function SourceLogo({ s, x, y }) {
  if (s.img) return <image href={s.img} x={x} y={y} width="22" height="22" preserveAspectRatio="xMidYMid meet" />;
  return (
    <g>
      <path d={`M${x + 4} ${y} h10 l6 6 v16 h-16 z`} fill="#0f9d58" />
      <path d={`M${x + 14} ${y} v6 h6`} fill="#87ceac" />
      <rect x={x + 7} y={y + 10} width="10" height="8" fill="none" stroke="#fff" strokeWidth="1.4" />
      <path d={`M${x + 7} ${y + 14} h10 M${x + 11} ${y + 10} v8`} stroke="#fff" strokeWidth="1.4" />
    </g>
  );
}

/* 1— Integration */
function Integration({ c }) {
  const { ink: INK, line: LINE, card: CARD } = usePalette();
  const src = SOURCES.map((s) => s.n);
  return (
    <g>
      {src.map((s, k) => {
        const y = 46 + k * 74;
        const d = `M170 ${y + 20} C 290 ${y + 20} 280 220 350 220`;
        return (
          <g key={s}>
            <motion.g {...pop(k * 0.08, { x: -16 })}>
              <rect x="20" y={y} width="150" height="40" rx="12" fill={CARD} stroke={LINE} />
              <SourceLogo s={SOURCES[k]} x={32} y={y + 9} />
              <text x="62" y={y + 24.5} fontSize="13" fill={INK}>{s}</text>
            </motion.g>
            <motion.path d={d} fill="none" stroke={LINE} strokeWidth="2" {...draw(0.3 + k * 0.08)} />
            <motion.path d={d} fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 16"
              initial={{ opacity: 0, strokeDashoffset: 0 }} animate={{ opacity: 1, strokeDashoffset: -38 }}
              transition={{ opacity: { delay: 1 }, strokeDashoffset: { duration: 0.9, repeat: Infinity, ease: "linear" } }} />
          </g>
        );
      })}
      <motion.circle cx="410" cy="220" r="60" fill="none" stroke={c} strokeWidth="2"
        initial={{ scale: 1, opacity: 0 }} animate={{ scale: 1.45, opacity: [0, 0.45, 0] }}
        transition={{ delay: 1, duration: 2, repeat: Infinity, ease: "easeOut" }} style={{ transformOrigin: "410px 220px" }} />
      <motion.g {...pop(0.5, { scale: 0.6 })} style={{ transformOrigin: "410px 220px" }}>
        <circle cx="410" cy="220" r="60" fill={c} />
        <text x="410" y="215" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">One model</text>
        <text x="410" y="236" textAnchor="middle" fontSize="12" fill="#fff" opacity=".8">always in sync</text>
      </motion.g>
    </g>
  );
}

/* 2 — Understanding */
const TABLES = [
  { n: "orders", x: 30, y: 40, cols: ["order_id", "customer_id", "product_id"] },
  { n: "customers", x: 320, y: 24, cols: ["customer_id", "region", "segment"] },
  { n: "products", x: 60, y: 270, cols: ["product_id", "category", "unit_cost"] },
  { n: "shipments", x: 320, y: 262, cols: ["shipment_id", "order_id", "delivered_at"] },
];
const rowY = (t, r) => t.y + 44 + r * 24;
function Understanding({ c }) {
  const { ink: INK, muted: MUTED, line: LINE, card: CARD } = usePalette();
  const [o, cu, p, s] = TABLES;
  const links = [
    `M200 ${rowY(o, 1)} C 262 ${rowY(o, 1)} 262 ${rowY(cu, 0)} 320 ${rowY(cu, 0)}`,
    `M30 ${rowY(o, 2)} C 0 ${rowY(o, 2)} 20 ${rowY(p, 0)} 60 ${rowY(p, 0)}`,
    `M320 ${rowY(s, 1)} C 250 ${rowY(s, 1)} 262 ${rowY(o, 0)} 200 ${rowY(o, 0)}`,
  ];
  return (
    <g>
      {links.map((d, k) => (
        <motion.path key={k} d={d} fill="none" stroke={c} strokeWidth="2" strokeDasharray="0 1" {...draw(0.7 + k * 0.25, 0.8)} />
      ))}
      {TABLES.map((t, k) => (
        <motion.g key={t.n} {...pop(k * 0.12, { y: 14 })}>
          <rect x={t.x} y={t.y} width="170" height="118" rx="14" fill={CARD} stroke={LINE} />
          <text x={t.x + 16} y={t.y + 24} fontSize="13" fontWeight="600" fill={INK}>{t.n}</text>
          <line x1={t.x} x2={t.x + 170} y1={t.y + 34} y2={t.y + 34} stroke={LINE} />
          {t.cols.map((col, r) => (
            <g key={col}>
              <motion.rect x={t.x + 14} y={rowY(t, r) - 5} width="10" height="10" rx="3"
                initial={{ fill: LINE }} animate={{ fill: r === 0 || col.endsWith("_id") ? c : LINE }}
                transition={{ delay: 0.6 + k * 0.1 + r * 0.08 }} />
              <text x={t.x + 32} y={rowY(t, r) + 4.5} fontSize="12" fill={MUTED} fontFamily="var(--mono, monospace)">{col}</text>
            </g>
          ))}
        </motion.g>
      ))}
      <motion.rect x="0" width="520" height="2" fill={c} opacity=".35"
        initial={{ y: 0 }} animate={{ y: [0, 440] }} transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }} />
    </g>
  );
}

/* 3 — Semantic */
const TERMS = [
  ["ord_amt_usd", "Revenue", "metric"],
  ["cust_rgn_cd", "Region", "dimension"],
  ["dt_shp_actl", "Delivery date", "time"],
  ["sku_cat_lvl2", "Product category", "dimension"],
  ["gm_pct_calc", "Gross margin %", "metric"],
];
function Semantic({ c }) {
  const { ink: INK, muted: MUTED, line: LINE, card: CARD, soft: SOFT } = usePalette();
  return (
    <g>
      {TERMS.map(([raw, term, kind], k) => {
        const y = 40 + k * 76, d = 0.15 + k * 0.22;
        return (
          <g key={raw}>
            <motion.g {...pop(d, { x: -14 })}>
              <rect x="10" y={y} width="180" height="44" rx="10" fill={SOFT} stroke={LINE} />
              <text x="26" y={y + 27} fontSize="13" fill={MUTED} fontFamily="var(--mono, monospace)">{raw}</text>
            </motion.g>
            <motion.path d={`M200 ${y + 22} H 268`} stroke={c} strokeWidth="2" strokeLinecap="round" {...draw(d + 0.25, 0.4)} />
            <motion.path d={`M260 ${y + 15} L 268 ${y + 22} L 260 ${y + 29}`} fill="none" stroke={c} strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" {...draw(d + 0.55, 0.2)} />
            <motion.g {...pop(d + 0.6, { x: -12 })}>
              <rect x="282" y={y} width="228" height="44" rx="22" fill={CARD} stroke={c} strokeWidth="1.5" />
              <text x="302" y={y + 27} fontSize="14" fontWeight="600" fill={INK}>{term}</text>
              <text x="494" y={y + 27} textAnchor="end" fontSize="11" fill={MUTED}>{kind}</text>
            </motion.g>
          </g>
        );
      })}
    </g>
  );
}

/* 4 — Agentic */
const STEPS = ["Plan: split into 3 sub-questions", "Query orders, costs, shipments", "Compare March with February", "Build the chart, alert the team"];
const BARS = [62, 70, 66, 74, 71, 38];
function Agentic({ c }) {
  const { ink: INK, muted: MUTED, line: LINE, card: CARD, night: NIGHT } = usePalette();
  return (
    <g>
      <motion.g {...pop(0, { y: -10 })}>
        <rect x="150" y="16" width="360" height="46" rx="23" fill={NIGHT} />
        <text x="330" y="44" textAnchor="middle" fontSize="14" fill="#fff">Why did margin drop in March?</text>
      </motion.g>
      {STEPS.map((s, k) => {
        const y = 108 + k * 46, d = 0.5 + k * 0.55;
        return (
          <g key={s}>
            <motion.circle cx="30" cy={y} r="11" fill="none" stroke={LINE} strokeWidth="2" {...pop(d - 0.2)} />
            <motion.circle cx="30" cy={y} r="11" fill={c} initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ delay: d + 0.35, type: "spring", stiffness: 400, damping: 20 }} style={{ transformOrigin: `30px ${y}px` }} />
            <motion.path d={`M25 ${y} l3.5 3.5 l6.5 -7`} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"
              strokeLinejoin="round" {...draw(d + 0.5, 0.25)} />
            <motion.text x="52" y={y + 4.5} fontSize="13" {...pop(d - 0.2, { x: -8 })}
              animate={{ opacity: 1, x: 0, fill: INK }} initial={{ opacity: 0, x: -8, fill: MUTED }}>{s}</motion.text>
          </g>
        );
      })}
      <motion.g {...pop(2.9, { y: 10 })}>
        <rect x="10" y="318" width="210" height="44" rx="12" fill={CARD} stroke={c} />
        <circle cx="32" cy="340" r="5" fill={c} />
        <text x="46" y="344.5" fontSize="13" fill={INK}>Alert sent to #ops</text>
      </motion.g>
      <motion.g {...pop(2.2)}>
        <rect x="270" y="250" width="240" height="176" rx="16" fill={CARD} stroke={LINE} />
        <text x="288" y="276" fontSize="12" fontWeight="600" fill={INK}>Gross margin %</text>
        {BARS.map((h, k) => (
          <motion.rect key={k} x={292 + k * 35} width="22" rx="4" fill={k === 5 ? "#fa7315" : LINE}
            initial={{ height: 0, y: 404 }} animate={{ height: h * 1.4, y: 404 - h * 1.4 }}
            transition={{ delay: 2.4 + k * 0.08, duration: 0.6, ease }} />
        ))}
        {["O", "N", "D", "J", "F", "M"].map((m, k) => (
          <text key={m + k} x={303 + k * 35} y="420" textAnchor="middle" fontSize="10" fill={MUTED}>{m}</text>
        ))}
      </motion.g>
    </g>
  );
}

const SCENES = [Integration, Understanding, Semantic, Agentic];

export default function StackFlow() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const last = STACK.length - 1;

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const i = Math.min(last, Math.max(0, Math.floor(((v - 0.04) / 0.9) * STACK.length)));
    setActive((c) => (c === i ? c : i));
  });

  const L = STACK[active];
  const Scene = SCENES[active];

  return (
    <section id="stack" className="stk" ref={ref}>
      <div className="stk-pin">
        <div className="wrap stk-grid">
          <div className="stk-copy">
            <div className="stk-kicker">
              <span>The intelligence stack</span>
              <b>{String(active + 1).padStart(2, "0")} / {String(STACK.length).padStart(2, "0")}</b>
            </div>
            <h2 className="stk-h">Four layers. <span>One answer.</span></h2>

            <AnimatePresence mode="wait">
              <motion.div key={L.name} className="stk-layer" style={{ "--c": ACCENT }}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease }}>
                <h3>{L.name} layer</h3>
                <p>{L.lead}</p>
                <ul>
                  {L.points.map((pt, k) => (
                    <motion.li key={pt} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.12 + k * 0.07, duration: 0.4, ease }}>{pt}</motion.li>
                  ))}
                </ul>
                <a className="stk-more" href="https://www.datatoinsights.ai/docs">Learn more <span aria-hidden="true">→</span></a>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="stk-stage" style={{ "--c": ACCENT }} aria-hidden="true">
            <AnimatePresence mode="wait">
              <motion.svg key={L.name} viewBox="0 0 520 440" className="stk-svg"
                initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: 0.45, ease }}>
                <Scene c={ACCENT} />
              </motion.svg>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
