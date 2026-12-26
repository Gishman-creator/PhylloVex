"use client";

import type { ReactNode } from "react";
import { BellRing, ClipboardList, Images, LifeBuoy, MapPinned, UserRoundCheck } from "lucide-react";
import { problem } from "@/lib/problems";
import { Gate } from "./gate";
import type { Notice } from "./notifications";
import { PlaceSwitch } from "./place-switch";
import { ReviewerState, useReviewer } from "./reviewer-state";
import { Shell } from "./shell";

function WithBadges({ children }: { children: ReactNode }) {
  const { all, place, setPicked, reports, outbreaks, allOutbreaks, sent, me, trial, trialDecided, secondChecks, allNeedsHelp } = useReviewer();
  const waiting = all.filter((r) => r.status === "waiting" && !trialDecided.includes(r.id));
  const seconds = secondChecks.filter((s) => s.agreed === undefined).length;
  const help = allNeedsHelp.filter((f) => !f.contacted);
  // Opening a notification also switches to the place it is about.
  const go = (x: { region: string }) => () => setPicked(x.region);
  const notices: Notice[] = [
    ...(trial ? [] : allOutbreaks).filter((o) => o.status === "confirmed" && !sent.includes(o.id)).map((o) => ({ id: `w-${o.id}`, type: "outbreak", icon: BellRing, title: `Warning ready to prepare: ${o.area}`, text: `You confirmed ${problem(o.problemId).name.toLowerCase()} there.`, href: "/reviewer/alerts", onOpen: go(o) })),
    ...allOutbreaks.filter((o) => o.status === "waiting").map((o) => ({ id: o.id, type: "outbreak", icon: MapPinned, title: `Possible ${problem(o.problemId).kind} outbreak in ${o.area}`, text: `${problem(o.problemId).name}, ${o.region}. ${o.window}.`, href: "/reviewer/outbreaks", onOpen: go(o) })),
    ...(seconds ? [{ id: "second", type: "second", icon: UserRoundCheck, title: `${seconds} trial ${seconds === 1 ? "decision needs" : "decisions need"} a second look`, text: "Nothing happens until you agree.", href: "/reviewer/second-checks" }] : []),
    ...waiting.slice(0, 2).map((r) => ({ id: r.id, type: "report", icon: Images, title: `New report from ${r.area}`, text: `${problem(r.problemId).crop}, ${r.when}.`, href: "/reviewer/reports", onOpen: go(r) })),
    ...(help.length ? [{ id: `help-${help.length}`, type: "help", icon: LifeBuoy, title: `${help.length} ${help.length === 1 ? "farmer needs" : "farmers need"} help`, text: "The advice did not work for them.", href: "/reviewer/check-ins", onOpen: go(help[0]) }] : []),
    { id: "week", type: "summary", icon: ClipboardList, title: "Your weekly summary", text: `${waiting.length} reports are waiting for you.`, href: "/reviewer" },
  ];
  return <Shell role="reviewer" notices={notices} sub={trial ? "Reviewer on trial" : me.role} extra={<PlaceSwitch className="mt-3 h-11 border-white/20 bg-white/10 text-white [&_svg]:text-white!" />} where={place} badges={{
    "/reviewer/reports": reports.filter((r) => r.status === "waiting" && !trialDecided.includes(r.id)).length,
    "/reviewer/outbreaks": outbreaks.filter((o) => o.status === "waiting").length,
    "/reviewer/alerts": trial ? 0 : outbreaks.filter((o) => o.status === "confirmed" && !sent.includes(o.id)).length,
    "/reviewer/second-checks": seconds,
  }}>{children}</Shell>;
}

export function ReviewerShell({ children }: { children: ReactNode }) {
  return <Gate role="reviewer"><ReviewerState><WithBadges>{children}</WithBadges></ReviewerState></Gate>;
}
