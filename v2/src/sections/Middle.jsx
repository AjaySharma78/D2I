import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { A, INDUSTRIES, JOBS, QUESTIONS } from "../data";
import { Reveal, SplitWords, ease } from "../ui";

/* ---------- Three jobs, rebuilt around AI ---------- */
export function Jobs() {
  const [i, setI] = useState(0);
  const j = JOBS[i];
  return (
    <section className="section" id="jobs">
      <div className="wrap">
        <div className="section-head">
          <div>
            <Reveal><span className="kicker">The industry, redefined</span></Reveal>
            <h2 className="h2"><SplitWords words={["Three", "jobs,", "rebuilt", "around", "AI."]} /></h2>
          </div>
          <Reveal delay={0.2}>
            <div className="tabs" role="tablist">
              {JOBS.map((x, k) => (
                <button key={x.name} role="tab" aria-selected={k === i} className={`tab ${k === i ? "on" : ""}`} onClick={() => setI(k)}>
                  {k === i && <motion.span layoutId="job-pill" className="tab-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  {x.name}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal>
          <motion.div className="jobs-card" layout>
            <AnimatePresence mode="wait">
              <motion.div key={j.name} style={{ display: "grid", gap: 34 }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div>
                  <div className="row-head"><span>The old way</span><span>{j.before}</span></div>
                  <div className="bars">
                    {j.old.map(([n, f], k) => (
                      <motion.div key={n} className="bar old" style={{ flex: `${f} 1 0` }}
                        initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ delay: k * 0.08, duration: 0.7, ease }}>
                        <span>{n}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="row-head"><span style={{ color: j.color }}>With DataToInsights</span><span style={{ color: j.color }}>{j.after}</span></div>
                  <div className="bars">
                    {j.neu.map(([n, f], k) => (
                      <motion.div key={n} className="bar new" style={{ flex: `${f} 1 0`, background: j.color }}
                        initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.35 + k * 0.1, duration: 0.7, ease }}>
                        <span>⚡ {n}</span>
                      </motion.div>
                    ))}
                    <motion.div className="bar free" style={{ flex: `${j.free} 1 0`, color: j.color }}
                      initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, duration: 0.6, ease }}>
                      <span>Time back to your team</span>
                    </motion.div>
                  </div>
                </div>
                <div className="shifts">
                  {j.shifts.map(([a, b], k) => (
                    <motion.div key={a} className="shift" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + k * 0.08, duration: 0.6, ease }}>
                      <s>{a}</s>
                      <div><span style={{ color: j.color }}>→</span> {b}</div>
                    </motion.div>
                  ))}
                  <motion.div className="shift-stat" style={{ background: j.color }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.6, ease }}>
                    <small>{j.statLabel}</small>
                    <strong><s style={{ opacity: 0.6, fontWeight: 400 }}>{j.stat[0]}</s> → {j.stat[1]}</strong>
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Ask anything: interactive demo ---------- */
const STEPS = ["Reading your question", "Writing SQL", "Running on 3 sources", "Answer ready"];

export function AskDemo() {
  const [qi, setQi] = useState(0);
  const [run, setRun] = useState(0);
  const [typed, setTyped] = useState(0);
  const [step, setStep] = useState(-1);
  const [acted, setActed] = useState(false);
  const Q = QUESTIONS[qi];

  // Picking a question (or re-picking the current one) replays the demo from the start.
  const pick = (k) => {
    setQi(k); setRun((r) => r + 1);
    setTyped(0); setStep(-1); setActed(false);
  };

  useEffect(() => {
    if (typed < Q.q.length) { const t = setTimeout(() => setTyped((n) => n + 1), 22); return () => clearTimeout(t); }
    if (step < STEPS.length - 1) { const t = setTimeout(() => setStep((s) => s + 1), step < 0 ? 300 : 650); return () => clearTimeout(t); }
  }, [typed, step, Q.q.length]);

  const done = step >= STEPS.length - 1;
  const showSql = step >= 1;

  return (
    <section className="ask" id="ask">
      <div className="ask-glow" />
      <div className="wrap">
        <div className="section-head">
          <div>
            <Reveal><span className="kicker">Ask anything</span></Reveal>
            <h2 className="h2"><SplitWords words={["Watch", "it", "think."]} /></h2>
          </div>
          <Reveal delay={0.15}><p className="lead">Pick a question. You'll see the SQL it writes, the tables it reads and the action it suggests.</p></Reveal>
        </div>

        <Reveal>
          <div className="qs">
            {QUESTIONS.map((x, k) => (
              <button key={x.q} className={`q-btn ${k === qi ? "on" : ""}`} onClick={() => pick(k)}>
                {k === qi && <motion.span layoutId="q-pill" className="q-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                {x.q}
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal className="ask-shell">
          <div className="panel">
            <div className="panel-h"><span>chat · warehouse.silver</span><span>{done ? `answered in ${Q.time}` : "thinking…"}</span></div>
            <div className="u-bubble">{Q.q.slice(0, typed)}{typed < Q.q.length && <span className="caret" />}</div>
            <div className="steps">
              {STEPS.map((s, k) => (
                <motion.div key={s + run + qi} className="step" initial={{ opacity: 0, x: -8 }} animate={{ opacity: k <= step ? 1 : 0.25, x: 0 }} transition={{ duration: 0.4 }}>
                  <span className="dot" style={{ background: k < step || done ? "#16a34a" : k === step ? "#fa7315" : "var(--panel-line)", color: "#fff" }}>
                    {k < step || done ? "✓" : k === step ? <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} style={{ display: "inline-block" }}>◌</motion.span> : ""}
                  </span>
                  {s}
                </motion.div>
              ))}
            </div>
            <AnimatePresence>
              {showSql && (
                <motion.pre className="sql" key={"sql" + qi + run} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.5, ease }}>
                  {Q.sql.map((l, k) => (
                    <motion.div key={k} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.08 }}>
                      <SqlLine line={l} />
                    </motion.div>
                  ))}
                </motion.pre>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {done && (
                <motion.div key={"ans" + qi + run} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
                  <p className="answer">{Q.pre}<b>{Q.fig}</b>{Q.post}</p>
                  <div className="srcs">{Q.sources.map((s) => <span key={s}>↳ {s}</span>)}</div>
                  <motion.button className="act-btn" onClick={() => setActed(true)} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                    <span>{Q.act}</span>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.em key={acted ? "y" : "n"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                        style={acted ? { background: "#16a34a" } : undefined}>
                        {acted ? "Queued ✓" : "Run action"}
                      </motion.em>
                    </AnimatePresence>
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="panel">
            <div className="panel-h"><span>generated charts</span><span>{done ? "2 charts" : ""}</span></div>
            <AnimatePresence mode="wait">
              {done ? (
                <motion.div key={"c" + qi + run} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="chart-title">{Q.chart}</div>
                  <div className="chart-sub">{Q.sources[0]}</div>
                  {Q.series.map(([l, v, p], k) => (
                    <div key={l} className="hbar">
                      <span>{l}</span>
                      <div className="hbar-track">
                        <motion.div className="hbar-fill" style={{ width: `${p}%`, background: k === 0 ? "#fa7315" : "var(--panel-strong)" }}
                          initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.15 + k * 0.1, duration: 0.9, ease }} />
                      </div>
                      <span>{v}</span>
                    </div>
                  ))}
                  <LineChart pts={Q.line} min={Q.lineMin} max={Q.lineMax} />
                </motion.div>
              ) : (
                <motion.div key="skel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: "grid", gap: 14 }}>
                  {[60, 40, 90, 75, 85, 50].map((w, k) => (
                    <motion.div key={k} style={{ height: k < 2 ? 14 : 28, width: `${w}%`, borderRadius: 8, background: "var(--panel-raise)" }}
                      animate={{ opacity: [0.4, 0.9, 0.4] }} transition={{ duration: 1.4, repeat: Infinity, delay: k * 0.1 }} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function SqlLine({ line }) {
  const parts = line.split(/(\b(?:SELECT|FROM|WHERE|GROUP|BY|ORDER|AS|AND|JOIN|ASC|ROUND|AVG)\b)/);
  return <>{parts.map((p, i) => (/^(SELECT|FROM|WHERE|GROUP|BY|ORDER|AS|AND|JOIN|ASC|ROUND|AVG)$/.test(p) ? <span key={i} className="kw">{p}</span> : p))}</>;
}

function LineChart({ pts, min, max }) {
  const W = 400, H = 120;
  const d = useMemo(() => pts.map((v, i) => {
    const x = (i / (pts.length - 1)) * W;
    const y = H - ((v - min) / (max - min)) * H;
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" "), [pts, min, max]);
  return (
    <div className="line-wrap">
      <div className="chart-sub" style={{ marginTop: 0, marginBottom: 14 }}>trend</div>
      <svg viewBox={`0 -6 ${W} ${H + 12}`} style={{ width: "100%", height: 130, overflow: "visible" }}>
        <defs>
          <linearGradient id="lg" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fa7315" stopOpacity=".35" />
            <stop offset="1" stopColor="#fa7315" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path d={`${d} L${W} ${H} L0 ${H} Z`} fill="url(#lg)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }} />
        <motion.path d={d} fill="none" stroke="#fa7315" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.4, duration: 1.4, ease }} />
      </svg>
    </div>
  );
}

/* ---------- Industries: auto-advancing list + image ---------- */
export function Industries() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((x) => (x + 1) % INDUSTRIES.length), 6000);
    return () => clearTimeout(t);
  }, [i, paused]);
  const ind = INDUSTRIES[i];
  return (
    <section className="section" id="industries" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div className="wrap">
        <div className="section-head">
          <div>
            <Reveal><span className="kicker">Industries</span></Reveal>
            <h2 className="h2"><SplitWords words={["Your", "industry."]} /><br /><span className="serif accent"><SplitWords words={["Your", "numbers."]} delay={0.15} /></span></h2>
          </div>
        </div>
        <div className="ind">
          <div className="ind-list">
            {INDUSTRIES.map((x, k) => (
              <button key={x.name} className={`ind-item ${k === i ? "on" : ""}`} onClick={() => setI(k)}>
                {k === i && <motion.span layoutId="ind-bg" className="ind-bg" transition={{ type: "spring", stiffness: 300, damping: 30 }} />}
                <h3>{x.name}</h3>
                <AnimatePresence initial={false}>
                  {k === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease }} style={{ overflow: "hidden" }}>
                      <p>{x.lead}</p>
                      <div style={{ height: 18 }} />
                      <div className="ind-timer">
                        <motion.div key={i + String(paused)} initial={{ scaleX: 0 }} animate={{ scaleX: paused ? 0 : 1 }} transition={{ duration: paused ? 0.3 : 6, ease: "linear" }} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            ))}
          </div>
          <Reveal className="ind-visual">
            <AnimatePresence mode="popLayout">
              <motion.img key={ind.img} src={A(ind.img)} alt={`${ind.name} operations`}
                initial={{ opacity: 0, scale: 1.12 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.9, ease }} />
            </AnimatePresence>
            <div className="ind-overlay">
              <AnimatePresence mode="wait">
                <motion.div key={ind.name} style={{ display: "flex", gap: 12, flexWrap: "wrap", width: "100%" }}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.5, ease, delay: 0.2 }}>
                  <div className="ind-metric"><strong>{ind.metric[0]}</strong><small>{ind.metric[1]}</small></div>
                  <div className="ind-points">{ind.points.map((p) => <div key={p}>{p}</div>)}</div>
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
