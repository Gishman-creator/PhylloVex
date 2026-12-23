"use client";

import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, FileUp, MailCheck, Send } from "lucide-react";
import { motion } from "@/components/motion";
import { Choices, plain } from "@/components/company/choices";
import { CountryPick } from "@/components/company/country-pick";
import { PlacePick, placeWord } from "@/components/company/place-pick";
import { Pick } from "@/components/pick";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { apply, CROPS, LANGS, useCompany, type NewApplication, type Person } from "@/lib/company";
import { countryName } from "@/lib/places";
import { useSettings } from "@/lib/settings";

const JOBS = ["Extension officer or farm adviser", "Agronomist", "Plant health expert", "Researcher or lecturer", "Farmer with training", "Farm supply seller", "Something else"];
const YEARS = ["Less than 1 year", "1 to 2 years", "3 to 5 years", "More than 5 years"];
const PROOF = ["Diploma or certificate", "Work ID", "Professional registration", "Letter from an employer or cooperative"];
const STEPS = ["About you", "What you know", "Your proof", "Honesty", "Check and send"];

/** Also used by people who accept an invitation, with their details already filled in. */
export function ApplyForm({ invited }: { invited?: Person }) {
  const { applyOpen } = useSettings("admin");
  if (!applyOpen && !invited) return <Card size="lg" className="mx-auto max-w-3xl"><CardContent><h2 className="text-4xl font-bold text-forest-deep">Applications are paused</h2><p className="mt-3 text-lg text-muted-foreground">We have enough people to check right now. Please come back later.</p><Button asChild className="mt-7"><Link href="/become-a-reviewer">About becoming a reviewer</Link></Button></CardContent></Card>;
  return <Form invited={invited} />;
}

