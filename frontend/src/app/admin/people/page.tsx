"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { api, messageOf } from "@/lib/api";
import { Check, Clock3, Copy, FlaskConical, Mail, MoreHorizontal, Pause, Search, UserPlus } from "lucide-react";
import { Choices, plain } from "@/components/company/choices";
import { CountryPick } from "@/components/company/country-pick";
import { PlacePick, placeWord } from "@/components/company/place-pick";
import { DashTitle } from "@/components/dash/shell";
import { Pick } from "@/components/pick";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { act, CROPS, LANGS, needsAdmin, placeLabel, useCompany, type Person, type PersonRole } from "@/lib/company";
import { countryName, REGIONS } from "@/lib/places";
import { useSettings } from "@/lib/settings";

const STATUS = { Active: ["good", Check], Trial: ["secondary", FlaskConical], Away: ["waiting", Clock3], Invited: ["quiet", Mail], Paused: ["confirmed", Pause] } as const;
const initials = (n: string) => n.split(/\s+/).slice(-2).map((w) => w[0]).join("").toUpperCase();
const ROLE_HELP: Record<PersonRole, string> = { Reviewer: "Decides about reports for their crops and places.", "Lead reviewer": "Also checks the decisions of people on trial.", Administrator: "Works for the company and controls everything. Invite only people you employ." };
const NEW = { name: "", email: "", role: "Reviewer" as PersonRole, country: "RW", places: [] as string[], crops: [] as string[], langs: ["en"] };

/** One window for inviting someone and for changing what a reviewer covers. */
function PersonDialog({ person, open, onClose }: { person?: Person; open: boolean; onClose: () => void }) {
  const c = useCompany();
  const [p, setP] = useState(person ?? NEW);
  const [error, setError] = useState("");
  const set = (x: Partial<Person>) => { setP((o) => ({ ...o, ...x })); setError(""); };
  const admin = p.role === "Administrator";
  const known = c.countries.find((x) => x.code === p.country)?.places.map((x) => x.name) ?? [];
  const [extra, setExtra] = useState("");
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const places = extra.trim() ? [...new Set([...p.places, extra.trim()])] : p.places;
    if (!admin && (!places.length || !p.crops.length || !p.langs.length)) return setError(!places.length ? "Choose at least one place." : !p.crops.length ? "Choose at least one crop." : "Choose at least one language.");
    const name = p.name.trim();
    const full = admin ? { ...p, name, country: "", places: [], crops: [] } : { ...p, name, places };
    const done = person
      ? await act(`${name} updated`, `/admin/people/${person.id}`, { role: full.role, country: full.country, places: full.places, crops: full.crops, langs: full.langs }, { method: "PATCH" })
      : await act(`${name} added as invited`, "/admin/people", { ...full, email: full.email?.trim() }, { description: "Open the menu beside their name to copy their invitation link." });
    if (done) onClose();
  };
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-2xl"><form onSubmit={save} className="grid gap-5">
        <DialogHeader><DialogTitle>{person ? `What ${person.name} covers` : "Invite someone"}</DialogTitle><DialogDescription>{person ? "New reports follow these choices." : "Invited reviewers still show their proof, take the photo test and do a trial."}</DialogDescription></DialogHeader>
        {!person && <div className="grid gap-5 sm:grid-cols-2"><Field><FieldLabel htmlFor="p-name">Name</FieldLabel><Input id="p-name" required pattern=".*\S.*" value={p.name} onChange={(e) => set({ name: e.target.value })} /></Field><Field><FieldLabel htmlFor="p-email">Email</FieldLabel><Input id="p-email" type="email" required value={p.email ?? ""} onChange={(e) => set({ email: e.target.value })} /></Field></div>}
        <Field><FieldLabel htmlFor="p-role">Role</FieldLabel><Pick id="p-role" value={p.role} onChange={(role) => set({ role: role as PersonRole })} options={(Object.keys(ROLE_HELP) as PersonRole[]).filter((r) => !person || r !== "Administrator").map((r) => ({ value: r, label: r }))} /><p className="text-[0.95rem] text-muted-foreground">{ROLE_HELP[p.role]}</p></Field>
        {!admin && <>
          <Field><FieldLabel htmlFor="p-country">Country</FieldLabel><CountryPick id="p-country" value={p.country} onChange={(country) => { set({ country, places: [] }); setExtra(""); }} first={c.countries.map((x) => x.code)} /></Field>
          <Field><FieldLabel>{placeWord(p.country)}</FieldLabel>{known.length > 0 && <Choices label="Places" value={p.places} onChange={(places) => set({ places })} options={plain([...new Set([...known, ...p.places])])} />}<Label htmlFor="p-extra" className="font-normal text-muted-foreground">{known.length ? "Or add a new one" : "Add the first one"}</Label><PlacePickOptional id="p-extra" country={p.country} value={extra} onChange={(v) => { setExtra(v); setError(""); }} skip={known} /></Field>
          <Field><FieldLabel>Crops</FieldLabel><Choices label="Crops" value={p.crops} onChange={(crops) => set({ crops })} options={plain(CROPS)} /></Field>
          <Field><FieldLabel>Languages</FieldLabel><Choices label="Languages" value={p.langs} onChange={(langs) => set({ langs })} options={Object.entries(LANGS).map(([value, label]) => ({ value, label }))} /></Field>
        </>}
        {error && <p role="alert" className="rounded-leaf-xs bg-rust-soft px-4 py-3 font-medium text-[#8c3413]">{error}</p>}
        <DialogFooter><Button type="submit">{person ? "Save changes" : "Add invitation"}</Button></DialogFooter>
      </form></DialogContent>
    </Dialog>
  );
}
function PlacePickOptional(props: { id: string; country: string; value: string; onChange: (v: string) => void; skip: string[] }) {
  return REGIONS[props.country] ? <PlacePick key={props.country} {...props} /> : <Input id={props.id} value={props.value} onChange={(e) => props.onChange(e.target.value)} placeholder="Type the name" />;
}

