export const A = (p) => `/assets/${p}`;

const SITE = "https://www.datatoinsights.ai";
// Icon paths are 24×24 stroke icons, same as the original site's menu.
export const NAV = [
  { label: "Resources", items: [
    { label: "Blog", sub: "Insights and updates", href: `${SITE}/blog`, icon: ["M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z", "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"] },
    { label: "Case Studies", sub: "Real-world success stories", href: `${SITE}/case-studies`, icon: ["M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z", "M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"] },
    { label: "Demo video", sub: "Watch the product in action", href: `${SITE}/demo-video`, icon: ["M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z", "m10 8 6 4-6 4z"] },
  ] },
  { label: "Industries", items: [
    { label: "Retail", sub: "Retail team optimization", href: `${SITE}/industries/retail`, icon: ["M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z", "M3 6h18", "M16 10a4 4 0 0 1-8 0"] },
    { label: "Inspections", sub: "Quality assurance workflows", href: `${SITE}/industries/inspections`, icon: ["M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z", "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2", "m9 14 2 2 4-4"] },
    { label: "CPG", sub: "Consumer packaged goods", href: `${SITE}/industries/cpg`, icon: ["m7.5 4.27 9 5.15", "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z", "m3.3 7 8.7 5 8.7-5", "M12 22V12"] },
    { label: "Manufacturing", sub: "Production excellence", href: `${SITE}/industries/manufacturing`, icon: ["M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z", "M17 18h1", "M12 18h1", "M7 18h1"] },
  ] },
  { label: "Integrations", href: "#integrations" },
  { label: "Security", href: `${SITE}/security` },
  { label: "Docs", href: `${SITE}/docs` },
  { label: "Contact Us", href: `${SITE}/start-free-trial` },
];

export const TRUSTED = [
  { name: "Collateral Specialists Inc.", src: "testimonials/csi.png", solid: true },
  { name: "ProCaps Laboratories", src: "testimonials/procaps.svg" },
  { name: "ROX Bev", src: "testimonials/roxbev.png", dark: true },
  { name: "Paradym Data", src: "testimonials/paradym.webp", dark: true },
  { name: "UC Berkeley", src: "testimonials/berkeley.svg" },
];

export const SOURCES = [
  { name: "PostgreSQL", src: "integrations/postgresql.png" },
  { name: "Snowflake", src: "integrations/snowflake.png" },
  { name: "Salesforce", src: "integrations/salesforce.png" },
  { name: "Databricks", src: "integrations/databricks.png" },
  { name: "MySQL", src: "integrations/mysql.png" },
  { name: "MS SQL Server", src: "integrations/ms-sql-server.png" },
  { name: "Excel", src: "integrations/excel.png" },
  { name: "Notion", src: "integrations/notion.png" },
  { name: "SharePoint", src: "integrations/sharepoint.png" },
  { name: "CSV", src: "integrations/csv.png" },
];

export const PHASES = [
  {
    n: "01", name: "Connect", color: "#fa7315", title: "Every table, mapped.",
    body: "Point it at your warehouse, CRM and the spreadsheets nobody admits to. It finds every table and how they relate.",
    stat: "5 sources Â· 4 tables Â· 3 relations",
  },
  {
    n: "02", name: "Prepare", color: "#0d9488", title: "Every field, checked.",
    body: "128 quality checks run before a single number reaches you. Nulls, duplicates and broken keys get caught here, not in the board meeting.",
    stat: "128 checks Â· 4 issues found",
  },
  {
    n: "03", name: "Clean", color: "#7c3aed", title: "Organized into numbers that matter.",
    body: "Messy values become consistent fields, and fields become the metrics your team already argues about. Every fix keeps its lineage.",
    stat: "4 issues fixed Â· lineage kept",
  },
  {
    n: "04", name: "Ask", color: "#d97706", title: "One question. A traced answer.",
    body: "Ask in plain English. You get the answer, the SQL behind it and the three tables it came from.",
    stat: "Answered in 2.4s Â· traced to 3 sources",
  },
  {
    n: "05", name: "Act", color: "#db2777", title: "Then it acts.",
    body: "Turn an answer into a workflow. It drafts the action, waits for your approval, and logs what it did.",
    stat: "Approved Â· 3 actions logged",
  },
];

