"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Choices, plain } from "@/components/company/choices";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { act, CROPS, useCompany } from "@/lib/company";
import { PlacePick, placeWord } from "@/components/company/place-pick";

/** A reviewer asks to cover another crop or place. It joins the same applications list, without a second trial. */
export function AskMore() {
  const { me } = useCompany();
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState(me.places[0]);
  const [crops, setCrops] = useState<string[]>(me.crops);
  const [error, setError] = useState("");
  const asked = me.request;
  if (asked) return <p role="status" className="rounded-leaf-sm bg-sprout p-4 font-medium">You asked for more on {asked.id}. <Link href={`/become-a-reviewer/status?ref=${asked.code}`} className="underline underline-offset-4">See how it’s going</Link></p>;
  const send = async (e: FormEvent) => {
    e.preventDefault();
    const extra = crops.filter((c) => !me.crops.includes(c));
    if (!extra.length && me.places.includes(place)) return setError("Choose a crop or place you don’t cover yet.");
    if (await act("Request sent", "/ask-more", { place, crops }, { description: "An administrator will look at it." })) setOpen(false);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline"><Plus /> Ask to cover more</Button></DialogTrigger>
      <DialogContent><form onSubmit={send} className="grid gap-5"><DialogHeader><DialogTitle>Ask to cover more</DialogTitle><DialogDescription>You will take the photo test again. You don’t need another trial.</DialogDescription></DialogHeader><Field><FieldLabel htmlFor="more-place">{placeWord(me.country)}</FieldLabel><PlacePick id="more-place" country={me.country} value={place} onChange={(v) => { setPlace(v); setError(""); }} /></Field><Field><FieldLabel>Crops</FieldLabel><Choices label="Crops" value={crops} onChange={(v) => { setCrops(v); setError(""); }} options={plain(CROPS)} /></Field>{error && <p role="alert" className="font-medium text-[#8c3413]">{error}</p>}<DialogFooter><Button>Send request</Button></DialogFooter></form></DialogContent>
    </Dialog>
  );
}
