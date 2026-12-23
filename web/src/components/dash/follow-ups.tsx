"use client";

import { useState } from "react";
import { Check, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { NEEDS_HELP, regionOf } from "@/lib/sample-data";
import { useReviewer } from "./reviewer-state";

export function FollowUps() {
  const [done, setDone] = useState<string[]>([]);
  const { place } = useReviewer();
  const list = NEEDS_HELP.filter((f) => regionOf(f) === place);
  if (!list.length) return <Card variant="sage"><CardContent>Nobody in {place} has asked for help.</CardContent></Card>;
  return (
    <ul className="grid gap-3 md:grid-cols-3">
      {list.map((f) => {
        const ok = done.includes(f.who);
        const flip = () => setDone((d) => (d.includes(f.who) ? d.filter((x) => x !== f.who) : [...d, f.who]));
        return (
          <li key={f.who}><Card variant={ok ? "sage" : "default"} className="h-full transition-colors duration-500">
            <CardContent className="flex items-center gap-3.5"><span className={`grid size-12 shrink-0 place-items-center rounded-leaf-xs ${ok ? "bg-forest text-white" : "bg-rust-soft text-rust"}`}>{ok ? <Check strokeWidth={3} /> : <Phone />}</span><div><CardTitle className="text-xl"><h3>{f.who}</h3></CardTitle><CardDescription className={ok ? "text-forest-deep/85" : ""}>{f.where}, {f.problem.toLowerCase()}</CardDescription></div></CardContent>
            <CardContent className="mt-auto"><p>Already tried: {f.tried.toLowerCase()}</p><Button variant={ok ? "ghost" : "outline"} size="sm" className="mt-4 w-full" onClick={() => { flip(); if (!ok) toast.success(`${f.who} marked as contacted`, { action: { label: "Undo", onClick: flip } }); }}>{ok ? "Contacted. Undo?" : "Mark as contacted"}</Button></CardContent>
          </Card></li>
        );
      })}
    </ul>
  );
}
