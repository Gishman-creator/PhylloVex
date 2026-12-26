"use client";

import { useEffect, useRef, useState } from "react";
import type { LayerGroup, Map as LMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed, Maximize2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { BORDERS } from "@/lib/boundaries";
import { useCompany } from "@/lib/company";
import { problem, type Kind, type ReportStatus } from "@/lib/problems";
import { KIND, KindIcon, kindSvg } from "./kind";
import { useReviewer } from "./reviewer-state";

const LABEL: Record<ReportStatus, string> = { waiting: "Waiting", confirmed: "Confirmed", dismissed: "Dismissed" };
const STATUSES = Object.keys(LABEL) as ReportStatus[];
const GREY = "#5c6b61";
/** Shown when we have neither a border nor reports for a place. */
const RWANDA: [number, number][] = [[-2.84, 28.86], [-1.05, 30.9]];

/** Dashed outline: waiting. Filled with a full outline: confirmed. Grey and crossed out: dismissed. The key uses the same three looks. */
const pin = (kind: Kind, status: ReportStatus, size: number) => {
  const k = KIND[kind];
  const solid = status === "confirmed";
  const c = status === "dismissed" ? GREY : k.color;
  const look = solid ? `background:${c};color:#fff;border:2.5px solid #fff` : `background:#fff;color:${c};border:${size > 28 ? 2.5 : 2}px ${status === "waiting" ? "dashed" : "solid"} ${c}`;
  return `<span class="pv-pin ${status === "dismissed" ? "pv-pin-off" : ""}" style="width:${size}px;height:${size}px;border-radius:${k.pin};${look}">${kindSvg(kind, Math.round(size * 0.58))}</span>`;
};

function StatusSign({ status }: { status: ReportStatus }) {
  const c = status === "dismissed" ? GREY : "#143a21";
  return (
    <svg viewBox="0 0 28 28" className="size-7" aria-hidden>
      {status !== "dismissed" && <circle cx="14" cy="14" r="12" fill={c} fillOpacity="0.12" stroke={c} strokeWidth="2" strokeDasharray={status === "waiting" ? "4 3.5" : undefined} />}
      <circle cx="14" cy="14" r={status === "dismissed" ? 8 : 5.5} fill={status === "confirmed" ? c : "#fff"} stroke={c} strokeWidth="2" strokeDasharray={status === "waiting" ? "2.6 1.7" : undefined} />
      {status === "dismissed" && <path d="M8.3 19.7 19.7 8.3" stroke={c} strokeWidth="2" />}
    </svg>
  );
}

type Filters = { show: string[]; setShow: (v: string[]) => void; kinds: string[]; setKinds: (v: string[]) => void };

function MapView({ show, kinds, full }: { show: string[]; kinds: string[]; full?: boolean }) {
  const { reports, outbreaks, place } = useReviewer();
  const { sample } = useCompany();
  const border = BORDERS[place];
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);

  const showAll = (animate: boolean) => map.current?.fitBounds(border ?? (reports.length ? reports.map((r): [number, number] => [r.lat, r.lng]) : RWANDA), { paddingTopLeft: [16, 52], paddingBottomRight: [16, 40], animate });

  useEffect(() => {
    let gone = false;
    let watch: ResizeObserver | undefined;
    import("leaflet").then((L) => {
      if (gone || !el.current || map.current) return;
      const m = L.map(el.current, { scrollWheelZoom: !!full, zoomControl: false, zoomSnap: 0.25 });
      map.current = m;
      L.control.zoom({ position: "bottomright" }).addTo(m);
      showAll(false);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 17, attribution: '© OpenStreetMap contributors. Border: <a href="https://www.geoboundaries.org">geoBoundaries</a>' }).addTo(m);
      // Everything outside the reviewer's district is dimmed; the border itself is a green line on a white edge.
      if (border) {
      L.polygon([[[-85, -180], [-85, 180], [85, 180], [85, -180]], border], { stroke: false, fillColor: "#143a21", fillOpacity: 0.28, interactive: false }).addTo(m);
      L.polygon(border, { color: "#fff", weight: 8, opacity: 0.9, fill: false, interactive: false }).addTo(m);
      L.polygon(border, { color: "#1f5631", weight: 4, fill: false, interactive: false, className: "pv-border" }).addTo(m);
      }
      layer.current = L.layerGroup().addTo(m);
      m.on("zoomend", () => setNear(m.getZoom() >= 11.75));
      watch = new ResizeObserver(() => m.invalidateSize());
      watch.observe(el.current);
      setNear(m.getZoom() >= 11.75);
      setReady(true);
    });
    return () => { gone = true; watch?.disconnect(); map.current?.remove(); map.current = null; };
    // The map is made again when the place changes, because its parent uses the place as its key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);

  useEffect(() => {
    if (!ready) return;
    import("leaflet").then((L) => {
      const g = layer.current;
      const m = map.current;
      if (!g || !m) return;
      g.clearLayers();
      outbreaks.filter((o) => o.status !== "dismissed" && show.includes(o.status) && kinds.includes(problem(o.problemId).kind)).forEach((o) => {
        const c = KIND[problem(o.problemId).kind].color;
        const area = L.circle([o.lat, o.lng], { radius: o.status === "confirmed" ? 4000 : 1900, color: c, weight: 2.5, dashArray: o.status === "confirmed" ? undefined : "6 6", fillColor: c, fillOpacity: 0.12 }).addTo(g);
        area.on("click", () => m.flyToBounds(area.getBounds(), { padding: [30, 30], duration: 0.8 }));
      });
      const size = near ? 34 : 23;
      reports.filter((r) => show.includes(r.status) && kinds.includes(problem(r.problemId).kind)).forEach((r) => {
        const p = problem(r.problemId);
        const label = `${p.name} (${p.kind}), ${r.area}, ${LABEL[r.status]}`;
        const icon = L.divIcon({ className: "", iconSize: [size, size], html: pin(p.kind, r.status, size) });
        L.marker([r.lat, r.lng], { icon, title: label, alt: label }).bindPopup(`<strong>${p.name}</strong><br>${KIND[p.kind].label}: ${p.about.what.toLowerCase()}.<br>${r.area}, ${r.when}<br>${LABEL[r.status]}.${sample ? " Sample data." : ""}`).addTo(g);
      });
    });
  }, [ready, reports, outbreaks, show, kinds, near, sample]);

  return (
    <div className="relative min-h-0 grow">
      <div ref={el} className="absolute inset-0 bg-sage" role="region" aria-label="Map of reports, with the border of your area marked" />
      {sample && <p className="pointer-events-none absolute top-3 left-3 z-10 rounded-leaf-xs bg-forest-deep px-3 py-1.5 text-sm font-semibold text-white">Sample data<span className="max-sm:hidden">, not real outbreaks</span></p>}
      <Button variant="outline" size="icon" aria-label="Show the whole area" title="Show the whole area" onClick={() => showAll(true)} className="absolute bottom-3 left-3 z-10 size-11 border-0 bg-white shadow-md max-sm:bottom-8"><LocateFixed /></Button>
    </div>
  );
}

