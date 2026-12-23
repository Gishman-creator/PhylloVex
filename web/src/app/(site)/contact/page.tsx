import type { Metadata } from "next";
import { Reveal } from "@/components/motion";
import { ContactForm } from "@/components/site/contact-form";
import { PageIntro } from "@/components/site/page-intro";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Contact" };

export default function Page() {
  return (
    <>
      <PageIntro title="Tell us what happens in your fields" photo="maize-field"><p>We are looking for people who know crops, pests and local farming to help us get this right.</p></PageIntro>
      <section className="wrap grid items-start gap-3 py-16 sm:py-24 lg:grid-cols-[1.5fr_1fr]">
        <Reveal><ContactForm /></Reveal>
        <Reveal delay={0.1} className="grid gap-3">
          <Card variant="dark" size="lg"><CardHeader><CardTitle>What helps us most</CardTitle></CardHeader><CardContent><ul className="space-y-3.5 text-white/90">{["Which pests or diseases cause the most trouble near you", "How farmers warn each other today", "Who farmers ask for advice today", "What makes a farming app hard to use"].map((t) => <li key={t} className="flex gap-3"><span className="mt-2 size-2.5 shrink-0 rounded-[4px_1px_4px_4px] bg-sprout" />{t}</li>)}</ul></CardContent></Card>
          <Card variant="sage" size="lg"><CardHeader><CardTitle>Other ways to reach us</CardTitle><CardDescription className="text-forest-deep/85">An email address and phone number will be added here before launch.</CardDescription></CardHeader></Card>
        </Reveal>
      </section>
    </>
  );
}
