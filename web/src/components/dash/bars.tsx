"use client";

import { motion } from "@/components/motion";

/** Horizontal bars. Every value is printed, so nothing depends on colour or hovering. */
export function Bars({ rows, max }: { rows: readonly (readonly [string, number])[]; max: number }) {
  return (
    <dl className="space-y-4">
      {rows.map(([l, v], i) => (
        <div key={l} title={`${l}: ${v}`}>
          <div className="flex justify-between gap-3"><dt>{l}</dt><dd className="font-semibold tabular-nums">{v}</dd></div>
          <div className="mt-1.5 h-3.5 rounded-r-[4px] bg-muted" aria-hidden><motion.div className="h-full rounded-r-[4px] bg-leaf" initial={{ width: 0 }} whileInView={{ width: `${(v / max) * 100}%` }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.9 }} /></div>
        </div>
      ))}
    </dl>
  );
}
