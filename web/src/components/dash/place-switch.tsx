"use client";

import { Pick } from "@/components/pick";
import { regionOf } from "@/lib/sample-data";
import { useReviewer } from "./reviewer-state";

/** A reviewer approved for several places works on one at a time. */
export function PlaceSwitch({ className }: { className?: string }) {
  const { places, place, setPicked, all } = useReviewer();
  if (places.length < 2) return null;
  return <Pick label="Place you are reviewing" value={place} onChange={setPicked} className={className} options={places.map((p) => { const n = all.filter((r) => regionOf(r) === p && r.status === "waiting").length; return { value: p, label: n ? `${p} (${n} waiting)` : p }; })} />;
}
