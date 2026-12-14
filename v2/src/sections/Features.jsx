import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ease } from "../ui";
import { usePalette } from "../theme";

/* "Trusted, explainable, built around you." — four feature cards. Each has
   an inset illustration panel that plays a small looping scene once the card
   is in view; hover lifts the card and follows the cursor with a spotlight. */

const O = "#fa7315";

const FEATURES = [
  { k: "Agentic workflows", h: "Agents that take action", p: "Profile → validate → activate. Agents prepare data and act across your workflows.", Art: AgentArt },
  { k: "Data quality", h: "Profiling & checks", p: "Anomalies are caught and validated continuously, before they reach a chart.", Art: QualityArt },
  { k: "Governance", h: "Guardrails & lineage", p: "Every number keeps its lineage, so every answer can be explained and audited.", Art: LineageArt },
  { k: "Your workflows", h: "Built around your ops", p: "From simple task lists to full pipelines, shaped around how your team works.", Art: OpsArt },
];

const loop = (duration, delay = 0) => ({ duration, delay, repeat: Infinity, ease: "easeInOut" });

/* 01 — a packet travels Profile → Validate → Activate, lighting each step */
function AgentArt({ on }) {
  const { ink: INK, muted: MUTED, line: LINE, card: CARD, tint: TINT } = usePalette();
  const steps = [["Profile", 40], ["Validate", 140], ["Activate", 240]];
  const D = 3.6;
  return (
    <g>
      <line x1="40" x2="240" y1="70" y2="70" stroke={LINE} strokeWidth="2" strokeDasharray="4 5" />
      {steps.map(([t, x], k) => (
        <g key={t}>
          <motion.circle cx={x} cy="70" r="20" fill={CARD} stroke={LINE} strokeWidth="2"
            animate={on ? { stroke: [LINE, O, O, LINE], fill: [CARD, TINT, TINT, CARD] } : {}}
            transition={{ ...loop(D), times: [k * 0.3, k * 0.3 + 0.08, k * 0.3 + 0.3, Math.min(1, k * 0.3 + 0.4)] }} />
          <motion.circle cx={x} cy="70" r="6" fill={MUTED}
            animate={on ? { fill: [MUTED, O, O, MUTED] } : {}}
            transition={{ ...loop(D), times: [k * 0.3, k * 0.3 + 0.08, k * 0.3 + 0.3, Math.min(1, k * 0.3 + 0.4)] }} />
          <text x={x} y="112" textAnchor="middle" fontSize="11" fill={k === 2 ? INK : MUTED} fontFamily="var(--mono)">{t}</text>
        </g>
      ))}
      <motion.circle cy="70" r="5" fill={O} initial={{ cx: 40, opacity: 0 }}
        animate={on ? { cx: [40, 140, 240, 240], opacity: [1, 1, 1, 0] } : {}} transition={{ ...loop(D), times: [0, 0.3, 0.6, 0.7], ease: "easeInOut" }} />
      <motion.g initial={{ opacity: 0, y: 6 }} animate={on ? { opacity: [0, 0, 1, 1, 0], y: [6, 6, 0, 0, 6] } : {}}
        transition={{ ...loop(D), times: [0, 0.6, 0.68, 0.92, 1] }}>
        <rect x="200" y="18" width="80" height="24" rx="12" fill={O} />
        <text x="240" y="34" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fff">Done ✓</text>
      </motion.g>
    </g>
  );
}

/* 02 — a scan line sweeps the series and flags the outlier */
function QualityArt({ on }) {
  const { muted: MUTED, line: LINE, card: CARD, night: NIGHT } = usePalette();
  const pts = [[24, 92], [56, 84], [88, 88], [120, 76], [152, 30], [184, 72], [216, 66], [248, 58]];
  const D = 4;
  return (
    <g>
      {[40, 70, 100].map((y) => <line key={y} x1="16" x2="264" y1={y} y2={y} stroke={LINE} strokeDasharray="2 4" />)}
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={MUTED} strokeWidth="2" strokeLinejoin="round" />
      {pts.map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={k === 4 ? 5 : 3.5} fill={k === 4 ? O : CARD} stroke={k === 4 ? O : MUTED} strokeWidth="2" />
      ))}
      <motion.circle cx="152" cy="30" r="5" fill="none" stroke={O} strokeWidth="2"
        animate={on ? { r: [5, 5, 16, 22], opacity: [0, 0, 0.8, 0] } : {}} transition={{ ...loop(D), times: [0, 0.48, 0.6, 0.85] }} />
      <motion.rect y="12" width="2" height="104" rx="1" fill={O} opacity=".55" initial={{ x: 10 }}
        animate={on ? { x: [10, 270] } : {}} transition={{ duration: D, repeat: Infinity, ease: "linear" }} />
      <motion.g animate={on ? { opacity: [0, 0, 1, 1, 0] } : { opacity: 0 }} transition={{ ...loop(D), times: [0, 0.5, 0.58, 0.9, 1] }}>
        <rect x="166" y="16" width="98" height="24" rx="12" fill={NIGHT} />
        <text x="215" y="32" textAnchor="middle" fontSize="11" fill="#fff">Anomaly caught</text>
      </motion.g>
    </g>
  );
}

