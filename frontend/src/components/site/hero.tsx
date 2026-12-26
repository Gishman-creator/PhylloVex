"use client";

import Link from "next/link";
import { ArrowRight, BellRing, Check, ScanLine } from "lucide-react";
import { EASE, motion, Parallax } from "@/components/motion";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const line = (delay: number) => ({ initial: { y: "110%" }, animate: { y: 0 }, transition: { duration: 1, ease: EASE, delay } });
const drop = (delay: number) => ({ initial: { opacity: 0, y: 46, scale: 0.94 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { duration: 0.9, ease: EASE, delay } });

export function Hero() {
  return (
    <section className="p-3">
      <div className="relative isolate overflow-hidden rounded-leaf bg-forest-deep text-white">
        <Parallax className="absolute inset-0 -z-20"><Photo name="farmer-hoeing" priority sizes="max(100vw, 160vh)" className="size-full" imgClassName="object-[80%_50%] lg:object-[62%_50%]" /></Parallax>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(12_32_19/0.94),rgb(12_32_19/0.5)_45%,rgb(12_32_19/0.12)_78%)] lg:bg-[linear-gradient(80deg,rgb(12_32_19/0.93)_8%,rgb(12_32_19/0.62)_42%,rgb(12_32_19/0.05)_72%)]" />
        <div className="wrap grid min-h-[min(54rem,calc(100svh-1.5rem))] content-end gap-10 pt-40 pb-8 sm:pb-12 lg:grid-cols-[1.45fr_1fr] lg:items-end">
          <div>
            <h1 className="text-[clamp(3rem,7.4vw,6.6rem)] leading-[0.95] font-bold">
              {["One sick leaf", "can warn a", "whole valley."].map((t, i) => <span key={t} className="-mb-[0.12em] block overflow-hidden pb-[0.12em]"><motion.span className="block" {...line(0.1 + i * 0.11)}>{t}</motion.span></span>)}
            </h1>
            <motion.div {...drop(0.5)}>
              <p className="mt-6 max-w-[46ch] text-lg text-white/90 sm:text-xl">Farmers photograph damaged crops. A trained reviewer confirms the problem. Neighbours growing the same crop hear about it in time to act.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild variant="sprout" size="lg"><Link href="/how-it-works">See how it works <ArrowRight data-arrow /></Link></Button>
                <Button asChild variant="glass" size="lg"><Link href="/become-a-reviewer">Become a reviewer</Link></Button>
              </div>
            </motion.div>
          </div>
          <div className="w-full max-w-[25rem] space-y-2.5 justify-self-end text-foreground max-lg:hidden" aria-label="Example of a report becoming a warning" role="group">
            <motion.div {...drop(0.9)}><Card size="sm" className="gap-0 py-0">
              <div className="relative h-44"><Photo name="coffee-rust" sizes="400px" className="size-full" /><motion.span aria-hidden className="absolute inset-x-0 h-0.5 bg-sprout shadow-[0_0_18px_4px_rgb(211_229_147/0.8)]" initial={{ top: "4%", opacity: 0 }} animate={{ top: ["4%", "96%", "4%"], opacity: [0, 1, 0] }} transition={{ duration: 2.2, delay: 1.5, ease: "easeInOut" }} /><Badge variant="glass" className="absolute top-3 left-3">Example</Badge></div>
              <div className="flex items-center gap-3 p-4"><span className="grid size-11 shrink-0 place-items-center rounded-leaf-xs bg-secondary text-forest"><ScanLine className="size-5" /></span><div className="grow"><p className="leading-tight font-bold">Looks like coffee leaf rust</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-sage"><motion.div className="h-full rounded-full bg-leaf" initial={{ width: 0 }} animate={{ width: "82%" }} transition={{ duration: 1.3, delay: 2, ease: EASE }} /></div></div><b className="text-lg">82%</b></div>
            </Card></motion.div>
            <motion.div {...drop(2.9)}><Card size="sm" className="flex-row items-center gap-3 px-4 py-3.5"><span className="grid size-11 shrink-0 place-items-center rounded-leaf-xs bg-rust text-white"><Check className="size-5" strokeWidth={3} /></span><p className="leading-snug"><b>Confirmed</b><span className="block text-[0.95rem] text-muted-foreground">by the trained reviewer</span></p></Card></motion.div>
            <motion.div {...drop(3.7)}><Card variant="sprout" size="sm" className="flex-row items-center gap-3 px-4 py-3.5"><span className="grid size-11 shrink-0 place-items-center rounded-leaf-xs bg-forest-deep text-sprout"><BellRing className="size-5" /></span><p className="leading-snug"><b>Coffee growers nearby warned</b><span className="block text-[0.95rem]">Everyone else is left alone</span></p></Card></motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