function Form({ invited }: { invited?: Person }) {
  const wanted = useSearchParams().get("country") ?? "";
  const c = useCompany();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [file, setFile] = useState("");
  const [sells, setSells] = useState("");
  const [agree, setAgree] = useState(false);
  const [ref, setRef] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const [a, setA] = useState<NewApplication>({ name: invited?.name ?? "", email: invited?.email ?? "", country: invited?.country ?? wanted, place: invited?.places[0] ?? "", crops: invited?.crops ?? [], langs: invited?.langs ?? [], job: "", years: "", proof: [], referee: "", interest: "", via: invited ? "invited" : "applied", person: invited?.id });
  const set = (p: Partial<NewApplication>) => { setA((x) => ({ ...x, ...p })); setError(""); };
  const move = (n: number) => { setStep(n); setError(""); requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start", behavior: "smooth" })); };

  const missing = [
    !a.country ? "Choose your country." : !a.place.trim() ? `Choose your ${placeWord(a.country).toLowerCase()}.` : "",
    !a.crops.length ? "Choose at least one crop." : !a.langs.length ? "Choose at least one language." : !a.job ? "Choose the work you do." : !a.years ? "Choose how long you have done it." : "",
    !a.proof.length ? "Choose at least one kind of proof." : "",
    !sells ? "Answer the question about farm products." : !agree ? "Please agree to the reviewer promise." : "",
    "",
  ][step];
  const next = (e: FormEvent) => {
    e.preventDefault();
    if (missing) return setError(missing);
    if (step < STEPS.length - 1) return move(step + 1);
    setRef(apply({ ...a, name: a.name.trim(), place: a.place.trim(), interest: sells === "yes" ? a.interest : "" }));
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
  };

  const body: ReactNode[] = [
    <Fragment key="1">
      <div className="grid gap-5 sm:grid-cols-2"><Field><FieldLabel htmlFor="a-name">Full name</FieldLabel><Input id="a-name" required pattern=".*\S.*" autoComplete="name" value={a.name} onChange={(e) => set({ name: e.target.value })} /></Field><Field><FieldLabel htmlFor="a-email">Email</FieldLabel><Input id="a-email" type="email" required autoComplete="email" value={a.email} onChange={(e) => set({ email: e.target.value })} /></Field></div>
      <div className="grid gap-5 sm:grid-cols-2"><Field><FieldLabel htmlFor="a-country">Country</FieldLabel><CountryPick id="a-country" value={a.country} onChange={(country) => set({ country, place: "" })} first={c.countries.map((x) => x.code)} /></Field>{a.country && <Field><FieldLabel htmlFor="a-place">{placeWord(a.country)} you know best</FieldLabel><PlacePick key={a.country} id="a-place" country={a.country} value={a.place} onChange={(place) => set({ place })} /></Field>}</div>
      {a.country && !c.countries.some((x) => x.code === a.country) && <p className="rounded-leaf-xs bg-amber-soft px-4 py-3">We haven’t started in {countryName(a.country)} yet. Apply anyway: reviewers are what a country needs first.</p>}
    </Fragment>,
    <Fragment key="2">
      <Field><FieldLabel>Crops you can judge</FieldLabel><Choices label="Crops you can judge" value={a.crops} onChange={(crops) => set({ crops })} options={plain(CROPS)} /></Field>
      <Field><FieldLabel>Languages you read and write well</FieldLabel><Choices label="Languages" value={a.langs} onChange={(langs) => set({ langs })} options={Object.entries(LANGS).map(([value, label]) => ({ value, label }))} /></Field>
      <div className="grid gap-5 sm:grid-cols-2"><Field><FieldLabel htmlFor="a-job">Your work</FieldLabel><Pick id="a-job" value={a.job} onChange={(job) => set({ job })} options={plain(JOBS)} placeholder="Choose one" /></Field><Field><FieldLabel htmlFor="a-years">For how long</FieldLabel><Pick id="a-years" value={a.years} onChange={(years) => set({ years })} options={plain(YEARS)} placeholder="Choose one" /></Field></div>
    </Fragment>,
    <Fragment key="3">
      <Field><FieldLabel>What can you show us?</FieldLabel><Choices label="Kinds of proof" value={a.proof} onChange={(proof) => set({ proof })} options={plain(PROOF)} /></Field>
      <Field><FieldLabel htmlFor="a-file">Add a photo or scan</FieldLabel><label htmlFor="a-file" className="flex cursor-pointer items-center gap-4 rounded-leaf-sm border-2 border-dashed border-input bg-white p-5 transition-colors focus-within:border-forest hover:border-forest"><span className="grid size-12 shrink-0 place-items-center rounded-leaf-xs bg-secondary text-forest"><FileUp /></span><span className="min-w-0 leading-snug"><b className="block truncate">{file || "Choose a file"}</b><span className="text-muted-foreground">Optional in this preview. The file never leaves your device.</span></span><input id="a-file" type="file" accept="image/*,.pdf" className="sr-only" onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} /></label></Field>
      <Field><FieldLabel htmlFor="a-ref">Someone who knows your work</FieldLabel><Input id="a-ref" required pattern=".*\S.*" value={a.referee} onChange={(e) => set({ referee: e.target.value })} placeholder="Name and how they know you" /></Field>
    </Fragment>,
    <Fragment key="4">
      <Field><FieldLabel htmlFor="a-sells">Do you, or your employer, earn money from seeds, fertiliser or pesticides?</FieldLabel><Pick id="a-sells" value={sells} onChange={(v) => { setSells(v); setError(""); }} options={[{ value: "no", label: "No" }, { value: "yes", label: "Yes" }]} placeholder="Choose one" /></Field>
      {sells === "yes" && <Field><FieldLabel htmlFor="a-interest">Tell us more</FieldLabel><Textarea id="a-interest" required value={a.interest} onChange={(e) => set({ interest: e.target.value })} /><p className="text-muted-foreground">This doesn’t always stop you. We need to know, so that advice stays fair.</p></Field>}
      <div className="rounded-leaf-sm bg-mist p-5"><p className="font-semibold">The reviewer promise</p><ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground"><li>I decide from the evidence, and say so when I can’t tell.</li><li>I keep farmers’ names, photos and locations private.</li><li>I never recommend a product in return for money or gifts.</li></ul><label className="mt-4 flex cursor-pointer items-center gap-3 font-semibold"><Switch checked={agree} onCheckedChange={(v) => { setAgree(v); setError(""); }} aria-label="I agree to the reviewer promise" />I agree</label></div>
    </Fragment>,
    <dl key="sum" className="divide-y rounded-leaf-sm bg-mist px-5">{([["Name", a.name, 0], ["Email", a.email, 0], ["Where", `${a.place}, ${countryName(a.country)}`, 0], ["Crops", a.crops.join(", "), 1], ["Languages", a.langs.map((l) => LANGS[l]).join(", "), 1], ["Work", `${a.job}, ${a.years.toLowerCase()}`, 1], ["Proof", a.proof.join(", "), 2], ["Referee", a.referee, 2], ["Sells farm products", sells === "yes" ? a.interest : "No", 3]] as [string, string, number][]).map(([t, d, s]) => <div key={t} className="grid grid-cols-[1fr_auto] items-center gap-x-4 py-3 sm:grid-cols-[11rem_1fr_auto]"><dt className="text-muted-foreground max-sm:col-span-2">{t}</dt><dd className="min-w-0 font-medium break-words">{d}</dd><dd><Button type="button" variant="ghost" size="xs" aria-label={`Change ${t.toLowerCase()}`} onClick={() => move(s)}>Change</Button></dd></div>)}</dl>,
  ];

  return (
    <div ref={top} className="mx-auto max-w-3xl scroll-mt-28">
      {ref ? (
        <Card size="lg"><CardContent className="py-4" role="status">
          <span className="grid size-16 place-items-center rounded-leaf-sm bg-sprout text-forest-deep"><MailCheck className="size-8" /></span>
          <h2 className="mt-6 text-4xl font-bold text-forest-deep">{invited ? "Thank you for saying yes" : "Your application is in"}</h2>
          <p className="mt-3 text-lg text-muted-foreground">Your reference is <b className="text-foreground">{ref}</b>. Keep it, because you need it to follow your progress. Next, a person checks your proof.</p>
          <p className="mt-4 rounded-leaf-xs bg-amber-soft px-4 py-3">Preview only. It stays in this browser tab until you refresh, and nothing was sent.</p>
          <div className="mt-7 flex flex-wrap gap-3"><Button asChild size="lg"><Link href={`/become-a-reviewer/status?ref=${ref}`}>Follow my application <ArrowRight data-arrow /></Link></Button><Button asChild size="lg" variant="outline"><Link href="/admin/applications">See it as the administrator</Link></Button></div>
        </CardContent></Card>
      ) : (
        <>
          <p className="text-lg font-semibold text-forest">Step {step + 1} of {STEPS.length}</p>
          <h2 className="mt-1 text-[clamp(2.2rem,4.6vw,3.6rem)] leading-none font-bold text-forest-deep">{STEPS[step]}</h2>
          <ol className="mt-6 mb-4 flex gap-1.5" aria-hidden>{STEPS.map((s, i) => <li key={s} className={`h-2 grow rounded-full transition-colors duration-500 ${i <= step ? "bg-forest" : "bg-sage"}`} />)}</ol>
          <Card size="lg"><CardContent>
            <Badge variant="waiting" className="mb-6 h-auto min-h-7 py-1 whitespace-normal">Design preview: please use made-up details</Badge>
            <form onSubmit={next}>
              <AnimatePresence mode="wait" initial={false}><motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.22 }} className="space-y-7">{body[step]}</motion.div></AnimatePresence>
              {error && <p role="alert" className="mt-6 rounded-leaf-xs bg-rust-soft px-4 py-3 font-medium text-[#8c3413]">{error}</p>}
              <div className="mt-8 flex justify-between gap-3">{step > 0 ? <Button type="button" variant="ghost" onClick={() => move(step - 1)}><ArrowLeft /> Back</Button> : <span />}<Button size="lg">{step === STEPS.length - 1 ? <>Send application <Send data-arrow /></> : <>Continue <ArrowRight data-arrow /></>}</Button></div>
            </form>
          </CardContent></Card>
          {invited && <p className="mt-4 flex items-center gap-2 text-muted-foreground"><Check className="size-5 text-forest" />We filled in what your invitation already says.</p>}
          <CardDescription className="mt-4">Already applied? <Link href="/become-a-reviewer/status" className="font-semibold text-forest underline underline-offset-4">Check your progress</Link></CardDescription>
        </>
      )}
    </div>
  );
}
