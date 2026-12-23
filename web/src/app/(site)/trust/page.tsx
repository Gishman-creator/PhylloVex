import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, EyeOff, Info, ListChecks, HelpCircle, Scale, Trash2 } from "lucide-react";
import { Reveal } from "@/components/motion";
import { PageIntro } from "@/components/site/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Trust and data" };

const KINDS = [
  { icon: HelpCircle, title: "Not checked yet", text: "A farmer has sent a report. Nobody has confirmed it.", cls: "bg-amber" },
  { icon: Check, title: "Confirmed by a reviewer", text: "A person approved by PhylloVex has looked at the evidence and agrees.", cls: "bg-rust" },
  { icon: Info, title: "Official advice", text: "General guidance about a region, from a named outside source.", cls: "bg-forest" },
];
const PRIVACY = [
  { icon: EyeOff, title: "Exact locations stay private", text: "Neighbours see a rough distance and direction, never the farm or the farmer’s name.", s: "lg:col-span-3", v: "dark" },
  { icon: ListChecks, title: "Only what a report needs", text: "The photo, crop, place, time and the farmer’s answer.", s: "lg:col-span-2", v: "default" },
  { icon: Trash2, title: "Farmers stay in control", text: "People should be able to ask for their photos and account to be deleted.", s: "lg:col-span-2", v: "default" },
  { icon: Scale, title: "Credit where it is due", text: "The licence and terms of every outside data source will be checked before use.", s: "lg:col-span-3", v: "sprout" },
] as const;

export default function Page() {
  return (
    <>
      <PageIntro title="Useful only if you can trust it" photo="coffee-rust-4"><p>These are the rules we are designing around. A full privacy policy will be published before the service collects any data.</p></PageIntro>
      <section className="wrap py-16 sm:py-24">
        <Reveal><h2 className="h-section max-w-[16ch]">You can always tell what has been checked</h2></Reveal>
        <ul className="mt-10 grid gap-3 md:grid-cols-3">{KINDS.map((k, i) => <li key={k.title}><Reveal delay={i * 0.1} className="h-full"><Card size="lg" interactive className="h-full min-h-72"><CardHeader><span className={`grid size-14 place-items-center rounded-leaf-sm text-white ${k.cls}`}><k.icon className="size-7" strokeWidth={2.4} aria-hidden /></span></CardHeader><CardContent className="mt-auto"><CardTitle>{k.title}</CardTitle><CardDescription className="mt-2">{k.text}</CardDescription></CardContent></Card></Reveal></li>)}</ul>
      </section>
      <section className="px-3"><div className="rounded-leaf bg-forest-deep py-20 text-white sm:py-28"><div className="wrap grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <Reveal><h2 className="text-[clamp(2.6rem,6.4vw,5.4rem)] leading-[0.98] font-bold">The app suggests.<br /><span className="text-sprout">People decide.</span></h2></Reveal>
        <Reveal delay={0.1} className="space-y-4 self-end text-lg text-white/85"><p>Recognising a pest from a photo is never perfect. When the app is less than about 75% sure, it is designed to say so and ask for help.</p><p>The final limit will come from tests on real farm photos. We plan to share how those tests went, including the mistakes.</p></Reveal>
      </div></div></section>
      <section className="wrap grid gap-3 pt-16 sm:pt-24 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <Reveal><h2 className="h-section">Who does the checking</h2></Reveal>
        <Reveal delay={0.1} className="space-y-5 text-lg text-muted-foreground"><p><b className="text-foreground">Reviewers work with PhylloVex, not for a government or a shop.</b> We check their training, give them a photo test, and an experienced reviewer checks their first decisions.</p><p><b className="text-foreground">Our warnings are not official notices.</b> In many countries only the government can declare an outbreak. We will say “confirmed by a PhylloVex reviewer”, and check each country’s rules before opening there.</p><Button asChild variant="outline"><Link href="/become-a-reviewer">How reviewers are chosen <ArrowRight data-arrow /></Link></Button></Reveal>
      </section>
      <section className="wrap py-16 sm:py-24">
        <Reveal><h2 className="h-section">Our privacy principles</h2></Reveal>
        <ul className="mt-10 grid gap-3 lg:grid-cols-5">{PRIVACY.map((p, i) => <li key={p.title} className={p.s}><Reveal delay={(i % 2) * 0.1} className="h-full"><Card variant={p.v} size="lg" className="h-full min-h-64"><CardHeader><p.icon className="size-9" strokeWidth={1.75} aria-hidden /></CardHeader><CardContent className="mt-auto"><CardTitle>{p.title}</CardTitle><CardDescription className="mt-2 max-w-[46ch]">{p.text}</CardDescription></CardContent></Card></Reveal></li>)}</ul>
      </section>
    </>
  );
}
