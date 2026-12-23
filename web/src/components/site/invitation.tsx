"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, MailOpen, MailX } from "lucide-react";
import { ApplyForm } from "@/components/site/apply-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { act, change, editPerson, LANGS, placeLabel, useCompany } from "@/lib/company";

export function Invitation() {
  const { people } = useCompany();
  const code = useSearchParams().get("code");
  const waiting = people.filter((p) => p.status === "Invited");
  const found = code ? waiting.find((p) => p.id === code) : waiting[0];
  // Accepting removes the invitation from the list, so keep a copy while the form is open.
  const [yes, setYes] = useState<typeof found>();
  const [joined, setJoined] = useState(false);
  if (yes) return <ApplyForm invited={yes} />;
  if (joined) return <Card size="lg" className="mx-auto max-w-3xl"><CardContent role="status"><h2 className="text-4xl font-bold text-forest-deep">Welcome to the team</h2><p className="mt-3 text-lg text-muted-foreground">You can now open the administrator dashboard. Preview only, so no account was made.</p><Button asChild size="lg" className="mt-7"><Link href="/admin">Open the dashboard <ArrowRight data-arrow /></Link></Button></CardContent></Card>;
  if (!found) return (
    <Card size="lg" className="mx-auto max-w-3xl"><CardContent><MailX className="size-14 text-forest" strokeWidth={1.6} aria-hidden /><h2 className="mt-5 text-4xl font-bold text-forest-deep">This invitation is no longer open</h2><p className="mt-3 text-lg text-muted-foreground">It may have been used, cancelled or replaced. You can still apply yourself.</p><Button asChild size="lg" className="mt-7"><Link href="/become-a-reviewer/apply">Apply as a reviewer <ArrowRight data-arrow /></Link></Button></CardContent></Card>
  );
  const admin = found.role === "Administrator";
  const rows = [["Your role", found.role], ["Where", placeLabel(found)], ...(admin ? [] : [["Crops", found.crops.join(", ")], ["Languages", found.langs.map((l) => LANGS[l]).join(", ")]])];
  return (
    <Card size="lg" className="mx-auto max-w-3xl"><CardContent>
      <Badge variant="quiet">Example invitation</Badge>
      <MailOpen className="mt-6 size-14 text-forest" strokeWidth={1.6} aria-hidden />
      <h2 className="mt-5 text-[clamp(2.2rem,4.6vw,3.4rem)] leading-none font-bold text-forest-deep">{found.name}, you’re invited</h2>
      <p className="mt-4 text-lg text-muted-foreground">{admin ? "PhylloVex would like you to help run the service." : "PhylloVex would like you to review farmers’ reports. You skip the application list, and still show your proof, take the photo test and do a trial."}</p>
      <dl className="mt-6 divide-y rounded-leaf-sm bg-mist px-5">{rows.map(([t, d]) => <div key={t} className="grid gap-x-4 py-3 sm:grid-cols-[9rem_1fr]"><dt className="text-muted-foreground">{t}</dt><dd className="font-medium">{d}</dd></div>)}</dl>
      <div className="mt-7 flex flex-wrap gap-3"><Button size="lg" onClick={() => { if (admin) { change(editPerson(found.id, { status: "Active", last: "Just now" })); setJoined(true); } else setYes(found); }}>Accept <ArrowRight data-arrow /></Button><Button size="lg" variant="outline" onClick={() => act("Invitation declined", (c) => ({ ...c, people: c.people.filter((p) => p.id !== found.id) }))}>No, thank you</Button></div>
    </CardContent></Card>
  );
}
