"use client";

import { useState } from "react";
import { motion } from "@/components/motion";
import { KindBadge } from "@/components/dash/kind";
import { Photo } from "@/components/photo";
import type { PhotoName } from "@/lib/photos";

const CROPS: { id: string; crop: string; problem: string; sign: string; photo: PhotoName }[] = [
  { id: "clr", crop: "Coffee", problem: "Coffee leaf rust", sign: "Yellow spots on top, orange powder underneath.", photo: "coffee-rust-2" },
  { id: "faw", crop: "Maize", problem: "Fall armyworm", sign: "Striped caterpillars and ragged holes in young leaves.", photo: "armyworm-leaf" },
  { id: "br", crop: "Beans", problem: "Bean rust", sign: "Small, raised, rust-brown spots across the leaf.", photo: "bean-rust" },
  { id: "cmd", crop: "Cassava", problem: "Cassava mosaic disease", sign: "Patchy yellow leaves that twist or stay small. This leaf is healthy.", photo: "cassava" },
];

export function CropGallery() {
  const [on, setOn] = useState(0);
  return (
    <div className="flex h-[40rem] flex-col gap-2.5 lg:h-[34rem] lg:flex-row">
      {CROPS.map((c, i) => {
        const open = on === i;
        return (
          <motion.button key={c.crop} type="button" layout aria-expanded={open} onClick={() => setOn(i)} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} animate={{ flexGrow: open ? 5 : 1 }} transition={{ duration: 0.75 }} style={{ borderRadius: "28px 6px 28px 28px" }} className="group relative min-h-0 basis-0 cursor-pointer overflow-hidden bg-forest-deep text-left text-white">
            <motion.span layout="position" className="absolute inset-0"><Photo name={c.photo} sizes="(min-width: 1024px) 60vw, 100vw" className="size-full" imgClassName={`transition-transform duration-[1.4s] ease-leaf ${open ? "scale-100" : "scale-115"}`} /></motion.span>
            <span className={`absolute inset-0 bg-linear-to-t from-forest-deep/95 via-forest-deep/25 to-transparent transition-opacity duration-500 ${open ? "opacity-100" : "opacity-80"}`} />
            <motion.span layout="position" className="absolute inset-x-0 bottom-0 block p-5 lg:p-7">
              {open && <KindBadge id={c.id} className="mb-3" />}
              <span className={`font-heading block text-2xl leading-tight font-bold ${open ? "lg:text-4xl" : ""}`}>{open ? c.problem : c.crop}</span>
              {open && <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mt-2 block max-w-[38ch] text-white/90 lg:text-lg">{c.crop}. {c.sign}</motion.span>}
            </motion.span>
          </motion.button>
        );
      })}
    </div>
  );
}
