import { useId } from "react";

type Crop = "maize" | "beans" | "coffee";
type Plot = { d: string; crop: Crop; cx: number; cy: number };

const COLS = 10, ROWS = 8, W = 760, H = 600;
/** Repeatable pseudo-random numbers, so the server and browser draw the same fields. */
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const point = (c: number, r: number): [number, number] => {
  const k = r * 31 + c;
  return [
    Math.round((c / COLS) * W + (c === 0 || c === COLS ? 0 : (rnd(k) - 0.5) * 34)),
    Math.round((r / ROWS) * H + (r === 0 || r === ROWS ? 0 : (rnd(k + 400) - 0.5) * 30 + Math.sin(c * 0.8) * 16)),
  ];
};
const PLOTS: Plot[] = Array.from({ length: COLS * ROWS }, (_, i) => {
  const c = i % COLS, r = Math.floor(i / COLS);
  const p = [point(c, r), point(c + 1, r), point(c + 1, r + 1), point(c, r + 1)];
  const v = rnd(i + 90);
  return { d: `M${p.map((q) => q.join(" ")).join("L")}Z`, crop: v < 0.46 ? "maize" : v < 0.74 ? "beans" : "coffee", cx: Math.round(p.reduce((a, q) => a + q[0], 0) / 4), cy: Math.round(p.reduce((a, q) => a + q[1], 0) / 4) };
});
const C = { x: 392, y: 296 }, R = 214;
const dist = (p: Plot) => Math.hypot(p.cx - C.x, p.cy - C.y);
const NEAR = PLOTS.filter((p) => p.crop === "maize" && dist(p) < R);
const REPORTS = [...NEAR].sort((a, b) => dist(a) - dist(b)).slice(0, 3);

export const STORY = [
  { name: "Spot", title: "A farmer spots damage", text: "They photograph a maize leaf. The phone suggests a likely cause, even without signal." },
  { name: "Group", title: "Two neighbours see it too", text: "More maize reports arrive close by within a week. Together they look like a possible outbreak." },
  { name: "Confirm", title: "A reviewer checks", text: "A trained reviewer looks at the photos and confirms the problem. A person makes this decision." },
  { name: "Warn", title: "The right neighbours know", text: "Nearby maize growers get a warning. Farmers growing beans or coffee are left alone." },
];

export function FieldMap({ step, className }: { step: number; className?: string }) {
  const id = useId(); // two maps can be on one page, so pattern names must differ
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={`Drawing of farm plots seen from above. ${STORY[step].text}`}>
      <defs>
        <pattern id={`${id}maize`} width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width="13" height="13" fill="#8fa552" /><path d="M0 6.5H13" stroke="#738b3d" strokeWidth="4" /></pattern>
        <pattern id={`${id}beans`} width="13" height="13" patternUnits="userSpaceOnUse"><rect width="13" height="13" fill="#4b9366" /><circle cx="6.5" cy="6.5" r="2.7" fill="#2a7246" /></pattern>
        <pattern id={`${id}coffee`} width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><rect width="18" height="18" fill="#2b6840" /><circle cx="9" cy="9" r="5.6" fill="#1f5631" /></pattern>
      </defs>
      <rect width={W} height={H} fill="#e7efd9" />
      {PLOTS.map((p, i) => <path key={i} d={p.d} fill={`url(#${id}${p.crop})`} stroke="#e7efd9" strokeWidth="6" strokeLinejoin="round" style={{ opacity: step === 3 && !NEAR.includes(p) ? 0.3 : 1, transition: `opacity .7s ${Math.round(dist(p))}ms` }} />)}
      {NEAR.map((p, i) => <path key={i} d={p.d} fill="none" stroke="#a8431c" strokeWidth="6" strokeLinejoin="round" style={{ opacity: step === 3 ? 1 : 0, transition: `opacity .5s ${Math.round(dist(p) * 2)}ms` }} />)}
      <circle cx={C.x} cy={C.y} r={step === 3 ? R : step >= 1 ? 104 : 20} fill="none" stroke="#14291c" strokeWidth="3" strokeDasharray="4 10" strokeLinecap="round" style={{ opacity: step >= 1 ? 1 : 0, transition: "opacity .5s, r 1s cubic-bezier(.2,.8,.2,1)" }} />
      {REPORTS.map((p, i) => (
        <g key={i} style={{ opacity: i === 0 || step >= 1 ? 1 : 0, transform: i === 0 || step >= 1 ? "none" : "translateY(-26px)", transition: `opacity .4s ${i * 0.18}s, transform .7s ${i * 0.18}s cubic-bezier(.2,.8,.2,1)` }}>
          <circle cx={p.cx} cy={p.cy} r="22" fill={step >= 2 ? "#a8431c" : "#fff"} stroke={step >= 2 ? "#fff" : "#a8431c"} strokeWidth="5" style={{ transition: "fill .4s, stroke .4s" }} />
          {step >= 2 ? <path d={`M${p.cx - 8} ${p.cy + 1}l6 6 11-13`} fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M${p.cx} ${p.cy - 9}v10M${p.cx} ${p.cy + 8}v.5`} stroke="#a8431c" strokeWidth="5" strokeLinecap="round" />}
        </g>
      ))}
    </svg>
  );
}

export function CropKey({ className = "" }: { className?: string }) {
  return <ul className={`flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium ${className}`}>{[["#8fa552", "Maize"], ["#4b9366", "Beans"], ["#2b6840", "Coffee"]].map(([c, l]) => <li key={l} className="flex items-center gap-2"><span className="size-3.5 rounded-[4px_1px_4px_4px]" style={{ background: c }} />{l}</li>)}</ul>;
}
