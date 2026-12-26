"use client";

import type { ReactNode } from "react";
import { Bell, CalendarOff, ClipboardList, FlaskConical, Globe2, Images, Mail, MessageCircle, UserRoundX } from "lucide-react";
import { activeReviewers, cover, needsAdmin, READY, useCompany } from "@/lib/company";
import { countryName } from "@/lib/places";
import { useSettings } from "@/lib/settings";
import { Gate } from "./gate";
import type { Notice } from "./notifications";
import { Shell } from "./shell";

export function AdminShell({ children }: { children: ReactNode }) {
  return <Gate role="admin"><WithNotices>{children}</WithNotices></Gate>;
}

function WithNotices({ children }: { children: ReactNode }) {
  const c = useCompany();
  const { trialSize, minReviewers, passMark } = useSettings("admin");
  const todo = c.applications.filter((a) => needsAdmin(a, trialSize));
  const href = "/admin/applications";
  const notices: Notice[] = [
    ...todo.map((a): Notice => a.stage === "check"
      ? { id: `${a.id}-${a.reply ? "r" : "n"}`, type: "application", icon: a.reply ? MessageCircle : ClipboardList, title: a.reply ? `${a.name} answered you` : a.via === "more" ? `${a.name} asks to cover more` : `New application: ${a.name}`, text: `${a.crops.join(", ")} in ${a.place}, ${countryName(a.country)}.`, href }
      : a.stage === "test" ? { id: `${a.id}-t`, type: "progress", icon: Images, title: `${a.name} finished the test`, text: `${a.score}%. The pass mark is ${passMark}%.`, href }
      : { id: `${a.id}-d`, type: "progress", icon: FlaskConical, title: `${a.name} finished the trial`, text: `${a.trial?.agreed} of ${a.trial?.done} decisions agreed. You can approve them.`, href }),
    ...c.countries.filter((x) => x.status === "open").flatMap((x) => x.places.flatMap((p): Notice[] => { const s = cover(c, x.code, p.name).state; return s === "none" ? [{ id: `g-${p.name}`, type: "noReviewer", icon: UserRoundX, title: `${p.name} has no reviewer`, text: "Reports there go to the company team.", href: "/admin/countries" }] : s === "away" ? [{ id: `w-${p.name}`, type: "inactive", icon: CalendarOff, title: `${p.name}’s reviewer is away`, text: "Choose someone to cover.", href: "/admin/people" }] : []; })),
    ...c.countries.filter((x) => x.status === "preparing" && x.ready.length === READY.length && activeReviewers(c, x.code) >= minReviewers).map((x): Notice => ({ id: `o-${x.code}`, type: "country", icon: Globe2, title: `${countryName(x.code)} is ready to open`, text: "Everything on its list is done.", href: "/admin/countries" })),
    ...(c.messages.length ? [{ id: `m-${c.messages[0].id}`, type: "message", icon: Mail, title: `Message from ${c.messages[0].name}`, text: c.messages[0].message.slice(0, 90), href: "/admin/messages" }] : []),
    { id: "week", type: "summary", icon: Bell, title: "Your weekly summary", text: `${c.weeks.at(-1)?.[1] ?? 0} reports so far this week.`, href: "/admin" },
  ];
  return <Shell role="admin" notices={notices} sub="PhylloVex company" badges={{ [href]: todo.length }}>{children}</Shell>;
}
