import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Parallax, Reveal } from "@/components/motion";
import { Photo } from "@/components/photo";
import { CropGallery } from "@/components/site/crop-gallery";
import { Faq } from "@/components/site/faq";
import { Hero } from "@/components/site/hero";
import { ConfidenceCard, FollowUpCard, LanguageCard, OfflineCard } from "@/components/site/play-cards";
import { ScrollStory } from "@/components/site/scroll-story";
import { Showcase } from "@/components/site/showcase";
import { TreatmentSteps } from "@/components/site/treatment-steps";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <>
      <Hero />

      <section className="wrap py-20 sm:py-28">
        <Reveal className="mb-10 grid items-end gap-5 lg:grid-cols-[1.3fr_1fr]">
          <h2 className="h-section max-w-[16ch]">Four problems worth catching early</h2>
          <p className="max-w-[46ch] text-lg text-muted-foreground lg:justify-self-end">A few serious problems do much of the harm. We are starting small, with crops that families depend on.</p>
        </Reveal>
        <Reveal><CropGallery /></Reveal>
      </section>

      <section className="px-3">
        <div className="rounded-leaf bg-forest-deep py-16 text-white sm:py-24">
          <div className="wrap">
            <h2 className="max-w-[17ch] text-[clamp(2.1rem,4.4vw,3.7rem)] leading-[1.04] font-bold">How one photo travels across the valley</h2>
            <ScrollStory />
          </div>
        </div>
      </section>

      <section className="wrap py-20 sm:py-28">
        <Reveal><h2 className="h-section max-w-[18ch]">Try the ideas behind it</h2></Reveal>
        <div className="mt-10 grid gap-3 lg:grid-cols-6">
          <Reveal className="lg:col-span-4"><ConfidenceCard className="h-full min-h-[36rem]" /></Reveal>
          <Reveal className="lg:col-span-2" delay={0.1}><OfflineCard className="h-full" /></Reveal>
          <Reveal className="lg:col-span-2"><FollowUpCard className="h-full" /></Reveal>
          <Reveal className="lg:col-span-2" delay={0.1}><LanguageCard className="h-full" /></Reveal>
          <Reveal className="lg:col-span-2" delay={0.2}>
            <Card variant="photo" size="lg" className="group h-full min-h-[26rem]">
              <Photo name="coffee-harvest" sizes="(min-width: 1024px) 44rem, max(100vw, 44rem)" className="absolute! inset-0 -z-20" imgClassName="transition-transform duration-[1.6s] object-[22%_50%] ease-leaf group-hover:scale-106" />
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep via-forest-deep/45 to-transparent" />
              <CardContent className="mt-auto"><CardTitle>Only the farmers at risk</CardTitle><CardDescription className="mt-2">A maize problem goes to maize growers nearby. Nobody else is bothered.</CardDescription></CardContent>
            </Card>
          </Reveal>
        </div>
      </section>

      <section className="px-3"><div className="rounded-leaf bg-mist py-20 sm:py-28"><div className="wrap">
        <Reveal><h2 className="h-section max-w-[14ch]">Start with what costs nothing</h2><p className="mt-4 max-w-[52ch] text-lg text-muted-foreground">Advice always comes in the same order. Chemicals come last, and only when the damage is serious.</p></Reveal>
        <TreatmentSteps />
      </div></div></section>

      <section className="wrap py-20 sm:py-28"><Showcase /></section>

      <section className="px-3"><div className="rounded-leaf bg-mist py-20 sm:py-28"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <Reveal><h2 className="h-section max-w-[10ch]">Fair questions</h2><p className="mt-4 max-w-[36ch] text-lg text-muted-foreground">Yours isn’t here? Tell us what you’d want to know.</p><Button asChild variant="outline" className="mt-6"><Link href="/contact">Ask a question <ArrowRight data-arrow /></Link></Button></Reveal>
        <Reveal delay={0.1}><Faq /></Reveal>
      </div></div></section>

      <section className="p-3">
        <div className="relative isolate overflow-hidden rounded-leaf text-white">
          <Parallax className="absolute inset-0 -z-20"><Photo name="field-visit" sizes="max(100vw, 75rem)" className="size-full" imgClassName="object-[88%_40%] lg:object-[72%_40%]" /></Parallax>
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep via-forest-deep/60 to-forest-deep/5" />
          <div className="wrap flex min-h-[38rem] flex-col justify-end py-12 sm:min-h-[44rem] sm:py-16">
            <Reveal><h2 className="max-w-[15ch] text-[clamp(2.5rem,6vw,5rem)] leading-[0.98] font-bold">Do you know what’s wrong with this leaf?</h2><p className="mt-5 max-w-[50ch] text-lg text-white/90 sm:text-xl">We will need people in every country who can recognise crop problems from a photo.</p><div className="mt-8 flex flex-wrap gap-3"><Button asChild variant="sprout" size="lg"><Link href="/become-a-reviewer">Become a reviewer <ArrowRight data-arrow /></Link></Button><Button asChild variant="glass" size="lg"><Link href="/countries">Find your country</Link></Button></div></Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