function MapKey({ show, setShow, kinds, setKinds }: Filters) {
  const item = "h-11 gap-2 px-2.5 text-muted-foreground data-[state=off]:opacity-60 data-[state=on]:bg-secondary data-[state=on]:text-forest-deep";
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-3 py-3 sm:px-4">
      <ToggleGroup type="multiple" value={kinds} onValueChange={setKinds} spacing={1} aria-label="Pests or diseases on the map" className="flex-wrap">
        {(["pest", "disease"] as const).map((k) => <ToggleGroupItem key={k} value={k} className={item}><span aria-hidden className="grid size-6 place-items-center text-white" style={{ background: KIND[k].color, borderRadius: k === "pest" ? "7px 2px 7px 7px" : "50%" }}><KindIcon kind={k} /></span>{KIND[k].plural}</ToggleGroupItem>)}
      </ToggleGroup>
      <ToggleGroup type="multiple" value={show} onValueChange={setShow} spacing={1} aria-label="Status on the map" className="flex-wrap">
        {STATUSES.map((k) => <ToggleGroupItem key={k} value={k} className={item}><StatusSign status={k} />{LABEL[k]}</ToggleGroupItem>)}
      </ToggleGroup>
      <p className="flex items-center gap-2 px-1 font-medium"><span aria-hidden className="h-1.5 w-7 rounded-full bg-forest ring-2 ring-white" />Your area</p>
    </div>
  );
}

export function OutbreakMap({ className = "" }: { className?: string }) {
  const { place } = useReviewer();
  const [show, setShow] = useState<string[]>(["waiting", "confirmed"]);
  const [kinds, setKinds] = useState<string[]>(["pest", "disease"]);
  const filters = { show, setShow, kinds, setKinds };
  return (
    <Card className={`gap-0 py-0 ${className}`}>
      <div className="relative flex min-h-0 grow flex-col">
        <MapView show={show} kinds={kinds} />
        <Dialog>
          <DialogTrigger asChild><Button variant="outline" className="absolute top-3 right-3 z-10 h-11 border-0 bg-white px-3.5 shadow-md"><Maximize2 /> Full screen</Button></DialogTrigger>
          <DialogContent showCloseButton={false} className="flex h-[100dvh] max-w-none flex-col gap-0 rounded-none p-0 sm:max-w-none sm:p-0">
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6"><div><DialogTitle className="text-2xl leading-tight font-bold text-forest-deep">{place}</DialogTitle><DialogDescription className="text-[0.95rem] text-muted-foreground">The green line marks your area. Tap a circle to look closer.</DialogDescription></div><DialogClose asChild><Button variant="outline" className="shrink-0"><X /> Close</Button></DialogClose></div>
            <MapView full show={show} kinds={kinds} />
            <MapKey {...filters} />
          </DialogContent>
        </Dialog>
      </div>
      <MapKey {...filters} />
    </Card>
  );
}
