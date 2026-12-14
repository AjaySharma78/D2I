import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { initStory } from "../legacy/story";
import "../legacy/story.css";

const ease = [0.22, 1, 0.36, 1];

/* The original "Every table, mapped." pinned scroll story
   (Connect → Prepare → Clean → Ask → Act). The scene is built by the
   original script; React only provides the shell and an entrance fade. */
export default function StoryClassic() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.ready) return;
    el.dataset.ready = "1";            // StrictMode runs effects twice; build the scene once
    initStory(el);
  }, []);

  return (
    <section className="ds-section ds-story" id="story" ref={ref} aria-labelledby="ds-story-title">
      <div className="ds-pin">
        <motion.div className="wrap ds-wrap"
          initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, ease }}>
          <div className="ds-head">
            <div className="ds-head-copy">
              <div className="ds-kicker" id="ds-story-kicker" style={{ "--ds-c": "var(--orange)" }}>01 Connect</div>
              <h2 id="ds-story-title">Every table, mapped.</h2>
            </div>
            <div className="ds-phases" id="ds-story-tabs" role="tablist" aria-label="Story phases" />
          </div>
          <div className="ds-stage-outer" id="ds-story-outer">
            <div className="ds-stage" id="ds-story-stage" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
