import { useRef } from "react";
import { motion, useInView, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { SplitWords, Reveal, ease } from "../ui";

/* "Smarter reads" — three article cards. Each cover holds a small line
   illustration that draws itself in when the card scrolls into view; the
   card tilts toward the cursor with a soft spotlight on hover. */

const POSTS = [
  {
    tone: "dark", label: ["Cloud AI", "at work"], meta: "Blog · 6 min read",
    title: "How to Leverage Cloud AI Tools for Enterprise Productivity",
    blurb: "Go from solo experiments to AI that works the way your company does.",
    href: "https://www.datatoinsights.ai/blog/how-to-leverage-cloud-ai-tools-for-enterprise-productivity-16c46b",
    Art: NetworkArt,
  },
  {
    tone: "orange", label: ["Insight", "driven"], meta: "Blog · 8 min read",
    title: "Beyond Data-Driven: Why Modern Organizations Need Insight-Driven Decision-Making",
    blurb: "Why more data isn't the goal, and better decisions are.",
    href: "https://www.datatoinsights.ai/blog/beyond-data-driven-why-modern-organizations-need-insight-driven-decision-making-2273d1",
    Art: ChartArt,
  },
  {
    tone: "cream", label: ["Connected", "commerce"], meta: "Retail case study",
    title: "How AI-powered insights help a multi-channel retailer optimize inventory",
    blurb: "Sharper forecasts, clearer stock, smarter allocation.",
    href: "https://www.datatoinsights.ai/blog",
    Art: StockArt,
  },
];

const drawIn = (on, delay, duration = 1) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: on ? { pathLength: 1, opacity: 1 } : {},
  transition: { pathLength: { delay, duration, ease }, opacity: { delay, duration: 0.01 } },
});
const popIn = (on, delay, origin) => ({
  initial: { scale: 0, opacity: 0 },
  animate: on ? { scale: 1, opacity: 1 } : {},
  transition: { delay, type: "spring", stiffness: 320, damping: 18 },
  style: { transformOrigin: origin },
});

/* Cloud AI: nodes wire up into one network around a hub */
function NetworkArt({ on }) {
  const hub = [300, 92];
  const nodes = [[200, 40], [372, 36], [236, 150], [364, 156], [160, 104], [268, 22]];
  return (
    <g stroke="currentColor" fill="none" strokeWidth="1.5">
      {nodes.map(([x, y], k) => (
        <motion.path key={k} d={`M${hub[0]} ${hub[1]} L${x} ${y}`} opacity=".5" {...drawIn(on, 0.2 + k * 0.08, 0.6)} />
      ))}
      <motion.path d="M160 104 L200 40 L268 22 L372 36 L364 156 L236 150 Z" strokeDasharray="3 5" opacity=".35" {...drawIn(on, 0.7, 1.4)} />
      {nodes.map(([x, y], k) => (
        <motion.circle key={k} cx={x} cy={y} r="6" fill="#111" {...popIn(on, 0.5 + k * 0.08, `${x}px ${y}px`)} />
      ))}
      <motion.circle cx={hub[0]} cy={hub[1]} r="26" fill="none" opacity=".4"
        animate={on ? { scale: [1, 1.6], opacity: [0.4, 0] } : {}} transition={{ delay: 1.2, duration: 1.8, repeat: Infinity }}
        style={{ transformOrigin: `${hub[0]}px ${hub[1]}px` }} />
      <motion.circle cx={hub[0]} cy={hub[1]} r="16" fill="currentColor" stroke="none" {...popIn(on, 0.1, `${hub[0]}px ${hub[1]}px`)} />
    </g>
  );
}

/* Insight driven: a noisy line settles into a clear rising trend */
function ChartArt({ on }) {
  return (
    <g stroke="currentColor" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {[40, 80, 120, 160].map((y) => <line key={y} x1="150" x2="390" y1={y} y2={y} opacity=".18" />)}
      <motion.path d="M150 140 L180 120 L200 150 L222 110 L244 136 L266 96 L290 118 L312 70 L336 88 L360 44 L388 30"
        opacity=".35" strokeDasharray="2 5" {...drawIn(on, 0.15, 1.2)} />
      <motion.path d="M150 150 C 220 140, 270 110, 300 86 S 360 40, 388 30" strokeWidth="3" {...drawIn(on, 0.5, 1.2)} />
      <motion.path d="M150 150 C 220 140, 270 110, 300 86 S 360 40, 388 30 L388 170 L150 170 Z" fill="currentColor" stroke="none"
        initial={{ opacity: 0 }} animate={on ? { opacity: 0.12 } : {}} transition={{ delay: 1.4, duration: 0.8 }} />
      <motion.circle cx="388" cy="30" r="6" fill="currentColor" stroke="none" {...popIn(on, 1.6, "388px 30px")} />
      <motion.circle cx="388" cy="30" r="6" fill="none" animate={on ? { scale: [1, 3], opacity: [0.7, 0] } : {}}
        transition={{ delay: 1.8, duration: 1.6, repeat: Infinity }} style={{ transformOrigin: "388px 30px" }} />
    </g>
  );
}

