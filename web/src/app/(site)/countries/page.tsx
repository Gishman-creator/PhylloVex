import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ListChecks, Ruler, UserRoundCheck } from "lucide-react";
import { Reveal } from "@/components/motion";
import { CountryFinder } from "@/components/site/country-finder";
import { PageIntro } from "@/components/site/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Countries" };

const RULES = [
  { icon: ListChecks, title: "Each country gets ready first", text: "Its main crops, languages, treatment advice and local rules are checked before farmers join.", v: "default" },
  { icon: UserRoundCheck, title: "Reviewers who know the place", text: "A country opens only when enough approved reviewers can answer its farmers.", v: "sage" },
  { icon: Ruler, title: "Pests don’t stop at borders", text: "Warnings are planned by distance. A problem near a border can warn farmers on both sides, once both countries are open.", v: "dark" },
] as const;

export default function Page() {
  return (
    <>
      <PageIntro title="One country at a time" photo="hills"><p>PhylloVex is planned for farmers anywhere. We would open each country only when it is ready to help people properly.</p></PageIntro>
      <section className="wrap py-16 sm:py-24"><Reveal><h2 className="h-section max-w-[16ch]">Find your country</h2><p className="mt-4 max-w-[58ch] text-lg text-muted-foreground">This is a preview of what a farmer would see when joining. The statuses and details are examples. No country is really open yet.</p></Reveal><CountryFinder /></section>
      <section className="px-3"><div className="rounded-leaf bg-mist py-16 sm:py-24"><div className="wrap">
        <Reveal><h2 className="h-section">How a country opens</h2></Reveal>
        <ul className="mt-10 grid gap-3 lg:grid-cols-3">{RULES.map((r, i) => <li key={r.title}><Reveal delay={i * 0.1} className="h-full"><Card variant={r.v} size="lg" className="h-full min-h-72"><CardContent><r.icon className="size-9" strokeWidth={1.75} aria-hidden /></CardContent><CardContent className="mt-auto"><CardTitle>{r.title}</CardTitle><CardDescription className={`mt-2 ${r.v === "sage" ? "text-forest-deep/85" : ""}`}>{r.text}</CardDescription></CardContent></Card></Reveal></li>)}</ul>
        <Button asChild size="lg" className="mt-9"><Link href="/become-a-reviewer">Help open your country <ArrowRight data-arrow /></Link></Button>
      </div></div></section>
      <div className="h-3" />
    </>
  );
}
