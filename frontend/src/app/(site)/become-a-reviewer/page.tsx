import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Images, SearchCheck, UsersRound } from "lucide-react";
import { Reveal } from "@/components/motion";
import { PageIntro } from "@/components/site/page-intro";
import { ReviewerNeeds } from "@/components/site/reviewer-needs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Become a reviewer" };

const STEPS = [
  { icon: BadgeCheck, title: "Apply", text: "Tell us where you work, the crops and languages you know, and what shows your training.", v: "sprout" },
  { icon: SearchCheck, title: "We check", text: "A person at PhylloVex looks at your proof and contacts someone who knows your work.", v: "default" },
  { icon: Images, title: "Photo test", text: "Look at a few crop photos and say what you see. Saying “I can’t tell” is sometimes right.", v: "default" },
  { icon: UsersRound, title: "Trial", text: "You review real reports, and an experienced reviewer checks your first decisions.", v: "dark" },
] as const;
const GOOD = ["You can recognise pests or diseases on at least one main crop", "You know farming in the area you want to cover", "You can answer reports most weeks", "You don’t earn money from the products you might advise on"];

export default function Page() {
  return (
    <>
      <PageIntro title="Be the second pair of eyes" photo="field-visit" position="object-[72%_50%]"><p>Reviewers look at farmers’ photos and decide if a warning is needed. They are chosen and trained by PhylloVex, wherever they live.</p><div className="mt-7 flex flex-wrap gap-3"><Button asChild size="lg"><Link href="/become-a-reviewer/apply">Start your application <ArrowRight data-arrow /></Link></Button><Button asChild size="lg" variant="outline"><Link href="/become-a-reviewer/status">Check my application</Link></Button></div></PageIntro>
      <section className="wrap py-16 sm:py-24">
        <Reveal><h2 className="h-section">From application to approval</h2></Reveal>
        <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{STEPS.map((s, i) => <li key={s.title}><Reveal delay={i * 0.08} className="h-full"><Card variant={s.v} size="lg" className="h-full min-h-80"><CardContent className="flex items-start justify-between"><span className="font-heading text-6xl leading-none font-bold">{i + 1}</span><s.icon className="size-8" strokeWidth={1.75} aria-hidden /></CardContent><CardContent className="mt-auto"><CardTitle><h3>{s.title}</h3></CardTitle><CardDescription className="mt-2">{s.text}</CardDescription></CardContent></Card></Reveal></li>)}</ol>
        <p className="mt-6 max-w-[62ch] text-lg text-muted-foreground">Invited by PhylloVex? You skip the first form, and the other steps stay the same for everyone.</p>
      </section>
      <section className="px-3"><div className="rounded-leaf bg-forest-deep py-16 text-white sm:py-24"><div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal><h2 className="text-[clamp(2.1rem,4.4vw,3.7rem)] leading-[1.04] font-bold">Is this for you?</h2><ul className="mt-7 space-y-4 text-lg">{GOOD.map((g) => <li key={g} className="flex gap-3.5"><span className="mt-2.5 size-2.5 shrink-0 rounded-[4px_1px_4px_4px] bg-sprout" />{g}</li>)}</ul><p className="mt-8 max-w-[48ch] text-white/80">We have not decided yet whether reviewers will be paid. This page will say so clearly before anyone is asked to commit.</p></Reveal>
        <Reveal delay={0.1}><ReviewerNeeds /></Reveal>
      </div></div></section>
      <div className="h-3" />
    </>
  );
}
