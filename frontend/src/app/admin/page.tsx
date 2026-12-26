"use client";

import Link from "next/link";
import { ArrowRight, ClipboardList, Globe2, ImagePlus, UserRoundX } from "lucide-react";
import { Bars } from "@/components/dash/bars";
import { DashTitle } from "@/components/dash/shell";
import { WeekChart } from "@/components/dash/week-chart";
import { Reveal } from "@/components/motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { activeReviewers, cover, needsAdmin, READY, useCompany } from "@/lib/company";
import { countryName } from "@/lib/places";
import { useSettings } from "@/lib/settings";

export default function Page() {
  const c = useCompany();
  const { trialSize, minReviewers } = useSettings("admin");
  const open = c.countries.filter((x) => x.status === "open");
  const places = open.flatMap((x) => x.places.map((p) => ({ ...p, code: x.code, state: cover(c, x.code, p.name).state })));
  const gap = places.find((p) => p.state === "none") ?? places.find((p) => p.state === "away");
  const apps = c.applications.filter((a) => needsAdmin(a, trialSize)).length;
  const next = c.countries.filter((x) => x.status === "preparing").map((x) => ({ x, left: READY.length - x.ready.length + (activeReviewers(c, x.code) >= minReviewers ? 0 : 1) })).sort((a, b) => a.left - b.left)[0];
  const todo = [
    ...(gap ? [{ title: gap.state === "none" ? `${gap.name} has no reviewer` : `${gap.name}’s reviewer is away`, text: gap.waiting ? `${gap.waiting === 1 ? "One report" : `${gap.waiting} reports`} went to the company team.` : "New reports go to the company team.", href: "/admin/people", action: "Find a reviewer", icon: UserRoundX, v: "dark" as const }] : []),
    { title: apps ? `${apps} ${apps === 1 ? "application needs" : "applications need"} you` : "No applications waiting", text: apps ? "People who want to become reviewers." : "New ones will appear here.", href: "/admin/applications", action: "Open applications", icon: ClipboardList, v: "sprout" as const },
    ...(next ? [{ title: next.left ? `${countryName(next.x.code)} is getting ready` : `${countryName(next.x.code)} is ready to open`, text: next.left ? `${next.left} ${next.left === 1 ? "thing" : "things"} left before farmers can join.` : "Everything on the list is done.", href: "/admin/countries", action: "See what’s left", icon: Globe2, v: "default" as const }] : []),
    { title: c.photos.length ? `${c.photos.length} ${c.photos.length === 1 ? "photo needs" : "photos need"} sorting` : "All photos are sorted", text: c.photos.length ? "Choose which ones can help the app learn." : "New ones will appear here.", href: "/admin/crops", action: "Sort photos", icon: ImagePlus, v: "default" as const },
  ];
  return (
    <>
      <DashTitle title="What needs attention">Places without a reviewer come first, because farmers there wait longer.</DashTitle>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {todo.map((t, i) => <li key={t.href}><Reveal delay={i * 0.08} y={20} className="h-full"><Link href={t.href} className="group block h-full rounded-leaf"><Card variant={t.v} interactive className="h-full min-h-64"><CardContent><t.icon className="size-9" strokeWidth={1.75} aria-hidden /></CardContent><CardContent className="mt-auto"><CardTitle><h2>{t.title}</h2></CardTitle><CardDescription className="mt-1.5">{t.text}</CardDescription><span className={`mt-4 inline-flex items-center gap-2 font-semibold ${t.v === "dark" ? "text-sprout" : "text-forest"}`}>{t.action}<ArrowRight size={18} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" /></span></CardContent></Card></Link></Reveal></li>)}
      </ul>
      <div className="mt-3 grid gap-3 lg:grid-cols-[1.5fr_1fr]">
        <WeekChart />
        <Card size="lg"><CardHeader><CardTitle><h2>Farmers by place</h2></CardTitle><CardDescription>{places.reduce((a, x) => a + x.farmers, 0)} farmers in {open.map((x) => countryName(x.code)).join(" and ") || "no open country"}</CardDescription></CardHeader><CardContent><Bars max={450} rows={places.map((a) => [a.name, a.farmers] as const)} /></CardContent></Card>
      </div>
    </>
  );
}
