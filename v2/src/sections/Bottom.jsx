import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { A, FAQ, PARTNERS, TESTIMONIALS } from "../data";
import { Arrow, Magnetic, Marquee, Reveal, SplitWords, ease } from "../ui";
import { usePalette } from "../theme";
import { PixelField } from "../Pixels";
import StackFlow from "./StackFlow";
import FooterWord from "./FooterWord";
import Compliance from "./Compliance";
import Features from "./Features";

/* ---------- Intelligence stack (pixel showcase) + platform features ---------- */
export function Platform() {
  return (
    <>
      <StackFlow />

      <section className="section features-section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <Reveal><span className="kicker">Governed by default</span></Reveal>
              <h2 className="h2"><SplitWords words={["Trusted,", "explainable,", "built", "around", "you."]} /></h2>
            </div>
            <Reveal className="features-aside">
              <p>Every answer comes with its sources, checks and lineage, so your team can trust it, explain it and act on it.</p>
              <a className="btn btn--ghost btn--sm" href="https://www.datatoinsights.ai/security">How we keep data safe <span className="arr">→</span></a>
            </Reveal>
          </div>
          <Features />
        </div>
      </section>
    </>
  );
}

/* ---------- Testimonials ---------- */
export function Testimonials() {
  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="wrap">
        <div className="section-head">
          <div>
            <h2 className="h2"><SplitWords words={["Heard", "in", "the", "field."]} /></h2>
            <Reveal><p className="lead" style={{ marginTop: 18 }}>Teams and experts on what changed.</p></Reveal>
          </div>
        </div>
      </div>
      <Marquee speed={32} gap={20} hoverSpeed={0}>
        {TESTIMONIALS.map((t) => <TCard key={t.name} t={t} />)}
      </Marquee>
    </section>
  );
}

const LinkedIn = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.6h.06c.53-.95 1.84-1.95 3.78-1.95 4.04 0 4.86 2.5 4.86 5.75v5.6h-4v-4.96c0-1.18-.02-2.7-1.7-2.7-1.7 0-1.96 1.28-1.96 2.6v5.06h-4v-11Z" />
  </svg>
);

/* one testimonial: person first, quote with its key phrase marked, company
   underneath. A soft spotlight follows the cursor. */
