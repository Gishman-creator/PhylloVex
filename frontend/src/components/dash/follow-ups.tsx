"use client";

import { Check, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { act } from "@/lib/company";
import { useReviewer } from "./reviewer-state";

export function FollowUps() {
  const { place, needsHelp: list } = useReviewer();
  if (!list.length) return <Card variant="sage"><CardContent>Nobody in {place} has asked for help.</CardContent></Card>;
  return (
    <ul className="grid gap-3 md:grid-cols-3">
      {list.map((f) => {
        const ok = f.contacted;
        return (
          <li key={f.id}><Card variant={ok ? "sage" : "default"} className="h-full transition-colors duration-500">
            <CardContent className="flex items-center gap-3.5"><span className={`grid size-12 shrink-0 place-items-center rounded-leaf-xs ${ok ? "bg-forest text-white" : "bg-rust-soft text-rust"}`}>{ok ? <Check strokeWidth={3} /> : <Phone />}</span><div><CardTitle className="text-xl"><h3>{f.who}</h3></CardTitle><CardDescription className={ok ? "text-forest-deep/85" : ""}>{f.where}, {f.problem.toLowerCase()}</CardDescription></div></CardContent>
            <CardContent className="mt-auto"><p>Already tried: {f.tried.toLowerCase()}</p><Button variant={ok ? "ghost" : "outline"} size="sm" className="mt-4 w-full" onClick={() => void act(ok ? `${f.who} still needs a call` : `${f.who} marked as contacted`, `/help/${f.id}`, { contacted: !ok })}>{ok ? "Contacted. Change?" : "Mark as contacted"}</Button></CardContent>
          </Card></li>
        );
      })}
    </ul>
  );
}