/* 03 — sources flow through a check into one traced number */
function LineageArt({ on }) {
  const { muted: MUTED, line: LINE, card: CARD, night: NIGHT } = usePalette();
  const src = [[20, 22, "orders"], [20, 58, "costs"], [20, 94, "returns"]];
  return (
    <g>
      {src.map(([x, y, t]) => {
        const d = `M84 ${y + 12} C 116 ${y + 12} 112 70 140 70`;
        return (
          <g key={t}>
            <rect x={x} y={y} width="64" height="24" rx="7" fill={CARD} stroke={LINE} />
            <text x={x + 32} y={y + 16} textAnchor="middle" fontSize="10.5" fill={MUTED} fontFamily="var(--mono)">{t}</text>
            <path d={d} fill="none" stroke={LINE} strokeWidth="2" />
            <motion.path d={d} fill="none" stroke={O} strokeWidth="2" strokeLinecap="round" strokeDasharray="3 12"
              animate={on ? { strokeDashoffset: [0, -30] } : {}} transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }} />
          </g>
        );
      })}
      {/* guardrail shield */}
      <motion.g animate={on ? { scale: [1, 1.08, 1] } : {}} transition={loop(1.8)} style={{ transformOrigin: "156px 70px" }}>
        <path d="M156 50 l16 6 v12 c0 10 -7 17 -16 21 c-9 -4 -16 -11 -16 -21 v-12 z" fill={O} />
        <path d="M149 69 l5 5 l9 -10" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
      <path d="M174 70 H 192" stroke={O} strokeWidth="2" />
      <rect x="192" y="48" width="78" height="44" rx="12" fill={NIGHT} />
      <text x="231" y="69" textAnchor="middle" fontSize="15" fontWeight="650" fill="#fff">$4.2M</text>
      <text x="231" y="83" textAnchor="middle" fontSize="9" fill="#a8a5a0">3 sources · traced</text>
    </g>
  );
}

/* 04 — a task list ticks itself off, then resets */
function OpsArt({ on }) {
  const { ink: INK, muted: MUTED, line: LINE, card: CARD } = usePalette();
  const tasks = ["Insight found", "Owner assigned", "Ticket created", "Team notified"];
  const D = 4.4;
  return (
    <g>
      {tasks.map((t, k) => {
        const y = 14 + k * 28, a = 0.1 + k * 0.17;
        const times = [0, a, a + 0.06, 0.9, 1];
        return (
          <g key={t}>
            <rect x="30" y={y} width="220" height="22" rx="7" fill={CARD} stroke={LINE} />
            <motion.rect x="38" y={y + 5} width="12" height="12" rx="3.5" fill={CARD} stroke={LINE} strokeWidth="1.5"
              animate={on ? { fill: [CARD, CARD, O, O, CARD], stroke: [LINE, LINE, O, O, LINE] } : {}} transition={{ ...loop(D), times }} />
            <motion.path d={`M41 ${y + 11} l2.5 2.5 l4.5 -5`} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
              animate={on ? { opacity: [0, 0, 1, 1, 0] } : { opacity: 0 }} transition={{ ...loop(D), times }} />
            <motion.text x="60" y={y + 15} fontSize="11" animate={on ? { fill: [MUTED, MUTED, INK, INK, MUTED] } : {}} transition={{ ...loop(D), times }}
              fill={MUTED}>{t}</motion.text>
          </g>
        );
      })}
    </g>
  );
}

function FeatureCard({ f, n }) {
  const ref = useRef(null);
  const on = useInView(ref, { amount: 0.4 });
  const spot = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const { Art } = f;
  return (
    <motion.article ref={ref} className="fcard" onPointerMove={spot}
      initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }}
      transition={{ delay: n * 0.1, duration: 0.7, ease }}>
      <div className="fcard-art">
        <svg viewBox="0 0 280 130" aria-hidden="true"><Art on={on} /></svg>
      </div>
      <div className="fcard-body">
        <span className="fcard-k"><b>{String(n + 1).padStart(2, "0")}</b>{f.k}</span>
        <h3>{f.h}</h3>
        <p>{f.p}</p>
      </div>
    </motion.article>
  );
}

export default function Features() {
  return (
    <div className="fcards">
      {FEATURES.map((f, n) => <FeatureCard key={f.h} f={f} n={n} />)}
    </div>
  );
}
