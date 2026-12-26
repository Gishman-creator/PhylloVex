"use client";

import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Check, CircleHelp, ExternalLink, FileText, Play, Search, TriangleAlert, Undo2, X } from "lucide-react";
import { motion } from "@/components/motion";
import { Pick } from "@/components/pick";
import { HelpTip } from "@/components/dash/info-tag";
import { DashTitle } from "@/components/dash/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { act, CHECKS, LANGS, needsAdmin, placeLabel, save, STAGES, useCompany, type Application, type Stage } from "@/lib/company";
import { countryName } from "@/lib/places";
import { useSettings } from "@/lib/settings";

const REASONS = ["We could not confirm their training.", "Their photo test was below the pass mark.", "They sell the products a reviewer may advise on.", "Too many trial decisions were different from ours.", "Something else"];

function stateOf(a: Application, trial: number): { text: string; variant: "waiting" | "quiet" | "good" | "confirmed" } {
  if (a.stage === "approved") return { text: "Approved", variant: "good" };
  if (a.stage === "declined") return { text: "Declined", variant: "quiet" };
  if (needsAdmin(a, trial)) return { text: a.stage === "check" ? (a.reply ? "They answered" : "Check their proof") : a.stage === "test" ? "Test finished" : "Trial finished", variant: "waiting" };
  return { text: a.stage === "check" ? "Waiting for their answer" : a.stage === "test" ? "Taking the test" : "On trial", variant: "quiet" };
}

function AskDialog({ a }: { a: Application }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const send = async (e: FormEvent) => { e.preventDefault(); if (await act(`Question saved for ${a.name}`, `/admin/applications/${a.id}/question`, { question: text.trim() })) { setOpen(false); setText(""); } };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline"><CircleHelp /> Ask a question</Button></DialogTrigger>
      <DialogContent><form onSubmit={send} className="grid gap-5"><DialogHeader><DialogTitle>Ask {a.name}</DialogTitle><DialogDescription>They will see it on their progress page. No email is sent yet.</DialogDescription></DialogHeader><div><Label htmlFor="ask">Your question</Label><Textarea id="ask" required className="mt-2" value={text} onChange={(e) => setText(e.target.value)} placeholder="Could you send a clearer photo of your certificate?" /></div><DialogFooter><Button>Send question</Button></DialogFooter></form></DialogContent>
    </Dialog>
  );
}

function DeclineDialog({ a }: { a: Application }) {
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState(REASONS[0]);
  const [text, setText] = useState("");
  const other = why === "Something else";
  const send = async (e: FormEvent) => { e.preventDefault(); if (await act(`${a.name} declined`, `/admin/applications/${a.id}/decline`, { reason: other ? text.trim() : why })) setOpen(false); };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="destructive"><X /> Decline</Button></DialogTrigger>
      <DialogContent><form onSubmit={send} className="grid gap-5"><DialogHeader><DialogTitle>Decline {a.name}?</DialogTitle><DialogDescription>They will be told the reason you choose{a.stage === "trial" ? ", and will lose access to reports" : ""}.</DialogDescription></DialogHeader><div><Label htmlFor="why">Reason</Label><Pick id="why" value={why} onChange={setWhy} options={REASONS.map((r) => ({ value: r, label: r }))} className="mt-2" /></div>{other && <div><Label htmlFor="why-text">Explain it kindly</Label><Textarea id="why-text" required className="mt-2" value={text} onChange={(e) => setText(e.target.value)} /></div>}<DialogFooter><Button variant="destructive">Decline</Button></DialogFooter></form></DialogContent>
    </Dialog>
  );
}

function Step({ title, children, note }: { title: string; children: React.ReactNode; note?: React.ReactNode }) {
  return <section className="mt-7 rounded-leaf-sm bg-mist p-5"><div className="flex items-center justify-between gap-3"><h3 className="text-xl font-bold">{title}</h3>{note}</div>{children}</section>;
}

