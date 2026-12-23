"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, Straighten } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const VIEWS = [
  { id: "reviewer", label: "Reviewer", text: "A map of what is spreading, and one clear next decision.", href: "/reviewer" },
  { id: "admin", label: "Administrator", text: "Applications, people and countries, with gaps shown first.", href: "/admin" },
];

export function Showcase() {
  return (
    <Tabs defaultValue="reviewer" className="gap-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="h-section max-w-[15ch]">One place to see what’s spreading</h2>
        <TabsList>{VIEWS.map((v) => <TabsTrigger key={v.id} value={v.id}>{v.label}</TabsTrigger>)}</TabsList>
      </div>
      <Straighten>
        {VIEWS.map((v) => (
          <TabsContent key={v.id} value={v.id}>
            <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-leaf bg-forest-deep p-2 shadow-[0_50px_90px_-45px_rgb(20_41_28/0.7)] sm:p-3">
              <Image src={`/screens/${v.id}`} alt={`${v.label} dashboard with sample data`} width={2880} height={1720} sizes="(min-width: 1312px) 1250px, 95vw" className="block h-auto w-full rounded-[1.2rem_0.25rem_1.2rem_1.2rem]" />
              <div className="flex flex-wrap items-center justify-between gap-4 px-4 pt-5 pb-3 text-white sm:px-5"><p className="text-lg">{v.text} <span className="text-white/75">Shown with sample data.</span></p><Button asChild variant="sprout"><Link href={v.href}>Try it <ArrowRight data-arrow /></Link></Button></div>
            </motion.div>
          </TabsContent>
        ))}
      </Straighten>
    </Tabs>
  );
}
