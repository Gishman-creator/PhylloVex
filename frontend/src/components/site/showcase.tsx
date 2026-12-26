"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Straighten } from "@/components/motion";
import { Button } from "@/components/ui/button";

export function Showcase() {
  return (
    <div className="grid gap-8">
      <h2 className="h-section max-w-[15ch]">One place to see what’s spreading</h2>
      <Straighten>
        <div className="overflow-hidden rounded-leaf bg-forest-deep p-2 shadow-[0_50px_90px_-45px_rgb(20_41_28/0.7)] sm:p-3">
          <Image src="/screens/reviewer" alt="Reviewer dashboard with sample data" width={2880} height={1720} sizes="(min-width: 1312px) 1250px, 95vw" className="block h-auto w-full rounded-[1.2rem_0.25rem_1.2rem_1.2rem]" />
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 pt-5 pb-3 text-white sm:px-5"><p className="text-lg">A map of what is spreading, and one clear next decision. <span className="text-white/75">Shown with sample data.</span></p><Button asChild variant="sprout"><Link href="/sign-in">Reviewer sign in <ArrowRight data-arrow /></Link></Button></div>
        </div>
      </Straighten>
    </div>
  );
}
