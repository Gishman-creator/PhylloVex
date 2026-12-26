"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Globe2, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { countryName } from "@/lib/places";
import type { Look } from "./world-svg";

const Svg = dynamic(() => import("./world-svg"), { ssr: false, loading: () => <div className="aspect-[2.1] w-full" /> });
const KEY = [["#1f5631", "Open"], ["#a9bf55", "Getting ready"], ["#d5ddd2", "Not available yet"]];

export function WorldMap(props: { looks: Record<string, Look>; selected?: string; onSelect?: (code: string) => void }) {
  const [zoom, setZoom] = useState(false);
  return (
    <div>
      <Svg {...props} zoom={zoom} />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3"><ul className="flex flex-wrap gap-x-6 gap-y-2">{KEY.map(([c, l]) => <li key={l} className="flex items-center gap-2 font-medium"><span aria-hidden className="size-4 rounded-[5px_1px_5px_5px] ring-1 ring-forest/25" style={{ background: c }} />{l}</li>)}</ul>{props.selected && <Button type="button" variant="secondary" size="sm" onClick={() => setZoom(!zoom)}>{zoom ? <Globe2 /> : <ZoomIn />} {zoom ? "Whole world" : `Zoom to ${countryName(props.selected)}`}</Button>}</div>
    </div>
  );
}
