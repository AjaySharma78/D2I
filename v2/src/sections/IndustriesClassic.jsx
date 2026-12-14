import { useEffect, useRef } from "react";
import { initShowcase } from "../legacy/industries";
import "../legacy/industries.css";

/* The original pixel-art "Your industry. Your numbers." showcase. Scenes
   morph square by square as you scroll; built by the original engine. */
export default function IndustriesClassic() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.dataset.ready) return;
    el.dataset.ready = "1";            // StrictMode runs effects twice; build once
    initShowcase("industries");
  }, []);

  return (
    <section className="ind-section pixel-showcase" id="industries" ref={ref} aria-labelledby="industries-heading">
      <div className="ps-pin">
        <canvas id="ind-fx" className="ps-fx" aria-hidden="true" />
        <div className="wrap ps-wrap">
          <div className="ps-left">
            <div className="ind-head">
              <div className="ps-kicker ind-kicker"><b id="ind-count">01 / 05</b></div>
              <h2 id="industries-heading">Your industry. <span>Your numbers.</span></h2>
            </div>
            <div className="ps-copy" aria-live="polite">
              <h2 id="ind-title">Construction</h2>
              <p className="ps-lead" id="ind-lead" />
              <ul className="ps-list" id="ind-list" />
            </div>
          </div>
          <div className="ps-stage" id="ind-stage" />
          <nav className="ps-nav" aria-label="Industries">
            <div className="ps-tabs" id="ind-tabs" />
            <div className="ps-bar" id="ind-bar" />
          </nav>
        </div>
      </div>
    </section>
  );
}
