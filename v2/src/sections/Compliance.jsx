/* Compliance badges for the footer: a seal, the standard's name, and its
   status. Both are still in progress, so the status says so plainly. */

const star = (cx, cy, r) => {
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 ? r * 0.42 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
};

function SocSeal() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="soc-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b9bf0" />
          <stop offset="1" stopColor="#1463c4" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#soc-g)" />
      <circle cx="32" cy="32" r="26.5" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
      <text x="32" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff" letterSpacing=".02em">AICPA</text>
      <text x="32" y="42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff" letterSpacing=".02em">SOC2</text>
    </svg>
  );
}

function GdprSeal() {
  const stars = Array.from({ length: 12 }, (_, k) => {
    const a = (k * Math.PI) / 6;
    return star(32 + 21 * Math.sin(a), 32 - 21 * Math.cos(a), 3.6);
  });
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#1f3f9e" />
      {stars.map((p, k) => <polygon key={k} points={p} fill="#ffcc1a" />)}
      <text x="32" y="36" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff" letterSpacing=".02em">GDPR</text>
    </svg>
  );
}

const BADGES = [
  { name: <><b>SOC 2</b> Type 2</>, label: "SOC 2 Type 2", Seal: SocSeal },
  { name: <b>GDPR</b>, label: "GDPR", Seal: GdprSeal },
];

export default function Compliance() {
  return (
    <div className="compliance" aria-label="Compliance">
      {BADGES.map(({ name, label, Seal }) => (
        <a key={label} className="cbadge" href="https://www.datatoinsights.ai/security"
          aria-label={`${label}: in progress`}>
          <span className="cbadge-seal"><Seal /></span>
          <span className="cbadge-body">
            <span className="cbadge-name">{name}</span>
            <span className="cbadge-status"><span className="cbadge-spin" aria-hidden="true" />In progress</span>
          </span>
        </a>
      ))}
    </div>
  );
}
