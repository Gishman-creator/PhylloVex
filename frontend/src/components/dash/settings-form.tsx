"use client";

import { toast } from "sonner";
import { AnimatePresence } from "motion/react";
import { useState, type ReactNode } from "react";
import { BellRing, CalendarOff, Eye, Languages, Lock, MapPinned, Radar, RotateCcw, ShieldCheck, UserRoundCheck, type LucideIcon } from "lucide-react";
import { motion } from "@/components/motion";
import { Pick, type Option } from "@/components/pick";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { act, placeLabel, useCompany, CROPS, LANGS as WORDS } from "@/lib/company";
import { AskMore } from "./ask-more";
import { startSettings, useSettings, type Notices, type Role, type Settings } from "@/lib/settings";
import { DashTitle } from "./shell";

const LANGS: Option[] = [{ value: "en", label: "English" }, { value: "fr", label: "French" }, { value: "rw", label: "Kinyarwanda" }];
const HOURS: Option[] = ["05:00", "06:00", "07:00", "08:00", "18:00", "19:00", "20:00", "21:00", "22:00"].map((h) => ({ value: h, label: h }));
const WAYS = [["app", "Dashboard"], ["sms", "SMS"], ["email", "Email"]] as const;

/** One setting: words on the left, control on the right. */
function Row({ title, text, children, wide }: { title: string; text?: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={`grid items-center gap-x-8 gap-y-3 border-b py-5 first:pt-0 last:border-0 last:pb-0 ${wide ? "sm:grid-cols-[1fr_16rem]" : "grid-cols-[1fr_auto]"}`}>
      <div><p className="leading-snug font-semibold">{title}</p>{text && <p className="mt-1 max-w-[56ch] text-[0.95rem] leading-snug text-muted-foreground">{text}</p>}</div>
      {children}
    </div>
  );
}

