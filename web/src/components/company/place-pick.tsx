"use client";

import { Pick } from "@/components/pick";
import { Input } from "@/components/ui/input";
import { REGIONS } from "@/lib/places";

/** The official list where we have one. Otherwise people type the name, and an administrator checks it. */
export function PlacePick({ id, country, value, onChange, skip = [] }: { id: string; country: string; value: string; onChange: (v: string) => void; skip?: string[] }) {
  const list = REGIONS[country]?.filter((r) => !skip.includes(r));
  return list
    ? <Pick id={id} value={value} onChange={onChange} options={list.map((r) => ({ value: r, label: r }))} placeholder="Choose one" />
    : <Input id={id} required pattern=".*\S.*" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Type the name" />;
}
/** What the covering area is called in each country. */
export const placeWord = (country: string) => ({ RW: "District", KE: "County", UG: "District" })[country] ?? "Region";
