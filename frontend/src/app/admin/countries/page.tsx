"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Check, Clock3, FlaskConical, Globe2, Hourglass, MapPinPlus, PauseCircle, Pencil, Plus, UserRoundX, UsersRound } from "lucide-react";
import { Choices, plain } from "@/components/company/choices";
import { CountryPick } from "@/components/company/country-pick";
import { PlacePick, placeWord } from "@/components/company/place-pick";
import { WorldMap } from "@/components/company/world-map";
import { DashTitle } from "@/components/dash/shell";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { act, activeReviewers, cover, CROPS, LANGS, READY, save as keep, useCompany, type Country } from "@/lib/company";
import { countryName } from "@/lib/places";
import { useSettings } from "@/lib/settings";

const COVER = { ok: ["good", Check, "Covered"], trial: ["secondary", FlaskConical, "Only someone on trial"], away: ["waiting", Clock3, "Reviewer away"], none: ["confirmed", UserRoundX, "No reviewer"] } as const;

function LevelsDialog({ c }: { c: Country }) {
  const [open, setOpen] = useState(false);
  const [l, setL] = useState(c.levels);
  const save = async (e: FormEvent) => { e.preventDefault(); if (await act("Names updated", `/admin/countries/${c.code}`, { levels: l.map((x) => x.trim()) }, { method: "PATCH" })) setOpen(false); };
  return (
    <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="secondary" size="sm"><Pencil /> Change the names</Button></DialogTrigger>
      <DialogContent><form onSubmit={save} className="grid gap-5"><DialogHeader><DialogTitle>How {countryName(c.code)} is divided</DialogTitle><DialogDescription>Farmers see these words when they choose where they live.</DialogDescription></DialogHeader>{l.map((x, i) => <Field key={i}><FieldLabel htmlFor={`l${i}`}>{["Largest", "Middle", "Smallest"][i]}</FieldLabel><Input id={`l${i}`} required pattern=".*\S.*" value={x} onChange={(e) => setL(l.map((y, n) => (n === i ? e.target.value : y)))} /></Field>)}<DialogFooter><Button>Save names</Button></DialogFooter></form></DialogContent>
    </Dialog>
  );
}

function AddPlace({ c }: { c: Country }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const word = placeWord(c.code).toLowerCase();
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return setError(`Choose a ${word}.`);
    if (c.places.some((p) => p.name.toLowerCase() === n.toLowerCase())) return setError(`${n} is already on the list.`);
    if (await act(`${n} added`, `/admin/countries/${c.code}/places`, { name: n }, { description: "It has no reviewer yet." })) { setOpen(false); setName(""); }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline"><MapPinPlus /> Add a {word}</Button></DialogTrigger>
      <DialogContent><form onSubmit={save} className="grid gap-5"><DialogHeader><DialogTitle>Add a {word} in {countryName(c.code)}</DialogTitle><DialogDescription>New places also appear by themselves when you invite or approve a reviewer there.</DialogDescription></DialogHeader><Field><FieldLabel htmlFor="new-place">{placeWord(c.code)}</FieldLabel><PlacePick id="new-place" country={c.code} value={name} onChange={(v) => { setName(v); setError(""); }} skip={c.places.map((p) => p.name)} /></Field>{error && <p role="alert" className="font-medium text-[#8c3413]">{error}</p>}<DialogFooter><Button>Add</Button></DialogFooter></form></DialogContent>
    </Dialog>
  );
}

