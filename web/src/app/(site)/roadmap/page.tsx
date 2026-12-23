import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion";
import { PageIntro } from "@/components/site/page-intro";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Roadmap" };

const PHASES = [
  ["Design the web version", "Agree how the website and the two dashboards should look and work."],
  ["Listen to farmers and crop experts", "Show them the design, learn what is missing and change it."],
  ["Choose the first problems", "Pick three to five pests or diseases with a plant health expert."],
  ["Teach and test the recognition", "Collect real field photos, then test on photos it has never seen."],
  ["Connect the dashboards", "Add secure sign-in, storage and warnings."],
  ["Build the phone app", "Bring offline photos and warnings to farmers."],
  ["Find the first reviewers", "Invite and test a few trusted experts in the first country."],
  ["Run a small pilot", "Try it with a small group and measure what changes."],
  ["Open more countries", "One at a time, once each has its reviewers, languages and approved advice."],
];

export default function Page() {
  return (
    <>
      <PageIntro title="One careful step at a time" photo="beans"><p>The order matters more than the date, so we haven’t promised any. This plan will change as we learn.</p></PageIntro>
      <section className="wrap py-16 sm:py-24">
        <ol className="mx-auto max-w-5xl space-y-3">
          {PHASES.map(([t, d], i) => (
            <li key={t} className="sticky" style={{ top: `calc(6.6rem + ${i * 0.55}rem)` }}><Reveal>
              <Card variant={i === 0 ? "sprout" : i % 2 ? "default" : "soft"} size="lg" className="shadow-[0_-8px_30px_-18px_rgb(20_41_28/0.4)]"><CardContent className="grid items-center gap-x-10 gap-y-3 sm:grid-cols-[6rem_1fr_auto]"><span className="font-heading text-6xl leading-none font-bold sm:text-7xl">{i + 1}</span><div><CardTitle><h2>{t}</h2></CardTitle><CardDescription className="mt-1.5 text-lg">{d}</CardDescription></div>{i === 0 && <Badge>We are here</Badge>}</CardContent></Card>
            </Reveal></li>
          ))}
        </ol>
        <Reveal className="mx-auto mt-16 flex max-w-5xl flex-wrap items-center justify-between gap-6"><p className="font-heading max-w-[24ch] text-3xl leading-tight font-bold text-forest-deep">Do you know farming in your area well? Talk to us early.</p><Button asChild size="lg"><Link href="/contact">Get in touch <ArrowRight data-arrow /></Link></Button></Reveal>
      </section>
    </>
  );
}
