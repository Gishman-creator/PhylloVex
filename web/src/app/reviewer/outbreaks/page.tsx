"use client";

import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Images, X } from "lucide-react";
import { toast } from "sonner";
import { motion } from "@/components/motion";
import { Photo } from "@/components/photo";
import { HelpTip, ProblemInfo } from "@/components/dash/info-tag";
import { KIND, KindBadge, KindIcon } from "@/components/dash/kind";
import { useReviewer } from "@/components/dash/reviewer-state";
import { DashTitle } from "@/components/dash/shell";
import { StatusBadge } from "@/components/dash/status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSettings } from "@/lib/settings";
import { problem, type Kind, type ReportStatus } from "@/lib/sample-data";

export default function Page() {
  const { outbreaks, setStatus, sent, place } = useReviewer();
  const rules = useSettings("admin");
  const [kind, setKind] = useState<"all" | Kind>("all");
  const shown = outbreaks.filter((o) => kind === "all" || problem(o.problemId).kind === kind);
  return (
    <>
      <DashTitle title="Outbreaks">{rules.group} or more reports of the same problem, close together and within {rules.days} days.</DashTitle>
      <Tabs value={kind} onValueChange={(v) => setKind(v as typeof kind)} className="mb-3">
        <TabsList className="bg-white max-sm:w-full"><TabsTrigger value="all" className="max-sm:px-2">All <span className="tabular-nums opacity-75">{outbreaks.length}</span></TabsTrigger>{(["pest", "disease"] as const).map((k) => <TabsTrigger key={k} value={k} className="max-sm:px-2"><KindIcon kind={k} />{KIND[k].plural} <span className="tabular-nums opacity-75">{outbreaks.filter((o) => problem(o.problemId).kind === k).length}</span></TabsTrigger>)}</TabsList>
      </Tabs>
      {!shown.length && <Card variant="sage"><CardContent>No {kind === "all" ? "outbreaks" : `${kind} outbreaks`} in {place} right now.</CardContent></Card>}
      <ul className="space-y-3">
        <AnimatePresence initial={false} mode="popLayout">
        {shown.map((o, i) => {
          const p = problem(o.problemId);
          const wasSent = sent.includes(o.id);
          const decide = (s: ReportStatus) => {
            const back = o.own.map((r) => [r.id, r.status] as const);
            setStatus(o.own.map((r) => r.id), s);
            if (s === "waiting") toast.success("Back to waiting");
            else toast.success(s === "confirmed" ? "Outbreak confirmed" : "Outbreak dismissed", { description: s === "confirmed" ? "You can now prepare a warning." : undefined, action: { label: "Undo", onClick: () => back.forEach(([id, st]) => setStatus([id], st)) } });
          };
          return (
            <motion.li layout exit={{ opacity: 0, scale: 0.97 }} key={o.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.09 }}>
              <Card className="gap-0 py-0 lg:grid lg:grid-cols-[1fr_1.25fr]">
                <div className="grid min-h-60 grid-cols-3 gap-0.5 lg:min-h-80">
                  {o.own.slice(0, 3).map((r, n) => <Photo key={r.id} name={r.photo} decorative={n > 0} sizes="(min-width: 1024px) 15vw, 33vw" className="transition-transform" />)}
                </div>
                <CardContent className="flex flex-col py-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2"><KindBadge id={o.problemId} /><StatusBadge status={o.status} />{o.status === "waiting" && <span className="flex items-center"><Badge variant="quiet">{o.priority} priority</Badge><HelpTip about={`${o.priority} priority`}>Priority looks at how many reports arrived, how quickly, how clear the photos are and the weather. You can decide in any order.</HelpTip></span>}</div>
                  <CardTitle className="mt-3 text-3xl"><h2>{p.name}, {o.area}</h2></CardTitle>
                  <p className="mt-1 text-lg text-muted-foreground">{p.crop}. {o.window}.</p>
                  <div className="mt-3"><ProblemInfo id={o.problemId} /></div>
                  <ul className="mt-4 flex flex-wrap gap-2" aria-label="Reasons">{o.reasons.map((x) => <li key={x} className="rounded-leaf-xs bg-mist px-3 py-1.5 text-[0.95rem]">{x}</li>)}</ul>
                  <div className="mt-auto flex flex-wrap gap-2 pt-6">
                    {o.status === "waiting" && <><Button onClick={() => decide("confirmed")}><Check /> Confirm outbreak</Button><Button variant="outline" onClick={() => decide("dismissed")}><X /> Dismiss</Button></>}
                    {o.status === "confirmed" && !wasSent && <Button asChild><Link href="/reviewer/alerts">Prepare the warning <ArrowRight data-arrow /></Link></Button>}
                    {o.status === "confirmed" && wasSent && <Badge variant="good" className="h-12 px-4 text-base"><Check strokeWidth={3} />Warning sent (sample)</Badge>}
                    {(o.status === "dismissed" || (o.status === "confirmed" && !wasSent)) && <Button variant="outline" onClick={() => decide("waiting")}>Undo</Button>}
                    <Sheet>
                      <SheetTrigger asChild><Button variant="ghost"><Images /> See the {o.own.length} photos</Button></SheetTrigger>
                      <SheetContent className="w-[92vw] overflow-y-auto rounded-bl-[1.75rem] sm:max-w-lg"><SheetHeader><SheetTitle>{p.name}, {o.area}</SheetTitle><SheetDescription>Example photos with invented report details</SheetDescription></SheetHeader>
                        <ul className="space-y-5 px-6 pb-8">{o.own.map((r) => <li key={r.id}><Photo name={r.photo} sizes="500px" className="h-60 rounded-leaf-sm" /><p className="mt-2.5 flex justify-between font-semibold"><span>{r.id}, {r.when}</span><span>{r.confidence}% sure</span></p><p className="text-muted-foreground">{r.context}</p></li>)}</ul>
                      </SheetContent>
                    </Sheet>
                  </div>
                </CardContent>
              </Card>
            </motion.li>
          );
        })}
        </AnimatePresence>
      </ul>
    </>
  );
}
