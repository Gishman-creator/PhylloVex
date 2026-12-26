import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BellRing, Camera, MapPinned, ScanLine, Settings2, Stamp, ThumbsUp } from "lucide-react";
import { Reveal } from "@/components/motion";
import { PageIntro } from "@/components/site/page-intro";
import { TreatmentSteps } from "@/components/site/treatment-steps";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "How it works" };

const STEPS = [
  { who: "Farmer", icon: Settings2, title: "Set up once", text: "Choose your country and region, crops, language, and app or SMS warnings. The phone downloads only what it needs.", detail: "Each country has its own place names and languages", v: "default", s: "lg:col-span-3" },
  { who: "Farmer", icon: Camera, title: "Take a guided photo", text: "A frame shows how close to get. If the picture is too dark, blurry or far away, the phone asks for another.", detail: "Works without signal", v: "sage", s: "lg:col-span-3" },
  { who: "Phone", icon: ScanLine, title: "Get a first answer", text: "A clear match shows the likely problem and a safe first step. An unclear one goes to a person.", detail: "Below about 75% sure, it does not guess", v: "default", s: "lg:col-span-2" },
  { who: "System", icon: MapPinned, title: "Look for a pattern", text: "Similar reports close together are grouped as a possible outbreak.", detail: "For example, 3 reports nearby in 7 days", v: "default", s: "lg:col-span-2" },
  { who: "Reviewer", icon: Stamp, title: "Confirm or dismiss", text: "A reviewer who knows the crop and the area looks at the photos and decides.", detail: "No neighbourhood warning before this step", v: "dark", s: "lg:col-span-2" },
  { who: "Neighbours", icon: BellRing, title: "Receive a warning", text: "Farmers growing that crop nearby learn what was found, roughly how far away, and what to look for.", detail: "Planned warning area: about 3 to 5 km", v: "sprout", s: "lg:col-span-4" },
  { who: "Farmer", icon: ThumbsUp, title: "Say if it worked", text: "After seven days, one question arrives: has the spread stopped?", detail: "One tap: yes, same or worse", v: "default", s: "lg:col-span-2" },
] as const;

export default function Page() {
  return (
    <>
      <PageIntro title="From one photo to a local warning" photo="farmers-vegetables" position="object-[46%_50%]"><p>Seven steps, shared between the farmer, the phone and a trained reviewer.</p></PageIntro>
      <section className="wrap py-16 sm:py-24">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className={s.s}><Reveal delay={(i % 3) * 0.08} className="h-full">
              <Card variant={s.v} size="lg" interactive className="h-full min-h-80">
                <CardContent className="flex items-start justify-between"><span className="font-heading text-6xl leading-none font-bold">{i + 1}</span><Badge variant={s.v === "dark" ? "sprout" : s.v === "default" ? "secondary" : "glass"}><s.icon aria-hidden />{s.who}</Badge></CardContent>
                <CardContent className="mt-auto"><CardTitle><h2>{s.title}</h2></CardTitle><CardDescription className={`mt-2 max-w-[48ch] ${s.v === "sage" ? "text-forest-deep/85" : ""}`}>{s.text}</CardDescription><p className="mt-3 font-semibold">{s.detail}</p></CardContent>
              </Card>
            </Reveal></li>
          ))}
        </ol>
      </section>
      <section className="px-3"><div className="rounded-leaf bg-mist py-16 sm:py-24"><div className="wrap">
        <Reveal><h2 className="h-section">What a farmer is told to do</h2></Reveal><TreatmentSteps />
        <Button asChild size="lg" className="mt-9"><Link href="/features">See all features <ArrowRight data-arrow /></Link></Button>
      </div></div></section>
    </>
  );
}
