"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { ArrowLeft, Check, Eye, Maximize2, MessageCircle, Radar, X } from "lucide-react";
import { motion } from "@/components/motion";
import { Photo } from "@/components/photo";
import { Pick } from "@/components/pick";
import { AskColleague } from "@/components/dash/ask-colleague";
import { HelpTip, ProblemInfo } from "@/components/dash/info-tag";
import { KindBadge, KindIcon } from "@/components/dash/kind";
import { useReviewer } from "@/components/dash/reviewer-state";
import { DashTitle } from "@/components/dash/shell";
import { StatusBadge } from "@/components/dash/status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { act } from "@/lib/company";
import { useSettings } from "@/lib/settings";
import { PROBLEMS, problem, type Report, type ReportStatus } from "@/lib/problems";

const FILTERS = [["waiting", "Waiting"], ["confirmed", "Confirmed"], ["dismissed", "Dismissed"]] as const;

export default function Page() {
  const { reports: every, place, trial, trialDecided, sent } = useReviewer();
  // Someone on trial answers each report once. It then waits for a lead reviewer.
  const reports = every.filter((r) => !trialDecided.includes(r.id));
  const [busy, setBusy] = useState(false);
  const LIMIT = useSettings("admin").limit;
  const unsure = (r: Report) => r.status === "waiting" && r.confidence < LIMIT;
  const [filter, setFilter] = useState<ReportStatus>("waiting");
  const [picked, setPicked] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const list = reports.filter((r) => r.status === filter);
  const open = list.find((r) => r.id === picked);
  const r = open ?? list[0];
  const choose = (id: string | null) => { setPicked(id); setAnswer(""); };
  const decide = async (status: ReportStatus) => {
    const after = list[list.indexOf(r) + 1] ?? list[list.indexOf(r) - 1];
    setBusy(true);
    const done = await act(trial ? "Sent to a lead reviewer" : status === "waiting" ? `${r.id} is waiting again` : `${r.id} ${status}`, `/reports/${r.id}/decide`, { status, problemId: status === "confirmed" ? answer || r.problemId : undefined }, trial ? { description: "Your decision counts once they agree." } : {});
    setBusy(false);
    if (done) choose(open ? after?.id ?? null : null);
  };
  const ask = (who: string | null, note = "") => act(who ? `${who} was asked to look` : "Taken back", `/reports/${r.id}/ask`, { who, note }, who ? { description: "It is written on the report. Messages aren’t sent yet." } : {});
  const options = r ? PROBLEMS.filter((p) => p.crop === problem(r.problemId).crop).map((p) => ({ value: p.id, label: p.name })) : [];

  return (
    <>
      <DashTitle title="Reports">{trial ? "You’re on trial. A lead reviewer checks each decision before it counts." : "Look at the photo, then decide. The app’s answer is only a suggestion."}</DashTitle>
      <Tabs value={filter} onValueChange={(v) => { setFilter(v as ReportStatus); choose(null); }} className={`mb-3 ${open ? "max-lg:hidden" : ""}`}>
        <TabsList className="bg-white max-sm:w-full">{FILTERS.map(([v, l]) => <TabsTrigger key={v} value={v} className="max-sm:px-2">{l} <span className="tabular-nums opacity-75">{reports.filter((x) => x.status === v).length}</span></TabsTrigger>)}</TabsList>
      </Tabs>
      <div className="grid items-start gap-3 lg:grid-cols-[21rem_1fr]">
        <ul className={`space-y-2 ${open ? "max-lg:hidden" : ""}`} aria-label="Report list">
          <AnimatePresence initial={false} mode="popLayout">
            {list.map((x) => {
              const p = problem(x.problemId);
              const on = r?.id === x.id;
              return (
                <motion.li layout key={x.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.35 }}>
                  <button type="button" onClick={() => choose(x.id)} aria-current={on ? "true" : undefined} className={`flex w-full cursor-pointer items-center gap-3.5 rounded-leaf-sm p-2.5 text-left transition-colors duration-300 ${on ? "bg-white lg:bg-forest-deep lg:text-white" : "bg-white hover:bg-secondary"}`}>
                    <Photo name={x.photo} decorative sizes="72px" className="size-[4.5rem] shrink-0 rounded-leaf-xs" imgClassName={x.blurred ? "blur-[3px] scale-110" : ""} />
                    <span className="min-w-0 grow"><span className="flex items-center gap-1.5 leading-snug font-semibold"><span>{unsure(x) ? `Unsure: ${p.crop.toLowerCase()}` : p.name}</span>{!unsure(x) && <><KindIcon kind={p.kind} className="size-4 shrink-0" /><span className="sr-only">({p.kind})</span></>}</span><span className={`block text-[0.95rem] ${on ? "text-muted-foreground lg:text-white/80" : "text-muted-foreground"}`}>{x.area}, {x.when}</span></span>
                    <span className="pr-1 font-semibold tabular-nums"><span className="sr-only">App is </span>{x.confidence}%<span className="sr-only"> sure</span></span>
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
          {!list.length && <li><Card variant="sage"><CardContent>No {filter} reports in {place}.</CardContent></Card></li>}
        </ul>

        {r && (
          <div className={open ? "" : "max-lg:hidden"}>
            <Button variant="ghost" onClick={() => choose(null)} className="mb-2 px-3 lg:hidden"><ArrowLeft /> All reports</Button>
            <AnimatePresence mode="wait" initial={false}>
              <motion.article key={r.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }}>
                <Card className="grid gap-0 py-0 xl:grid-cols-[1.05fr_1fr]">
                  <Dialog>
                    <div className="relative min-h-80 xl:min-h-[42rem]">
                      <Photo name={r.photo} sizes="(min-width: 1280px) 40vw, 100vw" className="absolute! inset-0" imgClassName={r.blurred ? "blur-[7px] scale-110" : ""} />
                      {!r.photo.includes(".") && <Badge variant="glass" className="absolute top-4 left-4">Example photo</Badge>}
                      <DialogTrigger asChild><Button variant="glass" className="absolute right-4 bottom-4 bg-forest-deep/60"><Maximize2 /> See larger</Button></DialogTrigger>
                    </div>
                    <DialogContent className="sm:max-w-4xl"><DialogTitle>{r.id}, {r.area}</DialogTitle><DialogDescription>{r.blurred ? "This example is blurred on purpose, to show an unclear report." : r.photo.includes(".") ? `Sent by ${r.farmer}, ${r.when}.` : "Example photo. The place and report are invented."}</DialogDescription><Photo name={r.photo} sizes="900px" className="h-[62vh] rounded-leaf-sm bg-forest-deep" imgClassName={r.blurred ? "blur-md" : "object-contain"} /></DialogContent>
                  </Dialog>
                  <CardContent className="py-6 sm:p-8">
                    <p className="flex flex-wrap items-center justify-between gap-3 text-muted-foreground"><span>{r.id}, {r.area}, {r.when}</span><StatusBadge status={r.status} /></p>
                    <CardTitle className="mt-3 text-3xl"><h2>{unsure(r) ? "The app isn’t sure" : problem(r.problemId).name}</h2></CardTitle>
                    {unsure(r) && <p className="mt-1 text-muted-foreground">Closest match: {problem(r.problemId).name.toLowerCase()}</p>}
                    <div className="mt-3 flex flex-wrap items-center gap-2"><KindBadge id={r.problemId} className="h-8" /><ProblemInfo id={r.problemId} /></div>
                    <div className="mt-6 rounded-leaf-sm bg-mist p-4">
                      <div className="flex items-center justify-between font-semibold"><span className="flex items-center gap-1">How sure the app is <HelpTip about="How sure the app is">The phone compares the photo with examples it has learned from. A higher number means a closer match. It can still be wrong, so a person always decides.</HelpTip></span><span className="tabular-nums">{r.confidence}%</span></div>
                      <div className="relative mt-3"><Progress value={r.confidence} aria-label={`${r.confidence} percent sure. The limit is ${LIMIT} percent.`} className={r.confidence < LIMIT ? "[&>*]:bg-amber" : ""} /><span aria-hidden className="absolute -top-1 h-5 w-0.5 bg-foreground" style={{ left: `${LIMIT}%` }} /></div>
                      <p className="mt-2.5 text-sm text-muted-foreground">Below the line at {LIMIT}%, the app asks for your help.</p>
                    </div>
                    <dl className="mt-6 space-y-5">
                      {[[Eye, "Look for", problem(r.problemId).signs.join(". ") + "."], [MessageCircle, "The farmer says", r.farmerSays + "."], [Radar, "Around this report", r.context]].map(([I, t, d]) => { const Icon = I as typeof Eye; return <div key={t as string} className="flex gap-3.5"><span className="grid size-10 shrink-0 place-items-center rounded-leaf-xs bg-secondary text-forest"><Icon className="size-5" aria-hidden /></span><div><dt className="leading-snug font-semibold">{t as string}</dt><dd className="text-muted-foreground">{d as string}</dd></div></div>; })}
                    </dl>
                    {r.status === "waiting" ? (
                      <div className="mt-7">
                        <Label htmlFor="answer">What is it?</Label>
                        <Pick id="answer" value={answer || r.problemId} onChange={setAnswer} options={options} className="mt-2" />
                        <div className="mt-4 grid grid-cols-2 gap-2.5"><Button disabled={busy} onClick={() => decide("confirmed")}><Check /> {trial ? "That’s it" : "Confirm"}</Button><Button disabled={busy} variant="outline" onClick={() => decide("dismissed")}><X /> {trial ? "I can’t tell" : "Dismiss"}</Button></div>
                        {r.asked ? <div role="status" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-leaf-sm bg-amber-soft p-4"><p><b className="block">You asked {r.asked}</b>You can still decide yourself.</p><Button variant="outline" size="sm" onClick={() => void ask(null)}>Take it back</Button></div> : <AskColleague key={r.id} report={r} onAsk={ask} />}
                      </div>
                    ) : <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-leaf-sm bg-mist p-4"><p className="font-medium">This report was {r.status}.</p>{!trial && !(r.outbreakId && sent.includes(r.outbreakId)) && <Button variant="outline" size="sm" disabled={busy} onClick={() => decide("waiting")}>Decide again</Button>}</div>}
                  </CardContent>
                </Card>
              </motion.article>
            </AnimatePresence>
          </div>
        )}
      </div>
    </>
  );
}
