/* eslint-disable */
// Ported from the original site's script.js: pixel-art scroll-pinned showcase (Industries).
export function initShowcase(kind = "industries") {
  const cleanups = [];
  const AUTOPLAY = false;
  const AUTO_SECONDS = 5;
  const SCROLL_PER_STEP = 60;
  const SMOOTHING = 14;
  const SNAP = true;
  const JUMP_SECONDS = 1;
  const TWINKLE = 0.7;
  const WINDOW_SPEED = 1.6;
  const DETAIL = 1.5;
  const COLS = Math.round(64 * DETAIL);
  const ROWS = Math.round(36 * DETAIL);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (v) => v * v * (3 - 2 * v);
  const lerp = (a, b, k) => a + (b - a) * k;

  /* Shared synchronous grid buffer & pixel drawing helpers */
  let G;
  const F = (v) => Math.round(v * DETAIL);
  const set = (x, y, c) => { if (x >= 0 && x < COLS && y >= 0 && y < ROWS) G[y * COLS + x] = c; };
  const block = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) set(x, y, c); };
  const fill = (x, y, w, h, c) => block(F(x), F(y), F(x + w), F(y + h), c);
  const box = (x, y, w, h, c) => { fill(x, y, w, h, 0); block(F(x) + 1, F(y) + 1, F(x + w) - 1, F(y + h) - 1, c); };
  const line = (x1, y1, x2, y2, c, thick = 1) => {
    const ax = x1 * DETAIL, ay = y1 * DETAIL, bx = x2 * DETAIL, by = y2 * DETAIL;
    const n = Math.max(Math.ceil(Math.abs(bx - ax)), Math.ceil(Math.abs(by - ay)), 1);
    for (let i = 0; i <= n; i++) for (let j = 0; j < thick; j++)
      set(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n) + j, c);
  };
  const disc = (cx, cy, r, c) => {
    const x0 = Math.round(cx * DETAIL), y0 = Math.round(cy * DETAIL), R = F(r);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R + R * 0.6) set(x0 + x, y0 + y, c);
  };
  const ground = () => { fill(0, 31, COLS, 1, 0); fill(0, 32, COLS, 3, 1); };
  function lamp(t, x, y, w, h, seed) {
    const step = Math.floor(t * WINDOW_SPEED + (seed * 0.37) % 1);
    const noise = Math.abs(Math.sin(seed * 12.9898 + step * 78.233) * 43758.5453) % 1;
    if (noise < 0.72) fill(x, y, w, h, 0);
  }
  function cloud(t, x, y, speed = 1) {
    const cx = (x + t * speed) % 76 - 8;
    fill(cx + 2, y, 5, 1, 1); fill(cx, y + 1, 10, 2, 1);
  }
  function roll(d) {
    d.a = Math.random() < d.density ? (Math.random() < 0.05 ? 0.32 : 0.07 + Math.random() * 0.08) : 0;
    return d;
  }

  const BODY = ["..kkk..", ".k111k.", ".k111k.", "..kkk..", ".k333k.", "k33333k", "k33333k", "k.333.k", ".k333k.", "..kkk.."];
  const STAND = ["..k.k..", "..k.k..", ".kk.kk."];
  const STEP = ["..k.k..", ".k...k.", "kk...kk"];
  const HATS = {
    helmet: ["..333..", ".33333.", "kkkkkkk"],
    nurse: [".kkkkk.", ".k131k.", ".k333k."],
    cap: ["..kkk..", ".kkkkk.", ".k111kk"],
    hair: [".kkkkk.", "kkkkkkk", "kk111kk"],
  };
  const PROPS = {
    case: [5, 8, ["kkkk", "k22k", "kkkk"]],
    bag: [5, 8, [".kk.", "k33k", "k33k", "kkkk"]],
    box: [3, 5, ["kkkkk", "k222k", "k222k", "kkkkk"]],
    clip: [4, 5, ["kkkk", "k11k", "k11k", "kkkk"]],
    tool: [6, 6, [".k.k", ".kkk", "..k.", "..k.", "..k."]],
  };

  function person(t, x, { hat = "hair", prop, walk = 0, speed = 0.5, flip = false } = {}) {
    const offset = walk ? (1 - Math.cos(t * speed * 2)) / 2 * walk : 0;
    const legs = walk && Math.floor(t * 5) % 2 ? STEP : STAND;
    const rows = [...BODY, ...legs];
    HATS[hat].forEach((r, i) => { rows[i] = r; });
    const left = F(x + offset), top = F(31) - rows.length;
    const paint = (art, dx, dy, halo) => art.forEach((r, j) => [...r].forEach((ch, i) => {
      if (ch === ".") return;
      const gx = left + (flip ? 6 - (dx + i) : dx + i), gy = top + dy + j;
      if (halo) {
        for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (gy + v < F(31)) set(gx + u, gy + v, -1);
      } else set(gx, gy, ch === "k" ? 0 : +ch);
    }));
    const item = prop && PROPS[prop];
    paint(rows, 0, 0, true); if (item) paint(item[2], item[0], item[1], true);
    paint(rows, 0, 0); if (item) paint(item[2], item[0], item[1]);
  }

  const rgbOf = (hex) => { const v = parseInt(hex.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const toRgb = (a) => "rgb(" + a.map(Math.round).join(",") + ")";
  const mix = (base, hex, amount) => toRgb(rgbOf(hex).map((c, i) => lerp(base[i], c, amount)));
  const getPalette = (s) => (document.documentElement.dataset.theme === "dark" ? s.darkPalette : s.lightPalette);

  const IND_SCENES = [
    { name: "Construction", color: "#6a45e0",
      lead: "Keep plans, paperwork and site updates in one place, so crews build from the latest version.",
      points: ["Find answers in drawings and specs", "Track approvals before work starts", "Turn site notes into daily reports"],
      draw(t) {
        ground();
        cloud(t, 52, 8);
        box(9, 4, 5, 27, 2);
        for (let y = 7; y < 29; y += 4) line(10, y, 12, y + 2, 0);
        box(4, 3, 44, 3, 3); fill(4, 6, 5, 3, 0);
        const drop = 15 + Math.round(Math.sin(t * 1.4) * 4);
        line(25, 6, 25, drop, 0); box(22, drop, 7, 4, 3);
        box(32, 15, 27, 17, 2);
        for (let y = 18; y < 28; y += 5) for (let x = 35; x < 56; x += 6) lamp(t, x, y, 3, 2, x * 7 + y);
        person(t, 16, { hat: "helmet", prop: "tool", walk: 6 });
        person(t, 58, { hat: "helmet", prop: "clip", flip: true });
      } },
    /* Hidden for now: Healthcare
    { name: "Healthcare", color: "#d63f86",
      lead: "Give staff more time with patients by handling the forms and follow-ups around each visit.",
      points: ["Prepare intake paperwork", "Send referrals to the right team", "Summarise records before appointments"],
      draw(t) {
        ground();
        cloud(t, 50, 5, 0.8);
        box(8, 13, 17, 19, 1); box(39, 13, 17, 19, 1); box(23, 6, 18, 26, 2);
        for (let y = 16; y < 28; y += 5) for (const x of [11, 17, 43, 49]) lamp(t, x, y, 3, 3, x * 7 + y);
        for (let y = 16; y < 24; y += 5) for (const x of [26, 31, 36]) lamp(t, x, y, 2, 3, x * 7 + y);
        const c = Math.sin(t * 4) > 0 ? 0 : 3;
        fill(31, 8, 2, 6, c); fill(29, 10, 6, 2, c);
        box(28, 25, 8, 7, 3);
        person(t, 1, { hat: "nurse", prop: "clip" });
        const van = 56 + (t * 3) % 14;
        box(van, 26, 8, 4, 1); fill(van + 3, 27, 2, 2, 3);
        fill(van + 1, 30, 2, 1, 0); fill(van + 5, 30, 2, 1, 0);
        person(t, 18, { hat: "nurse", walk: 6, speed: 0.35 });
      } },
    */
    { name: "Finance", color: "#3b98d4",
      lead: "Close the books faster, with every figure linked back to where it came from.",
      points: ["Match transactions every day", "Explain changes in the numbers", "Draft the monthly report"],
      draw(t) {
        ground();
        cloud(t, 48, 3);
        for (let r = 0; r < 8; r++) fill(30 - r * 3, 4 + r, 4 + r * 6, 1, 2);
        disc(31.5, 8, 2, Math.sin(t * 3) > 0.5 ? 3 : 1);
        fill(7, 12, 50, 2, 0);
        for (let x = 11; x < 52; x += 9) { fill(x, 14, 5, 13, 1); fill(x + 1, 14, 1, 13, 2); }
        fill(9, 27, 46, 1, 0); fill(8, 28, 48, 2, 2); fill(6, 30, 52, 1, 0);
        [[12, 0], [30, 2.1], [48, 4.2]].forEach(([x, phase]) =>
          fill(x + 1, 19 + Math.sin(t * 1.5 + phase) * 6, 2, 2, 0));
        person(t, 1, { prop: "case", walk: 4 });
        person(t, 58, { prop: "case", flip: true });
      } },
    /* Hidden for now: Legal
    { name: "Legal", color: "#8cc63f",
      lead: "Review contracts against your own rules and see each suggested change with a reason.",
      points: ["Compare clauses with your standards", "Flag risky terms before signing", "Answer policy questions with sources"],
      draw(t) {
        ground();
        cloud(t, 62, 1, 0.7);
        for (let r = 0; r < 4; r++) fill(25 - r * 4, 27 + r, 14 + r * 8, 1, 3);
        fill(31, 5, 2, 22, 0); disc(31.5, 4, 2, 3);
        const tilt = Math.sin(t * 1.3) * 3;
        line(11, 8 + tilt, 52, 8 - tilt, 3, 3);
        for (const [x, y] of [[11, 9 + tilt], [52, 9 - tilt]]) {
          const b = Math.round(y);
          line(x, b, x - 7, b + 10, 0); line(x, b, x + 7, b + 10, 0);
          fill(x - 8, b + 11, 17, 1, 0); fill(x - 7, b + 12, 15, 1, 2); fill(x - 5, b + 13, 11, 1, 1);
        }
        person(t, 21, { prop: "case" });
        person(t, 38, { prop: "clip", flip: true });
      } },
    */
    { name: "Manufacturing", color: "#5b4bd0",
      lead: "Ask questions about quality, repairs and supply, and get answers from your own factory records.",
      points: ["Trace faults through repair logs", "Draft requests to suppliers", "Watch for changes in quality"],
      draw(t) {
        ground();
        for (let s = 0; s < 3; s++) for (let i = 0; i < 12; i++) fill(10 + s * 15 + i, 11 + Math.floor(i * 0.75), 1, 19 - Math.floor(i * 0.75), 1);
        box(13, 5, 5, 15, 3); box(23, 8, 5, 12, 3);
        for (let i = 0; i < 3; i++) {
          const k = (t * 0.6 + i / 3) % 1;
          disc(16 + k * 7, 4 - k * 3, 1, 1); disc(26 + k * 7, 7 - k * 5, 1, 1);
        }
        box(9, 19, 47, 13, 2); fill(10, 28, 45, 1, 0);
        for (let i = 0; i < 6; i++) fill(12 + ((i * 7 + Math.floor(t * 5)) % 40), 24, 3, 4, 3);
        box(46, 22, 8, 10, 0);
        person(t, 1, { hat: "helmet", prop: "clip" });
        person(t, 55, { hat: "helmet", prop: "tool", walk: 4 });
      } },
    { name: "Logistics", color: "#4aa8d8",
      lead: "Spot late shipments early and keep customers informed before they need to call.",
      points: ["Sort delivery problems", "Answer order status questions", "Replan routes around delays"],
      draw(t) {
        ground();
        cloud(t, 6, 2, 2); cloud(t, 54, 5, 3);
        const b = Math.sin(t * 9) > 0.6 ? 1 : 0;
        box(7, 8 + b, 36, 19, 1);
        for (let i = 0; i < 9; i++) fill(43, 14 + i + b, Math.min(8 + i, 13), 1, 2);
        fill(45, 16 + b, 6, 4, 1); fill(43, 23 + b, 14, 4, 2); fill(43, 23 + b, 14, 1, 0);
        for (const x of [14, 24, 49]) {
          disc(x, 27, 4, 0); disc(x, 27, 2, 1);
          const a = t * 5;
          line(x - Math.cos(a) * 2, 27 - Math.sin(a) * 2, x + Math.cos(a) * 2, 27 + Math.sin(a) * 2, 0);
        }
        for (let x = -(Math.floor(t * 10) % 8); x < COLS; x += 8) fill(x, 33, 4, 1, 3);
        person(t, 0, { hat: "cap", prop: "box" });
        person(t, 58, { hat: "cap", prop: "clip", flip: true });
      } },
    { name: "Retail", color: "#e0569a",
      lead: "Help shoppers and staff with answers that match your products and your store rules.",
      points: ["Handle returns by your policy", "Write product descriptions", "Warn before items run out"],
      draw(t) {
        ground();
        cloud(t, 60, 1);
        box(11, 13, 42, 19, 1);
        box(10, 5, 44, 6, 3);
        for (let x = 14; x < 50; x += 5) fill(x, 7, 2, 2, Math.floor(t * 3 + x) % 3 ? 1 : 0);
        for (let i = 0; i < 11; i++) { fill(10 + i * 4, 11, 4, 3, i % 2 ? 1 : 3); fill(11 + i * 4, 14, 2, 1, i % 2 ? 1 : 3); }
        box(14, 18, 17, 11, 1); fill(17, 24, 4, 4, 3); fill(23, 22, 5, 6, 2);
        box(35, 18, 9, 14, 3); fill(37, 25, 1, 1, 0);
        box(46, 18, 5, 9, 2);
        person(t, 1, { prop: "bag", walk: 6 });
        person(t, 55, { prop: "bag", walk: 3, speed: 0.35, flip: true });
      } },
    /* Hidden for now: Energy
    { name: "Energy", color: "#72b530",
      lead: "Plan field work and share clear updates using the data your operations already collect.",
      points: ["Prepare compliance documents", "Schedule crews from work orders", "Update customers during outages"],
      draw(t) {
        ground();
        cloud(t, 8, 6, 1.4); cloud(t, 52, 3);
        box(5, 24, 12, 8, 1); for (let r = 0; r < 4; r++) fill(10 - r * 2, 20 + r, 2 + r * 4, 1, 3);
        fill(9, 27, 3, 5, 0);
        for (const [x, y, len, speed] of [[30, 11, 10, 1.6], [50, 18, 7, 2.3]]) {
          fill(x, y, 2, 31 - y, 2);
          for (let i = 0; i < 3; i++) {
            const a = t * speed + i * Math.PI * 2 / 3;
            line(x + 0.5, y, x + 0.5 + Math.cos(a) * len, y + Math.sin(a) * len, 3);
          }
          fill(x - 1, y - 1, 4, 3, 0);
        }
        person(t, 19, { hat: "helmet", prop: "tool", walk: 5 });
        person(t, 39, { hat: "helmet", prop: "clip" });
      } },
    */
  ];

  const STACK_SCENES = [
    { name: "Understanding Layer", color: "#fa7315",
      lead: "Where it all begins. AI deeply analyzes your datasets to detect structure, meaning, and relationships — creating a unified understanding across sources.",
      points: ["Detects tables, schemas and keys automatically", "Maps relationships across scattered sources", "Builds a single catalog of your business data"],
      draw(t) {
        ground();
        for (let col = 0; col < 3; col++) {
          const bx = 9 + col * 17;
          box(bx, 7, 13, 18, 1);
          fill(bx + 1, 8, 11, 3, col === 1 ? 3 : 2);
          for (let r = 0; r < 3; r++) fill(bx + 2, 13 + r * 4, 9, 2, (Math.floor(t * 2.4) + col + r) % 4 === 0 ? 3 : 0);
        }
        const beamY = 10 + Math.round((Math.sin(t * 2.2) * 0.5 + 0.5) * 12);
        line(7, beamY, 56, beamY, 3, 2);
        disc(31, 4, 2, Math.sin(t * 4) > 0 ? 3 : 2);
        line(15, 7, 31, 5, 0); line(31, 7, 31, 5, 0); line(48, 7, 31, 5, 0);
        person(t, 3, { prop: "clip", walk: 4 });
        person(t, 56, { prop: "case", flip: true });
      } },
    { name: "Semantic Layer", color: "#6a45e0",
      lead: "Transforms raw data into context-aware knowledge. Every column, metric, and relationship is semantically mapped, making it ready for natural-language querying and intelligent reasoning.",
      points: ["Translates raw columns into plain business terms", "Locks in consistent metric definitions company-wide", "Grounds natural-language questions in verified logic"],
      draw(t) {
        ground();
        const nodes = [[14, 10], [49, 10], [12, 22], [51, 22]];
        nodes.forEach(([nx, ny], idx) => {
          line(32, 15, nx, ny, 0);
          const p = (t * 0.9 + idx * 0.25) % 1;
          disc(lerp(nx, 32, p), lerp(ny, 15, p), 1, 3);
          box(nx - 5, ny - 3, 10, 6, idx % 2 ? 2 : 1);
          fill(nx - 3, ny - 1, 6, 2, 3);
        });
        box(24, 9, 16, 12, 2);
        fill(26, 11, 12, 2, 0);
        disc(32, 17, 3, Math.sin(t * 3.5) > 0 ? 3 : 1);
        person(t, 20, { prop: "clip", walk: 3 });
        person(t, 41, { flip: true });
      } },
    { name: "Integration Layer", color: "#3b98d4",
      lead: "Seamlessly connect to databases, warehouses, APIs, or files. This layer normalizes and synchronizes data pipelines so insights stay consistent across your ecosystem.",
      points: ["Connects warehouses, APIs and spreadsheets in minutes", "Normalizes schemas without brittle manual ETL", "Keeps pipelines synchronized and always fresh"],
      draw(t) {
        ground();
        for (let r = 0; r < 3; r++) {
          box(6, 5 + r * 8, 12, 6, r === 1 ? 2 : 1);
          line(18, 8 + r * 8, 28, 15, 0);
        }
        fill(27, 13, 16, 4, 2);
        box(28, 12, 14, 7, 3);
        line(42, 15, 51, 15, 0, 2);
        for (let i = 0; i < 4; i++) {
          const p = (t * 0.8 + i * 0.25) % 1;
          fill(19 + Math.round(p * 30), 14, 2, 2, 3);
        }
        box(49, 7, 10, 20, 2);
        for (let y = 10; y < 24; y += 4) fill(51, y, 6, 2, (Math.floor(t * 4) + y) % 3 ? 3 : 1);
        person(t, 22, { hat: "helmet", prop: "tool", walk: 5 });
        person(t, 44, { prop: "box", flip: true });
      } },
    { name: "Agentic Understanding Layer", color: "#78b91e",
      lead: "Your autonomous data co-pilot. Agentic intelligence interprets intent, orchestrates tasks, and adapts to your workflows — ensuring dynamic, contextual decision-making.",
      points: ["Interprets intent and decomposes complex questions", "Orchestrates SQL, charts and alerts automatically", "Adapts continuously to how your teams work"],
      draw(t) {
        ground();
        line(32, 4, 32, 8, 0);
        disc(32, 3, 2, Math.sin(t * 5) > 0 ? 3 : 1);
        box(23, 8, 18, 13, 2);
        fill(26, 12, 4, 3, 0); fill(34, 12, 4, 3, 0);
        const blink = Math.sin(t * 4) > 0.85 ? 0 : 3;
        fill(27, 13, 2, 2, blink); fill(35, 13, 2, 2, blink);
        for (let b = 0; b < 4; b++) fill(25 + b * 4, 17, 2, 2, Math.floor(t * 5 + b) % 2 ? 3 : 1);
        box(27, 21, 10, 10, 1);
        const bob = Math.round(Math.sin(t * 2.5) * 2);
        box(7, 10 + bob, 11, 8, 3); fill(9, 13 + bob, 7, 1, 0); fill(9, 15 + bob, 5, 1, 0);
        box(46, 10 - bob, 11, 8, 3); fill(48, 13 - bob, 7, 1, 0); fill(48, 15 - bob, 5, 1, 0);
        line(18, 14 + bob, 23, 14, 0); line(41, 14, 46, 14 - bob, 0);
        person(t, 14, { prop: "clip", walk: 5 });
        person(t, 50, { prop: "case", flip: true });
      } },
  ];

  function createPixelShowcase({ sectionId, prefix, scenes }) {
    const section = document.getElementById(sectionId);
    const canvas = document.getElementById(`${prefix}-fx`);
    const stageEl = document.getElementById(`${prefix}-stage`);
    const titleEl = document.getElementById(`${prefix}-title`);
    const leadEl = document.getElementById(`${prefix}-lead`);
    const listEl = document.getElementById(`${prefix}-list`);
    const countEl = document.getElementById(`${prefix}-count`);
    const tabsEl = document.getElementById(`${prefix}-tabs`);
    const barEl = document.getElementById(`${prefix}-bar`);
    const moreEl = section?.querySelector(".ps-more");
    if (!section || !canvas || !stageEl || !tabsEl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const N = scenes.length;
    let stopped = false, raf = 0;
    scenes.forEach((s) => {
      s.lightPalette = ["#111111", mix([250, 250, 250], s.color, 0.38), mix([250, 250, 250], s.color, 0.6), mix([250, 250, 250], s.color, 0.88)];
      s.darkPalette = ["#f1f5f9", mix([7, 10, 15], s.color, 0.35), mix([7, 10, 15], s.color, 0.6), mix([7, 10, 15], s.color, 0.9)];
    });

    let W, H, cell, ox, oy, dust = [];
    let shown = 0, jump = null, pair = null, rest = null;
    let textIndex = -1, lastNow = 0, autoLast = 0, onScreen = true;

    function cellsOf(i, t) {
      G = new Array(COLS * ROWS).fill(-1);
      scenes[i].draw(t);
      const out = [];
      for (let k = 0; k < G.length; k++) if (G[k] >= 0)
        out.push({ x: ox + (k % COLS) * cell, y: oy + Math.floor(k / COLS) * cell, c: G[k] });
      return out;
    }

    function makePair(a, b) {
      const get = (i) => (rest && rest.i === i ? rest.cells : cellsOf(i, 0));
      const A = get(a), B = get(b).sort(() => Math.random() - 0.5);
      const n = Math.max(A.length, B.length);
      const squares = Array.from({ length: n }, (_, k) => ({
        a: A[k % A.length], b: B[k % B.length],
        fadeA: k >= A.length, fadeB: k >= B.length,
        sx: Math.random() * W, sy: Math.random() * H,
        delay: Math.random(),
      }));
      return { a, b, squares };
    }

    function setText(i) {
      if (i === textIndex) return;
      textIndex = i;
      const s = scenes[i];
      section.style.setProperty("--ps-accent", s.color);
      titleEl.textContent = s.name;
      leadEl.textContent = s.lead;
      listEl.replaceChildren(...s.points.map((text) => Object.assign(document.createElement("li"), { textContent: text })));
      [titleEl, leadEl, ...listEl.children, ...(moreEl ? [moreEl] : [])].forEach((el, k) => {
        el.classList.remove("ps-in"); void el.offsetWidth;
        el.style.animationDelay = k * 0.04 + "s"; el.classList.add("ps-in");
      });
      countEl.textContent = String(i + 1).padStart(2, "0") + " / " + String(N).padStart(2, "0");
      [...tabsEl.children].forEach((b, k) => b.setAttribute("aria-current", String(k === i)));
      const tab = tabsEl.children[i];
      tabsEl.scrollTo({ left: tab.offsetLeft - tabsEl.clientWidth / 2, behavior: "smooth" });
    }

    function scrollPosition() {
      const r = section.getBoundingClientRect();
      return clamp(-r.top / (r.height - canvas.clientHeight)) * (N - 1);
    }
    function pageY(i) {
      return section.getBoundingClientRect().top + scrollY + (section.offsetHeight - canvas.clientHeight) * i / (N - 1);
    }
    function smoothScrollTo(y, instant) {
      if (window.__lenis) {
        window.__lenis.scrollTo(y, instant ? { immediate: true } : { duration: 0.7 });
      } else {
        window.scrollTo({ top: y, behavior: instant ? "instant" : "smooth" });
      }
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cr = canvas.getBoundingClientRect();
      const sr = stageEl.getBoundingClientRect();
      cell = Math.max(2.5, Math.floor(2 * Math.min(sr.width / COLS, sr.height / ROWS)) / 2);
      ox = (sr.left - cr.left) + (sr.width - COLS * cell) / 2;
      oy = (sr.top - cr.top) + (sr.height - ROWS * cell) / 2;
      dust = [];
      for (let y = (oy % cell) - cell; y < H; y += cell) for (let x = (ox % cell) - cell; x < W; x += cell) {
        const density = Math.pow(clamp(x / W), 3) * 0.75 + 0.02;
        dust.push(roll({ x, y, density }));
      }
      pair = rest = null;
    }

    function frame(now) {
      if (stopped) return; raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
      if (!onScreen) return;

      if (AUTOPLAY && now - autoLast > AUTO_SECONDS * 1000) {
        if (autoLast) goTo((Math.round(shown) + 1) % N);
        autoLast = now;
      }

      let a, b, k;
      if (jump) {
        jump.k = reduceMotion ? 1 : Math.min(1, jump.k + dt / JUMP_SECONDS);
        a = jump.a; b = jump.b; k = jump.k;
        shown = k < 0.5 ? a : b;
        if (k === 1) { shown = b; jump = null; }
      } else {
        if (!AUTOPLAY) {
          const target = reduceMotion ? Math.round(scrollPosition()) : scrollPosition();
          shown = reduceMotion ? target : lerp(shown, target, 1 - Math.exp(-dt * SMOOTHING));
          if (Math.abs(target - shown) < 0.002) shown = target;
        }
        a = Math.min(N - 2, Math.floor(shown)); b = a + 1; k = shown - a;
      }
      k = clamp((k - 0.03) / 0.94);
      setText(k < 0.5 ? a : b);
      barEl.style.width = ((shown + 1) / N) * 100 + "%";

      const size = cell - Math.max(0.8, cell * 0.12);
      const A = scenes[a], B = scenes[b];
      const palA = getPalette(A), palB = getPalette(B);
      ctx.clearRect(0, 0, W, H);
      const ca = rgbOf(A.color), cb = rgbOf(B.color);
      ctx.fillStyle = toRgb(ca.map((c, i) => lerp(c, cb[i], k)));
      for (const d of dust) {
        if (!reduceMotion && Math.random() < TWINKLE * dt) roll(d);
        if (!d.a) continue;
        ctx.globalAlpha = d.a;
        ctx.fillRect(d.x, d.y, size, size);
      }

      const draw = (x, y, color, alpha) => {
        ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fillRect(x, y, size, size);
      };

      if (k === 0 || k === 1) {
        const i = k === 0 ? a : b;
        if (!rest || rest.i !== i) rest = { i, since: now };
        rest.cells = cellsOf(i, reduceMotion ? 0 : (now - rest.since) / 1000);
        pair = null;
        const pal = getPalette(scenes[i]);
        for (const p of rest.cells) draw(p.x, p.y, pal[p.c], 1);
      } else {
        if (!pair || pair.a !== a || pair.b !== b) pair = makePair(a, b);
        rest = null;
        for (const q of pair.squares) {
          const m = clamp((k - q.delay * 0.18) / 0.82), e = ease(m), burst = Math.sin(Math.PI * m);
          const x = lerp(q.a.x, q.b.x, e) + (q.sx - (q.a.x + q.b.x) / 2) * burst;
          const y = lerp(q.a.y, q.b.y, e) + (q.sy - (q.a.y + q.b.y) / 2) * burst;
          const color = m < 0.5 ? palA[q.a.c] : palB[q.b.c];
          draw(x, y, color, lerp(q.fadeA ? 0 : 1, q.fadeB ? 0 : 1, e) * (1 - burst * 0.25) + (q.fadeA || q.fadeB ? burst * 0.5 : 0));
        }
      }
      ctx.globalAlpha = 1;
    }

    function goTo(i) {
      const here = Math.round(shown);
      if (!AUTOPLAY) smoothScrollTo(pageY(i), true);
      if (i !== here) { pair = null; jump = { a: here, b: i, k: 0 }; }
    }

    let lastY = scrollY, direction = 1, idle, touching = false;
    function settle() {
      if (AUTOPLAY || reduceMotion || touching || !SNAP) return;
      const sr = section.getBoundingClientRect();
      if (sr.top > 0 || sr.bottom < canvas.clientHeight) return;
      const pos = scrollPosition();
      if (pos <= 0 || pos >= N - 1 || Math.abs(pos - Math.round(pos)) < 0.01) return;
      const i = Math.floor(pos), f = pos - i;
      const next = direction > 0 ? (f > 0.05 ? i + 1 : i) : (f < 0.95 ? i : i + 1);
      smoothScrollTo(pageY(next), false);
    }
    function waitThenSettle() { clearTimeout(idle); idle = setTimeout(settle, 120); }
    const onScroll = () => {
      if (scrollY !== lastY) direction = Math.sign(scrollY - lastY);
      lastY = scrollY;
      waitThenSettle();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", () => { touching = true; }, { passive: true });
    window.addEventListener("touchend", () => { touching = false; waitThenSettle(); }, { passive: true });
    window.addEventListener("touchcancel", () => { touching = false; waitThenSettle(); }, { passive: true });

    scenes.forEach((s, i) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.textContent = s.name; btn.style.setProperty("--c", s.color);
      btn.onclick = () => goTo(i);
      tabsEl.appendChild(btn);
    });

    section.style.height = AUTOPLAY ? "100vh" : 100 + (N - 1) * SCROLL_PER_STEP + "vh";
    const io = new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; }); io.observe(section);
    window.addEventListener("resize", resize);
    cleanups.push(() => { stopped = true; cancelAnimationFrame(raf); io.disconnect(); clearTimeout(idle); window.removeEventListener("resize", resize); window.removeEventListener("scroll", onScroll); });
    resize();
    if (!AUTOPLAY) shown = scrollPosition();
    raf = requestAnimationFrame(frame);
  }

  if (kind === "industries") createPixelShowcase({ sectionId: "industries", prefix: "ind", scenes: IND_SCENES });
  else createPixelShowcase({ sectionId: "stack", prefix: "hs", scenes: STACK_SCENES });
  return () => cleanups.forEach((f) => f());
}