export const JOBS = [
  {
    name: "Reporting", color: "#db2777", before: "4 days a cycle", after: "Runs itself",
    old: [["Export from ERP", 2], ["Clean in spreadsheets", 4], ["Build the deck", 3], ["Review and email", 2]],
    neu: [["Scheduled report", 2.1], ["Alert on change", 1.9]], free: 8,
    shifts: [["Monthly deck", "Live report"], ["Static numbers", "Traced numbers"], ["You pull it", "It comes to you"]],
    statLabel: "Monthly reporting", stat: ["4d", "2h"],
  },
  {
    name: "Data engineering", color: "#0d9488", before: "3 weeks per source", after: "Hours per source",
    old: [["Hand-build pipelines", 4], ["Write quality checks", 3], ["Fix broken jobs", 3], ["Document lineage", 2]],
    neu: [["Managed connector", 2.1], ["Auto checks & fixes", 2]], free: 7.9,
    shifts: [["Hand-built ETL", "Managed pipelines"], ["Broken-job tickets", "Fixes you approve"], ["Wiki lineage", "Lineage by default"]],
    statLabel: "New source live", stat: ["3w", "4h"],
  },
  {
    name: "Analytics", color: "#d97706", before: "5 days per question", after: "Minutes per question",
    old: [["Ticket to data team", 3], ["Wait in queue", 4], ["Write SQL", 2], ["Back-and-forth", 3]],
    neu: [["Ask in plain English", 2.2], ["Traced answer", 1.8]], free: 8,
    shifts: [["A queue", "An answer"], ["SQL", "Plain English"], ["An insight", "An action"]],
    statLabel: "Time to answer", stat: ["5d", "3m"],
  },
];

export const QUESTIONS = [
  {
    q: "Why did fill rate drop last quarter?",
    time: "2.4s",
    sources: ["orders", "shipments", "inventory.stock_daily"],
    sql: [
      "SELECT supplier_id,",
      "       ROUND(AVG(fill_rate), 1) AS avg_fill_rate",
      "FROM   lakehouse.supply.orders_q3",
      "GROUP  BY supplier_id",
      "ORDER  BY avg_fill_rate ASC;",
    ],
    pre: "Overall fill rate dropped by ", fig: "6.2 pts",
    post: " last quarter. The decline is concentrated in 3 core SKUs from supplier SP-3, where transit delays passed 4.5 days in August and September.",
    act: "Expedite 3 delayed POs and notify procurement lead",
    chart: "On-time fill rate by supplier",
    series: [["SP-3 (Delayed)", "61.4%", 61], ["SP-7 (West)", "83.2%", 83], ["SP-2 (North)", "88.9%", 89], ["SP-1 (Core)", "94.6%", 95]],
    line: [88.4, 89.1, 87.6, 86.8, 84.5, 76.2, 74.8, 79.4], lineMin: 70, lineMax: 95,
  },
  {
    q: "Why did yield drop on Line 3 last week?",
    time: "1.9s",
    sources: ["mes.line_events", "quality.inspections", "erp.material_lots"],
    sql: [
      "SELECT lot_id,",
      "       ROUND(AVG(yield_pct), 1) AS avg_yield_pct",
      "FROM   lakehouse.mes.line_events",
      "WHERE  line_name = 'Line 3'",
      "GROUP  BY lot_id ORDER BY avg_yield_pct;",
    ],
    pre: "Line 3 scrap spiked right after resin lot ", fig: "#4471",
    post: " entered production on Tuesday, pulling shift yield to 74.2% while other lots held above 91%.",
    act: "Quarantine lot #4471 and alert quality engineering",
    chart: "Line 3 yield by resin lot",
    series: [["Lot #4471", "74.2%", 74], ["Lot #4469", "89.8%", 90], ["Lot #4473", "92.1%", 92], ["Lot #4470", "93.4%", 93]],
    line: [92.4, 74.2, 76.8, 88.5, 91.2, 92.6, 93.1], lineMin: 70, lineMax: 96,
  },
  {
    q: "Which stores will run out of top SKUs before Friday?",
    time: "2.1s",
    sources: ["pos.sales_daily", "inventory.on_hand", "ecom.orders"],
    sql: [
      "SELECT store_id,",
      "       ROUND(on_hand / avg_daily_units, 1) AS days_cover",
      "FROM   inventory.on_hand JOIN pos.sales_velocity",
      "WHERE  revenue_rank <= 50 AND days_cover < 3",
      "ORDER  BY days_cover ASC;",
    ],
    pre: "", fig: "7 stores",
    post: " are projected to stock out of 4 top-selling SKUs before Friday, led by Austin North and Chicago Loop with under 1.5 days of cover.",
    act: "Draft 7 store-to-store rebalancing transfers",
    chart: "Lowest days of cover (top 50 SKUs)",
    series: [["Austin N.", "1.1d", 28], ["Chicago Loop", "1.4d", 35], ["Seattle S.", "1.9d", 48], ["Denver W.", "2.4d", 60]],
    line: [4.2, 3.5, 2.7, 1.9, 1.1, 0.4, 0.2], lineMin: 0, lineMax: 5,
  },
];

export const INDUSTRIES = [
  {
    name: "Retail", img: "industries/retail.webp",
    lead: "Help shoppers and staff with answers that match your products and your store rules.",
    points: ["Warn before items run out", "Handle returns by your policy", "Rebalance stock between stores"],
    metric: ["7 stores", "flagged before stock-out"],
  },
  {
    name: "Manufacturing", img: "industries/manufacturing.webp",
    lead: "Ask about quality, repairs and supply, and get answers from your own factory records.",
    points: ["Trace faults through repair logs", "Draft requests to suppliers", "Watch for changes in quality"],
    metric: ["Lot #4471", "traced in 1.9s"],
  },
  {
    name: "CPG", img: "industries/cpg.webp",
    lead: "See fill rate, promo lift and supplier performance in one place, down to the SKU.",
    points: ["Spot supplier delays early", "Measure promo lift by channel", "Forecast demand by region"],
    metric: ["6.2 pts", "fill-rate drop explained"],
  },
  {
    name: "Inspections", img: "industries/inspections.webp",
    lead: "Track every inspection, payout and turnaround without stitching spreadsheets together.",
    points: ["Monitor turnaround by region", "Check payout approvals", "Flag inspections stuck in review"],
    metric: ["1.15M", "inspections tracked"],
  },
];