/* Connected commerce: stock stacks rebalance to the right levels */
function StockArt({ on }) {
  const cols = [[3, 5], [6, 4], [2, 4], [5, 5]];  // [before, after] box counts
  return (
    <g>
      <line x1="150" x2="392" y1="170" y2="170" stroke="currentColor" strokeWidth="1.5" opacity=".4" />
      {cols.map(([from, to], c) => (
        Array.from({ length: Math.max(from, to) }, (_, k) => {
          const x = 164 + c * 58, y = 170 - (k + 1) * 24;
          const shown = k < to;
          return (
            <motion.rect key={`${c}-${k}`} x={x} y={y + 2} width="40" height="20" rx="4"
              fill={k === to - 1 ? "#fa7315" : "currentColor"} fillOpacity={k === to - 1 ? 1 : 0.85}
              initial={{ opacity: 0, y: -30 }}
              animate={on ? { opacity: shown ? 1 : 0, y: 0 } : {}}
              transition={{ delay: 0.15 + c * 0.12 + k * 0.07, type: "spring", stiffness: 260, damping: 20 }} />
          );
        })
      ))}
    </g>
  );
}

function ReadCard({ post, i }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const px = useMotionValue(0.5), py = useMotionValue(0.5);
  const spring = { stiffness: 200, damping: 20 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-6, 6]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [5, -5]), spring);
  const sx = useTransform(px, (v) => `${v * 100}%`), sy = useTransform(py, (v) => `${v * 100}%`);
  const spot = useMotionTemplate`radial-gradient(360px circle at ${sx} ${sy}, rgba(250,115,21,.10), transparent 60%)`;

  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width); py.set((e.clientY - r.top) / r.height);
  };
  const leave = () => { px.set(0.5); py.set(0.5); };
  const { Art } = post;

  return (
    <motion.a ref={ref} href={post.href} target="_blank" rel="noreferrer" className={`read-card read-card--${post.tone}`}
      onPointerMove={move} onPointerLeave={leave} style={{ rotateX, rotateY }}
      initial={{ opacity: 0, y: 60 }} animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: i * 0.12, duration: 0.8, ease }}>
      <motion.div className="read-spot" style={{ background: spot }} />
      <div className="read-cover">
        <svg className="read-art" viewBox="140 8 262 172" preserveAspectRatio="xMaxYMin meet" aria-hidden="true"><Art on={inView} /></svg>
        <motion.strong className="read-label" initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3 + i * 0.12, duration: 0.6, ease }}>
          {post.label[0]}<br />{post.label[1]}
        </motion.strong>
      </div>
      <div className="read-body">
        <span className="read-meta">{post.meta}</span>
        <h3>{post.title}</h3>
        <p>{post.blurb}</p>
        <span className="read-go">Read article <span className="read-arrow" aria-hidden="true">↗</span></span>
      </div>
    </motion.a>
  );
}

export default function Reads() {
  return (
    <section className="section reads" id="resources">
      <div className="wrap">
        <div className="reads-head">
          <div>
            <h2 className="h2"><SplitWords words={["Smarter", "reads", "for"]} /><br /><SplitWords words={["data", "&", "AI", "teams."]} /></h2>
            <Reveal><p className="lead">Guides, playbooks and stories on building AI you can trust.</p></Reveal>
          </div>
          <Reveal>
            <a className="btn btn--ghost" href="https://www.datatoinsights.ai/blog">All articles <span className="arr">→</span></a>
          </Reveal>
        </div>
        <div className="reads-grid">
          {POSTS.map((p, i) => <ReadCard key={p.title} post={p} i={i} />)}
        </div>
      </div>
    </section>
  );
}
