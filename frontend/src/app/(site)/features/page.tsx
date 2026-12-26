import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bluetooth, MapPinned, MessageSquareText, Sprout, Target, UserRoundCheck } from "lucide-react";
import { Reveal } from "@/components/motion";
import { Photo } from "@/components/photo";
import { PageIntro } from "@/components/site/page-intro";
import { ConfidenceCard, FollowUpCard, LanguageCard, OfflineCard } from "@/components/site/play-cards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Features" };

const REVIEWER = [
  { icon: MapPinned, title: "A map of priorities", text: "Reports are grouped by place and problem, with the most urgent first." },
  { icon: MessageSquareText, title: "Reasons in plain words", text: "Each priority explains itself: the photos, the weather and cases nearby." },
  { icon: UserRoundCheck, title: "One-tap decisions", text: "Confirm, dismiss or correct a report with the photo in front of you." },
  { icon: Target, title: "Targeted warnings", text: "See who will be warned before anything is sent." },
];

export default function Page() {
  return (
    <>
      <PageIntro title="Made for the field and the office" photo="coffee"><p>Farmers need something simple that works without signal. Reviewers need to know what to look at first. These features are planned for both.</p></PageIntro>
      <section className="wrap py-16 sm:py-24">
        <Reveal><h2 className="h-section">For farmers, on the phone</h2></Reveal>
        <div className="mt-10 grid gap-3 lg:grid-cols-6">
          <Reveal className="lg:col-span-2"><OfflineCard className="h-full" /></Reveal>
          <Reveal className="lg:col-span-4" delay={0.1}><ConfidenceCard className="h-full min-h-[34rem]" /></Reveal>
          <Reveal className="lg:col-span-3"><LanguageCard className="h-full" /></Reveal>
          <Reveal className="lg:col-span-3" delay={0.1}><FollowUpCard className="h-full" /></Reveal>
        </div>
      </section>
      <section className="px-3"><div className="rounded-leaf bg-forest-deep py-16 text-white sm:py-24"><div className="wrap grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <Reveal><h2 className="text-[clamp(2.1rem,4.4vw,3.7rem)] leading-[1.04] font-bold">For reviewers, on the web</h2><p className="mt-5 max-w-[40ch] text-lg text-white/85">Reviewers sign in, look at each photo and decide. Not a reviewer yet? Anyone with the right knowledge can apply.</p><Button asChild variant="sprout" size="lg" className="mt-7"><Link href="/sign-in">Reviewer sign in <ArrowRight data-arrow /></Link></Button></Reveal>
        <div className="grid gap-3 sm:grid-cols-2">{REVIEWER.map((o, i) => <Reveal key={o.title} delay={i * 0.07}><Card interactive className="h-full bg-white/9 text-white shadow-none ring-white/12 transition-colors hover:bg-white/15"><CardHeader><o.icon className="mb-6 size-9 text-sprout" strokeWidth={1.75} aria-hidden /><CardTitle className="text-xl">{o.title}</CardTitle><CardDescription className="text-white/85">{o.text}</CardDescription></CardHeader></Card></Reveal>)}</div>
      </div></div></section>
      <section className="wrap py-16 sm:py-24">
        <Reveal><h2 className="h-section max-w-[18ch]">What happens after the diagnosis matters most</h2></Reveal>
        <div className="mt-10 grid gap-3 lg:grid-cols-3">
          <Reveal className="lg:col-span-2"><Card variant="photo" size="lg" className="h-full min-h-[27rem]"><Photo name="lakeside-farms" sizes="(min-width: 1024px) 60vw, 100vw" className="absolute! inset-0 -z-20" /><div className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep via-forest-deep/50 to-transparent" /><CardContent className="mt-auto"><CardTitle>Local, not national</CardTitle><CardDescription className="mt-2 max-w-[48ch]">Warnings are planned for a few kilometres around a confirmed problem, and only for the crop at risk.</CardDescription></CardContent></Card></Reveal>
          <div className="grid gap-3">
            <Reveal delay={0.1}><Card variant="sage" size="lg" className="h-full"><CardHeader><Sprout className="mb-3 size-9" strokeWidth={1.75} aria-hidden /><CardTitle>Fewer chemicals</CardTitle><CardDescription className="text-forest-deep/85">Free and gentle treatments always come first.</CardDescription></CardHeader></Card></Reveal>
            <Reveal delay={0.2}><Card variant="leaf" size="lg" className="h-full"><CardHeader><Bluetooth className="mb-3 size-9" strokeWidth={1.75} aria-hidden /><CardTitle>Phone to phone</CardTitle><CardDescription>With no signal for days, a report could pass to a phone nearby and be sent from town.</CardDescription></CardHeader></Card></Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
