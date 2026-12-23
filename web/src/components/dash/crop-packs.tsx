"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Reveal } from "@/components/motion";
import { Photo } from "@/components/photo";
import { ProblemInfo } from "@/components/dash/info-tag";
import { KindBadge } from "@/components/dash/kind";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { PROBLEMS } from "@/lib/sample-data";

export function CropPacks() {
  const [on, setOn] = useState(PROBLEMS.map((p) => p.id));
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {PROBLEMS.map((p, i) => {
        const active = on.includes(p.id);
        return (
          <li key={p.id}><Reveal delay={i * 0.07} y={20} className="h-full">
            <Card variant="photo" className="group min-h-[25rem]"><Photo name={p.cropPhoto} sizes="(min-width: 1280px) 25vw, 50vw" className="absolute! inset-0 -z-20" imgClassName={`transition-[filter,transform] duration-700 ease-leaf group-hover:scale-105 ${active ? "" : "grayscale"}`} /><div className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep via-forest-deep/60 to-transparent" />
              <CardContent className="mt-auto"><CardTitle className="text-3xl"><h2>{p.crop}</h2></CardTitle><CardDescription className="mt-1">Covers {p.name.toLowerCase()}. Not trained yet.</CardDescription>
                <div className="mt-3 flex flex-wrap items-center gap-2"><KindBadge id={p.id} className="h-8" /><ProblemInfo id={p.id} label="Learn more" /></div>
                <label className="mt-5 flex cursor-pointer items-center justify-between gap-3 font-semibold">{active ? "In the first version" : "Left for later"}<Switch checked={active} onCheckedChange={(v) => { setOn((l) => (v ? [...l, p.id] : l.filter((x) => x !== p.id))); toast.success(`${p.crop} ${v ? "added to" : "removed from"} the first version`); }} aria-label={`${p.crop} in the first version`} className="data-checked:bg-sprout data-unchecked:bg-white/35" /></label>
              </CardContent>
            </Card>
          </Reveal></li>
        );
      })}
    </ul>
  );
}
