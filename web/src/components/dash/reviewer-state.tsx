"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useCompany } from "@/lib/company";
import { OUTBREAKS, regionOf, REPORTS, type Report, type ReportStatus } from "@/lib/sample-data";

/** The person shown as signed in to the reviewer dashboard. */
export const ME = "p1";

type State = {
  all: Report[]; sent: string[]; picked: string;
  setPicked: (place: string) => void;
  setStatus: (ids: string[], status: ReportStatus, problemId?: string) => void;
  ask: (id: string, who?: string) => void;
  send: (id: string) => void;
};
const Ctx = createContext<State | null>(null);

/** Keeps preview decisions in memory only. Refreshing the page resets them. */
export function ReviewerState({ children }: { children: ReactNode }) {
  const [all, setAll] = useState(REPORTS);
  const [sent, setSent] = useState(["O-27"]);
  const [picked, setPicked] = useState("Huye");
  return (
    <Ctx.Provider value={{
      all, sent, picked, setPicked,
      setStatus: (ids, status, problemId) => setAll((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, status, problemId: problemId ?? r.problemId } : r))),
      ask: (id, who) => setAll((rs) => rs.map((r) => (r.id === id ? { ...r, asked: who } : r))),
      send: (id) => setSent((s) => (s.includes(id) ? s : [...s, id])),
    }}>{children}</Ctx.Provider>
  );
}

export function useReviewer() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useReviewer must be used inside ReviewerState");
  const { people } = useCompany();
  const me = people.find((p) => p.id === ME);
  const places = me?.places.length ? me.places : ["Huye"];
  const place = places.includes(s.picked) ? s.picked : places[0];
  const allOutbreaks = OUTBREAKS.map((o) => {
    const own = s.all.filter((r) => r.outbreakId === o.id && r.problemId === o.problemId);
    const status: ReportStatus = own.some((r) => r.status === "confirmed") ? "confirmed" : own.some((r) => r.status === "waiting") ? "waiting" : "dismissed";
    return { ...o, own, status };
  }).filter((o) => places.includes(regionOf(o)));
  return { ...s, me, places, place, allOutbreaks, reports: s.all.filter((r) => regionOf(r) === place), outbreaks: allOutbreaks.filter((o) => regionOf(o) === place) };
}
