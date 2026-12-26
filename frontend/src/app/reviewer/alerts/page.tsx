"use client";

import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BellRing, Check, Globe2, Send } from "lucide-react";
import { CountUp, motion } from "@/components/motion";
import { Pick } from "@/components/pick";
import { ProblemInfo } from "@/components/dash/info-tag";
import { KindBadge } from "@/components/dash/kind";
import { useReviewer } from "@/components/dash/reviewer-state";
import { DashTitle } from "@/components/dash/shell";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSettings } from "@/lib/settings";
import { act, useCompany } from "@/lib/company";
import { countryName } from "@/lib/places";
import { problem } from "@/lib/problems";

const FR: Record<string, [string, string]> = {
  faw: ["Chenille légionnaire d’automne", "votre maïs"], clr: ["Rouille du caféier", "vos caféiers"], cmd: ["Mosaïque du manioc", "votre manioc"], br: ["Rouille du haricot", "vos haricots"],
};

export default function Page() {
  const { outbreaks, sent, trial } = useReviewer();
  const { countries, sample } = useCompany();
  const { farmerLangs } = useSettings("admin");
  const mine = useSettings("reviewer");
  const [km, setKm] = useState([mine.km]);
  const [lang, setLang] = useState(mine.warnLang);
  const [pick, setPick] = useState("");
  const ready = (trial ? [] : outbreaks).filter((o) => o.status === "confirmed" && !sent.includes(o.id));
  const o = ready.find((x) => x.id === pick) ?? ready[0];
  const p = o && problem(o.problemId);
  const text = !p ? "" : lang === "en"
    ? `PhylloVex ${p.kind} warning: our reviewers confirmed ${p.name.toLowerCase()} within ${km[0]} km of you. Check your ${p.crop.toLowerCase()} this week. Look for: ${p.signs[0].toLowerCase()}.`
    : lang === "fr" ? `PhylloVex, alerte ${p.kind === "pest" ? "ravageur" : "maladie"} : ${FR[p.id][0]} : cas confirmé à moins de ${km[0]} km. Vérifiez ${FR[p.id][1]} cette semaine.` : "";
  const reach = o?.reach[km[0]] ?? 0;
  const langOn = farmerLangs.includes(lang) && !!text;

  return (
    <>
      <DashTitle title="Alerts">Only confirmed outbreaks can become a warning.</DashTitle>
      {o && p ? (
        <div className="grid gap-3 lg:grid-cols-[1.25fr_1fr]">
          <Card size="lg"><CardContent className="space-y-8">
            <div><Label htmlFor="which">Outbreak</Label><Pick id="which" value={o.id} onChange={setPick} options={ready.map((x) => ({ value: x.id, label: `${problem(x.problemId).name}, ${x.area}` }))} className="mt-2" /><div className="mt-3 flex flex-wrap items-center gap-2"><KindBadge id={o.problemId} className="h-8" /><ProblemInfo id={o.problemId} /></div></div>
            <div><p className="flex justify-between font-semibold"><span id="dist">Warning distance</span><span className="tabular-nums">{km[0]} km</span></p><Slider value={km} onValueChange={setKm} min={3} max={5} step={0.5} aria-label="Warning distance in kilometres" className="mt-2" /></div>
            <div className="grid items-center gap-6 rounded-leaf-sm bg-mist p-6 sm:grid-cols-[1fr_auto]">
              <div><p className="font-heading text-6xl leading-none font-bold text-forest"><CountUp value={reach} /></p><p className="mt-2 max-w-[30ch] text-muted-foreground">{p.growers.toLowerCase()} in this area would be warned{sample ? " (sample farmers)" : ""}</p></div>
              <svg viewBox="0 0 160 160" className="size-40" aria-hidden><circle cx="80" cy="80" r="76" fill="none" stroke="#a9bda6" strokeDasharray="3 7" /><motion.circle cx="80" cy="80" fill="#a8431c" fillOpacity="0.16" stroke="#a8431c" strokeWidth="2.5" initial={false} animate={{ r: km[0] * 15 }} transition={{ type: "spring", stiffness: 140, damping: 16 }} />{Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, d = 13 * Math.sqrt(i + 1.4); return <circle key={i} cx={(80 + Math.cos(a) * d).toFixed(1)} cy={(80 + Math.sin(a) * d).toFixed(1)} r="3.4" fill={d < km[0] * 15 ? "#a8431c" : "#8fa58c"} style={{ transition: "fill .4s" }} />; })}<circle cx="80" cy="80" r="6" fill="#14291c" /></svg>
            </div>
            {o.across && <p className="flex gap-3 rounded-leaf-sm bg-amber-soft p-4"><Globe2 className="mt-0.5 size-5 shrink-0 text-amber" aria-hidden /><span><b className="block">This may reach into {countryName(o.across)}</b>{countries.some((c) => c.code === o.across && c.status === "open") ? "Farmers on both sides of the border will be warned." : `PhylloVex isn’t open there, so only farmers in ${o.region} can be warned.`}</span></p>}
            <p className="text-[0.95rem] text-muted-foreground">This is a PhylloVex warning, not a government notice. Never call it official.</p>
          </CardContent></Card>
          <Card variant="dark" size="lg" className="items-center"><CardContent className="flex w-full flex-col items-center">
            <Tabs value={lang} onValueChange={setLang}><TabsList className="bg-white/12">{[["en", "English"], ["fr", "French"], ["rw", "Kinyarwanda"]].map(([v, l]) => <TabsTrigger key={v} value={v} className="px-3 text-white hover:text-white data-active:bg-sprout data-active:text-forest-deep data-active:hover:text-forest-deep sm:px-4">{l}</TabsTrigger>)}</TabsList></Tabs>
            <div className="mt-6 flex h-80 w-full max-w-72 flex-col rounded-[2.2rem] bg-black p-2.5"><div className="flex grow flex-col justify-end rounded-[1.7rem] bg-sage p-4 text-forest-deep"><p className="mb-auto text-center text-sm font-semibold">SMS preview</p>
              <AnimatePresence mode="wait" initial={false}><motion.p key={lang} lang={lang === "rw" ? "en" : lang} initial={{ opacity: 0, y: 16, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className={`rounded-[1.2rem_1.2rem_1.2rem_0.3rem] bg-white p-3.5 text-[0.95rem] leading-snug ${text ? "" : "text-muted-foreground"}`}>{text || "This message needs to be written by a fluent Kinyarwanda speaker."}</motion.p></AnimatePresence>
            </div></div>
            <p className="mt-4 text-center text-sm text-white/85">{langOn ? `${text.length} characters. Keep it short for SMS.` : lang === "fr" ? "A French speaker must check this draft. An administrator can then turn French on." : "We have not used an automatic translation."}</p>
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="sprout" size="lg" disabled={!langOn} className="mt-5 w-full max-w-72"><Send /> Send warning</Button></AlertDialogTrigger>
              <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Warn {reach} {p.growers.toLowerCase()}?</AlertDialogTitle><AlertDialogDescription>{p.name}, within {km[0]} km of {o.area}. You can’t take a warning back. SMS isn’t connected yet, so it waits here for the mobile app.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Not yet</AlertDialogCancel><AlertDialogAction onClick={() => void act("Warning saved", `/outbreaks/${o.id}/warn`, { km: km[0], lang, followUp: Number(mine.followUp) }, { description: "Farmers will see it once the mobile app is connected." })}>Send warning</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
            </AlertDialog>
          </CardContent></Card>
        </div>
      ) : (
        <Card variant="sage" size="lg"><CardContent><BellRing className="size-10" strokeWidth={1.75} aria-hidden /><CardTitle className="mt-5"><h2>{trial ? "Lead reviewers prepare warnings" : "No warnings to prepare"}</h2></CardTitle><CardDescription className="mt-1 text-forest-deep/85">{trial ? "You can do this yourself once your trial is finished." : "Confirm an outbreak first, and it will appear here."}</CardDescription><Button asChild className="mt-6"><Link href="/reviewer/outbreaks">Go to outbreaks <ArrowRight data-arrow /></Link></Button></CardContent></Card>
      )}
      <h2 className="mt-10 mb-4 text-2xl font-bold">Sent warnings</h2>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence initial={false}>{outbreaks.filter((x) => sent.includes(x.id)).map((x) => { const q = problem(x.problemId); return <motion.li layout key={x.id} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}><Card size="sm"><CardContent><span className="flex flex-wrap gap-2"><KindBadge id={x.problemId} /><Badge variant="good"><Check strokeWidth={3} />Sent</Badge></span><CardTitle className="mt-4">{q.name}, {x.area}</CardTitle><CardDescription>{q.growers} nearby</CardDescription></CardContent></Card></motion.li>; })}</AnimatePresence>
      </ul>
    </>
  );
}
