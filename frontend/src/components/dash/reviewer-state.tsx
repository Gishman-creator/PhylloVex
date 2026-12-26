"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useCompany } from "@/lib/company";
import type { ReportStatus } from "@/lib/problems";

const Ctx = createContext<{ picked: string; setPicked: (place: string) => void } | null>(null);

/** Remembers which place the reviewer is working on while they move between pages. */
export function ReviewerState({ children }: { children: ReactNode }) {
  const [picked, setPicked] = useState("");
  return <Ctx.Provider value={{ picked, setPicked }}>{children}</Ctx.Provider>;
}

export function useReviewer() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useReviewer must be used inside ReviewerState");
  const { me, review } = useCompany();
  const { places, reports: all, sent } = review;
  const place = places.includes(s.picked) ? s.picked : places[0] ?? "Your area";
  const allOutbreaks = review.outbreaks.map((o) => {
    const own = all.filter((r) => r.outbreakId === o.id && r.problemId === o.problemId);
    const status: ReportStatus = own.some((r) => r.status === "confirmed") ? "confirmed" : own.some((r) => r.status === "waiting") ? "waiting" : "dismissed";
    return { ...o, own, status };
  }).filter((o) => o.own.length);
  return {
    me, all, sent, places, place, setPicked: s.setPicked, allOutbreaks, trial: me.status === "Trial", trialDecided: review.trialDecided,
    checkIns: review.checkIns.filter((c) => c.region === place), needsHelp: review.needsHelp.filter((f) => f.region === place), allNeedsHelp: review.needsHelp,
    secondChecks: review.secondChecks, reports: all.filter((r) => r.region === place), outbreaks: allOutbreaks.filter((o) => o.region === place),
  };
}