function TCard({ t }) {
  const [a, b] = t.quote.split(t.hl);
  const spot = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <figure className={`t-card${t.expert ? " t-card--expert" : ""}`} onPointerMove={spot}>
      <figcaption className="t-who">
        <span className="t-avatar">
          {t.photo ? <img src={A(t.photo)} alt="" /> : <span className="t-initials">{t.initials}</span>}
        </span>
        <span className="t-id"><b>{t.name}</b><small>{t.role}</small></span>
        {t.li && <a className="t-li" href={t.li} target="_blank" rel="noreferrer" aria-label={`${t.name} on LinkedIn`}><LinkedIn /></a>}
      </figcaption>

      <blockquote>
        <span className="t-mark" aria-hidden="true">“</span>
        {a}<mark>{t.hl}</mark>{b}
      </blockquote>

      <div className="t-foot">
        <a className={`t-co${t.darkLogo ? " t-co--dark" : ""}${t.iconLogo ? " t-co--icon" : ""}`} href={t.site} aria-label={t.company} target="_blank" rel="noreferrer">
          <img src={A(t.companyLogo)} alt="" />
          {t.iconLogo && <span>{t.company}</span>}
        </a>
        {t.expert && <span className="t-badge">Expert evaluation</span>}
      </div>
    </figure>
  );
}
/* ---------- FAQ ---------- */
export function Faq() {
  const pal = usePalette();
  const [open, setOpen] = useState(0);
  return (
    <section className="section">
      <div className="wrap faq">
        <div>
          <Reveal><span className="kicker">FAQ</span></Reveal>
          <h2 className="h2" style={{ marginTop: 14 }}><SplitWords words={["Got", "questions?"]} /><br /><span className="serif accent"><SplitWords words={["Good."]} delay={0.2} /></span></h2>
          <Reveal delay={0.2}><a className="btn btn--ghost" style={{ marginTop: 32 }} href="https://www.datatoinsights.ai/docs">Visit the docs <Arrow d="out" /></a></Reveal>
        </div>
        <div>
          {FAQ.map(([q, a], k) => (
            <Reveal key={q} delay={k * 0.05} className="faq-item">
              <button className="faq-q" aria-expanded={open === k} onClick={() => setOpen(open === k ? -1 : k)}>
                {q}
                <motion.span className="faq-icon" animate={{ rotate: open === k ? 45 : 0, background: open === k ? pal.ink : pal.card, color: open === k ? pal.card : pal.ink }} transition={{ duration: 0.35, ease }}>+</motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === k && (
                  <motion.div className="faq-a" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease }}>
                    <p>{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Partners, CTA, footer ---------- */
const PARTNER_NAMES = { aws: "AWS Startups", atlassian: "Atlassian", github: "GitHub for Startups", hubspot: "HubSpot for Startups", microsoft: "Microsoft for Startups", mixpanel: "Mixpanel", nvidia: "NVIDIA Inception", nebius: "Nebius", perplexity: "Perplexity Fellowship", vercel: "Vercel" };

export function Partners() {
  return (
    <section className="section partners-section">
      <div className="wrap partners-wrap">
        <div className="partners-head">
          <Reveal><span className="kicker">Supported by</span></Reveal>
          <h2 className="h2"><SplitWords words={["Backed", "by", "programs"]} /> <span className="partners-muted"><SplitWords words={["builders", "trust."]} delay={0.2} /></span></h2>
          <Reveal delay={0.15}><p>Credits, infrastructure and expert support from the teams behind the tools you already use.</p></Reveal>
        </div>
        <div className="partners-grid">
          {PARTNERS.map((p, k) => (
            <motion.div key={p} className="partner-tile"
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: 0.05 * k, duration: 0.6, ease }}>
              <img src={A(`partners/${p}.png`)} alt={PARTNER_NAMES[p] ?? p} loading="lazy" />
              <span>{PARTNER_NAMES[p] ?? p}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Cta() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.92, 1]);
  const radius = useTransform(scrollYProgress, [0, 0.5], [64, 40]);
  return (
    <motion.section ref={ref} className="cta" style={{ scale, borderRadius: radius }}>
      <PixelField cell={12} maxAlpha={0.24} density={0.85} />
      {[400, 640, 880, 1120].map((s, k) => (
        <motion.div key={s} className="cta-orb" style={{ width: s, height: s }}
          animate={{ scale: [1, 1.06, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 5, repeat: Infinity, delay: k * 0.6, ease: "easeInOut" }} />
      ))}
      <div style={{ position: "relative" }}>
        <h2><SplitWords words={["Ask", "your", "first", "question"]} /> <span className="serif accent"><SplitWords words={["this", "week."]} delay={0.3} /></span></h2>
        <Reveal delay={0.3}><p>One source. One question. A traced answer.</p></Reveal>
        <Reveal delay={0.45} className="hero-actions">
          <Magnetic><a className="btn btn--light" href="https://www.datatoinsights.ai/start-free-trial">Book a demo <Arrow d="out" /></a></Magnetic>
          <Magnetic><a className="btn btn--ghost" href="https://app.datatoinsights.ai/login">Try it on your data</a></Magnetic>
        </Reveal>
      </div>
    </motion.section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <PixelField cell={12} maxAlpha={0.14} density={0.55} />
      <div className="wrap">
        <div className="footer-top">
          <div>
            <img className="logo-light" src={A("logo-original.svg")} alt="DataToInsights" /><img className="logo-dark" src={A("logo-white.svg")} alt="" aria-hidden="true" />
            <p>The AI analyst that shows its work.</p>
            <Compliance />
          </div>
          <div className="footer-col">
            <strong>Platform</strong>
            <a href="#story">How it works</a><a href="#stack">Intelligence stack</a>
            <a href="https://www.datatoinsights.ai/security">Security</a><a href="https://www.datatoinsights.ai/docs">Docs</a>
          </div>
          <div className="footer-col">
            <strong>Explore</strong>
            <a href="#industries">Industries</a><a href="https://www.datatoinsights.ai/blog">Blog</a>
            <a href="https://www.datatoinsights.ai/case-studies">Case studies</a><a href="https://www.datatoinsights.ai/start-free-trial">Contact</a>
          </div>
          <div className="footer-cta">
            <strong>Ready when you are.</strong>
            <p>Your first answer is one question away.</p>
            <Magnetic>
              <a className="btn footer-btn" href="https://app.datatoinsights.ai/login/">Get started <Arrow /></a>
            </Magnetic>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 DataToInsights Inc.</span>
          <div>
            <a href="https://www.datatoinsights.ai/privacy-policy">Privacy</a>
            <a href="https://www.datatoinsights.ai/cookie-policy">Cookies</a>
            <a href="https://www.datatoinsights.ai/security">Security</a>
          </div>
        </div>
        <FooterWord />
      </div>
    </footer>
  );
}