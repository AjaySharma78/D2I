import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { A, PHASES, SOURCES } from "../data";
import { Counter, ease } from "../ui";
import { usePalette } from "../theme";

export default function Story() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [idx, setIdx] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(PHASES.length - 1, Math.max(0, Math.floor(p * PHASES.length)));
    setIdx((cur) => (cur === next ? cur : next));
  });
  const ph = PHASES[idx];

  const jump = (i) => {
    const el = ref.current;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + total * ((i + 0.5) / PHASES.length), behavior: "smooth" });
  };

  return (
    <section id="story" ref={ref} className="story" style={{ height: `${PHASES.length * 100 + 60}vh` }}>
      <div className="story-sticky">
        <div className="wrap story-grid">
          <div>
            <div className="story-copy">
              <AnimatePresence mode="wait">
                <motion.div key={ph.n}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.5, ease }}
                >
                  <div className="story-num">
                    <span style={{ color: ph.color }}>{ph.n}</span>
                    <span>/ 05</span>
                    <span style={{ color: "var(--ink)" }}>{ph.name}</span>
                  </div>
                  <h2 className="story-title">{ph.title}</h2>
                  <p className="story-body">{ph.body}</p>
                  <div className="story-stat"><i style={{ background: ph.color }} />{ph.stat}</div>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="story-rail" role="tablist" aria-label="Story phases">
              {PHASES.map((p, i) => <RailItem key={p.n} p={p} i={i} on={i === idx} progress={scrollYProgress} onClick={() => jump(i)} />)}
            </div>
          </div>

          <div className="stage">
            <div className="stage-dots" />
            <motion.div
              aria-hidden="true"
              style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
              animate={{ background: `radial-gradient(500px circle at 70% 20%, ${ph.color}1f, transparent 70%)` }}
              transition={{ duration: 0.8 }}
            />
            <AnimatePresence mode="popLayout">
              <motion.div key={ph.n} className="stage-inner"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.03 }}
                transition={{ duration: 0.55, ease }}
              >
                {idx === 0 && <Connect />}
                {idx === 1 && <Prepare />}
                {idx === 2 && <Clean />}
                {idx === 3 && <Ask />}
                {idx === 4 && <Act />}
              </motion.div>
            </AnimatePresence>
            <div className="stage-label"><span className="pulse-dot" />live · {ph.name.toLowerCase()}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function RailItem({ p, i, on, progress, onClick }) {
  const n = PHASES.length;
  const scaleX = useTransform(progress, [i / n, (i + 1) / n], [0, 1]);
  return (
    <button role="tab" aria-selected={on} className={on ? "on" : ""} onClick={onClick}>
      <span className="track"><motion.span className="fill" style={{ scaleX, background: p.color }} /></span>
      {p.name}
    </button>
  );
}

