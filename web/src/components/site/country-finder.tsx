"use client";

import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BellPlus, Check, Globe2, Hourglass, MapPin } from "lucide-react";
import { motion } from "@/components/motion";
import { CountryPick } from "@/components/company/country-pick";
import { PlacePick, placeWord } from "@/components/company/place-pick";
import { WorldMap } from "@/components/company/world-map";
import { KindBadge } from "@/components/dash/kind";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { change, cover, editCountry, LANGS, useCompany } from "@/lib/company";
import { countryName } from "@/lib/places";
import { PROBLEMS } from "@/lib/sample-data";

export function CountryFinder() {
  const c = useCompany();
  const [code, setCode] = useState("RW");
  const [place, setPlace] = useState("Huye");
  const [joined, setJoined] = useState<string[]>([]);
  const country = c.countries.find((x) => x.code === code);
  const choose = (next: string) => { setCode(next); setPlace(next === "RW" ? "Huye" : ""); };
  const word = placeWord(code);
  const has = place ? cover(c, code, place).state === "ok" : false;
  return (
    <div className="mt-10 grid gap-3 lg:grid-cols-[1.7fr_1fr]">
      <Card size="lg" className="justify-center"><CardContent><WorldMap looks={Object.fromEntries(c.countries.map((x) => [x.code, x.status]))} selected={code} onSelect={choose} /></CardContent></Card>
      <Card variant="soft" size="lg"><CardContent>
        <Label htmlFor="f-country">Your country</Label>
        <div className="mt-2"><CountryPick id="f-country" value={code} onChange={choose} first={c.countries.map((x) => x.code)} /></div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={code} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-6">
            {country?.status === "open" ? (
              <>
                <Badge variant="good"><Check strokeWidth={3} />Open (example)</Badge>
                <Label htmlFor="f-place" className="mt-5">Your {word.toLowerCase()}</Label>
                <div className="mt-2"><PlacePick id="f-place" country={code} value={place} onChange={setPlace} /></div>
                {place && <div className="mt-6 space-y-5" role="status">
                  <p className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden /><span><b className="block">{place}</b><span className="text-muted-foreground">{has ? "A reviewer for this area is ready." : "No local reviewer yet. Reports go to the company team."}</span></span></p>
                  <div><p className="font-semibold">Problems to watch for</p><ul className="mt-2 space-y-2">{PROBLEMS.map((p) => <li key={p.id} className="flex flex-wrap items-center gap-x-2 gap-y-1"><KindBadge id={p.id} />{p.name}</li>)}</ul></div>
                  <p><b className="block">Languages</b><span className="text-muted-foreground">{country.langs.map((l) => LANGS[l] ?? l).join(", ")}</span></p>
                </div>}
              </>
            ) : (
              <>
                <Badge variant={country ? "waiting" : "quiet"}>{country ? <Hourglass /> : <Globe2 />}{country ? "Getting ready (example)" : "Not available here yet"}</Badge>
                <CardTitle className="mt-4">{countryName(code)}</CardTitle>
                <CardDescription className="mt-1.5">{country ? "We are choosing its crops, checking the advice and looking for reviewers." : "Nobody has started preparing this country. Interest from farmers helps us decide where to go next."}</CardDescription>
                {joined.includes(code) ? <p role="status" className="mt-6 flex gap-3 rounded-leaf-sm bg-sprout p-4 font-medium"><Check className="mt-0.5 size-5 shrink-0" strokeWidth={3} />You’d be on the list. This is a preview, so nothing was saved.</p> : (
                  <form className="mt-6" onSubmit={(e) => { e.preventDefault(); setJoined([...joined, code]); if (country) change(editCountry(code, { waitlist: country.waitlist + 1 })); }}>
                    <Label htmlFor="f-contact">Phone or email</Label><Input id="f-contact" required className="mt-2 bg-white" /><Button className="mt-3 w-full"><BellPlus /> Tell me when it opens</Button>
                  </form>
                )}
                <Button asChild variant="link" className="mt-4 h-auto px-0 whitespace-normal"><Link href="/become-a-reviewer">Know crops here? Become a reviewer <ArrowRight data-arrow /></Link></Button>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </CardContent></Card>
    </div>
  );
}
