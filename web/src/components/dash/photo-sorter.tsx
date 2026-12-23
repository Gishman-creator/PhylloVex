"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { motion } from "@/components/motion";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import type { PhotoName } from "@/lib/photos";

const PHOTOS: { id: string; name: string; note: string; photo: PhotoName; blurred?: boolean }[] = [
  { id: "a", name: "Fall armyworm", note: "Clear and close", photo: "armyworm-leaf" },
  { id: "b", name: "Coffee leaf rust", note: "Whole leaf visible", photo: "coffee-rust" },
  { id: "c", name: "Cassava leaf", note: "Out of focus", photo: "cassava", blurred: true },
  { id: "d", name: "Bean rust", note: "Spots easy to see", photo: "bean-rust-2" },
];

export function PhotoSorter() {
  const [left, setLeft] = useState(PHOTOS.map((p) => p.id));
  const [kept, setKept] = useState(0);
  const done = PHOTOS.length - left.length;
  const sort = (id: string, keep: boolean) => {
    const before = left;
    setLeft(left.filter((x) => x !== id));
    if (keep) setKept((k) => k + 1);
    toast.success(keep ? "Photo kept" : "Photo left out", { action: { label: "Undo", onClick: () => { setLeft(before); if (keep) setKept((k) => k - 1); } } });
  };
  return (
    <>
      <p role="status" className="mb-4 font-semibold">{left.length ? `${left.length} left to sort` : `All sorted: ${kept} kept, ${done - kept} left out`}</p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AnimatePresence initial={false} mode="popLayout">
          {PHOTOS.filter((p) => left.includes(p.id)).map((p) => (
            <motion.li layout key={p.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: 0.35 }}>
              <Card size="sm" className="gap-4 pt-0"><div className="relative overflow-hidden"><Photo name={p.photo} sizes="(min-width: 1280px) 25vw, 50vw" className="h-60" imgClassName={p.blurred ? "blur-[6px] scale-110" : ""} /><Badge variant="glass" className="absolute top-3 left-3">Example photo</Badge></div><CardContent><CardTitle><h3>{p.name}</h3></CardTitle><CardDescription>{p.note}</CardDescription><div className="mt-4 grid grid-cols-2 gap-2"><Button size="sm" className="h-11" onClick={() => sort(p.id, true)}><Check /> Keep</Button><Button size="sm" variant="outline" className="h-11 px-2" onClick={() => sort(p.id, false)}><X /> Leave out</Button></div></CardContent></Card>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