/* ---------- 01 Connect: sources stream into the hub ---------- */
const SRC_POS = [[18, 18], [82, 16], [12, 58], [88, 62], [50, 88]];
function Connect() {
  const srcs = [SOURCES[0], SOURCES[1], SOURCES[2], SOURCES[6], SOURCES[9]];
  return (
    <>
      {[150, 250, 350].map((s, i) => (
        <motion.div key={s} className="hub-ring" style={{ width: s, height: s }}
          initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, rotate: i % 2 ? -360 : 360 }}
          transition={{ opacity: { delay: 0.1 * i }, scale: { delay: 0.1 * i, duration: 0.8, ease }, rotate: { duration: 60, repeat: Infinity, ease: "linear" } }} />
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {SRC_POS.map(([x, y], i) => (
          <motion.path key={i} d={`M${x} ${y} Q ${(x + 50) / 2} ${(y + 50) / 2 + (i % 2 ? 8 : -8)} 50 50`}
            fill="none" stroke="#fa7315" strokeWidth="0.35" strokeDasharray="1 1.2" vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: 1.5 }}
            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.7 }}
            transition={{ delay: 0.3 + i * 0.12, duration: 0.9, ease }} />
        ))}
      </svg>
      {SRC_POS.map(([x, y], i) => (
        <motion.div key={"p" + i}
          style={{ position: "absolute", width: 8, height: 8, borderRadius: 4, background: "#fa7315", translate: "-50% -50%", boxShadow: "0 0 12px #fa7315" }}
          initial={{ left: `${x}%`, top: `${y}%`, opacity: 0 }}
          animate={{ left: [`${x}%`, "50%"], top: [`${y}%`, "50%"], opacity: [0, 1, 0] }}
          transition={{ duration: 1.6, delay: 1 + i * 0.3, repeat: Infinity, repeatDelay: 0.8, ease: "easeIn" }} />
      ))}
      {srcs.map((s, i) => (
        <motion.div key={s.name} className="src-node" style={{ left: `${SRC_POS[i][0]}%`, top: `${SRC_POS[i][1]}%` }}
          initial={{ opacity: 0, scale: 0.5, y: 20 }} animate={{ opacity: 1, scale: 1, y: [0, -5, 0] }}
          transition={{ opacity: { delay: i * 0.1 }, scale: { delay: i * 0.1, type: "spring", stiffness: 260, damping: 18 }, y: { delay: 1 + i * 0.2, duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut" } }}>
          <img src={A(s.src)} alt="" />{s.name}
        </motion.div>
      ))}
      <motion.div className="hub" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}>
        <img src={A("logo-mark.svg")} alt="" />
      </motion.div>
    </>
  );
}

/* ---------- 02 Prepare: schema cards get scanned and checked ---------- */
const TABLES = [
  { name: "orders", src: "Postgres", x: 6, y: 8, rows: [["order_id", "PK"], ["customer_id", "FK"], ["sku_id", "FK"], ["qty", ""], ["order_date", ""]] },
  { name: "customers", src: "CSV", x: 54, y: 6, rows: [["customer_id", "PK"], ["name", ""], ["region", "null"], ["segment", ""]] },
  { name: "skus", src: "Excel", x: 54, y: 52, rows: [["sku_id", "PK"], ["name", ""], ["list_price", ""], ["supplier_id", "FK"]] },
];
function Prepare() {
  return (
    <>
      <motion.div className="kpi" style={{ position: "absolute", left: "6%", bottom: "12%", width: "38%" }}
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease }}>
        <small>quality checks</small>
        <strong><Counter to={128} duration={2.2} /></strong>
        <div style={{ height: 6, borderRadius: 3, background: "var(--bg-2)", marginTop: 8, overflow: "hidden" }}>
          <motion.div style={{ height: "100%", background: "#0d9488", transformOrigin: "0 50%" }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 2.2, ease }} />
        </div>
      </motion.div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {["M44 24 C 50 24 50 14 54 14", "M44 33 C 50 33 50 60 54 60"].map((d, i) => (
          <motion.path key={i} d={d} fill="none" stroke="#0d9488" style={{ strokeWidth: 1.5 }} vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8 + i * 0.2, duration: 0.8, ease }} />
        ))}
      </svg>
      {TABLES.map((t, ti) => (
        <motion.div key={t.name} className="tbl" style={{ position: "absolute", left: `${t.x}%`, top: `${t.y}%`, width: "40%" }}
          initial={{ opacity: 0, y: 30, rotate: ti % 2 ? 3 : -3 }} animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ delay: ti * 0.12, type: "spring", stiffness: 160, damping: 18 }}>
          <div className="tbl-h">{t.name}<small>{t.src}</small></div>
          {t.rows.map(([f, k], ri) => {
            const delay = 0.6 + ti * 0.4 + ri * 0.12;
            const bad = k === "null";
            return (
              <div key={f} className="tbl-r">
                <motion.div style={{ position: "absolute", inset: 0, background: bad ? "#fef3c7" : "#ccfbf1" }}
                  initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, bad ? 0.6 : 0] }} transition={{ delay, duration: 0.8 }} />
                <span style={{ position: "relative" }}>{f}</span>
                <span style={{ position: "relative", display: "flex", gap: 6, alignItems: "center" }}>
                  {k && !bad && <span className={`tag ${k === "PK" ? "pk" : ""}`}>{k}</span>}
                  {bad && <motion.span className="tag" style={{ background: "#fef3c7", color: "#b45309" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay }}>4 nulls</motion.span>}
                  <motion.span className="check" style={{ background: bad ? "#d97706" : "#0d9488" }}
                    initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: delay + 0.2, type: "spring", stiffness: 400, damping: 15 }}>
                    {bad ? "!" : "✓"}
                  </motion.span>
                </span>
              </div>
            );
          })}
        </motion.div>
      ))}
      <motion.div style={{ position: "absolute", left: 0, right: 0, height: 80, background: "linear-gradient(180deg, transparent, rgba(13,148,136,.14), transparent)", borderBottom: "1.5px solid rgba(13,148,136,.5)" }}
        initial={{ top: "-15%" }} animate={{ top: ["-15%", "100%"] }} transition={{ duration: 2.4, delay: 0.4, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }} />
    </>
  );
}

