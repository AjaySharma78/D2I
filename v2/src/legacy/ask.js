/* eslint-disable */
// Ported verbatim from the original site's script.js ("Ask anything" sandbox, #s-ask).
export function initAsk(askRoot) {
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

  /* ---------- 3. ASK ANYTHING SANDBOX (#s-ask) ---------- */
  const ASK_ICONS = {
    brain: "M9.5 4A3.5 3.5 0 0 0 6 7.5c0 .4.07.78.2 1.13A3.5 3.5 0 0 0 5 15.2a3.5 3.5 0 0 0 4.5 3.3V20M14.5 4A3.5 3.5 0 0 1 18 7.5c0 .4-.07.78-.2 1.13A3.5 3.5 0 0 1 19 15.2a3.5 3.5 0 0 1-4.5 3.3V20M12 4v16",
    tag: "M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01",
    bulb: "M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2h6c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z",
    sql: "M16 18 22 12 16 6M8 6 2 12 8 18",
    chevron: "m6 9 6 6 6-6",
  };

  const QUESTIONS = [
    {
      q: "Why did fill rate drop last quarter?",
      time: "2.4s",
      rowsLabel: "4 rows",
      topics: ["fill_rate", "late_receipt", "orders", "shipments", "supplier_sp3", "last_quarter"],
      kb: "Fill rate = shipped_on_time ÷ ordered_units · Late receipt flagged when received_date > promised_date + 2d.",
      sqlLines: [
        [["kw", "WITH"], ["", " receipts "], ["kw", "AS"], ["", " ("]],
        [["", "  "], ["kw", "SELECT"], ["", " supplier_id, sku_id, "], ["fn", "AVG"], ["", "(fill_rate) "], ["kw", "AS"], ["", " avg_fill_rate"]],
        [["", "  "], ["kw", "FROM"], ["", " "], ["str", "\"warehouse\".\"orders\""], ["", " o"]],
        [["", "  "], ["kw", "JOIN"], ["", " "], ["str", "\"warehouse\".\"shipments\""], ["", " s "], ["kw", "USING"], ["", " (order_id)"]],
        [["", "  "], ["kw", "WHERE"], ["", " o.order_date >= "], ["str", "'2026-07-01'"]],
        [["", "  "], ["kw", "GROUP BY"], ["", " 1, 2 "], ["kw", "ORDER BY"], ["", " avg_fill_rate "], ["kw", "ASC LIMIT"], ["", " 5"]],
        [["", ")"], ["", " "], ["kw", "SELECT"], ["", " * "], ["kw", "FROM"], ["", " receipts;"]],
      ],
      editorSql: [
        [["kw", "SELECT"], ["", " "], ["str", "\"supplier_id\""], ["", ", "], ["fn", "COUNT"], ["", "(*) "], ["kw", "AS"], ["", " order_count,"]],
        [["", "  "], ["fn", "AVG"], ["", "("], ["str", "\"fill_rate\""], ["", ") "], ["kw", "AS"], ["", " avg_fill_rate,"]],
        [["", "  "], ["fn", "MIN"], ["", "("], ["str", "\"fill_rate\""], ["", ") "], ["kw", "AS"], ["", " min_fill_rate,"]],
        [["", "  "], ["fn", "MAX"], ["", "("], ["str", "\"fill_rate\""], ["", ") "], ["kw", "AS"], ["", " max_fill_rate,"]],
        [["", "  "], ["fn", "SUM"], ["", "("], ["str", "\"late_units\""], ["", ") "], ["kw", "AS"], ["", " total_late_units"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"supply\".\"orders_q3\""]],
        [["kw", "GROUP BY"], ["", " "], ["str", "\"supplier_id\""], ["", " "], ["kw", "ORDER BY"], ["", " avg_fill_rate "], ["kw", "ASC"]],
      ],
      sources: ["orders", "shipments", "inventory.stock_daily"],
      summaryPre: "Overall fill rate dropped by ",
      fig: "6.2 pts",
      summaryPost: " last quarter. The decline is concentrated in 3 core SKUs from supplier SP-3 where average transit delays exceeded 4.5 days during August and September.",
      act: "Expedite 3 delayed POs and notify procurement lead",
      chartTitle: "On-Time Fill Rate by Supplier",
      chartSub: "Compares Q3 average fill rate across primary warehouse suppliers.",
      series: [
        { label: "SP-3 (Delayed)", val: "61.4%", pct: 61 },
        { label: "SP-7 (West)", val: "83.2%", pct: 83 },
        { label: "SP-2 (North)", val: "88.9%", pct: 89 },
        { label: "SP-1 (Core)", val: "94.6%", pct: 95 },
      ],
      foot: [["Total SKUs", "142"], ["Average", "82.0%"], ["Lowest", "SP-3 (61.4%)"]],
      lineTitle: "Weekly Fill Rate Trend (Q3)",
      lineSub: "Tracks aggregate on-time fill rate week over week from Jul through Sep.",
      linePts: [88.4, 89.1, 87.6, 86.8, 84.5, 76.2, 74.8, 79.4],
      lineLabels: ["Jul W1", "Jul W3", "Aug W1", "Aug W3", "Sep W1", "Sep W2", "Sep W3", "Sep W4"],
      lineMin: 70,
      lineMax: 95,
      lineUnit: "%",
      lineFoot: [["Start", "88.4%"], ["Trough", "74.8%"], ["Net Shift", "-6.2 pts"]],
      tableCols: ["supplier_id", "order_count", "avg_fill_rate", "min_fill_rate", "late_units"],
      tableRows: [
        ["SP-3", "184", "61.4%", "42.1%", "1,420"],
        ["SP-7", "210", "83.2%", "71.8%", "418"],
        ["SP-2", "195", "88.9%", "80.4%", "205"],
        ["SP-1", "260", "94.6%", "89.2%", "84"],
      ],
      codeSql: [
        [["cm", "-- Chart 1 (Bar): On-Time Fill Rate by Supplier"]],
        [["kw", "SELECT"]],
        [["", "  "], ["str", "\"supplier_id\""], ["", " "], ["kw", "AS"], ["", " supplier_id,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"fill_rate\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " avg_fill_rate"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"supply\".\"orders_q3\""]],
        [["kw", "GROUP BY"], ["", " "], ["str", "\"supplier_id\""]],
        [["kw", "ORDER BY"], ["", " avg_fill_rate "], ["kw", "ASC"]],
        [["kw", "LIMIT"], ["", " "], ["num", "20"]],
        [[""]],
        [["cm", "-- Chart 2 (Line): Weekly Fill Rate Trend (Q3)"]],
        [["kw", "SELECT"]],
        [["", "  "], ["fn", "DATE_TRUNC"], ["", "("], ["str", "'week'"], ["", ", "], ["str", "\"order_date\""], ["", ") "], ["kw", "AS"], ["", " week_bucket,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"fill_rate\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " weekly_fill_rate"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"supply\".\"orders_q3\""]],
        [["kw", "GROUP BY"], ["", " week_bucket"]],
        [["kw", "ORDER BY"], ["", " week_bucket "], ["kw", "ASC"]],
      ],
    },
    {
      q: "Why did yield drop on Line 3 last week?",
      time: "1.9s",
      rowsLabel: "4 rows",
      topics: ["yield_pct", "scrap_rate", "line_3", "material_lots", "quality_inspections"],
      kb: "Yield = good_units ÷ started_units · Scrap anomalies trace lot_id through MES line_events and final inspection logs.",
      sqlLines: [
        [["kw", "SELECT"], ["", " lot_id, shift, "], ["fn", "ROUND"], ["", "(good_units * 100.0 / started_units, 1) "], ["kw", "AS"], ["", " yield_pct"]],
        [["kw", "FROM"], ["", " "], ["str", "\"mes\".\"line_events\""], ["", " e"]],
        [["kw", "JOIN"], ["", " "], ["str", "\"erp\".\"material_lots\""], ["", " l "], ["kw", "USING"], ["", " (lot_id)"]],
        [["kw", "WHERE"], ["", " e.line_name = "], ["str", "'Line 3'"], ["", " "], ["kw", "AND"], ["", " e.week_num = 46"]],
        [["kw", "GROUP BY"], ["", " 1, 2 "], ["kw", "ORDER BY"], ["", " yield_pct "], ["kw", "ASC"], ["", ";"]],
      ],
      editorSql: [
        [["kw", "SELECT"], ["", " "], ["str", "\"lot_id\""], ["", ", "], ["fn", "COUNT"], ["", "(*) "], ["kw", "AS"], ["", " batch_count,"]],
        [["", "  "], ["fn", "AVG"], ["", "("], ["str", "\"yield_pct\""], ["", ") "], ["kw", "AS"], ["", " avg_yield_pct,"]],
        [["", "  "], ["fn", "MIN"], ["", "("], ["str", "\"yield_pct\""], ["", ") "], ["kw", "AS"], ["", " min_yield_pct,"]],
        [["", "  "], ["fn", "MAX"], ["", "("], ["str", "\"yield_pct\""], ["", ") "], ["kw", "AS"], ["", " max_yield_pct,"]],
        [["", "  "], ["fn", "SUM"], ["", "("], ["str", "\"scrap_units\""], ["", ") "], ["kw", "AS"], ["", " total_scrap_units"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"mes\".\"line_events\""]],
        [["kw", "WHERE"], ["", " "], ["str", "\"line_name\""], ["", " = "], ["str", "'Line 3'"], ["", " "], ["kw", "GROUP BY"], ["", " "], ["str", "\"lot_id\""]],
      ],
      sources: ["mes.line_events", "quality.inspections", "erp.material_lots"],
      summaryPre: "Line 3 scrap spiked immediately after resin lot ",
      fig: "#4471",
      summaryPost: " entered production on Tuesday, pulling shift yield down to 74.2% while other resin lots held steady above 91%.",
      act: "Quarantine lot #4471 and alert quality engineering",
      chartTitle: "Line 3 Yield by Resin Lot (Week 46)",
      chartSub: "Highlights yield consistency across active production lots on Line 3.",
      series: [
        { label: "Lot #4471", val: "74.2%", pct: 74 },
        { label: "Lot #4469", val: "89.8%", pct: 90 },
        { label: "Lot #4473", val: "92.1%", pct: 92 },
        { label: "Lot #4470", val: "93.4%", pct: 93 },
      ],
      foot: [["Inspected", "38,410"], ["Average", "87.4%"], ["Outlier", "Lot #4471 (74.2%)"]],
      lineTitle: "Daily Yield % — Line 3 (Week 46)",
      lineSub: "Shows the Tuesday drop when resin lot #4471 entered production.",
      linePts: [92.4, 74.2, 76.8, 88.5, 91.2, 92.6, 93.1],
      lineLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      lineMin: 70,
      lineMax: 96,
      lineUnit: "%",
      lineFoot: [["Baseline", "92.4%"], ["Tue Low", "74.2%"], ["Recovered", "93.1%"]],
      tableCols: ["lot_id", "batch_count", "avg_yield_pct", "min_yield_pct", "scrap_units"],
      tableRows: [
        ["#4471", "18", "74.2%", "68.5%", "1,840"],
        ["#4469", "24", "89.8%", "86.1%", "412"],
        ["#4473", "22", "92.1%", "89.4%", "290"],
        ["#4470", "26", "93.4%", "90.8%", "218"],
      ],
      codeSql: [
        [["cm", "-- Chart 1 (Bar): Line 3 Yield by Resin Lot (Week 46)"]],
        [["kw", "SELECT"]],
        [["", "  "], ["str", "\"lot_id\""], ["", " "], ["kw", "AS"], ["", " lot_id,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"yield_pct\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " avg_yield_pct"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"mes\".\"line_events\""]],
        [["kw", "WHERE"], ["", " "], ["str", "\"line_name\""], ["", " = "], ["str", "'Line 3'"]],
        [["kw", "GROUP BY"], ["", " "], ["str", "\"lot_id\""], ["", " "], ["kw", "ORDER BY"], ["", " avg_yield_pct "], ["kw", "ASC"]],
        [[""]],
        [["cm", "-- Chart 2 (Line): Daily Yield % — Line 3 (Week 46)"]],
        [["kw", "SELECT"]],
        [["", "  "], ["fn", "DATE_TRUNC"], ["", "("], ["str", "'day'"], ["", ", "], ["str", "\"event_ts\""], ["", ") "], ["kw", "AS"], ["", " prod_day,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"yield_pct\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " daily_yield"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"mes\".\"line_events\""]],
        [["kw", "WHERE"], ["", " "], ["str", "\"line_name\""], ["", " = "], ["str", "'Line 3'"], ["", " "], ["kw", "AND"], ["", " week_num = "], ["num", "46"]],
        [["kw", "GROUP BY"], ["", " prod_day "], ["kw", "ORDER BY"], ["", " prod_day "], ["kw", "ASC"]],
      ],
    },
    {
      q: "Which stores will run out of top SKUs before Friday?",
      time: "2.1s",
      rowsLabel: "4 rows",
      topics: ["days_of_cover", "top_50_skus", "on_hand", "store_inventory", "pos_sales"],
      kb: "Days of cover = current_on_hand ÷ trailing_14d_velocity · Filtered to top 50 revenue SKUs with < 3 days remaining.",
      sqlLines: [
        [["kw", "SELECT"], ["", " store_id, sku_id, "], ["fn", "ROUND"], ["", "(on_hand / avg_daily_units, 1) "], ["kw", "AS"], ["", " days_cover"]],
        [["kw", "FROM"], ["", " "], ["str", "\"inventory\".\"on_hand\""], ["", " i"]],
        [["kw", "JOIN"], ["", " "], ["str", "\"pos\".\"sales_velocity\""], ["", " v "], ["kw", "USING"], ["", " (store_id, sku_id)"]],
        [["kw", "WHERE"], ["", " v.revenue_rank <= 50 "], ["kw", "AND"], ["", " (on_hand / avg_daily_units) < 3.0"]],
        [["kw", "ORDER BY"], ["", " days_cover "], ["kw", "ASC LIMIT"], ["", " 7;"]],
      ],
      editorSql: [
        [["kw", "SELECT"], ["", " "], ["str", "\"store_id\""], ["", ", "], ["fn", "COUNT"], ["", "(*) "], ["kw", "AS"], ["", " at_risk_skus,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"days_cover\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " avg_days_cover,"]],
        [["", "  "], ["fn", "MIN"], ["", "("], ["str", "\"days_cover\""], ["", ") "], ["kw", "AS"], ["", " min_days_cover,"]],
        [["", "  "], ["fn", "SUM"], ["", "("], ["str", "\"units_short\""], ["", ") "], ["kw", "AS"], ["", " projected_shortfall"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"inventory\".\"store_cover\""]],
        [["kw", "WHERE"], ["", " "], ["str", "\"days_cover\""], ["", " < "], ["num", "3.0"], ["", " "], ["kw", "GROUP BY"], ["", " "], ["str", "\"store_id\""]],
        [["kw", "ORDER BY"], ["", " avg_days_cover "], ["kw", "ASC"]],
      ],
      sources: ["pos.sales_daily", "inventory.on_hand", "ecom.orders"],
      summaryPre: "",
      fig: "7 stores",
      summaryPost: " are projected to stock out of 4 top-selling SKUs before Friday afternoon, led by Austin North and Chicago Loop with under 1.5 days of cover.",
      act: "Draft 7 store-to-store rebalancing transfers",
      chartTitle: "Lowest Days of Cover (Top 50 SKUs)",
      chartSub: "Stores projected to hit zero stock before Friday close.",
      series: [
        { label: "Austin N.", val: "1.1d", pct: 28 },
        { label: "Chicago Loop", val: "1.4d", pct: 35 },
        { label: "Seattle S.", val: "1.9d", pct: 48 },
        { label: "Denver W.", val: "2.4d", pct: 60 },
      ],
      foot: [["At Risk", "7 stores"], ["Avg Cover", "1.7 days"], ["Critical", "Austin N. (1.1d)"]],
      lineTitle: "Projected Top-SKU Cover Depletion (Mon–Sun)",
      lineSub: "Forecasted average days of stock remaining across at-risk flagship stores.",
      linePts: [4.2, 3.5, 2.7, 1.9, 1.1, 0.4, 0.2],
      lineLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      lineMin: 0,
      lineMax: 5,
      lineUnit: "d",
      lineFoot: [["Mon Stock", "4.2d"], ["Fri Close", "1.1d"], ["Threshold", "< 3.0d"]],
      tableCols: ["store_id", "at_risk_skus", "avg_cover", "min_cover", "units_short"],
      tableRows: [
        ["Austin North", "6", "1.1d", "0.7d", "320"],
        ["Chicago Loop", "5", "1.4d", "0.9d", "275"],
        ["Seattle South", "4", "1.9d", "1.2d", "190"],
        ["Denver West", "3", "2.4d", "1.8d", "140"],
      ],
      codeSql: [
        [["cm", "-- Chart 1 (Bar): Lowest Days of Cover (Top 50 SKUs)"]],
        [["kw", "SELECT"]],
        [["", "  "], ["str", "\"store_id\""], ["", " "], ["kw", "AS"], ["", " store_id,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"days_cover\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " days_cover"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"inventory\".\"store_cover\""]],
        [["kw", "WHERE"], ["", " "], ["str", "\"days_cover\""], ["", " < "], ["num", "3.0"]],
        [["kw", "GROUP BY"], ["", " "], ["str", "\"store_id\""], ["", " "], ["kw", "ORDER BY"], ["", " days_cover "], ["kw", "ASC LIMIT"], ["", " "], ["num", "20"]],
        [[""]],
        [["cm", "-- Chart 2 (Line): Projected Cover Depletion (Mon–Sun)"]],
        [["kw", "SELECT"]],
        [["", "  forecast_day,"]],
        [["", "  "], ["fn", "ROUND"], ["", "("], ["fn", "AVG"], ["", "("], ["str", "\"projected_cover_days\""], ["", "), "], ["num", "1"], ["", ") "], ["kw", "AS"], ["", " avg_cover_days"]],
        [["kw", "FROM"], ["", " "], ["str", "\"lakehouse\".\"inventory\".\"cover_forecast_7d\""]],
        [["kw", "GROUP BY"], ["", " forecast_day "], ["kw", "ORDER BY"], ["", " forecast_day "], ["kw", "ASC"]],
      ],
    },
  ];

  const qBox = document.getElementById("ds-ask-q");
  const picksBox = document.getElementById("ds-ask-picks");
  const gridBox = document.getElementById("ds-ask-grid");
  const ansBox = document.getElementById("ds-ask-ans");
  const sideBox = document.getElementById("ds-ask-side");
  const rerunBtn = document.getElementById("ds-ask-rerun");
  if (!qBox || !picksBox || !gridBox || !ansBox || !sideBox || !rerunBtn) return;

  const chatShell = sideBox.closest(".dti-chat-shell");
  let activeQ = 0, askStep = reduceMotion ? 5 : 0, askTimer = null, isInView = false;
  let cotOpen = true, sideTab = "query", sideOpen = reduceMotion, tableFilter = "";

  const pickBtns = QUESTIONS.map((item, idx) => {
    const btn = h("button", { type: "button", class: "ds-ask-pick", "aria-pressed": "false", text: item.q });
    btn.addEventListener("click", () => runAsk(idx));
    picksBox.appendChild(btn);
    return btn;
  });

  function renderSqlCode(sqlLines) {
    return h("pre", { class: "dti-sql-card" }, [
      h("code", {}, sqlLines.flatMap((parts, idx) => {
        const nodes = parts.map(([kind, txt]) =>
          kind ? h("span", { class: `dti-sql-${kind}`, text: txt }) : document.createTextNode(txt));
        if (idx < sqlLines.length - 1) nodes.push(document.createTextNode("\n"));
        return nodes;
      })),
    ]);
  }

  function renderNumberedEditor(lines, labelText) {
    const plain = lines.map((parts) => parts.map(([, txt]) => txt).join("")).join("\n");
    return h("div", { class: "dti-editor", role: "region", "aria-label": labelText }, [
      h("span", { class: "dti-editor-lock", title: "Read-only query", "aria-hidden": "true" }, [
        svgIcon("M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z", 13, "currentColor"),
      ]),
      h("div", { class: "dti-editor-scroll" }, lines.map((parts, idx) =>
        h("div", { class: "dti-editor-line" }, [
          h("span", { class: "dti-editor-ln", text: String(idx + 1) }),
          h("span", { class: "dti-editor-code" }, parts.map(([kind, txt]) =>
            kind ? h("span", { class: `dti-ed-${kind}`, text: txt }) : document.createTextNode(txt))),
        ]))),
      h("span", { "data-plain": plain, hidden: "" }),
    ]);
  }

  function renderLineChartSvg(cq) {
    const W = 380, H = 122, padL = 32, padR = 12, padT = 12, padB = 10;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const span = Math.max(1, cq.lineMax - cq.lineMin);
    const coords = cq.linePts.map((v, i) => {
      const x = padL + (i / Math.max(1, cq.linePts.length - 1)) * plotW;
      const y = padT + (1 - (v - cq.lineMin) / span) * plotH;
      return [Number(x.toFixed(1)), Number(y.toFixed(1)), v];
    });
    const lineD = coords.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
    const areaD = `${lineD} L${coords[coords.length - 1][0]} ${padT + plotH} L${coords[0][0]} ${padT + plotH} Z`;
    const gridVals = [cq.lineMax, Math.round((cq.lineMax + cq.lineMin) / 2), cq.lineMin];

    return svgEl("svg", { class: "dti-linechart-box", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${cq.lineTitle} line chart` }, [
      svgEl("defs", {}, [
        svgEl("linearGradient", { id: "dti-line-fill", x1: "0", y1: "0", x2: "0", y2: "1" }, [
          svgEl("stop", { offset: "0%", "stop-color": "#fa7315", "stop-opacity": "0.32" }),
          svgEl("stop", { offset: "100%", "stop-color": "#fa7315", "stop-opacity": "0.02" }),
        ]),
      ]),
      ...gridVals.map((gv) => {
        const gy = padT + (1 - (gv - cq.lineMin) / span) * plotH;
        const txt = svgEl("text", { x: padL - 6, y: gy + 3, "text-anchor": "end", fill: "var(--ink-faint)", "font-family": "var(--font-mono)", "font-size": "9.5" });
        txt.textContent = `${gv}${cq.lineUnit}`;
        return svgEl("g", {}, [
          svgEl("line", { x1: padL, y1: gy, x2: W - padR, y2: gy, stroke: "var(--line)", "stroke-dasharray": "3 3" }),
          txt,
        ]);
      }),
      svgEl("path", { d: areaD, fill: "url(#dti-line-fill)" }),
      svgEl("path", { class: "ds-draw", d: lineD, fill: "none", stroke: "var(--orange)", "stroke-width": 2.2, "stroke-linecap": "round", "stroke-linejoin": "round" }),
      ...coords.map(([cx, cy]) =>
        svgEl("circle", { cx, cy, r: 3.3, fill: "var(--surface)", stroke: "var(--orange)", "stroke-width": 2 })),
    ]);
  }

  function renderSide() {
    const cq = QUESTIONS[activeQ];
    const ready = askStep >= 5;
    const sqlReady = askStep >= 4;
    const tabReady = sideTab === "query" ? sqlReady : ready;
    const tabs = [["query", "Query"], ["table", "Table"], ["charts", "Charts"], ["code", "Code"]];
    const titles = {
      query: "DTIs AI Generated SQL Query",
      table: "Query Result Table",
      charts: "AI Generated Charts",
      code: "Chart Configuration Code",
    };

    const tabBar = h("div", { class: "dti-side-tabs", role: "tablist", "aria-label": "AI output view" }, tabs.map(([id, label]) => {
      const b = h("button", { type: "button", role: "tab", class: "dti-side-tab", "aria-selected": String(sideTab === id), text: label });
      b.addEventListener("click", () => {
        sideTab = id;
        renderSide();
        syncArtifactButtons();
      });
      return b;
    }));

    const headActions = [];
    if (tabReady && (sideTab === "query" || sideTab === "code")) {
      const sourceLines = sideTab === "query" ? cq.editorSql : cq.codeSql;
      const plainText = sourceLines.map((parts) => parts.map(([, txt]) => txt).join("")).join("\n");
      const copyBtn = h("button", { type: "button", class: "dti-side-iconbtn", text: "Copy" });
      copyBtn.addEventListener("click", () => {
        if (navigator.clipboard) navigator.clipboard.writeText(plainText).catch(() => {});
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => { copyBtn.textContent = "Copy"; }, 1200);
      });
      if (sideTab === "query") {
        const runBtn = h("button", { type: "button", class: "dti-side-iconbtn", title: "View query results" }, [
          svgIcon("M7 5v14l11-7z", 12, "currentColor"),
        ]);
        runBtn.addEventListener("click", () => {
          sideTab = "table";
          renderSide();
          syncArtifactButtons();
        });
        headActions.push(runBtn);
      }
      headActions.push(copyBtn);
    }

    let bodyNode;
    if (!tabReady) {
      bodyNode = h("div", { class: "dti-side-card" }, [
        h("div", {}, [
          h("div", { class: "dti-chart-title", text: cq.chartTitle }),
          h("div", { class: "dti-chart-sub", text: "Waiting for Chain of Thought to finish query execution..." }),
        ]),
        h("div", { style: "display:flex;flex-direction:column;gap:14px;padding:12px 0;" }, ["78%", "92%", "64%", "85%"].map((w) => h("div", { class: "dti-sk", style: `width:${w};height:16px;` }))),
      ]);
    } else if (sideTab === "charts") {
      bodyNode = h("div", { class: "dti-charts-stack" }, [
        h("div", { class: "dti-chart-card" }, [
          h("div", { class: "dti-chart-head" }, [
            h("div", {}, [
              h("div", { class: "dti-chart-title", text: cq.chartTitle }),
              h("div", { class: "dti-chart-sub", text: cq.chartSub }),
            ]),
            h("span", { class: "dti-cot-pill", text: "Bar" }),
          ]),
          h("div", { class: "dti-hbars", role: "img", "aria-label": `${cq.chartTitle} horizontal bar chart` }, cq.series.map((row, j) =>
            h("div", { class: "dti-hbar-row" }, [
              h("span", { class: "dti-hbar-lbl", text: row.label }),
              h("div", { class: "dti-hbar-track" }, [
                h("div", { class: "dti-hbar-fill", style: `width:${row.pct}%;animation-delay:${(j * 0.08).toFixed(2)}s;` }),
              ]),
              h("span", { class: "dti-hbar-val", text: row.val }),
            ]))),
          h("div", { class: "dti-chart-foot" }, cq.foot.map(([k, v]) =>
            h("span", {}, [document.createTextNode(k), h("strong", { text: v })]))),
        ]),
        h("div", { class: "dti-chart-card" }, [
          h("div", { class: "dti-chart-head" }, [
            h("div", {}, [
              h("div", { class: "dti-chart-title", text: cq.lineTitle }),
              h("div", { class: "dti-chart-sub", text: cq.lineSub }),
            ]),
            h("span", { class: "dti-cot-pill", text: "Line" }),
          ]),
          renderLineChartSvg(cq),
          h("div", { class: "dti-linechart-x" }, cq.lineLabels.map((lbl) => h("span", { text: lbl }))),
          h("div", { class: "dti-chart-foot" }, cq.lineFoot.map(([k, v]) =>
            h("span", {}, [document.createTextNode(k), h("strong", { text: v })]))),
        ]),
      ]);
    } else if (sideTab === "table") {
      const qTerm = tableFilter.trim().toLowerCase();
      const filteredRows = qTerm
        ? cq.tableRows.filter((row) => row.some((cell) => String(cell).toLowerCase().includes(qTerm)))
        : cq.tableRows;
      const searchInput = h("input", {
        type: "search",
        value: tableFilter,
        placeholder: `Search in current view, from 1 to ${cq.tableRows.length}`,
        "aria-label": "Filter query results",
      });
      const tbody = h("tbody", {}, filteredRows.map((row) => h("tr", {}, row.map((cell) => h("td", { text: cell })))));
      const countLbl = h("span", { text: filteredRows.length ? `1 to ${filteredRows.length} of ${cq.tableRows.length} entries` : "0 matching entries" });

      searchInput.addEventListener("input", () => {
        tableFilter = searchInput.value;
        const term = tableFilter.trim().toLowerCase();
        const nextRows = term
          ? cq.tableRows.filter((row) => row.some((cell) => String(cell).toLowerCase().includes(term)))
          : cq.tableRows;
        tbody.replaceChildren(...nextRows.map((row) => h("tr", {}, row.map((cell) => h("td", { text: cell })))));
        countLbl.textContent = nextRows.length ? `1 to ${nextRows.length} of ${cq.tableRows.length} entries` : "0 matching entries";
      });

      bodyNode = h("div", { class: "dti-table-shell" }, [
        h("div", { class: "dti-table-search" }, [
          svgIcon("M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35", 13, "currentColor"),
          searchInput,
          h("span", { class: "dti-kbd", text: "⌘ 1" }),
        ]),
        h("div", { class: "dti-table-scroll" }, [
          h("table", { class: "dti-side-table" }, [
            h("thead", {}, [h("tr", {}, cq.tableCols.map((col) => h("th", { text: col })))]),
            tbody,
          ]),
        ]),
        h("div", { class: "dti-table-foot" }, [
          countLbl,
          h("div", { class: "dti-table-pager" }, [
            h("span", { class: "dti-pager-pill", text: "50 ⌄" }),
            h("span", { class: "dti-pager-pill", text: "«" }),
            h("span", { class: "dti-pager-pill", text: "‹" }),
            h("span", { class: "dti-pager-pill is-cur", text: "1" }),
          ]),
        ]),
      ]);
    } else if (sideTab === "query") {
      bodyNode = renderNumberedEditor(cq.editorSql, "DTIs AI Generated SQL Query");
    } else {
      bodyNode = renderNumberedEditor(cq.codeSql, "Chart Configuration Code");
    }

    const closeBtn = h("button", { type: "button", class: "dti-side-close", "aria-label": "Close details panel", title: "Close panel" }, [
      svgIcon("M18 6 6 18M6 6l12 12", 14, "currentColor"),
    ]);
    closeBtn.addEventListener("click", () => {
      sideOpen = false;
      if (chatShell) chatShell.classList.remove("has-side");
      syncArtifactButtons();
    });

    sideBox.replaceChildren(
      h("div", { class: "dti-side-head" }, [
        h("span", { class: "dti-side-title", text: titles[sideTab] }),
        h("div", { class: "dti-side-actions" }, [
          h("span", { class: "dti-cot-pill", text: ready ? "Verified" : "SQL Ready" }),
          closeBtn,
        ]),
      ]),
      h("div", { class: "dti-side-subrow" }, [
        tabBar,
        headActions.length ? h("div", { class: "dti-side-actions" }, headActions) : null,
      ].filter(Boolean)),
      bodyNode
    );
  }

  function syncArtifactButtons() {
    ansBox.querySelectorAll("[data-side-target]").forEach((btn) => {
      btn.classList.toggle("is-active", sideOpen && btn.getAttribute("data-side-target") === sideTab);
    });
  }

  function renderAsk() {
    const cq = QUESTIONS[activeQ];
    pickBtns.forEach((b, i) => b.setAttribute("aria-pressed", String(i === activeQ)));
    if (askStep === 0 || !qBox.firstChild || qBox.textContent !== cq.q) {
      qBox.replaceChildren(h("span", { class: askStep === 0 && !reduceMotion ? "ds-ask-typ" : "", text: cq.q }));
    }

    const done = askStep >= 5;
    const brainSvg = svgIcon(ASK_ICONS.brain, 16, done ? "var(--orange)" : "currentColor");
    brainSvg.setAttribute("class", `dti-cot-brain${done ? "" : " is-thinking"}`);
    const chevSvg = svgIcon(ASK_ICONS.chevron, 14, "currentColor");
    chevSvg.setAttribute("class", "dti-cot-chevron");

    const cotToggle = h("button", {
      type: "button",
      class: "dti-cot-toggle",
      "aria-expanded": String(cotOpen),
    }, [
      brainSvg,
      done
        ? h("span", { html: `<strong>Chain of Thought</strong> · Thought for ${cq.time}` })
        : h("span", { html: `<strong>Thinking...</strong> · Analyzing your request` }),
      chevSvg,
    ]);

    const timeline = h("div", { class: "dti-cot-timeline" });
    const collapseWrap = h("div", { class: "dti-cot-collapse", "data-open": String(cotOpen) }, [
      h("div", { class: "dti-cot-collapse-inner" }, [timeline]),
    ]);

    cotToggle.addEventListener("click", () => {
      cotOpen = !cotOpen;
      cotToggle.setAttribute("aria-expanded", String(cotOpen));
      collapseWrap.setAttribute("data-open", String(cotOpen));
    });

    const addStep = (stepNum, iconPath, stateClass, labelNode, extraNode) => {
      const animate = !reduceMotion && askStep === stepNum;
      timeline.appendChild(h("div", { class: `dti-cot-step${animate ? " is-entering" : ""}` }, [
        h("span", { class: `dti-cot-ico ${stateClass}` }, [svgIcon(iconPath, 13, "currentColor")]),
        h("div", { class: "dti-cot-body" }, [labelNode, extraNode].filter(Boolean)),
      ]));
    };

    if (askStep === 0) {
      addStep(
        0,
        ASK_ICONS.bulb,
        "is-active",
        h("div", { class: "dti-cot-label is-strong", text: "Analyzing your request..." }),
        h("div", { class: "dti-sk", style: "width:68%;" })
      );
    }

    if (askStep >= 1) {
      const chipAnim = !reduceMotion && askStep === 1;
      addStep(
        1,
        ASK_ICONS.tag,
        askStep === 1 ? "is-active" : "is-done",
        h("div", { class: "dti-cot-label is-strong", text: "Picked up on" }),
        h("div", { class: "dti-cot-chips" }, cq.topics.map((t, j) =>
          h("span", {
            class: `dti-topic-chip${chipAnim ? " is-entering" : ""}`,
            style: chipAnim ? `animation-delay:${(j * 0.045).toFixed(3)}s;` : "",
            text: t,
          })))
      );
    }

    if (askStep >= 2) {
      addStep(
        2,
        ASK_ICONS.bulb,
        askStep === 2 ? "is-active" : "is-done",
        h("div", { class: "dti-cot-label", text: "Searching your knowledge base for context..." }),
        h("div", { class: "dti-kb-note", text: cq.kb })
      );
    }

    if (askStep >= 3) {
      const gotData = askStep >= 4;
      addStep(
        3,
        gotData ? ICONS.check : ICONS.db,
        gotData ? "is-done" : "is-active",
        h("div", { class: "dti-cot-label" }, [
          h("span", { text: gotData ? "Got the data — processing results" : "Querying the database..." }),
          gotData ? h("span", { class: "dti-cot-pill", text: cq.rowsLabel }) : null,
        ])
      );
    }

    if (askStep >= 4) {
      addStep(
        4,
        ASK_ICONS.sql,
        askStep === 4 ? "is-active" : "is-done",
        h("div", { class: "dti-cot-label is-strong", text: "Generated SQL query" }),
        renderSqlCode(cq.sqlLines)
      );
    }

    gridBox.replaceChildren(cotToggle, collapseWrap);

    if (done) {
      const makeArtifact = (targetTab, iconPath, title, sub) => {
        const btn = h("button", {
          type: "button",
          class: `dti-artifact-btn${sideOpen && sideTab === targetTab ? " is-active" : ""}`,
          "data-side-target": targetTab,
        }, [
          h("span", { class: "dti-artifact-left" }, [
            h("span", { class: "dti-artifact-ico" }, [svgIcon(iconPath, 15, "currentColor")]),
            h("span", { class: "dti-artifact-meta" }, [
              h("strong", { text: title }),
              h("span", { text: sub }),
            ]),
          ]),
          svgIcon(ICONS.table, 14, "var(--ink-faint)"),
        ]);
        btn.addEventListener("click", () => {
          sideOpen = true;
          sideTab = targetTab;
          if (chatShell) chatShell.classList.add("has-side");
          renderSide();
          syncArtifactButtons();
        });
        return btn;
      };

      ansBox.replaceChildren(h("div", { class: "dti-summary-wrap" }, [
        h("div", { class: "dti-summary-h", text: "Executive Summary" }),
        h("p", {
          class: "dti-summary-p",
          html: `${cq.summaryPre}<span class="dti-ans-fig">${cq.fig}</span>${cq.summaryPost}`,
        }),
        h("div", { class: "dti-sources-row" }, [
          h("span", { text: "Sources:" }),
          ...cq.sources.map((src) => h("span", { class: "dti-src-tag", text: src })),
        ]),
        h("div", { class: "dti-artifacts" }, [
          makeArtifact("query", ASK_ICONS.sql, "Query Runner", "View and inspect the generated SQL query."),
          makeArtifact("charts", ICONS.bars, "Chart Viewer", "Inspect AI generated visualizations and metrics."),
        ]),
      ]));
    } else {
      ansBox.replaceChildren();
    }

    if (askStep === 4) sideOpen = true;
    if (chatShell) chatShell.classList.toggle("has-side", sideOpen);
    renderSide();
  }

  function runAsk(i) {
    activeQ = i;
    cotOpen = true;
    tableFilter = "";
    clearInterval(askTimer);
    if (reduceMotion) {
      askStep = 5;
      sideOpen = true;
      sideTab = "query";
      renderAsk();
      return;
    }
    askStep = 0;
    sideOpen = false;
    sideTab = "query";
    renderAsk();
    askTimer = setInterval(() => {
      askStep++;
      renderAsk();
      if (askStep >= 5) clearInterval(askTimer);
    }, 820);
  }

  const composerInput = document.getElementById("ds-ask-input");
  const triggerFromComposer = () => {
    const val = composerInput ? composerInput.value.trim().toLowerCase() : "";
    let idx = activeQ;
    if (val.includes("yield") || val.includes("line")) idx = 1;
    else if (val.includes("store") || val.includes("sku") || val.includes("friday")) idx = 2;
    else if (val) idx = 0;
    if (composerInput) composerInput.value = "";
    runAsk(idx);
  };
  rerunBtn.addEventListener("click", triggerFromComposer);
  if (composerInput) {
    composerInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        triggerFromComposer();
      }
    });
  }
  if (reduceMotion) {
    renderAsk();
  } else {
    renderAsk();
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !isInView) {
        isInView = true;
        runAsk(activeQ);
      } else if (!entry.isIntersecting && isInView) {
        isInView = false;
        clearInterval(askTimer);
        askStep = 0;
        sideOpen = false;
        sideTab = "query";
        renderAsk();
      }
    }, { rootMargin: "-15% 0px -25% 0px", threshold: 0.05 }); io.observe(chatShell || askRoot); cleanups.push(() => { io.disconnect(); clearInterval(askTimer); });
  }

  return () => cleanups.forEach((f) => f());
}