export default function Page() {
  const c = useCompany();
  const { trialSize } = useSettings("admin");
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("all");
  const [edit, setEdit] = useState<{ n: number; person?: Person; open: boolean }>({ n: 0, open: false });
  const [remove, setRemove] = useState<Person | null>(null);
  const shown = c.people.filter((p) => (country === "all" || p.country === country) && `${p.name} ${placeLabel(p)} ${p.role} ${p.crops.join(" ")} ${p.status}`.toLowerCase().includes(q.trim().toLowerCase()));
  const todo = c.applications.filter((a) => needsAdmin(a, trialSize)).length;
  const openFor = (person?: Person) => setEdit((e) => ({ n: e.n + 1, person, open: true }));
  const status = (p: Person, s: Person["status"]) => void act(`${p.name} is now ${s.toLowerCase()}`, `/admin/people/${p.id}`, { status: s }, { method: "PATCH" });
  const drop = (p: Person) => void act(p.status === "Invited" ? `Invitation to ${p.name} cancelled` : `${p.name} removed`, `/admin/people/${p.id}`, undefined, { method: "DELETE" });
  /** There is no email service yet, so the administrator sends the link themselves. */
  const [link, setLink] = useState<{ p: Person; url: string } | null>(null);
  const makeLink = async (p: Person) => { try { const { path } = await api<{ path: string }>(`/admin/people/${p.id}/link`, { method: "POST" }); setLink({ p, url: location.origin + path }); } catch (e) { toast.error(messageOf(e)); } };

  const menu = (p: Person) => (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Actions for ${p.name}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {p.status === "Invited" && <><DropdownMenuItem onSelect={() => void makeLink(p)}>Get their invitation link</DropdownMenuItem></>}
        {p.role !== "Administrator" && p.status !== "Invited" && <DropdownMenuItem onSelect={() => openFor(p)}>Change what they cover</DropdownMenuItem>}
        {p.status === "Active" && p.role !== "Administrator" && <DropdownMenuItem onSelect={() => status(p, "Away")}>Mark as away</DropdownMenuItem>}
        {(p.status === "Away" || p.status === "Paused") && <DropdownMenuItem onSelect={() => status(p, "Active")}>Mark as active</DropdownMenuItem>}
        {(p.status === "Active" || p.status === "Away") && p.role !== "Administrator" && <DropdownMenuItem onSelect={() => status(p, "Paused")}>Pause their access</DropdownMenuItem>}
        {p.status === "Trial" && <DropdownMenuItem asChild><Link href="/admin/applications">See their trial</Link></DropdownMenuItem>}
        {p.status !== "Invited" && p.status !== "Paused" && p.id !== c.me.id && <DropdownMenuItem onSelect={() => void makeLink(p)}>Get a new password link</DropdownMenuItem>}
        {p.id === c.me.id ? <DropdownMenuItem disabled>This is you</DropdownMenuItem> : <><DropdownMenuSeparator /><DropdownMenuItem variant="destructive" onSelect={() => (p.status === "Invited" ? drop(p) : setRemove(p))}>{p.status === "Invited" ? "Cancel invitation" : "Remove"}</DropdownMenuItem></>}
      </DropdownMenuContent>
    </DropdownMenu>
  );
  const badge = (p: Person) => { const [v, Icon] = STATUS[p.status]; return <Badge variant={v}><Icon aria-hidden />{p.status === "Trial" ? "On trial" : p.status}</Badge>; };
  const face = (p: Person) => <Avatar className="size-11 rounded-leaf-xs after:rounded-leaf-xs"><AvatarFallback className="rounded-leaf-xs bg-secondary font-semibold text-forest">{initials(p.name)}</AvatarFallback></Avatar>;
  const codes = [...new Set(c.people.map((p) => p.country).filter(Boolean))];
  return (
    <>
      <DashTitle title="People" action={<Button onClick={() => openFor()}><UserPlus /> Invite someone</Button>}>Reviewers and company staff who can sign in.</DashTitle>
      <PersonDialog key={edit.n} person={edit.person} open={edit.open} onClose={() => setEdit((e) => ({ ...e, open: false }))} />
      <Dialog open={!!link} onOpenChange={(o) => !o && setLink(null)}><DialogContent><DialogHeader><DialogTitle>{link?.p.status === "Invited" ? `Invitation for ${link.p.name}` : `New password link for ${link?.p.name}`}</DialogTitle><DialogDescription>{link?.p.status === "Invited" ? "Send this link to them yourself. It works for 14 days, and replaces any older one." : "Send this link to them yourself. It works once, for one day."}</DialogDescription></DialogHeader><div><Label htmlFor="link">Link</Label><Input id="link" readOnly value={link?.url ?? ""} onFocus={(e) => e.target.select()} className="mt-2" /></div><DialogFooter><Button onClick={() => { void navigator.clipboard.writeText(link!.url).then(() => toast.success("Link copied"), () => toast.error("Please copy the link by hand.")); }}><Copy /> Copy link</Button></DialogFooter></DialogContent></Dialog>
      <AlertDialog open={!!remove} onOpenChange={(o) => !o && setRemove(null)}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Remove {remove?.name}?</AlertDialogTitle><AlertDialogDescription>They can no longer see or decide about reports. If they only need a break, pause their access instead.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Keep them</AlertDialogCancel><AlertDialogAction onClick={() => remove && drop(remove)}>Remove</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
      {todo > 0 && <Card variant="sprout" className="mb-3"><CardContent className="flex flex-wrap items-center justify-between gap-4"><div><CardTitle className="text-xl"><h2>{todo} {todo === 1 ? "application needs" : "applications need"} you</h2></CardTitle><CardDescription>People asking to become reviewers.</CardDescription></div><Button asChild><Link href="/admin/applications">Open applications</Link></Button></CardContent></Card>}
      <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_14rem] lg:max-w-2xl"><div className="relative"><Label htmlFor="find" className="sr-only">Find a person</Label><Search aria-hidden className="absolute top-3.5 left-4 size-5 text-muted-foreground" /><Input id="find" type="search" placeholder="Find a name, place or crop" value={q} onChange={(e) => setQ(e.target.value)} className="pl-12" /></div><Pick label="Country" value={country} onChange={setCountry} options={[{ value: "all", label: "All countries" }, ...codes.map((x) => ({ value: x, label: countryName(x) }))]} /></div>
      <Card className="hidden py-2 lg:flex"><Table>
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Where</TableHead><TableHead>Crops</TableHead><TableHead>Last active</TableHead><TableHead>Status</TableHead><TableHead><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
        <TableBody>{shown.map((p) => <TableRow key={p.id}><TableCell><span className="flex items-center gap-3.5">{face(p)}<span className="leading-snug"><b className="block font-semibold">{p.name}</b><span className="text-[0.95rem] text-muted-foreground">{p.role}</span></span></span></TableCell><TableCell className="whitespace-normal">{placeLabel(p)}</TableCell><TableCell className="whitespace-normal">{p.crops.length === CROPS.length ? "All crops" : p.crops.join(", ") || "Not needed"}</TableCell><TableCell className="text-muted-foreground">{p.last}</TableCell><TableCell>{badge(p)}</TableCell><TableCell className="text-right">{menu(p)}</TableCell></TableRow>)}</TableBody>
      </Table></Card>
      <ul className="space-y-2 lg:hidden">{shown.map((p) => <li key={p.id}><Card className="gap-3 py-4"><div className="flex items-center gap-3 px-4">{face(p)}<div className="min-w-0 grow"><p className="leading-snug font-semibold">{p.name}</p><p className="text-[0.95rem] text-muted-foreground">{p.role}. {placeLabel(p)}</p></div>{menu(p)}</div><p className="flex items-center justify-between gap-3 px-4 text-[0.95rem] text-muted-foreground"><span>{p.crops.length === CROPS.length ? "All crops" : p.crops.join(", ") || "Company staff"}</span>{badge(p)}</p></Card></li>)}</ul>
      {!shown.length && <Card variant="sage" className="px-6">Nobody matches your search.</Card>}
    </>
  );
}