/* ---------- 03 Clean: messy values morph into clean metrics ---------- */
const MESSY = [
  ["  austin tx", "Austin, TX"],
  ["CHICAGO,IL ", "Chicago, IL"],
  ["NULL", "Central (inferred)"],
  ["$1,2O4.00", "$1,204.00"],
  ["2026/7/1", "2026-07-01"],
];
function Clean() {
  const pal = usePalette();
  const [clean, setClean] = useState(false);
  useEffect(() => { const t = setTimeout(() => setClean(true), 900); return () => clearTimeout(t); }, []);
  return (
    <div style={{ display: "grid", gap: 14, height: "100%", alignContent: "start" }}>
      <motion.div className="tbl" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
        <div className="tbl-h">customers.region <small>{clean ? "5 values standardized" : "raw"}</small></div>
        {MESSY.map(([a, b], i) => (
          <div key={i} className="tbl-r" style={{ height: 34 }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={clean ? "b" : "a"}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0, color: clean ? pal.ink : pal.warn }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, delay: clean ? i * 0.15 : 0 }}>
                {clean ? b : a}
              </motion.span>
            </AnimatePresence>
            <motion.span className="check" style={{ background: "#7c3aed" }} initial={{ scale: 0 }} animate={{ scale: clean ? 1 : 0 }} transition={{ delay: clean ? 0.2 + i * 0.15 : 0, type: "spring", stiffness: 400, damping: 16 }}>✓</motion.span>
          </div>
        ))}
      </motion.div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
        {[["Revenue", 4.32, 2, "$", "M"], ["Fill rate", 82.0, 1, "", "%"], ["Orders", 849, 0, "", ""]].map(([l, v, d, p, s], i) => (
          <motion.div key={l} className="kpi" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 + i * 0.12, duration: 0.6, ease }}>
            <small>{l}</small>
            <strong><Counter to={v} decimals={d} prefix={p} suffix={s} duration={1.4} /></strong>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 04 Ask: typed question, traced answer ---------- */
function Ask() {
  const q = "Why did fill rate drop last quarter?";
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= q.length) return;
    const t = setTimeout(() => setN(n + 1), 28);
    return () => clearTimeout(t);
  }, [n]);
  const done = n >= q.length;
  const bars = [["SP-3", 61], ["SP-7", 83], ["SP-2", 89], ["SP-1", 95]];
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="u-bubble" style={{ background: "var(--ink)", color: "#fff" }}>{q.slice(0, n)}{!done && <span className="caret" />}</div>
      <AnimatePresence>
        {done && (
          <motion.div className="tbl" style={{ padding: 18 }} initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease }}>
            <div style={{ fontSize: 14.5, lineHeight: 1.55 }}>
              Fill rate fell <b style={{ color: "#d97706" }}>6.2 pts</b>, almost all from supplier <b>SP-3</b>, where transit delays passed 4.5 days.
            </div>
            <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
              {bars.map(([l, v], i) => (
                <div key={l} style={{ display: "grid", gridTemplateColumns: "40px 1fr 40px", gap: 10, alignItems: "center", fontSize: 12 }} className="mono">
                  <span>{l}</span>
                  <div style={{ height: 18, background: "var(--bg-2)", borderRadius: 5, overflow: "hidden" }}>
                    <motion.div style={{ height: "100%", width: `${v}%`, background: i === 0 ? "#d97706" : "#e7e4de", transformOrigin: "0 50%", borderRadius: 5 }}
                      initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.3 + i * 0.1, duration: 0.9, ease }} />
                  </div>
                  <span style={{ textAlign: "right" }}>{v}%</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 14, flexWrap: "wrap" }}>
              {["orders", "shipments", "inventory.stock_daily"].map((s, i) => (
                <motion.span key={s} className="tag mono" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 + i * 0.1 }}>↳ {s}</motion.span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- 05 Act: workflow with approval ---------- */
function Act() {
  const [approved, setApproved] = useState(false);
  useEffect(() => { const t = setTimeout(() => setApproved(true), 2200); return () => clearTimeout(t); }, []);
  const nodes = [
    { c: "#db2777", ico: "⚡", t: "Trigger", s: "Fill rate < 85% for any supplier" },
    { c: "#d97706", ico: "✎", t: "Draft action", s: "Expedite 3 delayed POs from SP-3" },
    { c: "#7c3aed", ico: "◉", t: "Approval", s: "Procurement lead", approval: true },
    { c: "#16a34a", ico: "✓", t: "Logged", s: "3 actions · audit trail kept" },
  ];
  return (
    <div style={{ position: "relative", display: "grid", gap: 16, paddingLeft: 8 }}>
      <svg style={{ position: "absolute", left: 30, top: 30, height: "calc(100% - 60px)", width: 2, overflow: "visible" }}>
        <motion.line x1="1" y1="0" x2="1" y2="100%" stroke="#db2777" strokeWidth="2" strokeDasharray="4 4"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, ease }} />
      </svg>
      {nodes.map((n, i) => (
        <motion.div key={n.t} className="flow-node" style={{ position: "relative" }}
          initial={{ opacity: 0, x: 30 }} animate={{ opacity: i === 3 && !approved ? 0.4 : 1, x: 0 }}
          transition={{ delay: i * 0.3, duration: 0.6, ease }}>
          <span className="ico" style={{ background: n.c + "1a", color: n.c }}>{n.ico}</span>
          <div style={{ flex: 1 }}><b style={{ fontWeight: 550 }}>{n.t}</b><small>{n.s}</small></div>
          {n.approval && (
            <motion.span layout className="mono"
              style={{ fontSize: 12, padding: "6px 12px", borderRadius: 8, color: "#fff", background: approved ? "#16a34a" : "#111110" }}
              animate={approved ? { scale: [1, 1.12, 1] } : { scale: [1, 1.04, 1] }}
              transition={approved ? { duration: 0.4 } : { duration: 1, repeat: Infinity }}>
              {approved ? "Approved ✓" : "Approve"}
            </motion.span>
          )}
        </motion.div>
      ))}
      <AnimatePresence>
        {approved && (
          <motion.div className="mono" style={{ fontSize: 11.5, color: "var(--ink-3)", display: "grid", gap: 4, paddingLeft: 52 }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {["PO-1182 expedited · carrier notified", "PO-1190 expedited · ETA −2d", "Procurement lead emailed"].map((l, i) => (
              <motion.div key={l} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.25 }}>→ {l}</motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}