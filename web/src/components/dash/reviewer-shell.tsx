"use client";

import type { ReactNode } from "react";
import { BellRing, ClipboardList, Images, LifeBuoy, MapPinned, UserRoundCheck } from "lucide-react";
import { useCompany } from "@/lib/company";
import { NEEDS_HELP, problem, regionOf, SECOND_CHECKS } from "@/lib/sample-data";
import type { Notice } from "./notifications";
import { PlaceSwitch } from "./place-switch";
import { ReviewerState, useReviewer } from "./reviewer-state";
import { Shell } from "./shell";

function WithBadges({ children }: { children: ReactNode }) {
  const { all, places, place, setPicked, reports, outbreaks, allOutbreaks, sent, me } = useReviewer();
  const { judged } = useCompany();
  const waiting = all.filter((r) => r.status === "waiting" && places.includes(regionOf(r)));
  const seconds = me?.role === "Lead reviewer" ? SECOND_CHECKS.filter((s) => judged[s.id] === undefined).length : 0;
  // Opening a notification also switches to the place it is about.
  const go = (x: { region?: string }) => () => setPicked(regionOf(x));
  const notices: Notice[] = [
    ...allOutbreaks.filter((o) => o.status === "confirmed" && !sent.includes(o.id)).map((o) => ({ id: `w-${o.id}`, type: "outbreak", icon: BellRing, title: `Warning ready to prepare: ${o.area}`, text: `You confirmed ${problem(o.problemId).name.toLowerCase()} there.`, href: "/reviewer/alerts", onOpen: go(o) })),
    ...allOutbreaks.filter((o) => o.status === "waiting").map((o) => ({ id: o.id, type: "outbreak", icon: MapPinned, title: `Possible ${problem(o.problemId).kind} outbreak in ${o.area}`, text: `${problem(o.problemId).name}, ${regionOf(o)}. ${o.window}.`, href: "/reviewer/outbreaks", onOpen: go(o) })),
    ...(seconds ? [{ id: "second", type: "second", icon: UserRoundCheck, title: `${seconds} trial ${seconds === 1 ? "decision needs" : "decisions need"} a second look`, text: "From Sample Reviewer D.", href: "/reviewer/second-checks" }] : []),
    ...waiting.slice(0, 2).map((r) => ({ id: r.id, type: "report", icon: Images, title: `New report from ${r.area}`, text: `${problem(r.problemId).crop}, ${r.when}.`, href: "/reviewer/reports", onOpen: go(r) })),
    { id: "help", type: "help", icon: LifeBuoy, title: `${NEEDS_HELP.length} farmers need help`, text: "The advice did not work for them.", href: "/reviewer/check-ins", onOpen: () => setPicked("Huye") },
    { id: "week", type: "summary", icon: ClipboardList, title: "Your weekly summary", text: `${waiting.length} reports are waiting for you.`, href: "/reviewer" },
  ];
  return <Shell role="reviewer" notices={notices} sub={me?.role ?? "Reviewer"} extra={<PlaceSwitch className="mt-3 h-11 border-white/20 bg-white/10 text-white [&_svg]:text-white!" />} where={place} badges={{
    "/reviewer/reports": reports.filter((r) => r.status === "waiting").length,
    "/reviewer/outbreaks": outbreaks.filter((o) => o.status === "waiting").length,
    "/reviewer/alerts": outbreaks.filter((o) => o.status === "confirmed" && !sent.includes(o.id)).length,
    "/reviewer/second-checks": seconds,
  }}>{children}</Shell>;
}

export function ReviewerShell({ children }: { children: ReactNode }) {
  return <ReviewerState><WithBadges>{children}</WithBadges></ReviewerState>;
}