function Panel({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return <Card size="lg"><CardHeader><CardTitle><h2>{title}</h2></CardTitle>{text && <CardDescription>{text}</CardDescription>}</CardHeader><CardContent>{children}</CardContent></Card>;
}

function NoticeTable({ rows, value, onChange }: { rows: [string, string, string][]; value: Notices; onChange: (n: Notices) => void }) {
  return (
    <ul className="divide-y">
      {rows.map(([id, title, text]) => (
        <li key={id} className="grid items-center gap-x-8 gap-y-4 py-5 first:pt-0 last:pb-0 md:grid-cols-[1fr_auto]">
          <div><p className="leading-snug font-semibold">{title}</p><p className="mt-1 text-[0.95rem] leading-snug text-muted-foreground">{text}</p></div>
          <div className="flex gap-6 max-sm:justify-between">
            {WAYS.map(([w, label]) => <label key={w} className="flex cursor-pointer flex-col items-center gap-1.5 text-sm font-medium"><Switch checked={value[id][w]} onCheckedChange={(on) => onChange({ ...value, [id]: { ...value[id], [w]: on } })} aria-label={`${title}: ${label}`} />{label}</label>)}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Range({ label, unit, value, onChange, min, max, step }: { label: string; unit: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number }) {
  return <div><p className="text-right font-semibold tabular-nums">{value}{unit}</p><Slider value={[value]} onValueChange={([v]) => onChange(v)} min={min} max={max} step={step} aria-label={label} className="mt-1" /></div>;
}

function LangNote({ lang }: { lang: string }) {
  if (lang === "en") return null;
  return <p role="status" className="mt-4 rounded-leaf-xs bg-amber-soft px-4 py-3 text-[0.95rem]">These screens are only written in English so far. A fluent speaker needs to translate them before this choice can work.</p>;
}

type Section = { id: string; label: string; icon: LucideIcon; body: ReactNode };

/** Compares two sets of choices. The backend may send them back in another order. */
const inOrder = (v: unknown): unknown => (Array.isArray(v) ? [...v].sort() : v && typeof v === "object" ? Object.entries(v).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, inOrder(x)]) : v);
const same = (a: unknown, b: unknown) => JSON.stringify(inOrder(a)) === JSON.stringify(inOrder(b));

function SettingsPage<R extends Role>({ role, intro, build }: { role: R; intro: string; build: (s: Settings[R], set: (change: Partial<Settings[R]>) => void) => Section[] }) {
  const saved = useSettings(role);
  const [draft, setDraft] = useState(saved);
  // After saving or Undo, start again from what the backend holds.
  const [seen, setSeen] = useState(JSON.stringify(saved));
  if (JSON.stringify(saved) !== seen) { setSeen(JSON.stringify(saved)); setDraft(saved); }
  const changed = !same(draft, saved);
  const sections = build(draft, (change) => setDraft((d) => ({ ...d, ...change })));
  const save = () => act("Settings saved", role === "admin" ? "/admin/settings" : "/settings/reviewer", draft, { method: "PUT" });
  return (
    <>
      <DashTitle title="Settings" action={<Button variant="outline" onClick={() => { const start = startSettings(role); setDraft(start); if (same(start, saved)) toast("You already use the starting values"); else toast("Starting values are filled in", { description: "Press Save changes to keep them." }); }}><RotateCcw /> Starting values</Button>}>{intro}</DashTitle>
      <Tabs defaultValue={sections[0].id} className="gap-3 lg:grid lg:grid-cols-[15rem_1fr] lg:items-start">
        <TabsList className="h-auto! w-full flex-wrap justify-start gap-1 bg-white lg:sticky lg:top-20 lg:flex-col lg:items-stretch">
          {sections.map((s) => <TabsTrigger key={s.id} value={s.id} className="min-h-11 grow justify-start gap-2.5 px-3.5 max-sm:basis-[45%] lg:w-full lg:flex-none"><s.icon aria-hidden />{s.label}</TabsTrigger>)}
        </TabsList>
        <div className="min-w-0">
          {sections.map((s) => <TabsContent key={s.id} value={s.id}><motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-3">{s.body}</motion.div></TabsContent>)}
        </div>
      </Tabs>
      <AnimatePresence>
        {changed && (
          <motion.div role="region" aria-label="Unsaved changes" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ duration: 0.35 }} className="sticky bottom-24 z-20 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-leaf-sm bg-forest-deep py-3 pr-3 pl-5 text-white shadow-[0_24px_50px_-18px_rgb(20_41_28/0.7)] md:bottom-5">
            <p className="font-semibold">You have unsaved changes</p>
            <div className="flex gap-2"><Button variant="glass" onClick={() => setDraft(saved)}>Discard</Button><Button variant="sprout" onClick={() => void save()}>Save changes</Button></div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

const display = (s: { large: boolean; calm: boolean }, set: (c: { large?: boolean; calm?: boolean }) => void): Section => ({
  id: "display", label: "Display", icon: Eye,
  body: <Panel title="Display" text="Make the dashboard easier to read and use.">
    <Row title="Larger text" text="Makes words and buttons bigger on every dashboard page."><Switch checked={s.large} onCheckedChange={(large) => set({ large })} aria-label="Larger text" /></Row>
    <Row title="Less movement" text="Turns off most sliding and fading."><Switch checked={s.calm} onCheckedChange={(calm) => set({ calm })} aria-label="Less movement" /></Row>
  </Panel>,
});

export function ReviewerSettings() {
  const { people, me } = useCompany();
  const reviewer = me.role !== "Administrator";
  const covers = people.filter((p) => p.id !== me.id && p.country === me.country && p.role !== "Administrator" && p.status === "Active");
  return <SettingsPage role="reviewer" intro="Choose how PhylloVex reaches you and how your warnings start out." build={(s, set) => [
    { id: "notify", label: "Notifications", icon: BellRing, body: <>
      <Panel title="Tell me about" text="Dashboard messages work now. SMS and email are saved for when we connect them.">
        <NoticeTable value={s.notices} onChange={(notices) => set({ notices })} rows={[["report", "A new report", "A farmer in your area sent a photo."], ["outbreak", "A possible outbreak", "Several similar reports arrived close together."], ["help", "A farmer who needs help", "The advice did not work for them."], ["second", "Trial decisions to check", "For lead reviewers. Someone on trial needs your second look."], ["summary", "Weekly summary", "One message every Monday."]]} />
      </Panel>
      <Panel title="Quiet hours">
        <Row title="Pause messages at night" text="They wait until the morning."><Switch checked={s.quiet} onCheckedChange={(quiet) => set({ quiet })} aria-label="Pause messages at night" /></Row>
        {s.quiet && <Row wide title="From and until"><div className="grid grid-cols-2 gap-2"><Pick label="Quiet hours start" value={s.quietFrom} onChange={(quietFrom) => set({ quietFrom })} options={HOURS} /><Pick label="Quiet hours end" value={s.quietTo} onChange={(quietTo) => set({ quietTo })} options={HOURS} /></div></Row>}
        {s.quiet && <Row title="Let urgent outbreaks through" text="High priority outbreaks still reach you."><Switch checked={s.urgent} onCheckedChange={(urgent) => set({ urgent })} aria-label="Let urgent outbreaks through" /></Row>}
      </Panel>
    </> },
    { id: "lang", label: "Languages", icon: Languages, body: <Panel title="Languages">
      <Row wide title="My dashboard"><Pick label="Dashboard language" value={s.lang} onChange={(lang) => set({ lang })} options={LANGS} /></Row>
      <Row wide title="Warnings open in" text="You can still switch language while preparing a warning."><Pick label="Warning language" value={s.warnLang} onChange={(warnLang) => set({ warnLang })} options={LANGS} /></Row>
      <LangNote lang={s.lang} />
    </Panel> },
    { id: "warn", label: "Warnings", icon: Radar, body: <Panel title="Warnings" text="Every new warning starts with these. You can change each one before sending.">
      <Row wide title="Warning distance" text="How far around an outbreak farmers are warned."><Range label="Usual warning distance in kilometres" unit=" km" value={s.km} onChange={(km) => set({ km })} min={3} max={5} step={0.5} /></Row>
      <Row wide title="Ask farmers if it worked" text="One question, after the warning."><Pick label="Follow-up time" value={s.followUp} onChange={(followUp) => set({ followUp })} options={["5", "7", "14"].map((d) => ({ value: d, label: `After ${d} days` }))} /></Row>
      <Row title="Ask me before anything is sent" text="Always on. A person approves every warning."><Lock className="size-5 text-muted-foreground" aria-label="Always on" /></Row>
    </Panel> },
    { id: "where", label: "What I review", icon: MapPinned, body: <Panel title="What I review" text="PhylloVex approved you for these. New reports are matched to them.">
      {reviewer ? <><dl className="divide-y">{[["Role", me.role], ["Places", placeLabel(me)], ["Crops", me.crops.length === CROPS.length ? "All crops" : me.crops.join(", ")], ["Languages", me.langs.map((l) => WORDS[l]).join(", ")]].map(([t, d]) => <div key={t} className="grid gap-x-6 py-4 first:pt-0 sm:grid-cols-[10rem_1fr]"><dt className="text-muted-foreground">{t}</dt><dd className="font-semibold">{d}</dd></div>)}</dl><div className="mt-5">{me.status === "Active" && <AskMore />}</div></> : <p>Administrators can review everywhere PhylloVex is open.</p>}
    </Panel> },
    { id: "away", label: "Time away", icon: CalendarOff, body: <Panel title="Time away" text="Farmers should never wait because you are on leave.">
      <Row title="I’m away" text="New reports go to the person covering for you."><Switch checked={s.away} onCheckedChange={(away) => set({ away })} aria-label="I’m away" /></Row>
      {s.away && <Row wide title="Who covers for you"><Pick label="Covering reviewer" value={s.cover} onChange={(cover) => set({ cover })} options={[...covers.map((p) => ({ value: p.id, label: `${p.name}, ${p.places.join(", ")}` })), { value: "team", label: "The company team" }]} /></Row>}
    </Panel> },
    display(s, set),
  ]} />;
}

export function AdminSettings() {
  return <SettingsPage role="admin" intro="These choices affect every reviewer and farmer, in every country." build={(s, set) => [
    { id: "notify", label: "Notifications", icon: BellRing, body: <Panel title="Tell me about" text="Dashboard messages work now. SMS and email are saved for when we connect them.">
      <NoticeTable value={s.notices} onChange={(notices) => set({ notices })} rows={[["application", "An application to check", "Someone applied, or answered your question."], ["progress", "A finished test or trial", "An applicant is waiting for your decision."], ["country", "A country that is ready", "Everything on its list is done."], ["noReviewer", "A place without a reviewer", "Reports there go to the company team."], ["waiting", "Reports waiting too long", "A report has had no decision for two days."], ["inactive", "A reviewer who has gone quiet", "They have not opened the dashboard for a while."], ["message", "A message from the website", "Someone used the contact form."], ["summary", "Weekly summary", "One message every Monday."]]} />
    </Panel> },
    { id: "rules", label: "Outbreak rules", icon: Radar, body: <Panel title="Outbreak rules" text="These are starting ideas. Plant health experts should set the final numbers.">
      <Row wide title="How sure the app must be" text="Below this, the app names no problem and asks a reviewer."><Range label="How sure the app must be, in percent" unit="%" value={s.limit} onChange={(limit) => set({ limit })} min={60} max={95} step={5} /></Row>
      <Row wide title="Reports that make a possible outbreak" text="Applies to new reports."><Range label="Reports that make a possible outbreak" unit=" reports" value={s.group} onChange={(group) => set({ group })} min={2} max={6} step={1} /></Row>
      <Row wide title="How close together in time"><Range label="Days between reports" unit=" days" value={s.days} onChange={(days) => set({ days })} min={3} max={14} step={1} /></Row>
      <Row wide title="A reviewer counts as quiet after"><Pick label="Days before a reviewer counts as quiet" value={s.inactive} onChange={(inactive) => set({ inactive })} options={["3", "7", "14"].map((d) => ({ value: d, label: `${d} days` }))} /></Row>
    </Panel> },
    { id: "reviewers", label: "Reviewers", icon: UserRoundCheck, body: <>
      <Panel title="Becoming a reviewer" text="The same steps for everyone, invited or not.">
        <Row title="Accept new applications" text="When off, the website says applications are paused."><Switch checked={s.applyOpen} onCheckedChange={(applyOpen) => set({ applyOpen })} aria-label="Accept new applications" /></Row>
        <Row wide title="Photo test pass mark"><Range label="Photo test pass mark, in percent" unit="%" value={s.passMark} onChange={(passMark) => set({ passMark })} min={60} max={100} step={20} /></Row>
        <Row wide title="Length of the trial" text="How many decisions an experienced reviewer checks."><Range label="Trial decisions to check" unit=" decisions" value={s.trialSize} onChange={(trialSize) => set({ trialSize })} min={5} max={30} step={5} /></Row>
        <Row title="Check every trial decision" text="Always on. A trial decision never warns farmers by itself."><Lock className="size-5 text-muted-foreground" aria-label="Always on" /></Row>
      </Panel>
      <Panel title="Keeping farmers from waiting">
        <Row wide title="Reviewers a country needs to open"><Range label="Reviewers a country needs to open" unit="" value={s.minReviewers} onChange={(minReviewers) => set({ minReviewers })} min={1} max={10} step={1} /></Row>
        <Row wide title="Send a report to the company team after" text="If no local reviewer has decided."><Pick label="Time before the company team gets a report" value={s.handOver} onChange={(handOver) => set({ handOver })} options={["12", "24", "48"].map((h) => ({ value: h, label: `${h} hours` }))} /></Row>
      </Panel>
    </> },
    { id: "lang", label: "Languages", icon: Languages, body: <>
      <Panel title="Languages in the app" text="Turn a language on once a fluent speaker has checked every message. Then choose it for each country on the Countries page.">
        {LANGS.map((l) => <Row key={l.value} title={l.label} text={{ en: "Ready", fr: "Draft. Needs a French speaker to check it", rw: "Not written yet. Needs a fluent speaker" }[l.value]}>{l.value === "en" ? <Lock className="size-5 text-muted-foreground" aria-label="Always on" /> : <Switch checked={s.farmerLangs.includes(l.value)} onCheckedChange={(on) => { const farmerLangs = on ? [...s.farmerLangs, l.value] : s.farmerLangs.filter((x) => x !== l.value); set({ farmerLangs, firstLang: farmerLangs.includes(s.firstLang) ? s.firstLang : "en" }); }} aria-label={`${l.label} for farmers`} />}</Row>)}
        <Row wide title="New farmers start with"><Pick label="Starting language" value={s.firstLang} onChange={(firstLang) => set({ firstLang })} options={LANGS.filter((l) => s.farmerLangs.includes(l.value))} /></Row>
      </Panel>
      <Panel title="My dashboard"><Row wide title="Language"><Pick label="Dashboard language" value={s.lang} onChange={(lang) => set({ lang })} options={LANGS} /></Row><LangNote lang={s.lang} /></Panel>
    </> },
    { id: "privacy", label: "Privacy", icon: ShieldCheck, body: <Panel title="Privacy" text="A lawyer should check these against local data rules before launch.">
      <Row title="Hide exact farms from neighbours" text="Always on. Warnings only say roughly how far away a problem is."><Lock className="size-5 text-muted-foreground" aria-label="Always on" /></Row>
      <Row wide title="Keep farmers’ photos for"><Pick label="How long to keep photos" value={s.keep} onChange={(keep) => set({ keep })} options={[["6", "6 months"], ["12", "1 year"], ["24", "2 years"]].map(([value, label]) => ({ value, label }))} /></Row>
      <Row title="Ask farmers to share photos for training" text="Farmers can say no. Their photo is never used without a yes."><Switch checked={s.training} onCheckedChange={(training) => set({ training })} aria-label="Ask farmers to share photos for training" /></Row>
    </Panel> },
    display(s, set),
  ]} />;
}
