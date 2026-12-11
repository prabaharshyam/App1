/**
 * Original cover art for blog posts: one vector scene per topic, in the brand palette
 * (aubergine night, ivory paper, gold). Pure SVG, so it is sharp at any size and costs no image bytes.
 * New posts without an entry get the default scene.
 */
const NIGHT = "#1d1229", NIGHT2 = "#2d1d42", PLUM = "#2b1a3f", IVORY = "#f5efe4", PAPER = "#fffdf8",
  GOLD = "#d4ae5e", LILAC = "#b8adc4", LINE = "rgba(43,26,63,.16)", LINE2 = "rgba(43,26,63,.3)", RED = "#c4594f";

type Motif = "checklist" | "remove" | "speak" | "balance" | "format" | "summary" | "target" | "hire" | "chips" | "headline" | "profile" | "page";

const MOTIF: Record<string, Motif> = {
  "resume-best-practices-2026": "checklist",
  "things-not-to-put-on-resume-2026": "remove",
  "how-to-answer-tell-me-about-yourself": "speak",
  "strengths-and-weaknesses-interview-answers": "balance",
  "resume-format-for-freshers": "format",
  "resume-summary-examples": "summary",
  "career-objective-for-freshers": "target",
  "why-should-we-hire-you-answers": "hire",
  "skills-to-put-on-resume": "chips",
  "resume-headline-examples": "headline",
  "naukri-profile-tips": "profile",
};
const LIGHT = new Set<Motif>(["remove", "balance", "summary", "hire", "headline"]);

/** Text lines on a page: [x, y, width] */
const Bars = ({ rows, fill = LINE, h = 9 }: { rows: [number, number, number][]; fill?: string; h?: number }) => (
  <>{rows.map(([x, y, w], i) => <rect key={i} x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} />)}</>
);

/** A resume sheet with a name, a title and body lines. */
function Sheet({ x, y, w = 300, h = 400, rot = 0, id, lines = true }: { x: number; y: number; w?: number; h?: number; rot?: number; id: string; lines?: boolean }) {
  const rows: [number, number, number][] = [];
  if (lines) for (let r = 0, yy = 112; yy < h - 40; r++, yy += r % 4 === 0 ? 34 : 22) rows.push([32, yy, (w - 64) * (r % 4 === 3 ? 0.55 : r % 3 === 1 ? 0.82 : 0.94)]);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot} ${w / 2} ${h / 2})`} filter={`url(#${id}-sh)`}>
      <rect width={w} height={h} rx="14" fill={PAPER} />
      <rect x="32" y="36" width={w * 0.42} height="16" rx="8" fill={PLUM} />
      <rect x="32" y="62" width={w * 0.28} height="9" rx="4.5" fill={GOLD} />
      <rect x="32" y="88" width={w - 64} height="2" fill={LINE} />
      <Bars rows={rows} />
    </g>
  );
}

