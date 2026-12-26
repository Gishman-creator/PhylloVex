"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { Check, X } from "lucide-react";
import { motion } from "@/components/motion";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { act, useCompany } from "@/lib/company";


export function PhotoSorter() {
  const { photos } = useCompany();
  // Counts only this visit, so you can see your progress.
  const [kept, setKept] = useState({ yes: 0, no: 0 });
  const sort = async (id: string, keep: boolean) => { if (await act(keep ? "Photo kept" : "Photo left out", `/admin/training-photos/${id}`, { keep })) setKept((k) => (keep ? { ...k, yes: k.yes + 1 } : { ...k, no: k.no + 1 })); };
  return (
    <>
      <p role="status" className="mb-4 font-semibold">{photos.length ? `${photos.length} left to sort` : kept.yes + kept.no ? `All sorted: ${kept.yes} kept, ${kept.no} left out` : "No photos are waiting."}</p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AnimatePresence initial={false} mode="popLayout">
          {photos.map((p) => (
            <motion.li layout key={p.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: 0.35 }}>
              <Card size="sm" className="gap-4 pt-0"><div className="relative overflow-hidden"><Photo name={p.photo} sizes="(min-width: 1280px) 25vw, 50vw" className="h-60" imgClassName={p.blurred ? "blur-[6px] scale-110" : ""} /><Badge variant="glass" className="absolute top-3 left-3">Example photo</Badge></div><CardContent><CardTitle><h3>{p.name}</h3></CardTitle><CardDescription>{p.note}</CardDescription><div className="mt-4 grid grid-cols-2 gap-2"><Button size="sm" className="h-11" onClick={() => sort(p.id, true)}><Check /> Keep</Button><Button size="sm" variant="outline" className="h-11 px-2" onClick={() => sort(p.id, false)}><X /> Leave out</Button></div></CardContent></Card>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
