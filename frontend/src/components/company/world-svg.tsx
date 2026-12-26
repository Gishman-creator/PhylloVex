"use client";

import { WORLD } from "@/lib/world-shapes";
import { countryName } from "@/lib/places";

export type Look = "open" | "preparing";
const FILL = { open: "#1f5631", preparing: "#a9bf55", none: "#d5ddd2" };
const WORD = { open: "open", preparing: "getting ready", none: "not available yet" };

/** The box around a country, read from its outline. */
function boxOf(code: string) {
  const d = WORLD.find((w) => w[0] === code)?.[1];
  if (!d) return null;
  const n = d.match(/[\d.]+/g)!.map(Number);
  const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

export default function WorldSvg({ zoom, looks, selected, onSelect }: { zoom?: boolean; looks: Record<string, Look>; selected?: string; onSelect?: (code: string) => void }) {
  const summary = Object.entries(looks).map(([c, l]) => `${countryName(c)}: ${WORD[l]}`).join(". ");
  const draw = (sel: boolean) => WORLD.filter(([c]) => (c !== "" && c === selected) === sel).map(([c, d], i) => (
    <path key={c || `x${i}`} d={d} data-country={c || undefined} fill={FILL[looks[c] ?? "none"]} stroke={sel ? "#14291c" : "#fff"} strokeWidth={(sel ? 1.8 : 0.5) * (zoom ? 0.35 : 1)} strokeLinejoin="round" onClick={c && onSelect ? () => onSelect(c) : undefined} className={c && onSelect ? "cursor-pointer transition-opacity hover:opacity-75" : ""}>
      {c && <title>{`${countryName(c)}: ${WORD[looks[c] ?? "none"]}`}</title>}
    </path>
  ));
  const at = zoom && selected ? boxOf(selected) : null;
  // Same shape as the whole map, so the page never jumps when zooming.
  const w = at ? Math.min(860, Math.max(150, at.w * 2.2, at.h * 2.2 * 2.1)) : 860, h = w / 2.1;
  const view = at ? `${at.x + at.w / 2 - w / 2} ${at.y + at.h / 2 - h / 2} ${w} ${h}` : "135 5 860 409.5";
  // Small countries get a ring, so they can be found on a map of the world.
  const rings = Object.keys(looks).map((c) => [c, boxOf(c)] as const).filter(([, b]) => b && b.w < 12 && !at);
  return <svg viewBox={view} role="img" aria-label={`World map. ${summary}. Every other country is not available yet.`} className="block h-auto w-full">{draw(false)}{draw(true)}{rings.map(([c, b]) => b && <circle key={c} cx={b.x + b.w / 2} cy={b.y + b.h / 2} r="9" fill="none" stroke={FILL[looks[c]]} strokeWidth="2.6" pointerEvents="none" />)}</svg>;
}
