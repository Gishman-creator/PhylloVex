import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Mark } from "@/components/logo";
import { Reveal } from "@/components/motion";
import { PageIntro } from "@/components/site/page-intro";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "About" };

const BELIEFS = [
  ["Say what we don’t know", "An honest “not sure” is better than a confident mistake.", "default"],
  ["Start small, then travel", "A few serious problems in one country first. Then the next country, when it is ready.", "sage"],
  ["Design for weak signal", "If it needs fast internet, it won’t help where it is needed most.", "leaf"],
  ["Protect the land too", "Good advice should reduce unnecessary pesticide use.", "default"],
] as const;

export default function Page() {
  return (
    <>
      <PageIntro title="Neighbours have always warned each other" photo="field-visit" position="object-[72%_50%]"><p>PhylloVex is a new project that wants to help those warnings travel further, faster and with a second pair of eyes.</p></PageIntro>
      <section className="wrap grid gap-3 py-16 sm:py-24 lg:grid-cols-[1.5fr_1fr]">
        <Reveal className="flex flex-col justify-center py-4 lg:pr-16"><h2 className="h-section">Why we are doing this</h2><div className="mt-6 max-w-[56ch] space-y-4 text-xl text-muted-foreground"><p>A farmer who finds a damaged plant has two questions: what is it, and is it spreading? A phone can help with the first. The second needs neighbours, local knowledge and someone qualified to check.</p><p>We want to connect those people, so that one farmer’s discovery can protect the fields around it.</p></div></Reveal>
        <Reveal delay={0.1}><Card variant="soft" size="lg" className="h-full items-center text-center"><CardContent className="flex flex-col items-center gap-7 py-6"><Mark className="h-56 w-auto" /><p className="max-w-[32ch] text-muted-foreground">Two leaves lock together to form a shield: the farmer and the reviewer, protecting the crop. <strong className="text-foreground">Phyllo</strong> comes from the Greek word for leaf.</p></CardContent></Card></Reveal>
      </section>
      <section className="px-3"><div className="rounded-leaf bg-mist py-16 sm:py-24"><div className="wrap">
        <Reveal><h2 className="h-section">What guides us</h2></Reveal>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{BELIEFS.map(([t, d, v], i) => <Reveal key={t} delay={i * 0.08}><Card variant={v} size="lg" interactive className="h-full min-h-72"><CardContent className="mt-auto"><CardTitle>{t}</CardTitle><CardDescription className={`mt-2 ${v === "sage" ? "text-forest-deep/85" : ""}`}>{d}</CardDescription></CardContent></Card></Reveal>)}</div>
      </div></div></section>
      <section className="wrap py-16 sm:py-24"><Reveal><h2 className="h-section">Where we are today</h2><p className="mt-5 max-w-[58ch] text-xl text-muted-foreground">PhylloVex is planned as a company that runs the service itself, starting with one country and open to farmers anywhere. Right now we are designing the website and dashboards. There is no live service, and we have no customers or partners to announce. Team details will be added here.</p><div className="mt-8 flex flex-wrap gap-3"><Button asChild size="lg"><Link href="/roadmap">See the roadmap <ArrowRight data-arrow /></Link></Button><Button asChild size="lg" variant="outline"><Link href="/contact">Get in touch</Link></Button></div></Reveal></section>
    </>
  );
}