const Check = ({ x, y, r = 16, fill = GOLD, stroke = PLUM }: { x: number; y: number; r?: number; fill?: string; stroke?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={fill} />
    <path d={`M${-r * 0.42} 0 L${-r * 0.1} ${r * 0.32} L${r * 0.45} ${-r * 0.32}`} fill="none" stroke={stroke} strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

function Scene({ m, id }: { m: Motif; id: string }) {
  switch (m) {
    case "checklist":
      return (<>
        <Sheet id={id} x={250} y={150} rot={-5} />
        <g transform="translate(560 210)" filter={`url(#${id}-sh)`}>
          <rect width="380" height="300" rx="20" fill={NIGHT2} stroke="rgba(255,255,255,.08)" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(0 ${58 + i * 62})`}>
              <Check x={50} y={0} r={15} fill={i < 3 ? GOLD : "rgba(255,255,255,.12)"} stroke={i < 3 ? PLUM : "transparent"} />
              <rect x="84" y="-6" width={[230, 180, 250, 150][i]} height="12" rx="6" fill={i < 3 ? IVORY : "rgba(255,255,255,.2)"} opacity={i < 3 ? 0.9 : 1} />
            </g>
          ))}
        </g>
      </>);
    case "remove":
      return (<>
        <Sheet id={id} x={420} y={110} w={360} h={460} lines={false} />
        <g transform="translate(452 210)">
          <rect width="96" height="112" rx="10" fill="none" stroke={LINE2} strokeWidth="3" strokeDasharray="8 7" />
          <path d="M22 26 L74 86 M74 26 L22 86" stroke={RED} strokeWidth="7" strokeLinecap="round" />
          <Bars rows={[[124, 20, 160], [124, 46, 120], [124, 72, 150]]} />
          {[150, 196, 242, 288].map((yy, i) => (
            <g key={i}>
              <rect x="0" y={yy} width={[280, 240, 262, 200][i]} height="10" rx="5" fill={LINE} />
              {i % 2 === 0 && <rect x="-6" y={yy + 3} width={[292, 0, 274][i] || 212} height="4" rx="2" fill={RED} />}
            </g>
          ))}
        </g>
        <g transform="translate(830 170)"><circle r="44" fill={PLUM} /><path d="M-16 -16 L16 16 M16 -16 L-16 16" stroke={GOLD} strokeWidth="8" strokeLinecap="round" /></g>
      </>);
    case "speak":
      return (<>
        <g filter={`url(#${id}-sh)`}>
          <path d="M260 170 h470 a28 28 0 0 1 28 28 v170 a28 28 0 0 1 -28 28 h-330 l-70 64 v-64 h-70 a28 28 0 0 1 -28 -28 v-170 a28 28 0 0 1 28 -28z" fill={PAPER} />
        </g>
        <Bars rows={[[290, 220, 380], [290, 256, 330], [290, 292, 400], [290, 328, 240]]} h={14} />
        <g filter={`url(#${id}-sh)`}><rect x="650" y="380" width="300" height="110" rx="55" fill={GOLD} /></g>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => { const hh = [18, 34, 52, 30, 64, 40, 56, 26, 44, 22, 14][i]; return <rect key={i} x={700 + i * 19} y={435 - hh / 2} width="8" height={hh} rx="4" fill={PLUM} />; })}
      </>);
    case "balance":
      return (<>
        <rect x="596" y="200" width="8" height="300" rx="4" fill={PLUM} />
        <path d="M540 510 h120 l-20 -30 h-80z" fill={PLUM} />
        <g transform="rotate(-7 600 220)">
          <rect x="300" y="214" width="600" height="10" rx="5" fill={PLUM} />
          <g filter={`url(#${id}-sh)`}><rect x="300" y="250" width="220" height="150" rx="18" fill={GOLD} /></g>
          <path d="M410 300 v50 M385 325 h50" stroke={PLUM} strokeWidth="10" strokeLinecap="round" />
          <g filter={`url(#${id}-sh)`}><rect x="680" y="250" width="220" height="150" rx="18" fill={PAPER} /></g>
          <path d="M765 325 h50" stroke={PLUM} strokeWidth="10" strokeLinecap="round" />
          <path d="M410 224 v26 M790 224 v26" stroke={PLUM} strokeWidth="4" />
        </g>
        <circle cx="600" cy="196" r="14" fill={GOLD} stroke={PLUM} strokeWidth="5" />
      </>);
    case "format":
      return (<>
        <g transform="translate(400 105)" filter={`url(#${id}-sh)`}>
          <rect width="400" height="480" rx="16" fill={PAPER} />
          <rect x="36" y="40" width="190" height="18" rx="9" fill={PLUM} />
          <rect x="36" y="68" width="120" height="10" rx="5" fill={GOLD} />
          {[110, 210, 310].map((yy, i) => (
            <g key={i}>
              <rect x="36" y={yy} width="90" height="12" rx="6" fill={i === 0 ? GOLD : LINE2} />
              <Bars rows={[[36, yy + 28, 320], [36, yy + 48, 280], [36, yy + 68, i === 2 ? 180 : 300]]} />
            </g>
          ))}
        </g>
        <g transform="translate(770 150) rotate(12)" filter={`url(#${id}-sh)`}>
          <path d="M-60 52 v38 c0 22 120 22 120 0 v-38" fill={NIGHT2} stroke={GOLD} strokeWidth="3" />
          <path d="M0 0 L120 46 L0 92 L-120 46z" fill={GOLD} />
          <path d="M0 46 L96 64 v60" stroke={PLUM} strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="96" cy="130" r="9" fill={PLUM} />
        </g>
      </>);
    case "summary":
      return (<>
        <Sheet id={id} x={330} y={120} w={420} h={460} lines={false} />
        <g transform="translate(330 120)">
          <rect x="22" y="104" width="376" height="104" rx="12" fill="rgba(212,174,94,.22)" stroke={GOLD} strokeWidth="3" />
          <Bars rows={[[42, 126, 330], [42, 150, 300], [42, 174, 250]]} fill={PLUM} h={10} />
          <Bars rows={[[32, 238, 356], [32, 262, 300], [32, 300, 340], [32, 324, 280], [32, 362, 356], [32, 386, 220]]} />
        </g>
        <g transform="translate(830 330)" filter={`url(#${id}-sh)`}>
          <circle r="74" fill="rgba(255,255,255,.55)" stroke={PLUM} strokeWidth="14" />
          <path d="M52 52 L112 112" stroke={PLUM} strokeWidth="22" strokeLinecap="round" />
        </g>
      </>);
    case "target":
      return (<>
        <Sheet id={id} x={240} y={160} rot={-6} w={270} h={360} />
        <g transform="translate(720 340)">
          <circle r="170" fill={NIGHT2} />
          <circle r="130" fill={IVORY} />
          <circle r="92" fill={PLUM} />
          <circle r="54" fill={IVORY} />
          <circle r="20" fill={GOLD} />
          <g transform="rotate(-35)">
            <path d="M0 0 L250 0" stroke={GOLD} strokeWidth="9" strokeLinecap="round" />
            <path d="M250 0 l28 -22 M250 0 l28 22 M222 0 l28 -22 M222 0 l28 22" stroke={GOLD} strokeWidth="8" strokeLinecap="round" />
          </g>
        </g>
      </>);
    case "hire":
      return (<>
        <g filter={`url(#${id}-sh)`}>
          <path d="M300 150 h520 a30 30 0 0 1 30 30 v220 a30 30 0 0 1 -30 30 h-360 l-80 70 v-70 h-80 a30 30 0 0 1 -30 -30 v-220 a30 30 0 0 1 30 -30z" fill={PLUM} />
        </g>
        <Check x={410} y={290} r={62} fill={GOLD} stroke={PLUM} />
        <Bars rows={[[510, 236, 280], [510, 278, 230], [510, 320, 260]]} fill="rgba(245,239,228,.75)" h={16} />
        <path d="M900 150 l14 34 l34 14 l-34 14 l-14 34 l-14 -34 l-34 -14 l34 -14z" fill={GOLD} />
        <path d="M960 270 l8 18 l18 8 l-18 8 l-8 18 l-8 -18 l-18 -8 l18 -8z" fill={PLUM} />
      </>);
    case "chips": {
      const rows = [[150, 210, 130, 190], [230, 120, 200, 170, 110], [170, 160, 240, 150], [120, 220, 140, 200]];
      return (<>{rows.map((row, r) => {
        let x = r % 2 ? 210 : 260;
        return row.map((w, i) => {
          const gold = (r * 3 + i) % 5 === 1, ivory = (r + i) % 3 === 0;
          const el = (
            <g key={`${r}-${i}`} filter={gold ? `url(#${id}-sh)` : undefined}>
              <rect x={x} y={170 + r * 86} width={w} height="58" rx="29" fill={gold ? GOLD : ivory ? IVORY : "rgba(255,255,255,.07)"} stroke={gold || ivory ? "none" : "rgba(255,255,255,.18)"} strokeWidth="2" />
              <rect x={x + 26} y={194 + r * 86} width={w - 52} height="10" rx="5" fill={gold || ivory ? PLUM : LILAC} opacity={gold || ivory ? 0.75 : 0.5} />
            </g>
          );
          x += w + 22;
          return el;
        });
      })}</>);
    }
    case "headline":
      return (<>
        <g transform="translate(260 130)" filter={`url(#${id}-sh)`}>
          <rect width="680" height="420" rx="18" fill={PAPER} />
          <rect x="50" y="56" width="300" height="30" rx="15" fill={PLUM} />
          <rect x="44" y="110" width="520" height="64" rx="14" fill="rgba(212,174,94,.2)" stroke={GOLD} strokeWidth="3" />
          <rect x="66" y="132" width="420" height="20" rx="10" fill={GOLD} />
          <rect x="500" y="124" width="5" height="36" rx="2" fill={PLUM} />
          <Bars rows={[[50, 214, 580], [50, 240, 520], [50, 266, 560], [50, 310, 580], [50, 336, 430], [50, 362, 500]]} />
        </g>
      </>);
    case "profile":
      return (<>
        <g transform="translate(250 120)" filter={`url(#${id}-sh)`}>
          <rect width="700" height="76" rx="38" fill={IVORY} />
          <circle cx="50" cy="38" r="15" fill="none" stroke={PLUM} strokeWidth="5" />
          <path d="M61 49 l14 14" stroke={PLUM} strokeWidth="5" strokeLinecap="round" />
          <rect x="100" y="31" width="300" height="14" rx="7" fill={LINE2} />
          <rect x="590" y="14" width="96" height="48" rx="24" fill={PLUM} />
        </g>
        <g transform="translate(250 236)" filter={`url(#${id}-sh)`}>
          <rect width="470" height="290" rx="20" fill={PAPER} />
          <circle cx="82" cy="84" r="46" fill={LILAC} />
          <circle cx="82" cy="70" r="17" fill={PAPER} opacity=".9" />
          <path d="M52 112 a30 24 0 0 1 60 0" fill={PAPER} opacity=".9" />
          <rect x="150" y="56" width="200" height="18" rx="9" fill={PLUM} />
          <rect x="150" y="88" width="250" height="12" rx="6" fill={GOLD} />
          <Bars rows={[[36, 170, 400], [36, 196, 340], [36, 222, 380]]} />
        </g>
        <g transform="translate(750 236)" filter={`url(#${id}-sh)`}>
          <rect width="200" height="290" rx="20" fill={NIGHT2} stroke="rgba(255,255,255,.08)" />
          {[60, 100, 140, 190].map((hh, i) => <rect key={i} x={30 + i * 40} y={250 - hh} width="24" height={hh} rx="6" fill={i === 3 ? GOLD : "rgba(245,239,228,.35)"} />)}
          <path d="M42 130 L82 108 L122 92 L166 50" stroke={GOLD} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </>);
    default:
      return (<>
        <Sheet id={id} x={300} y={140} rot={-6} />
        <Sheet id={id} x={560} y={130} rot={5} />
        <path d="M920 170 l14 34 l34 14 l-34 14 l-14 34 l-14 -34 l-34 -14 l34 -14z" fill={GOLD} />
      </>);
  }
}

export default function BlogCover({ slug, className = "", priority = false }: { slug: string; className?: string; priority?: boolean }) {
  const m = MOTIF[slug] ?? "page";
  const light = LIGHT.has(m);
  const id = `cv-${slug}`;
  return (
    <svg className={`blog-cover ${className}`} viewBox="0 0 1200 675" role="img" aria-label="" aria-hidden="true" preserveAspectRatio="xMidYMid slice" data-priority={priority || undefined}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light ? "#f7f2e9" : NIGHT2} />
          <stop offset="1" stopColor={light ? "#ece3d4" : NIGHT} />
        </linearGradient>
        <pattern id={`${id}-dots`} width="30" height="30" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.6" fill={light ? "rgba(43,26,63,.14)" : "rgba(245,239,228,.09)"} />
        </pattern>
        <filter id={`${id}-sh`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="18" stdDeviation="20" floodColor={light ? "#2b1a3f" : "#0a0510"} floodOpacity={light ? 0.18 : 0.45} />
        </filter>
      </defs>
      <rect width="1200" height="675" fill={`url(#${id}-bg)`} />
      <rect width="1200" height="675" fill={`url(#${id}-dots)`} />
      <g transform="translate(600 337.5) scale(1.14) translate(-600 -337.5)"><Scene m={m} id={id} /></g>
    </svg>
  );
}
