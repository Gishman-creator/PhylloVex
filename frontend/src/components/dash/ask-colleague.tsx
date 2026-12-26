"use client";

import { useState, type FormEvent } from "react";
import { MessagesSquare } from "lucide-react";
import { Pick } from "@/components/pick";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCompany } from "@/lib/company";
import { problem, type Report } from "@/lib/problems";

const TEAM = "the company team";

/** For photos you can't judge alone. Lists active reviewers who know the crop, in any country. */
export function AskColleague({ report, onAsk }: { report: Report; onAsk: (who: string, note: string) => Promise<boolean> }) {
  const [open, setOpen] = useState(false);
  const { crop } = problem(report.problemId);
  const { people, me } = useCompany();
  const others = people.filter((p) => p.id !== me.id && p.role !== "Administrator" && p.status === "Active" && p.crops.includes(crop));
  const [who, setWho] = useState(others[0]?.name ?? TEAM);
  const [note, setNote] = useState("");
  const send = async (e: FormEvent) => { e.preventDefault(); if (await onAsk(who, note.trim())) setOpen(false); };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="ghost" className="mt-2.5 w-full"><MessagesSquare /> Not sure? Ask a colleague</Button></DialogTrigger>
      <DialogContent><form onSubmit={send} className="grid gap-5"><DialogHeader><DialogTitle>Ask someone else to look</DialogTitle><DialogDescription>These reviewers know {crop.toLowerCase()}. The farmer’s name is not shared.</DialogDescription></DialogHeader><div><Label htmlFor="who">Who</Label><Pick id="who" value={who} onChange={setWho} className="mt-2" options={[...others.map((p) => ({ value: p.name, label: `${p.name}, ${p.places.join(", ")}` })), { value: TEAM, label: "The company team" }]} /></div><div><Label htmlFor="ask-note">What are you unsure about? (optional)</Label><Textarea id="ask-note" className="mt-2" value={note} onChange={(e) => setNote(e.target.value)} /></div><DialogFooter><Button>Ask them</Button></DialogFooter></form></DialogContent>
    </Dialog>
  );
}