function Detail({ c }: { c: Country }) {
  const all = useCompany();
  const { minReviewers } = useSettings("admin");
  const name = countryName(c.code);
  const n = activeReviewers(all, c.code);
  const enough = n >= minReviewers;
  const done = c.ready.length + (enough ? 1 : 0);
  const total = READY.length + 1;
  const open = c.status === "open";
  return (
    <div className="space-y-3">
      <Card size="lg" variant={open ? "dark" : "default"}><CardContent className="flex flex-wrap items-end justify-between gap-6">
        <div><Badge variant={open ? "sprout" : "waiting"}>{open ? <Check strokeWidth={3} /> : <Hourglass />}{open ? "Open" : "Getting ready"}</Badge><CardTitle className="mt-4 text-4xl"><h2>{name}</h2></CardTitle><CardDescription className="mt-1">{n} active {n === 1 ? "reviewer" : "reviewers"}, {c.places.length} {c.places.length === 1 ? "place" : "places"}{open ? "" : `, ${c.waitlist} on the waiting list`}</CardDescription></div>
        <AlertDialog><AlertDialogTrigger asChild><Button size="lg" variant={open ? "glass" : "default"} disabled={!open && done < total}>{open ? <PauseCircle /> : <Globe2 />} {open ? "Pause this country" : `Open ${name}`}</Button></AlertDialogTrigger>
          <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{open ? `Pause ${name}?` : `Open ${name} to farmers?`}</AlertDialogTitle><AlertDialogDescription>{open ? "New farmers can’t join while it is paused. Reviewers can finish the reports they already have." : `Farmers there could join. ${c.waitlist} people are on the waiting list. Messages aren’t sent yet, so tell them yourself.`}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Not now</AlertDialogCancel><AlertDialogAction onClick={() => void act(open ? `${name} is paused` : `${name} is open`, `/admin/countries/${c.code}`, { status: open ? "preparing" : "open" }, { method: "PATCH" })}>{open ? "Pause" : "Open it"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
        </AlertDialog>
      </CardContent></Card>

      <Card size="lg"><CardContent>
        <div className="flex items-center justify-between gap-3"><CardTitle><h3>Ready for farmers?</h3></CardTitle><span className="font-semibold tabular-nums">{done} of {total}</span></div>
        <Progress value={(done / total) * 100} aria-label={`${done} of ${total} done`} className="mt-3" />
        <ul className="mt-3 divide-y">{READY.map(([id, t, d]) => <li key={id}><label className="flex cursor-pointer items-center justify-between gap-5 py-4"><span className="leading-snug"><span className="block font-semibold">{t}</span><span className="text-[0.95rem] text-muted-foreground">{d}</span></span><Switch checked={c.ready.includes(id)} disabled={open} onCheckedChange={(on) => void keep(`/admin/countries/${c.code}`, { ready: on ? [...c.ready, id] : c.ready.filter((x) => x !== id) }, "PATCH")} aria-label={t} /></label></li>)}
          <li className="flex flex-wrap items-center justify-between gap-4 py-4"><span className="leading-snug"><span className="block font-semibold">Enough reviewers</span><span className="text-[0.95rem] text-muted-foreground">{n} of {minReviewers} active. This one counts itself.</span></span>{enough ? <Badge variant="good"><Check strokeWidth={3} />Done</Badge> : <Button asChild variant="secondary" size="sm"><Link href="/admin/people">Invite a reviewer</Link></Button>}</li></ul>
        {open && <p className="text-[0.95rem] text-muted-foreground">Pause the country before changing these.</p>}
      </CardContent></Card>

      <Card size="lg"><CardContent>
        <div className="flex flex-wrap items-center justify-between gap-3"><div><CardTitle><h3>Places</h3></CardTitle><CardDescription>{c.levels.join(", then ")}</CardDescription></div><div className="flex flex-wrap gap-2"><LevelsDialog c={c} /><AddPlace c={c} /></div></div>
        <ul className="mt-4 divide-y">{c.places.map((p) => { const s = cover(all, c.code, p.name); const [v, Icon, text] = COVER[s.state]; return (
          <li key={p.name} className="grid items-center gap-x-6 gap-y-2 py-4 sm:grid-cols-[1fr_1.4fr_auto]"><span className="leading-snug"><b className="block text-lg">{p.name}</b>{c.status === "open" && <span className="text-[0.95rem] text-muted-foreground">{p.farmers} farmers, {p.waiting} waiting</span>}</span><span className="flex items-start gap-2 text-muted-foreground"><UsersRound className="mt-0.5 size-5 shrink-0" aria-hidden />{s.here.length ? s.here.map((x) => x.name).join(", ") : c.status === "open" ? "Reports go to the company team" : "Nobody yet"}</span><Badge variant={v}><Icon aria-hidden />{text}</Badge></li>
        ); })}{!c.places.length && <li className="py-4 text-muted-foreground">No places yet. Add the first one, or invite a reviewer there.</li>}</ul>
      </CardContent></Card>

      <Card size="lg"><CardContent className="grid gap-7 lg:grid-cols-2">
        <div><CardTitle><h3>Ask for reviewers</h3></CardTitle><CardDescription className="mt-1 mb-4">The website shows these crops under “Where help is wanted”.</CardDescription><Choices label="Crops that need reviewers" value={c.needs} onChange={(needs) => void keep(`/admin/countries/${c.code}`, { needs }, "PATCH")} options={plain(CROPS)} /></div>
        <div><CardTitle><h3>Languages</h3></CardTitle><CardDescription className="mt-1 mb-4">Farmers here can choose from these.</CardDescription><Choices label="Languages for farmers" value={c.langs} onChange={(langs) => langs.length && void keep(`/admin/countries/${c.code}`, { langs }, "PATCH")} options={Object.entries(LANGS).map(([value, label]) => ({ value, label }))} /></div>
      </CardContent></Card>
    </div>
  );
}

export default function Page() {
  const all = useCompany();
  const [code, setCode] = useState("RW");
  const [add, setAdd] = useState("");
  const c = all.countries.find((x) => x.code === code) ?? all.countries[0];
  const codes = all.countries.map((x) => x.code);
  const start = (next: string) => { setAdd(""); void act(`${countryName(next)} added`, "/admin/countries", { code: next }, { description: "It stays closed until everything is ready." }).then((ok) => ok && setCode(next)); };
  return (
    <>
      <DashTitle title="Countries">Open one country at a time, when its reviewers and advice are ready.</DashTitle>
      <Card size="lg" className="mb-3"><CardContent className="grid items-center gap-8 xl:grid-cols-[1.8fr_1fr]">
        <WorldMap looks={Object.fromEntries(all.countries.map((x) => [x.code, x.status]))} selected={c.code} onSelect={(x) => (codes.includes(x) ? setCode(x) : setAdd(x))} />
        <div>
          <ul className="space-y-2" aria-label="Countries">{all.countries.map((x) => <li key={x.code}><button type="button" onClick={() => setCode(x.code)} aria-current={x.code === c.code ? "true" : undefined} className={`flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-leaf-sm px-4 text-left font-semibold transition-colors ${x.code === c.code ? "bg-forest-deep text-white" : "bg-mist hover:bg-sage"}`}>{countryName(x.code)}<span className="text-[0.95rem] font-medium opacity-85">{x.status === "open" ? "Open" : "Getting ready"}</span></button></li>)}</ul>
          <Label htmlFor="add-country" className="mt-6">Prepare another country</Label>
          <div className="mt-2 grid grid-cols-[1fr_auto] gap-2"><CountryPick id="add-country" value={add} onChange={setAdd} skip={codes} /><Button disabled={!add} onClick={() => start(add)}><Plus /> Add</Button></div>
        </div>
      </CardContent></Card>
      <Detail key={c.code} c={c} />
    </>
  );
}