export const STACK = [
  {
    name: "Integration", color: "#3b82f6",
    lead: "Connects databases, warehouses, APIs and files, and keeps pipelines in sync so every insight uses the same data.",
    points: ["Connects in minutes, not sprints", "Normalizes schemas without manual ETL", "Keeps pipelines fresh"],
  },
  {
    name: "Understanding", color: "#fa7315",
    lead: "Reads your datasets to find structure, keys and relationships, and builds one catalog across every source.",
    points: ["Detects tables, schemas and keys", "Maps relationships across sources", "One catalog of your business data"],
  },
  {
    name: "Semantic", color: "#7c3aed",
    lead: "Maps every column and metric to plain business terms, so a question in English resolves to the right logic.",
    points: ["Raw columns become business terms", "One definition per metric", "Questions grounded in verified logic"],
  },
  {
    name: "Agentic", color: "#16a34a",
    lead: "Interprets intent, breaks big questions into steps, and runs the SQL, charts and alerts on its own.",
    points: ["Breaks down complex questions", "Orchestrates SQL, charts and alerts", "Adapts to how your team works"],
  },
];

export const TESTIMONIALS = [
  { quote: "DataToInsights transformed how we handle collateral tracking. What used to take days now happens in real-time, giving us visibility we never had before.", hl: "now happens in real-time",
    name: "VP of Operations", role: "Operations leadership", initials: "VO",
    company: "Collateral Specialists Inc.", companyLogo: "testimonials/csi.png", iconLogo: true, site: "https://csina.com" },
  { quote: "The platform integrated seamlessly with our existing systems. We went from scattered spreadsheets to a unified dashboard in weeks, not months.", hl: "in weeks, not months",
    name: "Roshan Dhakal", role: "Director of Enterprise Applications & Business Intelligence", photo: "testimonials/roshan-dhakal.jpg",
    company: "ProCaps Laboratories", companyLogo: "testimonials/procaps.svg", site: "https://www.procaps.com", li: "https://www.linkedin.com/in/roshan-dhakal977/" },
  { quote: "As a fast-growing beverage brand, we needed analytics that could scale with us. DataToInsights delivered exactly that, actionable insights without the complexity.", hl: "actionable insights without the complexity",
    name: "Ryan Halleman", role: "Founder", photo: "testimonials/ryan-halleman.jpg",
    company: "ROX Bev", companyLogo: "testimonials/roxbev.png", darkLogo: true, site: "https://roxbev.com", li: "https://www.linkedin.com/in/ryan-halleman-16790594/" },
  { quote: "I've worked with dozens of data platforms. DataToInsights stands out for its ability to surface the insights that actually matter to decision-makers.", hl: "the insights that actually matter",
    name: "Jonathan Hooten", role: "Beverage Strategy & Data Consultant", photo: "testimonials/jonathan-hooten.jpg",
    company: "Paradym Data", companyLogo: "testimonials/paradym.webp", darkLogo: true, site: "https://www.paradymdata.com", li: "https://www.linkedin.com/in/jonathan-hooten-130593/" },
  { quote: "From a research perspective, DataToInsights demonstrates a sophisticated approach to data transformation, bridging the gap between raw data and strategic intelligence.", hl: "bridging the gap between raw data and strategic intelligence",
    name: "Amod Pokharel", role: "Professor", photo: "testimonials/amod-pokharel.jpg", expert: true,
    company: "UC Berkeley", companyLogo: "testimonials/berkeley.svg", site: "https://berkeley.edu", li: "https://www.linkedin.com/in/amodpokhrel/" },
];

export const FAQ = [
  ["What is DataToInsights?", "An AI-powered analytics platform that turns complex data into answers through plain-English questions, dashboards and automated reports."],
  ["How does it work?", "Connect sources such as databases, CRMs and spreadsheets, then ask questions in plain English. It analyzes the data, shows the SQL and sources behind every answer, and builds the charts."],
  ["Which data sources can I connect?", "PostgreSQL, MySQL, MS SQL Server, Snowflake, Databricks, Salesforce, Excel, Google Sheets, SharePoint, Notion, CSV, REST APIs and popular ERP and CRM tools. Custom data can connect via API."],
  ["Do I need to code?", "No. Operators and analysts ask questions in plain English. The SQL is there when you want to check it."],
  ["How is it different from other BI tools?", "You skip the query building and dashboard setup. Every answer is traced back to its sources, and answers can trigger approved actions."],
];

export const PARTNERS = ["aws", "atlassian", "github", "hubspot", "microsoft", "mixpanel", "nvidia", "nebius", "perplexity", "vercel"];
