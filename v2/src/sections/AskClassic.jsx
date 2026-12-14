import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Reveal, SplitWords } from "../ui";
import { initAsk } from "../legacy/ask";
import "../legacy/story.css";
import "../legacy/ask.css";

const ease = [0.22, 1, 0.36, 1];

/* The original "Watch it think." sandbox: chat with chain of thought, SQL,
   executive summary and the Query / Table / Charts / Code side pane.
   The UI is built by the original script; React provides the shell. */
export default function AskClassic() {
  const ref = useRef(null);
  const picksRef = useRef(null);
  const [glide, setGlide] = useState({ x: 0, y: 0, width: 0, height: 0, opacity: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.ready) return;
    el.dataset.ready = "1";            // StrictMode runs effects twice; build once
    initAsk(el);
  }, []);

  // slide an orange pill under whichever question the script marks as pressed
  useEffect(() => {
    const box = picksRef.current;
    if (!box) return;
    const place = () => {
      const on = box.querySelector('.ds-ask-pick[aria-pressed="true"]');
      if (!on) return;
      setGlide({ x: on.offsetLeft, y: on.offsetTop, width: on.offsetWidth, height: on.offsetHeight, opacity: 1 });
    };
    const mo = new MutationObserver(place);
    mo.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-pressed"] });
    const ro = new ResizeObserver(place);
    ro.observe(box);
    place();
    return () => { mo.disconnect(); ro.disconnect(); };
  }, []);

  return (
    <section className="ds-ask" id="ask" aria-labelledby="ds-ask-title">
      <motion.div className="wrap ds-ask-wrap" id="ds-ask-root" ref={ref}
        initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9, ease }}>
        <div className="ask-head">
          <h2 id="ds-ask-title">
            <SplitWords words={["Ask", "anything."]} />{" "}
            <span className="ask-muted"><SplitWords words={["Watch", "it", "think."]} delay={0.15} /></span>
          </h2>
          <Reveal delay={0.25}>
            <p>Pick a question. See the reasoning, the SQL and the sources behind every answer.</p>
          </Reveal>
        </div>
        <Reveal delay={0.35} className="ask-picks-wrap">
          <div className="ds-ask-picks" id="ds-ask-picks" ref={picksRef}>
            <motion.span className="ask-glide" aria-hidden="true" initial={false}
              animate={glide} transition={{ type: "spring", stiffness: 380, damping: 34 }} />
          </div>
        </Reveal>
        <div className="dti-chat-shell">
          <div className="dti-chat-split">
            <div className="dti-chat-pane">
              <div className="dti-user-bubble">
                <div className="ds-ask-q" id="ds-ask-q" />
              </div>
              <div className="ds-ask-grid" id="ds-ask-grid" />
              <div className="ds-ask-ans" id="ds-ask-ans" />
              <div className="dti-composer">
                <div className="dti-composer-top">
                  <input type="text" className="dti-composer-input" id="ds-ask-input"
                    placeholder="Ask a question or type / for commands..." aria-label="Ask a question" />
                </div>
                <div className="dti-composer-bar">
                  <div className="dti-composer-chips" aria-hidden="true">
                    <span className="dti-attach-btn" title="Attach file">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" /></svg>
                    </span>
                    <span className="dti-chip">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" /></svg>
                      Warehouse · Silver
                    </span>
                    <span className="dti-chip">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8zM19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z" /></svg>
                      Default
                    </span>
                    <span className="dti-chip dti-chip--action">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fa7315" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>
                      Action
                    </span>
                  </div>
                  <button type="button" className="ds-ask-btn dti-send-btn" id="ds-ask-rerun">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" /></svg>
                    <span>Send</span>
                  </button>
                </div>
              </div>
            </div>
            <aside className="dti-side-pane" id="ds-ask-side" aria-label="AI Generated Charts" />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