function Detail({ a }: { a: Application }) {
  const { passMark, trialSize } = useSettings("admin");
  const s = stateOf(a, trialSize);
  const passed = (a.score ?? 0) >= passMark;
  const ready = CHECKS.every(([id]) => a.checks.includes(id));
  const finished = !!a.trial && a.trial.done >= trialSize;
  const more = a.via === "more";
  return (
    <Card size="lg"><CardContent>
      <p className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground"><span>{a.id}, {a.when.toLowerCase()}</span><span className="flex flex-wrap gap-2">{a.via === "invited" && <Badge variant="secondary">Invited</Badge>}{more && <Badge variant="secondary">Already a reviewer</Badge>}<Badge variant={s.variant}>{s.text}</Badge></span></p>
      <CardTitle className="mt-3 text-3xl"><h2>{a.name}</h2></CardTitle>
      <p className="mt-1 text-lg text-muted-foreground">{a.crops.join(", ")} in {placeLabel(a)}</p>
      <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">{[["Work", `${a.job}, ${a.years.toLowerCase()}`], ["Languages", a.langs.map((l) => LANGS[l]).join(", ")], ["Email", a.email], ["Someone who knows them", a.referee]].map(([t, d]) => <div key={t} className="min-w-0"><dt className="text-[0.95rem] text-muted-foreground">{t}</dt><dd className="font-medium break-words">{d}</dd></div>)}</dl>
      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Proof">{a.proof.map((p) => <li key={p}><Dialog><DialogTrigger asChild><Button variant="secondary" size="sm"><FileText /> {p}</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>{p}</DialogTitle><DialogDescription>From {a.name}</DialogDescription></DialogHeader><div className="grid h-72 place-items-center rounded-leaf-sm bg-mist p-6 text-center text-muted-foreground"><span><FileText className="mx-auto size-12" strokeWidth={1.4} aria-hidden /><span className="mt-3 block">They have only named this one.<br />Ask them for it if you need to see it.</span></span></div></DialogContent></Dialog></li>)}</ul>
      {a.file && <Button asChild variant="outline" size="sm" className="mt-3"><a href={`/api/files/${a.file}`} target="_blank" rel="noreferrer"><FileText /> Open the file they sent <ExternalLink /></a></Button>}
      {a.interest && <p className="mt-5 flex gap-3 rounded-leaf-sm bg-amber-soft p-4"><TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber" aria-hidden /><span><b className="block">Possible conflict of interest</b>{a.interest}</span></p>}

      {a.stage === "check" && (
        <Step title="Check their proof" note={<span className="font-semibold tabular-nums">{a.checks.length} of {CHECKS.length}</span>}>
          <ul className="mt-3 divide-y divide-forest/10">{CHECKS.map(([id, t, d]) => <li key={id}><label className="flex cursor-pointer items-center justify-between gap-5 py-3.5"><span className="leading-snug"><span className="block font-semibold">{t}</span><span className="text-[0.95rem] text-muted-foreground">{d}</span></span><Switch checked={a.checks.includes(id)} onCheckedChange={(on) => void save(`/admin/applications/${a.id}/checks`, { checks: on ? [...a.checks, id] : a.checks.filter((x) => x !== id) })} aria-label={t} /></label></li>)}</ul>
          {a.question && <p className="mt-3 rounded-leaf-xs bg-white p-4"><b className="block">You asked</b>{a.question}<b className="mt-2 block">{a.reply ? "They answered" : "No answer yet"}</b>{a.reply}</p>}
        </Step>
      )}
      {a.stage !== "check" && a.score !== undefined && (
        <Step title="Photo test" note={<Badge variant={passed ? "good" : "confirmed"}>{passed ? <Check strokeWidth={3} /> : <X strokeWidth={3} />}{passed ? "Passed" : "Below the pass mark"}</Badge>}>
          <div className="relative mt-4"><Progress value={a.score} aria-label={`${a.score} percent. The pass mark is ${passMark} percent.`} className={passed ? "" : "[&>*]:bg-amber"} /><span aria-hidden className="absolute -top-1 h-5 w-0.5 bg-foreground" style={{ left: `${passMark}%` }} /></div>
          <p className="mt-3"><b className="tabular-nums">{a.score}%</b> <span className="text-muted-foreground">The pass mark is {passMark}%.</span></p>
        </Step>
      )}
      {a.stage === "test" && a.score === undefined && <Step title="Photo test"><p className="mt-2 text-muted-foreground">They have been asked to take it. You’ll be told when they finish.</p></Step>}
      {a.trial && (
        <Step title="Trial" note={<HelpTip about="Trial">An experienced reviewer checks each decision before it counts. Nobody is warned because of a trial decision alone.</HelpTip>}>
          <Progress value={Math.min(100, (a.trial.done / trialSize) * 100)} aria-label={`${a.trial.done} of ${trialSize} decisions checked`} className="mt-3" />
          <p className="mt-3"><b>{a.trial.done} of {trialSize}</b> <span className="text-muted-foreground">decisions checked. An experienced reviewer agreed with {a.trial.agreed}.</span></p>
        </Step>
      )}
      {a.stage === "declined" && <Step title="Why"><p className="mt-2">{a.reason}</p></Step>}

      <div className="mt-7 flex flex-wrap gap-2.5">
        {a.stage === "check" && <><Button disabled={!ready} onClick={() => void act(`Photo test ready for ${a.name}`, `/admin/applications/${a.id}/test`)}><Check /> Send the photo test</Button><AskDialog a={a} /></>}
        {a.stage === "test" && a.score !== undefined && <><Button disabled={!passed} onClick={() => void (more ? act(`${a.name} can now cover more`, `/admin/applications/${a.id}/approve`) : act(`${a.name} is on trial`, `/admin/applications/${a.id}/trial`))}>{more ? <Check /> : <Play />} {more ? "Approve" : "Start the trial"}</Button><Button variant="outline" onClick={() => void act("They can take the test again", `/admin/applications/${a.id}/retry`)}>Let them try again</Button></>}
        {a.stage === "trial" && <Button disabled={!finished} onClick={() => void act(`${a.name} is approved`, `/admin/applications/${a.id}/approve`)}><Check /> Approve as a reviewer</Button>}
        {(a.stage === "check" || a.stage === "test" || a.stage === "trial") && <DeclineDialog a={a} />}
        {a.stage === "declined" && <Button variant="outline" onClick={() => void act(`${a.id} is open again`, `/admin/applications/${a.id}/reopen`)}><Undo2 /> Open again</Button>}
        {a.stage === "approved" && <Button asChild><Link href="/admin/people">See reviewers</Link></Button>}
        <Button asChild variant="ghost"><Link href={`/become-a-reviewer/status?ref=${a.code}`}>What they see <ExternalLink /></Link></Button>
      </div>
      {a.stage === "check" && !ready && <p className="mt-3 text-[0.95rem] text-muted-foreground">Turn on all four checks to continue.</p>}
      {a.stage === "trial" && !finished && <p className="mt-3 text-[0.95rem] text-muted-foreground">You can approve them once all {trialSize} decisions are checked.</p>}
      <h3 className="mt-8 text-xl font-bold">What has happened</h3>
      <ol className="mt-3 space-y-2">{a.history.map((h, i) => <li key={i} className="flex gap-3"><span aria-hidden className="mt-2 size-2.5 shrink-0 rounded-[4px_1px_4px_4px] bg-olive" />{h}</li>)}</ol>
    </CardContent></Card>
  );
}

export default function Page() {
  const { applications } = useCompany();
  const { trialSize } = useSettings("admin");
  const [stage, setStage] = useState<Stage | "todo">("todo");
  const [country, setCountry] = useState("all");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const inTab = (a: Application, t: Stage | "todo") => (t === "todo" ? needsAdmin(a, trialSize) : a.stage === t);
  const list = applications.filter((a) => inTab(a, stage) && (country === "all" || a.country === country) && `${a.id} ${a.name} ${a.place} ${a.crops.join(" ")}`.toLowerCase().includes(q.trim().toLowerCase()));
  // Keep showing the person you are working on, even after an action moves them to another tab.
  const open = applications.find((a) => a.id === picked);
  const a = open ?? list[0];
  const codes = [...new Set(applications.map((x) => x.country))];
  return (
    <>
      <DashTitle title="Applications">People who want to become reviewers. You decide at every step.</DashTitle>
      <div className={open ? "max-lg:hidden" : ""}>
        <Tabs value={stage} onValueChange={(v) => { setStage(v as Stage); setPicked(null); }}><TabsList className="h-auto! flex-wrap justify-start bg-white max-sm:w-full">{([["todo", "Needs you"], ...Object.entries(STAGES)] as [Stage | "todo", string][]).map(([v, l]) => <TabsTrigger key={v} value={v} className="h-11 max-sm:grow max-sm:px-2.5">{l} <span className="tabular-nums opacity-75">{applications.filter((x) => inTab(x, v)).length}</span></TabsTrigger>)}</TabsList></Tabs>
        <div className="my-3 grid gap-2 sm:grid-cols-[1fr_14rem] lg:max-w-2xl"><div className="relative"><Label htmlFor="q" className="sr-only">Find an application</Label><Search aria-hidden className="absolute top-3.5 left-4 size-5 text-muted-foreground" /><Input id="q" type="search" placeholder="Find a name, place or crop" value={q} onChange={(e) => setQ(e.target.value)} className="pl-12" /></div><Pick label="Country" value={country} onChange={setCountry} options={[{ value: "all", label: "All countries" }, ...codes.map((c) => ({ value: c, label: countryName(c) }))]} /></div>
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[21rem_1fr]">
        <ul className={`space-y-2 ${open ? "max-lg:hidden" : ""}`} aria-label="Applications">
          <AnimatePresence initial={false} mode="popLayout">{list.map((x) => { const on = a?.id === x.id; const s = stateOf(x, trialSize); return (
            <motion.li layout key={x.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.3 }}><button type="button" onClick={() => setPicked(x.id)} aria-current={on ? "true" : undefined} className={`w-full cursor-pointer rounded-leaf-sm p-4 text-left transition-colors duration-300 ${on ? "bg-white lg:bg-forest-deep lg:text-white" : "bg-white hover:bg-secondary"}`}><span className="block font-semibold">{x.name}</span><span className={`block text-[0.95rem] ${on ? "text-muted-foreground lg:text-white/80" : "text-muted-foreground"}`}>{x.crops.join(", ")}. {x.place}, {countryName(x.country)}</span><Badge variant={s.variant} className="mt-2.5">{s.text}</Badge></button></motion.li>
          ); })}</AnimatePresence>
          {!list.length && <li><Card variant="sage"><CardContent>{q || country !== "all" ? "Nothing matches your search." : "Nothing here right now."}</CardContent></Card></li>}
        </ul>
        {a && <div className={open ? "" : "max-lg:hidden"}><Button variant="ghost" onClick={() => setPicked(null)} className="mb-2 px-3 lg:hidden"><ArrowLeft /> All applications</Button><div onClickCapture={() => setPicked(a.id)}><Detail key={a.id} a={a} /></div></div>}
      </div>
    </>
  );
}
