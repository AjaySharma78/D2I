/* eslint-disable */
// Ported verbatim from the original site's script.js (Unified Scroll Story, #s-story).
// Builds the Connect -> Prepare -> Clean -> Ask -> Act pinned scroll scene imperatively.
export function initStory(storySec) {
  const cleanups = [];
  const SVG_NS = "http://www.w3.org/2000/svg";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const h = (tag, attrs = {}, children = []) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (k === "style") el.style.cssText = v;
      else if (k === "class") el.className = v;
      else el.setAttribute(k, v);
    }
    for (const c of children) if (c != null) el.append(typeof c === "string" ? document.createTextNode(c) : c);
    return el;
  };
  const svgEl = (tag, attrs = {}, children = []) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    for (const c of children) el.appendChild(c);
    return el;
  };
  const svgIcon = (d, size = 18, stroke = "currentColor", sw = 1.8) =>
    svgEl("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, [
      svgEl("path", { d }),
    ]);

  const ICONS = {
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
    filter: "M3 5h18l-7 8v6l-4 2v-8z",
    doc: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5",
    chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    mail: "M3 6h18v12H3zM3 7l9 6 9-6",
    erp: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01",
    warn: "M12 4 2 20h20zM12 10v4M12 17h.01",
    table: "M3 5h18v14H3zM3 10h18M9 10v9",
    check: "M5 12l4 4 10-10",
    db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
    bars: "M4 20V10M10 20V4M16 20v-7M22 20H2",
    bolt: "M13 2 4 14h7l-1 8 9-12h-7z",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  };

  const smoothScrollTo = (y) => {
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 0.7 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  (() => {
    const outer = document.getElementById("ds-story-outer");
    const stage = document.getElementById("ds-story-stage");
    const tabsEl = document.getElementById("ds-story-tabs");
    const kickerEl = document.getElementById("ds-story-kicker");
    const titleEl = document.getElementById("ds-story-title");
    const pin = storySec.querySelector(".ds-pin");
    if (!outer || !stage || !tabsEl || !pin || !kickerEl || !titleEl) return;

    const PH = [
      ["01", "Connect", "var(--orange)", 0, 1, "Every table, mapped."],
      ["02", "Prepare", "var(--ds-teal)", 2, 3, "Every field, checked."],
      ["03", "Clean", "var(--ds-purple)", 4, 5, "Organized into numbers that matter."],
      ["04", "Ask", "var(--ds-amber)", 6, 6, "One question. A traced answer."],
      ["05", "Act", "var(--ds-pink)", 7, 8, "Then it acts."],
    ];
    const STATS = [
      "Connecting sources · Configure your own destination or DTI storage + transient buffer",
      "18 fields · 3 relations mapped",
      "Running 128 quality checks",
      "4 issues fixed · lineage kept",
      "Computing 4 metrics from clean fields",
      "Segmenting by region and customer",
      "Answered · traced to 3 sources",
      "Trigger fired · waiting for approval",
      "Done · 3 actions logged",
    ];
    const BUSY_STEPS = new Set([0, 2, 4, 5, 7]);

    let s = -1;
    let curPos = 0;
    let sc = 1;
    const go = (step) => {
      const r = storySec.getBoundingClientRect();
      const total = Math.max(1, r.height - pin.offsetHeight);
      const frac = step === 2 ? 2.2 : step + 0.5;
      const y = window.scrollY + r.top + total * frac / 9;
      smoothScrollTo(y);
      setStep(step, frac);
    };

    const phaseBtns = PH.map(([n, name, c, start]) => {
      const fillEl = h("span", { class: "ds-phase-fill" });
      const btn = h("button", { type: "button", role: "tab", class: "ds-phase", "aria-selected": "false", style: `--ph-c:${c}` }, [
        h("span", { class: "ds-phase-top" }, [h("em", { text: n }), h("span", { text: name })]),
        h("span", { class: "ds-phase-track" }, [fillEl]),
      ]);
      btn.addEventListener("click", () => go(start));
      tabsEl.appendChild(btn);
      return { btn, fillEl };
    });

    /* Top status + sample data badge aligned with section header */
    const statusWrap = h("div", { class: "ds-mono", style: "display:flex;align-items:center;gap:8px;font-size:12px;color:var(--ink-muted);" });
    const statusIcon = h("span");
    const statusText = h("span");
    statusWrap.append(statusIcon, statusText);
    const subbar = h("div", { class: "ds-subbar" }, [
      statusWrap,
      h("span", { class: "ds-lab", style: "border:1px solid var(--line);border-radius:999px;padding:4px 16px;", text: "Sample data" }),
    ]);
    outer.before(subbar);

    function createWireGroup(x1, y1, cx1, cy1, cx2, cy2, x2, y2, dur, delay, extraAttr = {}) {
      const d = `M${x1} ${y1} C${cx1} ${cy1} ${cx2} ${cy2} ${x2} ${y2}`;
      const wireCol = "color-mix(in srgb, var(--ink) 20%, transparent)";
      const portCol = "color-mix(in srgb, var(--ink) 28%, transparent)";
      return svgEl("g", extraAttr, [
        svgEl("path", { d, fill: "none", stroke: wireCol, "stroke-width": 1.25 }),
        svgEl("circle", { cx: x1, cy: y1, r: 3, fill: "var(--page)", stroke: portCol, "stroke-width": 1.2 }),
        svgEl("circle", { cx: x2, cy: y2, r: 3, fill: "var(--page)", stroke: portCol, "stroke-width": 1.2 }),
        svgEl("circle", { class: "ds-pkt", r: 2.8, fill: "var(--orange)" }, [
          svgEl("animateMotion", { path: d, dur: `${dur}s`, begin: `${delay}s`, repeatCount: "indefinite" }),
        ]),
      ]);
    }

    let virtW = 1100;
    const stepLayer = h("div", { class: "ds-ab", style: "left:0;top:0;width:100%;height:560px;pointer-events:none;" });
    const scanBeam = h("div", { class: "ds-ab ds-scan", style: "display:none;" });
    stepLayer.appendChild(scanBeam);

    /* Step 0: 6 Sources -> DataToInsights -> Destination Warehouse & Transient Storage -> Mapped Schemas */
    const SRC_ITEMS = [
      ["PostgreSQL", "/assets/integrations/postgresql.png", "postgres · orders"],
      ["Snowflake", "/assets/integrations/snowflake.png", "wh_prod · retail_sales"],
      ["Salesforce", "/assets/integrations/salesforce.png", "crm · accounts"],
      ["MS SQL Server", "/assets/integrations/ms-sql-server.png", "erp · shipments"],
      ["Excel", "/assets/integrations/excel.png", "skus_q4.xlsx"],
      ["CSV", "/assets/integrations/csv.png", "customers.csv"],
    ];
    const connSvg = svgEl("svg", { class: "ds-ab ds-mv", width: 1100, height: 560, viewBox: "0 0 1100 560", style: "left:0;top:0;z-index:1;pointer-events:none;", "aria-hidden": "true" }, []);
    const srcCards = SRC_ITEMS.map(([name, iconSrc, sub], i) => {
      const card = h("div", { class: "ds-ab ds-mv dti-node", style: `left:4px;top:${46 + i * 78}px;width:210px;height:50px;padding:5px 9px;display:flex;align-items:center;gap:8px;z-index:2;` }, [
        h("span", { style: "width:30px;height:30px;border:1px solid var(--line);border-radius:6px;background:var(--page);display:grid;place-items:center;flex:none;" }, [
          h("img", { src: iconSrc, alt: "", width: 16, height: 16, style: "object-fit:contain;" }),
        ]),
        h("span", { style: "flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;" }, [
          h("span", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;" }, [
            h("strong", { style: "font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;", text: name }),
            h("span", { class: "dti-badge", style: "background:color-mix(in srgb,#16a34a 14%,transparent);color:#15803d;", text: "Live" }),
          ]),
          h("span", { class: "ds-mono", style: "font-size:9.5px;color:var(--ink-faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;", text: sub }),
        ]),
      ]);
      stage.appendChild(card);
      return card;
    });
    const dtiHub = h("div", { class: "ds-ab ds-mv dti-node dti-node--focus", style: "left:314px;top:216px;width:148px;height:124px;padding:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;z-index:3;text-align:center;" }, [
      h("span", { style: "width:38px;height:38px;border:1px solid var(--line);border-radius:8px;background:var(--page);display:grid;place-items:center;" }, [
        h("img", { src: "/assets/logo-mark.svg", alt: "", width: 22, height: 22 }),
      ]),
      h("span", { style: "font-size:12px;font-weight:600;line-height:1.2;", text: "DataToInsights" }),
      h("span", { class: "ds-mono", style: "font-size:9.5px;color:var(--orange);", text: "Auto-mapping" }),
    ]);

    let destMode = "managed";
    const destBadge = h("span", { class: "dti-badge", style: "background:color-mix(in srgb,var(--orange) 14%,transparent);color:var(--orange);", text: "Managed" });
    const destRoute = h("div", { class: "ds-mono", style: "font-size:10px;color:var(--ink-faint);padding:5px 8px;border-radius:6px;background:var(--surface-soft);border:1px solid var(--line);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;", text: "-> dti_lakehouse.prod_gold" });
    const destHint = h("div", { style: "font-size:11px;line-height:1.35;color:var(--ink-muted);", text: "Use our managed warehouse or connect your own." });
    const btnManaged = h("button", { type: "button", style: "flex:1;padding:5px 8px;border-radius:999px;border:1px solid var(--orange);background:color-mix(in srgb,var(--orange) 14%,transparent);color:var(--ink);font-size:10.5px;font-weight:600;cursor:pointer;", text: "Use ours" });
    const btnOwn = h("button", { type: "button", style: "flex:1;padding:5px 8px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--ink-muted);font-size:10.5px;font-weight:500;cursor:pointer;", text: "Own warehouse" });

    function syncDestCard() {
      const own = destMode === "own";
      destBadge.textContent = own ? "BYO WH" : "Managed";
      destRoute.textContent = own ? "-> snowflake_prod.analytics" : "-> dti_lakehouse.prod_gold";
      destHint.textContent = own ? "Writes directly to your Trino, Snowflake, BigQuery, or Postgres." : "Zero-setup DataToInsights managed warehouse ready out of the box.";
      btnManaged.style.borderColor = own ? "var(--line)" : "var(--orange)";
      btnManaged.style.background = own ? "transparent" : "color-mix(in srgb,var(--orange) 14%,transparent)";
      btnManaged.style.color = own ? "var(--ink-muted)" : "var(--ink)";
      btnManaged.style.fontWeight = own ? "500" : "600";
      btnOwn.style.borderColor = own ? "var(--orange)" : "var(--line)";
      btnOwn.style.background = own ? "color-mix(in srgb,var(--orange) 14%,transparent)" : "transparent";
      btnOwn.style.color = own ? "var(--ink)" : "var(--ink-muted)";
      btnOwn.style.fontWeight = own ? "600" : "500";
    }
    btnManaged.addEventListener("click", () => { destMode = "managed"; syncDestCard(); });
    btnOwn.addEventListener("click", () => { destMode = "own"; syncDestCard(); });

    const destCard = h("div", { class: "ds-ab ds-mv dti-node", style: "left:522px;top:76px;width:258px;height:184px;padding:14px 15px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;z-index:3;" }, [
      h("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;" }, [
        h("span", { class: "ds-lab", style: "color:var(--ink-faint);font-size:10px;", text: "Destination" }),
        destBadge,
      ]),
      h("div", { style: "font-size:13.5px;font-weight:600;color:var(--ink);line-height:1.2;", text: "Destination Warehouse" }),
      destHint,
      h("div", { style: "display:flex;gap:6px;" }, [btnManaged, btnOwn]),
      destRoute,
    ]);

    const transCard = h("div", { class: "ds-ab ds-mv dti-node", style: "left:522px;top:292px;width:258px;height:168px;padding:14px 15px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;z-index:3;" }, [
      h("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:6px;" }, [
        h("span", { class: "ds-lab", style: "color:var(--ink-faint);font-size:10px;", text: "Transient Storage" }),
        h("span", { class: "dti-badge", style: "background:var(--surface-soft);color:var(--ink-muted);border:1px solid var(--line);", text: "Ephemeral" }),
      ]),
      h("div", { style: "font-size:13.5px;font-weight:600;color:var(--ink);line-height:1.2;", text: "Transient Data Buffer" }),
      h("div", { style: "font-size:11px;line-height:1.4;color:var(--ink-muted);", text: "Encrypted temporary staging holds raw syncs during transforms, then auto-purges." }),
      h("div", { style: "display:flex;gap:6px;flex-wrap:wrap;" }, [
        h("span", { class: "ds-mono", style: "font-size:10px;padding:3px 8px;border-radius:999px;border:1px solid var(--line);background:var(--surface-soft);color:var(--ink-muted);", text: "Encrypted buffer" }),
        h("span", { class: "ds-mono", style: "font-size:10px;padding:3px 8px;border-radius:999px;border:1px solid var(--line);background:var(--surface-soft);color:var(--ink-muted);", text: "Auto-purge" }),
      ]),
    ]);
    stage.append(connSvg, dtiHub, destCard, transCard, stepLayer);

    /* ER links (matching app blue connectors & cardinality tags) */
    const LK = [
      ["M280 109 C350 109 350 135 420 135", 280, 109, 420, 135, 286, 102, 404, 128],
      ["M820 109 C730 109 730 161 640 161", 820, 109, 640, 161, 806, 102, 646, 154],
      ["M420 109 C340 109 360 375 280 375", 420, 109, 280, 375, 404, 102, 286, 368],
    ];
    const erSvg = svgEl("svg", { class: "ds-ab", width: 1100, height: 560, viewBox: "0 0 1100 560", style: "left:0;top:0;z-index:1;", "aria-hidden": "true" }, []);
    const linkEls = LK.map(([d, x1, y1, x2, y2, tx1, ty1, tx2, ty2]) => {
      const path = svgEl("path", { class: "ds-ln", d, fill: "none", stroke: "#3b82f6", "stroke-width": 1.8, "stroke-dasharray": 1200, "stroke-dashoffset": 1200, opacity: 0 });
      const c1 = svgEl("circle", { class: "ds-ln", cx: x1, cy: y1, r: 4, fill: "var(--surface)", stroke: "#3b82f6", "stroke-width": 1.6, opacity: 0 });
      const c2 = svgEl("circle", { class: "ds-ln", cx: x2, cy: y2, r: 4, fill: "#3b82f6", opacity: 0 });
      const t1 = Object.assign(svgEl("text", { class: "ds-ln", x: tx1, y: ty1, fill: "var(--ink-faint)", "font-family": "var(--font-body)", "font-size": 10, opacity: 0 }), { textContent: "1" });
      const t2 = Object.assign(svgEl("text", { class: "ds-ln", x: tx2, y: ty2, fill: "var(--ink-faint)", "font-family": "var(--font-body)", "font-size": 10, opacity: 0 }), { textContent: "N·100%" });
      erSvg.append(path, c1, c2, t1, t2);
      return { path, c1, c2, t1, t2, ends: [c1, c2, t1, t2] };
    });
    stepLayer.appendChild(erSvg);

    /* 4 morphing ER tables with authentic app card chrome (top accent bar + layer badge) */
    const TB = [
      { name: "customers", src: "CSV", p0: [774, 146, -4], p1: [60, 60], fields: [["customer_id", "PK"], ["name", ""], ["region", ""], ["segment", ""]] },
      { name: "orders", src: "Postgres", p0: [836, 86, 3], p1: [420, 60], fields: [["order_id", "PK"], ["customer_id", "FK"], ["sku_id", "FK"], ["qty", ""], ["unit_price", ""], ["order_date", ""]] },
      { name: "skus", src: "Excel", p0: [858, 194, -3], p1: [820, 60], fields: [["sku_id", "PK"], ["name", ""], ["supplier_id", "FK"], ["list_price", ""]] },
      { name: "shipments", src: "SQL Server", p0: [786, 282, 4], p1: [60, 300], fields: [["ship_id", "PK"], ["order_id", "FK"], ["ship_date", ""], ["carrier", ""]] },
    ];
    const FLAGGED = new Set(["orders.order_id", "orders.unit_price", "orders.order_date", "shipments.ship_date"]);
    const KEEP = new Set(["customers.region", "customers.segment", "orders.qty", "orders.unit_price", "orders.order_date", "skus.sku_id", "shipments.ship_date"]);
    const SKEL_W = ["72%", "48%", "60%", "40%", "66%", "52%"];

    const tableEls = TB.map((t, i) => {
      const wrap = h("div", { class: "ds-ab ds-mv dti-node", style: `width:220px;border-top:3px solid #475569;overflow:hidden;z-index:2;transition-delay:${(i * 0.06).toFixed(2)}s;` });
      const layerBadge = h("span", { class: "dti-badge dti-badge--src", text: "SOURCE" });
      wrap.appendChild(h("div", { class: "ds-mono", style: "height:38px;display:flex;align-items:center;gap:7px;padding:0 11px;font-size:11.5px;border-bottom:1px solid var(--line);background:var(--surface);" }, [
        layerBadge,
        h("strong", { style: "font-family:var(--font-body);font-size:12.5px;font-weight:600;", text: t.name }),
        h("span", { style: "margin-left:auto;color:var(--ink-faint);font-size:9.5px;", text: t.src }),
      ]));
      const fieldEls = t.fields.map(([name, k], j) => {
        const skel = h("span", { class: "ds-mv", style: `position:absolute;left:12px;top:9px;height:8px;width:${SKEL_W[(i + j) % SKEL_W.length]};border-radius:3px;background:var(--line);` });
        const label = h("span", { class: "ds-mono ds-mv", style: "font-size:11px;flex:1;", text: name });
        const badge = h("span", { class: "ds-mono ds-mv", style: `font-size:9px;padding:1px 5px;border-radius:4px;border:1px solid ${k === "PK" ? "#3b82f6" : "var(--orange)"};color:${k === "PK" ? "#3b82f6" : "var(--orange)"};`, text: k || "·" });
        const iconHolder = h("span", { class: "ds-mv", style: "width:14px;height:14px;display:grid;place-items:center;" });
        const row = h("div", { class: "ds-mv", style: "position:relative;overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 12px;border-bottom:1px solid var(--line);" }, [skel, label, badge, iconHolder]);
        wrap.appendChild(row);
        return { row, skel, label, badge, iconHolder, key: `${t.name}.${name}`, hasKey: Boolean(k) };
      });
      stage.appendChild(wrap);
      return { wrap, layerBadge, spec: t, fieldEls };
    });

    /* DQ popups + Quality Score Panel */
    const DQ = [
      ["Duplicate key", "214 rows share order_id", "Merged · kept latest", 420, 6, 220, "50% 100%"],
      ["Price outlier", "unit_price 1,000× list · 3 rows", "Set to list price", 660, 206, 270, "0% 50%"],
      ["Mixed date formats", "1,902 rows in MM/DD/YY", "Normalized to ISO 8601", 660, 260, 270, "0% 50%"],
      ["Missing ship_date", "38 rows are null", "Filled from shipment events", 300, 410, 250, "0% 50%"],
    ];
    const dqEls = DQ.map(([title, det, fix, x, y, w, org], i) => {
      const iconBox = h("span", { class: "ds-mv", style: "width:24px;height:24px;flex:none;border-radius:6px;display:grid;place-items:center;color:#ffffff;" });
      const titleEl = h("span", { style: "font-size:13px;font-weight:600;white-space:nowrap;" });
      const detEl = h("span", { class: "ds-mono", style: "font-size:10px;color:var(--ink-muted);white-space:nowrap;" });
      const el = h("div", { class: "ds-ab ds-mv ds-mc", style: `left:${x}px;top:${y}px;width:${w}px;transform-origin:${org};z-index:5;padding:9px 12px;display:flex;align-items:center;gap:10px;` }, [
        iconBox,
        h("span", { style: "display:flex;flex-direction:column;min-width:0;" }, [titleEl, detEl]),
      ]);
      stepLayer.appendChild(el);
      return { el, iconBox, titleEl, detEl, title, det, fix, i };
    });

    const qCircle = svgEl("circle", { class: "ds-ln", cx: 60, cy: 60, r: 50, fill: "none", stroke: "var(--ds-amber)", "stroke-width": 9, "stroke-linecap": "round", "stroke-dasharray": 315, "stroke-dashoffset": 91, transform: "rotate(-90 60 60)" });
    const qValEl = h("span", { class: "ds-mono", style: "font-size:34px;line-height:38px;", text: "71" });
    const qBadgeEl = h("span", { class: "ds-mv ds-mono", style: "align-self:flex-start;margin-top:4px;padding:4px 10px;border-radius:999px;font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;" });
    const qRows = [["Completeness", "94.1%"], ["Uniqueness", "214 dup"], ["Validity", "3 outliers"], ["Consistency", "2 formats"]].map(([n, v]) => {
      const valEl = h("span", { class: "ds-mono ds-mv", style: "font-size:11px;", text: v });
      return { raw: v, valEl, row: h("div", { style: "display:flex;justify-content:space-between;align-items:center;font-size:13px;" }, [h("span", { style: "color:var(--ink-muted);", text: n }), valEl]) };
    });
    const dqPanel = h("div", { class: "ds-ab ds-mv ds-mc", style: "left:690px;top:320px;width:370px;height:200px;padding:16px 18px;z-index:3;display:flex;gap:18px;align-items:center;" }, [
      h("div", { style: "position:relative;width:120px;height:120px;flex:none;" }, [
        svgEl("svg", { width: 120, height: 120, viewBox: "0 0 120 120", "aria-hidden": "true" }, [
          svgEl("circle", { cx: 60, cy: 60, r: 50, fill: "none", stroke: "var(--line)", "stroke-width": 9 }),
          qCircle,
        ]),
        h("div", { style: "position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;" }, [qValEl, h("span", { class: "ds-lab", style: "font-size:10px;", text: "Quality" })]),
      ]),
      h("div", { style: "flex:1;display:flex;flex-direction:column;gap:8px;" }, [...qRows.map((r) => r.row), qBadgeEl]),
    ]);
    stepLayer.appendChild(dqPanel);

    /* Clean & Ask phase: solid hairline threads + port dots + flowing packets -> KPIs, Segment charts & Ask answer */
    const feedSvg = svgEl("svg", { class: "ds-ab", width: 1100, height: 560, viewBox: "0 0 1100 560", style: "left:0;top:0;z-index:1;pointer-events:none;", "aria-hidden": "true" });
    let feedWires = [];
    stepLayer.appendChild(feedSvg);

    const MC = [
      ["TOTAL SALES", "$15.3M", "↗ 4.2%", true, "Sum of order revenue across regions", true],
      ["TURNAROUND", "3.4 days", "↗ +0.6d", false, "Avg shipping days across orders", true],
      ["ON-TIME SHIP", "93.1%", "− N/A", false, "Orders delivered by promised date", false],
      ["AVG ORDER VALUE", "$83", "↗ 5.1%", true, "Mean value per distinct order", true],
    ];
    const mCardEls = MC.map(([label, v, d, pos, sub, hasSpark], i) => {
      const sparkPath = pos
        ? "M2 20 C12 19,20 14,30 14 C38 14,44 9,52 9 C58 9,62 5,68 4"
        : "M2 8 C12 9,20 13,30 12 C40 11,48 16,58 17 L68 19";
      const sparkArea = sparkPath + " L68 23 L2 23 Z";
      const sparkCol = pos ? "#16a34a" : "var(--orange)";
      const gid = "kpiSpk" + i;
      const pinSvg = svgEl("svg", { width: 11, height: 11, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", "stroke-width": 1.4, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, [
        svgEl("path", { d: "M9.8 2.2 13.8 6.2 12 8l-1-.3-2.7 2.7.5 1.8-1.4 1.4-2.5-2.5L2 14l2.9-2.9-2.5-2.5L3.8 7.2l1.8.5L8.3 5l-.3-1Z" }),
      ]);
      const chevSvg = svgEl("svg", { width: 10, height: 10, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, [
        svgEl("path", { d: "m4 6 4 4 4-4" }),
      ]);
      const spkArea = hasSpark ? svgEl("path", { d: sparkArea, fill: `url(#${gid})`, style: `opacity:${0};transition:opacity .6s ease ${(0.25 + i * 0.12).toFixed(2)}s;` }) : null;
      const spkLine = hasSpark ? svgEl("path", { d: sparkPath, fill: "none", stroke: sparkCol, "stroke-width": 1.8, "stroke-linecap": "round", "stroke-dasharray": 96, "stroke-dashoffset": 96, style: `transition:stroke-dashoffset .85s cubic-bezier(.22,1,.36,1) ${(0.15 + i * 0.12).toFixed(2)}s;` }) : null;
      const el = h("div", { class: "ds-ab ds-mv dti-wgt", style: `left:${40 + i * 260}px;top:180px;width:240px;height:122px;z-index:3;display:flex;flex-direction:column;justify-content:space-between;padding:12px 14px;` }, [
        h("div", { class: "dti-wgt-head" }, [
          h("div", { style: "min-width:0;" }, [
            h("div", { class: "dti-wgt-kicker", text: label }),
            h("div", { class: "dti-wgt-sub", text: sub }),
          ]),
          h("span", { style: "flex:none;display:inline-flex;align-items:center;gap:4px;padding:3px 6px;border:1px solid var(--line);border-radius:6px;background:var(--page);color:var(--ink-muted);" }, [pinSvg, chevSvg]),
        ]),
        h("div", { style: "font-family:var(--font-display);font-size:24px;line-height:28px;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums;", text: v }),
        h("div", { style: "display:flex;align-items:flex-end;justify-content:space-between;gap:6px;" }, [
          h("div", { style: "display:inline-flex;align-items:center;gap:5px;min-width:0;" }, [
            hasSpark
              ? h("span", { class: `dti-delta-pill${pos ? "" : " dti-delta-pill--warn"}`, text: d })
              : h("span", { style: "padding:2px 7px;border:1px solid var(--line);border-radius:999px;font-size:9.5px;font-weight:600;color:var(--ink-muted);", text: d }),
            h("span", { style: "font-size:9.5px;color:var(--ink-faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;", text: hasSpark ? "vs last period" : "No comparison" }),
          ]),
          hasSpark
            ? svgEl("svg", { width: 68, height: 22, viewBox: "0 0 70 24", style: "flex:none;", "aria-hidden": "true" }, [
                svgEl("defs", {}, [
                  svgEl("linearGradient", { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, [
                    svgEl("stop", { offset: "0%", "stop-color": sparkCol, "stop-opacity": "0.22" }),
                    svgEl("stop", { offset: "100%", "stop-color": sparkCol, "stop-opacity": "0" }),
                  ]),
                ]),
                spkArea,
                spkLine,
              ])
            : null,
        ]),
      ]);
      stepLayer.appendChild(el);
      return { el, spkArea, spkLine };
    });

    /* Two App Dashboard Chart Cards: Horizontal Bar Chart (By Region) + Donut Chart (By Customer) */
    const regRowsData = [
      ["North", 4.1, "4.1M", "5.1 d"],
      ["South", 3.5, "3.5M", "3.0 d"],
      ["East", 3.1, "3.1M", "2.9 d"],
      ["West", 2.6, "2.6M", "3.2 d"],
      ["Online", 2.0, "2.0M", "2.4 d"],
    ];
    const regCard = h("div", { class: "ds-ab ds-mv dti-wgt", style: "left:40px;top:318px;width:500px;height:228px;padding:14px 16px 12px;z-index:3;display:flex;flex-direction:column;justify-content:space-between;" }, [
      h("div", { class: "dti-wgt-head" }, [
        h("div", { style: "min-width:0;" }, [
          h("div", { style: "font-size:12.5px;font-weight:600;color:var(--ink);", text: "Total Sales by Region" }),
          h("div", { class: "dti-wgt-sub", text: "Shows how revenue allocation breaks down across regions" }),
        ]),
        h("span", { style: "color:var(--ink-faint);font-size:12px;", text: "···" }),
      ]),
    ]);
    const regPlot = h("div", { style: "position:relative;flex:1;margin:8px 0 4px;padding:4px 0 18px;display:flex;flex-direction:column;justify-content:space-between;background-image:repeating-linear-gradient(90deg,transparent 0,transparent calc(25% - 1px),color-mix(in srgb,var(--line) 75%,transparent) calc(25% - 1px),color-mix(in srgb,var(--line) 75%,transparent) 25%);background-position:76px 0;background-size:calc(100% - 118px) 100%;background-repeat:no-repeat;" });
    const regRowEls = regRowsData.map(([name, val, v, t], j) => {
      const nameEl = h("span", { class: "ds-mv", style: "flex:0 0 68px;text-align:right;font-size:10.5px;color:var(--ink-muted);", text: name });
      const barEl = h("span", { class: "ds-mv", style: `display:block;height:18px;width:0;border-radius:0 4px 4px 0;transition-delay:${(j * 0.06).toFixed(2)}s;` });
      const valEl = h("span", { class: "ds-mv", style: "font-size:10px;font-weight:600;color:var(--ink);white-space:nowrap;", text: v });
      const timeEl = h("span", { class: "ds-mono ds-mv", style: "margin-left:auto;font-size:9.5px;color:var(--ink-faint);", text: t });
      const row = h("div", { class: "ds-mv", style: "display:flex;align-items:center;gap:8px;padding:1px 4px;border-radius:4px;" }, [
        nameEl,
        h("div", { style: "flex:1;display:flex;align-items:center;gap:6px;" }, [barEl, valEl]),
        timeEl,
      ]);
      regPlot.appendChild(row);
      return { row, nameEl, barEl, timeEl, pct: Math.round((val / 4.5) * 86) + "%", j };
    });
    regPlot.appendChild(h("div", { style: "position:absolute;left:76px;right:42px;bottom:0;display:flex;justify-content:space-between;font-size:9.5px;color:var(--ink-faint);border-top:1px solid var(--line);padding-top:3px;" }, [
      h("span", { text: "0" }), h("span", { text: "1.5M" }), h("span", { text: "3.0M" }), h("span", { text: "4.5M" }),
    ]));
    regCard.append(
      regPlot,
      h("div", { class: "dti-wgt-foot" }, [
        h("span", { html: "Total <b>15.3M</b>" }),
        h("span", { html: "Average <b>3.1M</b>" }),
        h("span", { html: "Top <b>North (27%)</b>" }),
      ])
    );

    const donutArcs = [
      ["#fa7315", "140 301.6", "0", 0.14],
      ["#8c2d04", "98 301.6", "-141.5", 0.3],
      ["#f8b664", "59 301.6", "-241", 0.46],
    ].map(([stroke, dash, off, dly]) => ({
      el: svgEl("circle", {
        cx: 70, cy: 70, r: 48, fill: "none", stroke, "stroke-width": 23,
        "stroke-dasharray": "0 301.6", "stroke-dashoffset": off,
        transform: "rotate(-90 70 70)",
        style: `transition:stroke-dasharray .65s cubic-bezier(.22,1,.36,1) ${dly}s;`,
      }),
      dash,
    }));
    const donutPctEls = [
      [112, 58, "47%", 0.36],
      [35, 102, "33%", 0.5],
      [42, 36, "20%", 0.62],
    ].map(([x, y, txt, dly]) =>
      Object.assign(svgEl("text", {
        x, y, "text-anchor": "middle", fill: "#ffffff", "font-size": 8.5, "font-weight": 700,
        style: `opacity:0;transition:opacity .35s ease ${dly}s;`,
      }), { textContent: txt })
    );
    const custBars = [];
    const custCard = h("div", { class: "ds-ab ds-mv dti-wgt", style: "left:560px;top:318px;width:500px;height:228px;padding:14px 16px 12px;z-index:3;display:flex;flex-direction:column;justify-content:space-between;" }, [
      h("div", { class: "dti-wgt-head" }, [
        h("div", { style: "min-width:0;" }, [
          h("div", { style: "font-size:12.5px;font-weight:600;color:var(--ink);", text: "Sales by Customer Segment" }),
          h("div", { class: "dti-wgt-sub", text: "Quickly visualizes distribution across Enterprise, Mid-market..." }),
        ]),
        h("span", { style: "color:var(--ink-faint);font-size:12px;", text: "···" }),
      ]),
      h("div", { style: "display:grid;grid-template-columns:138px 1fr;gap:16px;align-items:center;" }, [
        svgEl("svg", { width: 132, height: 132, viewBox: "0 0 140 140", style: "display:block;margin-inline:auto;" }, [
          ...donutArcs.map((a) => a.el),
          Object.assign(svgEl("text", { x: 70, y: 69, "text-anchor": "middle", fill: "var(--ink)", "font-size": 15, "font-weight": 700 }), { textContent: "$15.3M" }),
          Object.assign(svgEl("text", { x: 70, y: 83, "text-anchor": "middle", fill: "var(--ink-faint)", "font-size": 8.5 }), { textContent: "Total sales" }),
          ...donutPctEls,
        ]),
        h("div", { style: "display:grid;gap:10px;" }, [
          ["Enterprise", "$7.2M", "47%", "#fa7315"],
          ["Mid-market", "$5.0M", "33%", "#8c2d04"],
          ["Small business", "$3.1M", "20%", "#f8b664"],
        ].map(([k, val, pct, c], j) => {
          const fill = h("span", { style: `display:block;height:100%;width:0%;background:${c};border-radius:2px;transition:width .7s cubic-bezier(.22,1,.36,1) ${(0.2 + j * 0.1).toFixed(2)}s;` });
          custBars.push({ el: fill, pct });
          return h("div", {}, [
            h("div", { style: "display:flex;justify-content:space-between;font-size:11px;" }, [
              h("span", { style: "display:inline-flex;align-items:center;gap:6px;color:var(--ink-muted);" }, [
                h("i", { style: `width:8px;height:8px;border-radius:2px;background:${c};display:inline-block;` }),
                k,
              ]),
              h("span", { style: "display:inline-flex;gap:8px;font-variant-numeric:tabular-nums;" }, [h("span", { style: "color:var(--ink-faint);", text: val }), h("b", { text: pct })]),
            ]),
            h("div", { style: "margin-top:4px;height:3.5px;border-radius:2px;background:var(--line);overflow:hidden;" }, [fill]),
          ]);
        })),
      ]),
      h("div", { class: "dti-wgt-foot" }, [
        h("span", { html: "Total <b>$15.3M</b>" }),
        h("span", { html: "Categories <b>3</b>" }),
        h("span", { html: "Top <b>Enterprise (47%)</b>" }),
      ]),
    ]);
    stepLayer.append(regCard, custCard);
    const segEls = [
      { card: regCard, rowEls: regRowEls, g: 0 },
      { card: custCard, rowEls: [], g: 1 },
    ];

    /* Ask popup (step 6) */
    const askPopup = h("div", { class: "ds-ab ds-mv", style: "left:600px;top:172px;width:460px;z-index:6;display:flex;flex-direction:column;gap:10px;" }, [
      h("div", { style: "align-self:flex-end;background:color-mix(in srgb,var(--orange) 18%,var(--surface));border:1px solid color-mix(in srgb,var(--orange) 26%,transparent);padding:10px 14px;border-radius:12px 12px 4px 12px;font-size:14px;color:var(--ink);", text: "Why is turnaround slow in the North?" }),
      h("div", { class: "ds-mc dti-node--focus", style: "padding:16px 18px;display:flex;flex-direction:column;gap:10px;" }, [
        h("div", { style: "display:flex;justify-content:space-between;" }, [h("span", { class: "ds-lab", style: "color:var(--ds-amber);", text: "Answer · North region" }), h("span", { class: "ds-lab", text: "0.8s" })]),
        h("div", { html: 'North ships in <span class="ds-mono" style="color:var(--ds-teal);font-weight:600;">5.1 days</span>, 2 days slower. Late receipts from supplier SP-3.', style: "font-family:var(--font-display);font-weight:600;font-size:21px;line-height:27px;letter-spacing:-.02em;" }),
        h("div", { style: "display:flex;flex-wrap:wrap;gap:6px;" }, ["orders · order_date", "shipments · ship_date", "ERP · purchase_orders"].map((txt) => h("span", { class: "ds-mono", style: "font-size:11px;padding:3px 8px;border:1px solid var(--ds-teal);border-radius:6px;color:var(--ds-teal);", text: txt }))),
      ]),
    ]);
    stepLayer.appendChild(askPopup);

    /* Act stage (steps 7-8): Line/Area Chart widget matching uploaded app style + Workflow + Modal */
    const actCurveD = "M44 148 C82 145,112 138,142 138 C168 138,194 146,222 132 C252 118,280 124,310 112 C340 100,364 98,388 84 C418 68,448 48,492 38";
    const actLine = svgEl("path", { class: "ds-ln", d: actCurveD, fill: "none", stroke: "#f7a146", "stroke-width": 2.4, "stroke-linejoin": "round", "stroke-linecap": "round", "stroke-dasharray": 700, "stroke-dashoffset": 700, style: "transition:stroke-dashoffset 1.05s cubic-bezier(.22,1,.36,1) .15s;" });
    const actArea = svgEl("path", { d: actCurveD + " L492 178 L44 178 Z", fill: "url(#actAreaGrad)", style: "clip-path:inset(0 100% 0 0);opacity:0;transition:clip-path 1.05s cubic-bezier(.22,1,.36,1) .15s, opacity .4s ease .15s;" });
    const actLowPt = svgEl("g", { style: "opacity:0;transition:opacity .35s ease .18s;" }, [
      svgEl("circle", { cx: 44, cy: 148, r: 3.5, fill: "#f7a146", stroke: "var(--surface)", "stroke-width": 1.5 }),
      Object.assign(svgEl("text", { x: 52, y: 146, fill: "var(--ink)", "font-size": 9.5, "font-weight": 600 }), { textContent: "Low 1.8d" }),
    ]);
    const actHighPt = svgEl("g", { style: "opacity:0;transition:opacity .4s ease .95s;" }, [
      svgEl("circle", { cx: 492, cy: 38, r: 4, fill: "var(--orange)", stroke: "var(--surface)", "stroke-width": 1.8 }),
      Object.assign(svgEl("text", { x: 482, y: 34, "text-anchor": "end", fill: "var(--ink)", "font-size": 9.5, "font-weight": 600 }), { textContent: "High 5.1d" }),
    ]);
    const actPulse = h("span", { class: "ds-pulse" });
    const actPulseWrap = h("div", { class: "ds-ab", style: "left:482px;top:91px;width:10px;height:10px;border-radius:999px;background:var(--orange);border:1.5px solid var(--surface);" }, [actPulse]);
    const actChart = h("div", { class: "ds-ab ds-mv dti-wgt", style: "left:0px;top:32px;width:520px;height:300px;overflow:hidden;z-index:2;padding:14px 16px 12px;display:flex;flex-direction:column;justify-content:space-between;" }, [
      h("div", { class: "dti-wgt-head" }, [
        h("div", {}, [
          h("div", { style: "font-size:12.5px;font-weight:600;color:var(--ink);", text: "Turnaround · North Over Time" }),
          h("div", { class: "dti-wgt-sub", text: "Tracks north_turnaround_days against 4-day SLA threshold" }),
        ]),
        h("span", { class: "ds-mono", style: "display:flex;align-items:center;gap:6px;font-size:10.5px;color:#15803d;flex:none;" }, [h("span", { style: "width:7px;height:7px;border-radius:999px;background:#16a34a;" }), "Live"]),
      ]),
      svgEl("svg", { width: "100%", height: 204, viewBox: "0 0 510 204", "aria-hidden": "true", style: "display:block;" }, [
        svgEl("defs", {}, [
          svgEl("linearGradient", { id: "actAreaGrad", x1: 0, y1: 0, x2: 0, y2: 1 }, [
            svgEl("stop", { offset: "0%", "stop-color": "#f79f44", "stop-opacity": "0.24" }),
            svgEl("stop", { offset: "100%", "stop-color": "#f79f44", "stop-opacity": "0.02" }),
          ]),
        ]),
        ...[22, 61, 100, 139, 178].map((gy) => svgEl("line", { x1: 38, y1: gy, x2: 496, y2: gy, stroke: "var(--line)", "stroke-dasharray": "3 3" })),
        ...[["6.0", 25], ["4.5", 64], ["3.0", 103], ["1.5", 142], ["0", 181]].map(([t, ty]) =>
          Object.assign(svgEl("text", { x: 31, y: ty, "text-anchor": "end", fill: "var(--ink-faint)", "font-size": 9.5 }), { textContent: t })
        ),
        svgEl("line", { x1: 38, y1: 74, x2: 496, y2: 74, stroke: "var(--ds-red)", "stroke-width": 1.1, "stroke-dasharray": "4 4" }),
        Object.assign(svgEl("text", { x: 44, y: 67, fill: "var(--ds-red)", "font-family": "var(--font-body)", "font-size": 9.5, "font-weight": 600 }), { textContent: "MAX 4.0 DAYS" }),
        Object.assign(svgEl("text", { x: 492, y: 108, "text-anchor": "end", fill: "var(--ink-faint)", "font-size": 9.5 }), { textContent: "Avg 3.4d" }),
        actArea,
        actLine,
        actLowPt,
        actHighPt,
        ...[["Jul 24", 48], ["Sep 24", 138], ["Nov 24", 228], ["Jan 25", 318], ["Mar 25", 408], ["Nov 25", 488]].map(([t, tx]) =>
          Object.assign(svgEl("text", { x: tx, y: 196, "text-anchor": "middle", fill: "var(--ink-faint)", "font-size": 9.5 }), { textContent: t })
        ),
      ]),
      h("div", { class: "dti-wgt-foot" }, [
        h("span", { html: "Latest <b>5.1d</b>" }),
        h("span", { html: "High <b>5.1d</b>" }),
        h("span", { html: "Low <b>1.8d</b>" }),
        h("span", { html: "Average <b>3.4d</b>" }),
      ]),
      actPulseWrap,
    ]);
    stepLayer.appendChild(actChart);

    const flowEls = [["Trigger", "North turnaround above 4 days", ICONS.clock], ["Condition", "Open POs with SP-3 are late", ICONS.filter], ["Action", "Draft: expedite 3 purchase orders", ICONS.doc]].map(([k, t, icon], i) => {
      const el = h("div", { class: "ds-ab ds-mv ds-mc", style: `left:620px;top:${32 + i * 100}px;width:440px;height:64px;display:flex;align-items:center;gap:12px;padding:0 14px;z-index:2;transition-delay:${(i * 0.14).toFixed(2)}s;` }, [
        h("span", { style: "width:36px;height:36px;border-radius:7px;display:grid;place-items:center;background:var(--surface-soft);color:var(--ink);flex:none;" }, [svgIcon(icon)]),
        h("span", { style: "display:flex;flex-direction:column;" }, [h("span", { class: "ds-lab", style: "color:var(--ink-faint);", text: k }), h("span", { style: "font-size:15px;font-weight:500;", text: t })]),
      ]);
      stepLayer.appendChild(el);
      return el;
    });
    const connEls = [0, 1].map((i) => {
      const el = h("div", { class: "ds-ab ds-mv", style: `left:839px;top:${96 + i * 100}px;width:1px;height:36px;background:var(--line);` }, [h("span", { class: "ds-dotv" })]);
      stepLayer.appendChild(el);
      return el;
    });
    const fanEls = [["Team chat · #ops-north", "Posted summary with trace and approval", ICONS.chat, 40], ["Email · supplier SP-3", "Expedite request sent for 3 POs", ICONS.mail, 390], ["ERP · purchase_orders", "3 POs updated · priority raised", ICONS.erp, 740]].map(([k, t, icon, tx], i) => {
      const el = h("div", { class: "ds-ab ds-mv ds-mc", style: `width:320px;height:88px;padding:14px 16px;display:flex;gap:12px;z-index:3;transition-delay:${(i * 0.12).toFixed(2)}s;` }, [
        h("span", { style: "width:36px;height:36px;border-radius:7px;display:grid;place-items:center;background:var(--surface-soft);color:var(--ink);flex:none;" }, [svgIcon(icon)]),
        h("span", { style: "display:flex;flex-direction:column;gap:4px;" }, [h("span", { class: "ds-mono", style: "font-size:11px;color:var(--ink-faint);", text: k }), h("span", { style: "font-size:14px;line-height:20px;", text: t })]),
      ]);
      stepLayer.appendChild(el);
      return { el, tx };
    });

    const backdrop = h("div", { class: "ds-ab ds-mv", style: "inset:0;background:rgba(29,34,43,.62);border-radius:8px;pointer-events:none;z-index:7;" });
    const rejectBtn = h("button", { type: "button", class: "ds-btn", text: "Reject" });
    const approveBtn = h("button", { type: "button", class: "ds-btn ds-btn--primary", text: "Approve" });
    rejectBtn.addEventListener("click", () => go(6));
    approveBtn.addEventListener("click", () => go(8));
    const modal = h("div", { class: "ds-ab ds-mv ds-mc dti-node--focus", style: "left:330px;top:130px;width:440px;z-index:8;padding:22px;display:flex;flex-direction:column;gap:14px;" }, [
      h("div", { style: "display:flex;align-items:center;gap:12px;" }, [
        h("span", { class: "ds-mono", style: "width:40px;height:40px;border-radius:8px;background:var(--ds-pink);color:#ffffff;display:grid;place-items:center;font-weight:700;", text: "MR" }),
        h("span", { style: "display:flex;flex-direction:column;" }, [h("span", { class: "ds-lab", style: "color:var(--ds-pink);", text: "Approval needed" }), h("span", { style: "font-size:14px;color:var(--ink-muted);", text: "Ops lead · requested 06:01" })]),
      ]),
      h("div", { style: "font-family:var(--font-display);font-weight:600;font-size:21px;line-height:27px;letter-spacing:-.02em;", text: "Expedite 3 purchase orders with supplier SP-3" }),
      h("div", { class: "ds-mono", style: "display:flex;gap:16px;font-size:12px;color:var(--ink-muted);" }, [h("span", { text: "3 POs" }), h("span", { text: "North region" }), h("span", { text: "[$ impact]" })]),
      h("div", { style: "display:flex;gap:10px;justify-content:flex-end;" }, [rejectBtn, approveBtn]),
    ]);
    const auditBar = h("div", { class: "ds-ab ds-mv ds-mc", style: "left:40px;top:476px;width:1020px;height:56px;display:flex;align-items:center;padding:0 18px;z-index:3;" }, [
      h("span", { class: "ds-lab", style: "margin-right:18px;", text: "Audit" }),
      ...[["06:00", "Detected"], ["06:01", "Drafted"], ["06:14", "Approved by MR"], ["06:14", "3 POs updated"]].map(([t, l]) =>
        h("span", { style: "display:flex;align-items:center;gap:8px;flex:1;font-size:13px;" }, [h("span", { class: "ds-mono", style: "color:var(--ink-faint);font-size:11px;", text: t }), l])),
      h("span", { class: "ds-mono", style: "padding:5px 12px;border-radius:999px;border:1px solid color-mix(in srgb,#16a34a 36%,var(--line));color:#15803d;font-size:12px;font-weight:600;display:flex;align-items:center;gap:6px;", text: "✓ POs expedited" }),
    ]);
    stage.appendChild(backdrop);
    stepLayer.append(modal, auditBar);

    let step0Tables = TB.map((t) => [...t.p0]);
    let step1Tables = TB.map((t) => [...t.p1]);
    let step4Tables = [0, 279, 558, 880];
    let step1TableW = 220;
    let step4TableW = 220;
    let dqBoxes = DQ.map((d) => [d[3], d[5]]);
    let dqThresholds = {
      "shipments.ship_date": 220,
      "orders.order_id": 490,
      "orders.unit_price": 545,
      "orders.order_date": 600,
    };
    let fanHomeX = Math.round(1100 * 0.53);

    function syncStageLayout(w) {
      /* Step 0: Connect (0 .. w, zero x-padding) */
      const srcX = 0;
      const srcW = Math.max(198, Math.min(244, Math.round(w * 0.168)));
      const hubW = 148;
      const hubH = 124;
      const hubX = Math.round(w * 0.275);
      const hubY = 210;
      const midX = Math.round(w * 0.455);
      const midW = Math.max(256, Math.min(340, Math.round(w * 0.24)));

      srcCards.forEach((card, i) => {
        card.style.left = srcX + "px";
        card.style.top = (46 + i * 78) + "px";
        card.style.width = srcW + "px";
      });
      dtiHub.style.left = hubX + "px";
      dtiHub.style.top = hubY + "px";
      dtiHub.style.width = hubW + "px";
      dtiHub.style.height = hubH + "px";

      destCard.style.left = midX + "px";
      destCard.style.width = midW + "px";
      transCard.style.left = midX + "px";
      transCard.style.width = midW + "px";

      const rMin = midX + midW + Math.max(36, Math.round((w - (midX + midW) - 224) * 0.14));
      const rMax = Math.max(rMin + 24, w - 224);
      const shipX = Math.round(rMin + (rMax - rMin) * 0.18);
      step0Tables = [
        [rMin, 152, -3.5],
        [Math.round(rMin + (rMax - rMin) * 0.62), 62, 2.5],
        [rMax, 220, -2.5],
        [shipX, 328, 3.5],
      ];

      const srcRight = srcX + srcW;
      const srcSpan = hubX - srcRight;
      const hubRight = hubX + hubW;
      const midSpan = midX - hubRight;
      const midRight = midX + midW;

      const threads = [
        ...SRC_ITEMS.map((_, i) => [
          srcRight,
          46 + i * 78 + 25,
          Math.round(srcRight + srcSpan * 0.5),
          hubX,
          hubY + 22 + i * 16,
          +(2.4 + (i % 3) * 0.2).toFixed(2),
          +(i * 0.35).toFixed(2),
        ]),
        [hubRight, hubY + 46, Math.round(hubRight + midSpan * 0.5), midX, 168, 2.2, 0.3],
        [hubRight, hubY + 78, Math.round(hubRight + midSpan * 0.5), midX, 376, 2.4, 0.9],
        [midRight, 168, Math.round((midRight + rMin) * 0.5), rMin, 224, 2.1, 0.6],
        [midRight, 376, Math.round((midRight + shipX) * 0.5), shipX, 400, 2.1, 1.2],
      ];

      connSvg.setAttribute("width", String(w));
      connSvg.setAttribute("viewBox", `0 0 ${w} 560`);
      connSvg.replaceChildren(
        ...threads.map(([x1, y1, mx, x2, y2, dur, delay]) =>
          createWireGroup(x1, y1, mx, y1, mx, y2, x2, y2, dur, delay)
        )
      );

      /* Steps 1-3: Prepare (ER tables + links + DQ checks, flush 0 .. w) */
      step1TableW = Math.max(220, Math.min(276, Math.round(w * 0.215)));
      const ordX = Math.round((w - step1TableW) * 0.41);
      const skuX = w - step1TableW;
      step1Tables = [
        [0, 60],
        [ordX, 60],
        [skuX, 60],
        [0, 300],
      ];
      erSvg.setAttribute("width", String(w));
      erSvg.setAttribute("viewBox", `0 0 ${w} 560`);
      const erSpecs = [
        [
          `M${step1TableW} 109 C${Math.round((step1TableW + ordX) / 2)} 109 ${Math.round((step1TableW + ordX) / 2)} 135 ${ordX} 135`,
          step1TableW, 109, ordX, 135, step1TableW + 6, 102, ordX - 16, 128,
        ],
        [
          `M${skuX} 109 C${Math.round((skuX + ordX + step1TableW) / 2)} 109 ${Math.round((skuX + ordX + step1TableW) / 2)} 161 ${ordX + step1TableW} 161`,
          skuX, 109, ordX + step1TableW, 161, skuX - 14, 102, ordX + step1TableW + 6, 154,
        ],
        [
          `M${ordX} 109 C${Math.round(ordX * 0.55)} 109 ${Math.round(step1TableW + (ordX - step1TableW) * 0.45)} 375 ${step1TableW} 375`,
          ordX, 109, step1TableW, 375, ordX - 16, 102, step1TableW + 6, 368,
        ],
      ];
      erSpecs.forEach(([d, x1, y1, x2, y2, tx1, ty1, tx2, ty2], idx) => {
        const ln = linkEls[idx];
        ln.path.setAttribute("d", d);
        ln.c1.setAttribute("cx", String(x1));
        ln.c1.setAttribute("cy", String(y1));
        ln.c2.setAttribute("cx", String(x2));
        ln.c2.setAttribute("cy", String(y2));
        ln.t1.setAttribute("x", String(tx1));
        ln.t1.setAttribute("y", String(ty1));
        ln.t2.setAttribute("x", String(tx2));
        ln.t2.setAttribute("y", String(ty2));
      });

      const dqPopW = Math.min(290, Math.max(250, Math.round(w * 0.22)));
      dqBoxes = [
        [ordX, Math.max(220, step1TableW)],
        [ordX + step1TableW + 18, dqPopW],
        [ordX + step1TableW + 18, dqPopW],
        [step1TableW + 18, Math.min(270, Math.max(230, ordX - step1TableW - 24))],
      ];
      dqEls.forEach((p, idx) => {
        p.el.style.left = dqBoxes[idx][0] + "px";
        p.el.style.width = dqBoxes[idx][1] + "px";
      });
      const dqPanelW = Math.round(Math.min(440, Math.max(370, w * 0.34)));
      dqPanel.style.left = (w - dqPanelW) + "px";
      dqPanel.style.width = dqPanelW + "px";
      dqThresholds = {
        "shipments.ship_date": Math.round(step1TableW * 0.85),
        "orders.order_id": Math.round(ordX + step1TableW * 0.32),
        "orders.unit_price": Math.round(ordX + step1TableW * 0.57),
        "orders.order_date": Math.round(ordX + step1TableW * 0.82),
      };

      /* Steps 4-6: Clean & Ask (Gold tables, KPIs, Charts & Ask card flush 0 .. w) */
      const g4 = 16;
      step4TableW = Math.floor((w - 3 * g4) / 4);
      step4Tables = [0, step4TableW + g4, (step4TableW + g4) * 2, w - step4TableW];
      const kpiW = step4TableW;
      const kpiX = step4Tables;
      mCardEls.forEach(({ el }, i) => {
        el.style.left = kpiX[i] + "px";
        el.style.width = kpiW + "px";
      });

      const segW = Math.floor((w - g4) / 2);
      regCard.style.left = "0px";
      regCard.style.width = segW + "px";
      custCard.style.left = (w - segW) + "px";
      custCard.style.width = segW + "px";

      const askX = Math.max(segW + 40, Math.round(w * 0.54));
      const askW = w - askX;
      askPopup.style.left = askX + "px";
      askPopup.style.width = askW + "px";

      const tCenters = step4Tables.map((x) => Math.round(x + step4TableW / 2));
      const kCenters = kpiX.map((x) => Math.round(x + kpiW / 2));
      const gap1X = Math.round((kpiX[0] + kpiW + kpiX[1]) / 2);
      const gap2X = Math.round((kpiX[2] + kpiW + kpiX[3]) / 2);

      const feedSpecs = [
        [tCenters[1] - 10, 152, tCenters[1] - 10, 168, kCenters[0], 162, kCenters[0], 180, 2.4, 0, "kpi", true],
        [tCenters[1] + 2, 152, tCenters[1] + 2, 166, kCenters[1] - 8, 166, kCenters[1] - 8, 180, 1.8, 0.35, "kpi", true],
        [tCenters[3] - 10, 100, tCenters[3] - 10, 148, kCenters[1] + 12, 144, kCenters[1] + 12, 180, 2.7, 0.65, "kpi", true],
        [tCenters[3] + 4, 100, tCenters[3] + 4, 144, kCenters[2], 138, kCenters[2], 180, 2.3, 0.25, "kpi", false],
        [tCenters[1] + 14, 152, tCenters[1] + 14, 168, kCenters[3] - 12, 150, kCenters[3] - 12, 180, 2.6, 0.9, "kpi", false],
        [tCenters[2], 100, tCenters[2], 142, kCenters[3] + 12, 140, kCenters[3] + 12, 180, 2.3, 0.5, "kpi", false],
        [tCenters[0] - 6, 126, gap1X, 132, gap1X, 190, gap1X, 318, 2.5, 0.2, "seg", true],
        [tCenters[0] + 12, 126, Math.round(w * 0.38), 158, gap2X, 152, gap2X, 318, 2.9, 0.75, "seg", false],
        [kpiX[1] + kpiW, 241, Math.round((kpiX[1] + kpiW + askX) / 2), 241, Math.round((kpiX[1] + kpiW + askX) / 2), 276, askX, 276, 1.9, 0.15, "ask", true],
        [segW, 392, Math.round((segW + askX) / 2), 392, Math.round((segW + askX) / 2), 316, askX, 316, 2.1, 0.65, "ask", true],
      ];
      feedSvg.setAttribute("width", String(w));
      feedSvg.setAttribute("viewBox", `0 0 ${w} 560`);
      feedWires = feedSpecs.map(([x1, y1, cx1, cy1, cx2, cy2, x2, y2, dur, delay, group, ask]) => {
        const g = createWireGroup(x1, y1, cx1, cy1, cx2, cy2, x2, y2, dur, delay, { class: "ds-mv", opacity: 0 });
        return { g, group, ask };
      });
      feedSvg.replaceChildren(...feedWires.map((f) => f.g));

      /* Steps 7-8: Act (Chart, Workflow, Outcome fan & Audit bar flush 0 .. w) */
      const actW = Math.round((w - 28) * 0.49);
      const flowX = actW + 28;
      const flowW = w - flowX;
      fanHomeX = Math.round(flowX + flowW * 0.15);

      actChart.style.left = "0px";
      actChart.style.width = actW + "px";
      const svgBoxW = actW - 32;
      const sSvg = Math.min(1, svgBoxW / 510);
      const offX = Math.max(0, (svgBoxW - 510 * sSvg) / 2);
      actPulseWrap.style.left = Math.round(16 + offX + 492 * sSvg - 5) + "px";

      flowEls.forEach((el) => {
        el.style.left = flowX + "px";
        el.style.width = flowW + "px";
      });
      connEls.forEach((el) => {
        el.style.left = Math.round(flowX + flowW / 2) + "px";
      });

      const fanW = Math.floor((w - 32) / 3);
      const fanXs = [0, fanW + 16, w - fanW];
      fanEls.forEach((f, i) => {
        f.tx = fanXs[i];
        f.el.style.width = fanW + "px";
      });

      modal.style.left = Math.round((w - 440) / 2) + "px";
      auditBar.style.left = "0px";
      auditBar.style.width = w + "px";
    }

    function applyTablePositions() {
      tableEls.forEach(({ wrap, spec }, i) => {
        let x, y, tw, tf, o = "1";
        if (s === 0) {
          const p0 = step0Tables[i] || spec.p0;
          x = p0[0]; y = p0[1]; tw = 220; tf = `rotate(${p0[2]}deg)`;
        }
        else if (s <= 3) {
          const p1 = step1Tables[i] || spec.p1;
          x = p1[0]; y = p1[1]; tw = step1TableW; tf = "none";
        }
        else if (s <= 6) {
          x = step4Tables[i]; y = 36; tw = step4TableW; tf = "none"; o = s === 6 ? "0.45" : "1";
        }
        else {
          x = step4Tables[i]; y = 20; tw = step4TableW; tf = "scale(.9)"; o = "0";
        }
        wrap.style.left = x + "px";
        wrap.style.top = y + "px";
        wrap.style.width = tw + "px";
        wrap.style.transform = tf;
        wrap.style.opacity = o;
      });
    }

    function syncFeedOpacity() {
      const F4 = s === 4 || s === 5 || s === 6;
      const F5 = s === 5 || s === 6;
      feedWires.forEach(({ g, group, ask }) => {
        const show = group === "ask" ? s === 6 : group === "seg" ? F5 : F4;
        g.setAttribute("opacity", show ? (s === 6 && !ask ? "0.22" : "1") : "0");
      });
    }

    function syncActFanPositions() {
      fanEls.forEach(({ el, tx }) => {
        el.style.left = (s === 8 ? tx : fanHomeX) + "px";
        el.style.top = (s === 8 ? 360 : 240) + "px";
        el.style.opacity = s === 8 ? "1" : "0";
        el.style.transform = `scale(${s === 8 ? 1 : 0.5})`;
      });
    }

    function syncPrepareScan(pos) {
      const scanT = reduceMotion ? (s >= 3 ? 1 : 0.5) : Math.min(1, Math.max(0, (pos - 2.0) / 1.75));
      const scanX = scanT * (virtW - 2);
      const dqOn = s === 2 || s === 3;
      const allFixed = scanT >= 0.92;

      scanBeam.style.display = dqOn ? "block" : "none";
      scanBeam.style.left = Math.round(scanX) + "px";

      if (dqOn) {
        statusText.textContent = allFixed ? STATS[3] : STATS[2];
        statusIcon.replaceChildren(
          allFixed
            ? svgIcon(ICONS.check, 14, "#16a34a", 2.4)
            : h("span", { class: "ds-spin", style: "color:var(--orange);" })
        );
      }

      tableEls.forEach(({ fieldEls }) => {
        fieldEls.forEach(({ row, label, iconHolder, key }) => {
          const isF = FLAGGED.has(key) && dqOn;
          if (!isF) return;
          const fixed = scanX >= (dqThresholds[key] || Math.round(virtW * 0.5));
          row.style.background = fixed ? "color-mix(in srgb,#16a34a 10%,transparent)" : "color-mix(in srgb,var(--ds-amber) 12%,transparent)";
          label.style.color = fixed ? "#15803d" : "var(--ds-amber)";
          iconHolder.style.opacity = "1";
          iconHolder.style.color = fixed ? "#16a34a" : "var(--ds-amber)";
          iconHolder.replaceChildren(svgIcon(fixed ? ICONS.check : ICONS.warn, 13, "currentColor", 2.2));
        });
      });

      dqEls.forEach((p, idx) => {
        const box = dqBoxes[idx] || [DQ[idx][3], DQ[idx][5]];
        const triggerX = box[0] + box[1] * 0.45 + idx * 14;
        const fixed = scanX >= triggerX;
        p.el.style.borderColor = fixed ? "color-mix(in srgb,#16a34a 36%,var(--line))" : "color-mix(in srgb,var(--ds-amber) 36%,var(--line))";
        p.iconBox.style.background = fixed ? "#16a34a" : "var(--ds-amber)";
        p.iconBox.replaceChildren(svgIcon(fixed ? ICONS.check : ICONS.warn, 14, "currentColor", 2.4));
        p.titleEl.textContent = fixed ? "Fixed · " + p.title.toLowerCase() : p.title;
        p.detEl.textContent = fixed ? p.fix : p.det;
      });

      qValEl.textContent = String(Math.round(71 + 27 * scanT));
      qCircle.setAttribute("stroke", scanT >= 0.65 ? "#16a34a" : "var(--ds-amber)");
      qCircle.setAttribute("stroke-dashoffset", String(Math.round(91 - 85 * scanT)));
      qBadgeEl.textContent = allFixed ? "AI-ready" : "Running 128 checks";
      qBadgeEl.style.background = allFixed ? "#16a34a" : "var(--surface-soft)";
      qBadgeEl.style.color = allFixed ? "#ffffff" : "var(--ds-amber)";
      const rowThresholds = [0.28, 0.48, 0.70, 0.86];
      qRows.forEach((r, idx) => {
        const fixed = scanT >= rowThresholds[idx];
        r.valEl.textContent = fixed ? "Pass" : r.raw;
        r.valEl.style.color = fixed ? "#15803d" : "var(--ds-amber)";
      });
    }

    function setStep(next, pos = next + 0.5) {
      curPos = pos;
      if (next === s) {
        if (s === 2 || s === 3) syncPrepareScan(pos);
        return;
      }
      s = next;
      const curPhase = PH.findIndex((p) => s >= p[3] && s <= p[4]);
      const [n, name, color, , , headline] = PH[curPhase];

      kickerEl.textContent = `${n} ${name}`;
      kickerEl.style.setProperty("--ds-c", color);
      titleEl.textContent = headline;

      phaseBtns.forEach(({ btn, fillEl }, i) => {
        const [, , , a, b] = PH[i];
        const fill = s > b ? 100 : s < a ? 0 : Math.round(((s - a + 1) / (b - a + 1)) * 100);
        btn.setAttribute("aria-selected", String(i === curPhase));
        fillEl.style.width = fill + "%";
      });

      const busy = BUSY_STEPS.has(s);
      statusText.textContent = STATS[s];
      statusIcon.replaceChildren(busy ? h("span", { class: "ds-spin", style: `color:${color};` }) : svgIcon(ICONS.check, 14, "#16a34a", 2.4));

      /* Step 0 source connector cards + DataToInsights hub + Destination Warehouse & Transient Buffer */
      const cOn = s === 0;
      connSvg.style.opacity = cOn ? "1" : "0";
      dtiHub.style.opacity = cOn ? "1" : "0";
      dtiHub.style.transform = `scale(${cOn ? 1 : 0.9})`;
      [destCard, transCard].forEach((card, idx) => {
        card.style.opacity = cOn ? "1" : "0";
        card.style.transform = `translateY(${cOn ? 0 : 14}px) scale(${cOn ? 1 : 0.96})`;
        card.style.pointerEvents = cOn ? "auto" : "none";
        card.style.transitionDelay = cOn ? (0.08 + idx * 0.08).toFixed(2) + "s" : "0s";
      });
      srcCards.forEach((c, idx) => {
        c.style.opacity = cOn ? "1" : "0";
        c.style.transform = `translateX(${cOn ? 0 : -24}px)`;
        c.style.transitionDelay = cOn ? (idx * 0.05).toFixed(2) + "s" : "0s";
      });

      /* ER links */
      const lv = s >= 1 && s <= 3;
      linkEls.forEach(({ path, ends }) => {
        path.setAttribute("stroke-dashoffset", lv ? "0" : "1200");
        path.setAttribute("opacity", lv ? "1" : "0");
        ends.forEach((e) => e.setAttribute("opacity", lv ? "1" : "0"));
      });

      /* 4 tables with app layer accents (SOURCE -> SILVER -> GOLD) */
      applyTablePositions();
      tableEls.forEach(({ wrap, layerBadge, fieldEls }) => {
        wrap.style.borderColor = "var(--line)";
        wrap.style.borderTopColor = "var(--line)";
        layerBadge.className = "dti-badge " + (s === 0 ? "dti-badge--src" : s >= 4 ? "dti-badge--gld" : "dti-badge--slv");
        layerBadge.textContent = s === 0 ? "SOURCE" : s >= 4 ? "GOLD" : "SILVER";

        const org = s >= 4;
        fieldEls.forEach(({ row, skel, label, badge, iconHolder, key, hasKey }) => {
          const isF = FLAGGED.has(key) && (s === 2 || s === 3);
          const warn = isF && s === 2;
          const fix = isF && s === 3;
          const keep = KEEP.has(key);
          row.style.height = org && !keep ? "0px" : "26px";
          row.style.opacity = org && !keep ? "0" : "1";
          row.style.borderBottomWidth = org && !keep ? "0px" : "1px";
          row.style.background = warn ? "color-mix(in srgb,var(--ds-amber) 12%,transparent)" : fix ? "color-mix(in srgb,#16a34a 10%,transparent)" : org ? "color-mix(in srgb,var(--orange) 6%,transparent)" : "transparent";
          skel.style.opacity = s === 0 ? "1" : "0";
          label.style.opacity = s >= 1 ? "1" : "0";
          label.style.color = warn ? "var(--ds-amber)" : fix ? "#15803d" : "var(--ink)";
          badge.style.opacity = hasKey && s >= 1 ? "1" : "0";
          iconHolder.style.opacity = isF ? "1" : "0";
          iconHolder.style.color = warn ? "var(--ds-amber)" : "#16a34a";
          if (isF) iconHolder.replaceChildren(svgIcon(warn ? ICONS.warn : ICONS.check, 13, "currentColor", 2.2));
        });
      });

      /* DQ popups & panel */
      const dqOn = s === 2 || s === 3;
      dqEls.forEach((p) => {
        p.el.style.opacity = dqOn ? "1" : "0";
        p.el.style.transform = `scale(${dqOn ? 1 : 0.7})`;
        p.el.style.transitionDelay = dqOn ? (p.i * 0.08).toFixed(2) + "s" : "0s";
      });
      dqPanel.style.opacity = dqOn ? "1" : "0";
      dqPanel.style.transform = `translateY(${dqOn ? 0 : 16}px)`;
      syncPrepareScan(curPos);

      /* Clean feeds, metrics, segments, Ask popup */
      const F4 = s === 4 || s === 5 || s === 6;
      const F5 = s === 5 || s === 6;
      syncFeedOpacity();
      mCardEls.forEach(({ el, spkArea, spkLine }, i) => {
        el.style.opacity = F4 ? (s === 6 && i >= 2 ? "0.3" : "1") : "0";
        el.style.transform = `translateY(${F4 ? 0 : 18}px)`;
        el.style.transitionDelay = s === 4 ? (i * 0.12).toFixed(2) + "s" : "0s";
        el.style.borderColor = s === 6 && i === 1 ? "var(--ds-amber)" : "var(--line)";
        if (spkLine) spkLine.style.strokeDashoffset = F4 ? "0" : "96";
        if (spkArea) spkArea.style.opacity = F4 ? "1" : "0";
      });
      donutArcs.forEach(({ el, dash }) => {
        el.style.strokeDasharray = F5 ? dash : "0 301.6";
      });
      donutPctEls.forEach((tEl) => {
        tEl.style.opacity = F5 ? "1" : "0";
      });
      custBars.forEach(({ el, pct }) => {
        el.style.width = F5 ? pct : "0%";
      });
      segEls.forEach(({ card, rowEls, g }) => {
        card.style.opacity = F5 ? (s === 6 && g === 1 ? "0.3" : "1") : "0";
        card.style.transform = `translateY(${F5 ? 0 : 18}px)`;
        card.style.transitionDelay = s === 5 ? (g * 0.15).toFixed(2) + "s" : "0s";
        rowEls.forEach(({ row, nameEl, barEl, timeEl, pct, j }) => {
          const hi = s === 6 && g === 0 && j === 0;
          row.style.background = hi ? "color-mix(in srgb,var(--ds-amber) 12%,transparent)" : "transparent";
          nameEl.style.color = hi ? "var(--ds-amber)" : "var(--ink)";
          barEl.style.width = F5 ? pct : "0";
          barEl.style.background = hi ? "var(--orange)" : "linear-gradient(90deg,rgba(247,159,68,.28),#f79f44)";
          timeEl.style.color = hi ? "var(--ds-amber)" : "var(--ink-muted)";
        });
      });
      askPopup.style.opacity = s === 6 ? "1" : "0";
      askPopup.style.transform = `translateY(${s === 6 ? 0 : 20}px) scale(${s === 6 ? 1 : 0.95})`;

      /* Act */
      const av = s >= 7;
      actChart.style.opacity = av ? "1" : "0";
      actChart.style.transform = `translateY(${av ? 0 : 16}px)`;
      actLine.style.strokeDashoffset = av ? "0" : "700";
      actArea.style.clipPath = av ? "inset(0 0 0 0)" : "inset(0 100% 0 0)";
      actArea.style.opacity = av ? "1" : "0";
      actLowPt.style.opacity = av ? "1" : "0";
      actHighPt.style.opacity = av ? "1" : "0";
      actPulse.style.display = av ? "block" : "none";
      flowEls.forEach((el) => {
        el.style.opacity = av ? "1" : "0";
        el.style.transform = `translateX(${av ? 0 : 30}px)`;
      });
      connEls.forEach((el) => { el.style.opacity = av ? "1" : "0"; });
      syncActFanPositions();
      backdrop.style.opacity = s === 7 ? "1" : "0";
      modal.style.opacity = s === 7 ? "1" : "0";
      modal.style.pointerEvents = s === 7 ? "auto" : "none";
      modal.style.transform = `translateY(${s === 7 ? 0 : 24}px) scale(${s === 7 ? 1 : 0.92})`;
      modal.style.transitionDelay = s === 7 ? "0.7s" : "0s";
      backdrop.style.transitionDelay = s === 7 ? "0.7s" : "0s";
      auditBar.style.opacity = s === 8 ? "1" : "0";
      auditBar.style.transform = `translateY(${s === 8 ? 0 : 12}px)`;
    }

    function layout() {
      const wrap = storySec.querySelector(".ds-wrap");
      const head = storySec.querySelector(".ds-head");
      const availW = wrap ? wrap.clientWidth : window.innerWidth;
      const pinPad = parseFloat(getComputedStyle(pin).paddingTop) + parseFloat(getComputedStyle(pin).paddingBottom);
      const headH = (head ? head.offsetHeight : 84) + (subbar ? subbar.offsetHeight + 8 : 0);
      const availH = Math.max(240, pin.clientHeight - pinPad - headH - 12);
      sc = Math.max(0.28, Math.min(availW / 1100, availH / 560, 1.55));
      virtW = Math.max(1100, Math.round(availW / sc));
      outer.style.width = Math.round(virtW * sc) + "px";
      outer.style.height = Math.round(560 * sc) + "px";
      stage.style.width = virtW + "px";
      stage.style.transform = `scale(${sc})`;
      syncStageLayout(virtW);
      syncFeedOpacity();
      syncActFanPositions();
      applyTablePositions();
    }

    function measure() {
      const r = storySec.getBoundingClientRect();
      const total = Math.max(1, r.height - pin.offsetHeight);
      const p = Math.min(1, Math.max(0, -r.top / total));
      const pos = p * 9;
      setStep(Math.min(8, Math.floor(pos)), pos);
    }

    layout();
    setStep(0, 0);
    const onResize = () => { layout(); measure(); }; window.addEventListener("scroll", measure, { passive: true }); window.addEventListener("resize", onResize); cleanups.push(() => { window.removeEventListener("scroll", measure); window.removeEventListener("resize", onResize); });

  })();

  return () => cleanups.forEach((f) => f());
}