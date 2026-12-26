import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Smartphone } from "lucide-react";
import { Reveal } from "@/components/motion";
import { Photo } from "@/components/photo";
import { SignInForm } from "@/components/site/sign-in-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Reviewer sign in" };

export default function Page() {
  return (
    <section className="px-3 pt-24 pb-3 sm:pt-28"><div className="relative isolate overflow-hidden rounded-leaf bg-forest-deep text-white">
      <Photo name="coffee-rust-3" priority decorative sizes="100vw" className="absolute! inset-0 -z-20" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-forest-deep/95 to-forest-deep/70 lg:bg-linear-to-r lg:from-forest-deep/95 lg:via-forest-deep/80 lg:to-forest-deep/20" />
      <div className="wrap grid items-center gap-10 py-12 sm:py-16 lg:min-h-[44rem] lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <Reveal>
          <h1 className="text-[clamp(2.6rem,5.6vw,4.8rem)] leading-[0.98] font-bold">Reviewer sign in</h1>
          <p className="mt-5 max-w-[42ch] text-lg text-white/90 sm:text-xl">This page is only for PhylloVex reviewers: the trained people who check farmers’ photos.</p>
          <p className="mt-7 flex max-w-[44ch] items-start gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-leaf-xs bg-sprout text-forest-deep"><Smartphone aria-hidden /></span><span><b className="block text-lg">Are you a farmer?</b><span className="text-white/85">You won’t need this page. Farmers will use the PhylloVex phone app, with no password.</span></span></p>
        </Reveal>
        <Reveal delay={0.1}>
          <Card size="lg" className="text-foreground"><CardContent>
            <SignInForm />
            <ul className="mt-7 divide-y border-t">
              {[["/become-a-reviewer", "Not a reviewer yet?", "Find out how to become one"], ["/become-a-reviewer/status", "Already applied?", "Check your application"]].map(([href, q, a]) => <li key={href}><Link href={href} className="group flex items-center justify-between gap-4 py-4 leading-snug"><span><span className="block text-muted-foreground">{q}</span><b className="font-semibold text-forest">{a}</b></span><ArrowRight className="size-5 text-forest transition-transform duration-300 group-hover:translate-x-1" aria-hidden /></Link></li>)}
            </ul>
          </CardContent></Card>
        </Reveal>
      </div>
    </div></section>
  );
}
