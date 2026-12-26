"use client";

import Link from "next/link";
import { AnimatePresence } from "motion/react";
import { ArrowRight, ArrowUpRight, BellRing, CircleCheck, Images, LifeBuoy, MapPinned } from "lucide-react";
import { CountUp, motion } from "@/components/motion";
import { PlaceSwitch } from "@/components/dash/place-switch";
import { OutbreakMap } from "@/components/dash/outbreak-map";
import { KindBadge } from "@/components/dash/kind";
import { useReviewer } from "@/components/dash/reviewer-state";
import { DashTitle } from "@/components/dash/shell";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { problem } from "@/lib/problems";

export default function Page() {
  const { reports, outbreaks, sent, place, needsHelp, trial, trialDecided } = useReviewer();
  const help = needsHelp.filter((f) => !f.contacted).length;
  const waiting = reports.filter((r) => r.status === "waiting" && !trialDecided.includes(r.id)).length;
  // Someone on trial practises on single reports. Lead reviewers decide about outbreaks and warnings.
  const mine = trial ? [] : outbreaks;
  const toDecide = mine.filter((o) => o.status === "waiting");
  const toWarn = mine.filter((o) => o.status === "confirmed" && !sent.includes(o.id));
  const next = [...toWarn, ...toDecide];
  const facts = [
    { n: waiting, label: "reports to review", href: "/reviewer/reports", icon: Images, v: "dark" },
    { n: toDecide.length, label: "possible outbreaks", href: "/reviewer/outbreaks", icon: MapPinned, v: "default" },
    { n: toWarn.length, label: "warnings to send", href: "/reviewer/alerts", icon: BellRing, v: "default" },
    { n: help, label: "farmers need help", href: "/reviewer/check-ins", icon: LifeBuoy, v: "sprout" },
  ] as const;
  return (
    <>
      <DashTitle title={`${place} today`} action={<PlaceSwitch className="w-full bg-white sm:w-64 md:hidden" />}>{next.length ? `${next.length} ${next.length === 1 ? "outbreak needs" : "outbreaks need"} a decision from you.` : trial ? "You’re on trial. Start with the reports: a lead reviewer checks each of your decisions." : "No outbreaks are waiting for you."}</DashTitle>
      <ul className="mb-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {facts.map((f, i) => (
          <motion.li key={f.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <Link href={f.href} className="group block h-full rounded-leaf"><Card variant={f.v} size="sm" interactive className="h-full"><CardContent><span className="flex items-start justify-between"><f.icon className="size-6" strokeWidth={1.9} aria-hidden /><ArrowUpRight className="size-5 opacity-60 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden /></span><span className="font-heading mt-5 block text-5xl leading-none font-bold tabular-nums sm:mt-8"><CountUp value={f.n} /></span><span className="mt-1.5 block leading-snug font-medium">{f.label}</span></CardContent></Card></Link>
          </motion.li>
        ))}
      </ul>
      <div className="grid gap-3 xl:grid-cols-[1.75fr_1fr]">
        <OutbreakMap key={place} className="h-[38rem] sm:h-[37rem]" />
        <section aria-labelledby="next" className="flex flex-col gap-3">
          <h2 id="next" className="sr-only">Decide next</h2>
          <ul className="flex grow flex-col gap-3">
            <AnimatePresence initial={false} mode="popLayout">
              {next.map((o) => {
                const warn = o.status === "confirmed";
                const p = problem(o.problemId);
                return (
                  <motion.li layout key={o.id} exit={{ opacity: 0, x: 40 }} className="grow">
                    <Link href={warn ? "/reviewer/alerts" : "/reviewer/outbreaks"} className="group block h-full rounded-leaf"><Card variant="photo" interactive className="h-full min-h-64">
                      <Photo name={o.own[0]?.photo ?? p.photo} decorative sizes="(min-width: 1280px) 33vw, 100vw" className="absolute! inset-0 -z-20" imgClassName="transition-transform duration-[1.4s] ease-leaf group-hover:scale-106" />
                      <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep via-forest-deep/70 to-forest-deep/10" />
                      <CardContent className="flex flex-wrap gap-2"><KindBadge id={o.problemId} /><Badge variant={o.priority === "High" ? "confirmed" : "waiting"}>{o.priority} priority</Badge></CardContent>
                      <CardContent className="mt-auto"><CardTitle>{p.name}, {o.area}</CardTitle><CardDescription className="mt-1">{o.window}. {o.reasons[0]}.</CardDescription><span className="mt-3 inline-flex items-center gap-2 font-semibold text-sprout">{warn ? "Prepare the warning" : "Review and decide"}<ArrowRight size={18} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" /></span></CardContent>
                    </Card></Link>
                  </motion.li>
                );
              })}
              {!next.length && <motion.li key="none" className="grow"><Card variant="sage" size="lg" className="h-full justify-center"><CardContent><CircleCheck className="size-10" strokeWidth={1.75} aria-hidden /><CardTitle className="mt-4">You’re up to date</CardTitle><p className="mt-1">New groups of reports will appear here.</p></CardContent></Card></motion.li>}
            </AnimatePresence>
          </ul>
        </section>
      </div>
    </>
  );
}
