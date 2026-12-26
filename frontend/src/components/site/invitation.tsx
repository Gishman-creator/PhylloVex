"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, MailOpen, MailX } from "lucide-react";
import { ApplyForm, type Invited } from "@/components/site/apply-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api, messageOf } from "@/lib/api";
import { LANGS, placeLabel } from "@/lib/company";
import { NewPassword } from "./new-password";

export function Invitation() {
  const code = useSearchParams().get("code") ?? "";
  const [found, setFound] = useState<(Invited & { role: string }) | null>();
  const [step, setStep] = useState<"read" | "apply" | "password">("read");
  const [error, setError] = useState("");
  useEffect(() => { api<Invited & { role: string }>(`/invitations/${encodeURIComponent(code || "none")}`).then((x) => setFound({ ...x, code }), (e) => { setFound(null); if (e.status !== 404) setError(messageOf(e)); }); }, [code]);
  const decline = async () => { try { await api(`/invitations/${code}/decline`, { method: "POST" }); setFound(null); } catch (e) { setError(messageOf(e)); } };
  if (found && step === "apply") return <ApplyForm invited={found} />;
  if (found && step === "password") return <Card size="lg" className="mx-auto max-w-3xl"><CardContent><h2 className="text-4xl font-bold text-forest-deep">Choose your password</h2><p className="mt-3 mb-6 text-lg text-muted-foreground">You will sign in with {found.email}.</p><NewPassword path={`/invitations/${code}/join`} /></CardContent></Card>;
  if (found === undefined) return <p role="status" className="text-center text-lg text-muted-foreground">Opening your invitation…</p>;
  if (error && !found) return <Card size="lg" className="mx-auto max-w-3xl"><CardContent role="alert">{error}</CardContent></Card>;
  if (!found) return (
    <Card size="lg" className="mx-auto max-w-3xl"><CardContent><MailX className="size-14 text-forest" strokeWidth={1.6} aria-hidden /><h2 className="mt-5 text-4xl font-bold text-forest-deep">This invitation is no longer open</h2><p className="mt-3 text-lg text-muted-foreground">It may have been used, cancelled or replaced. You can still apply yourself.</p><Button asChild size="lg" className="mt-7"><Link href="/become-a-reviewer/apply">Apply as a reviewer <ArrowRight data-arrow /></Link></Button></CardContent></Card>
  );
  const admin = found.role === "Administrator";
  const rows = [["Your role", found.role], ["Where", placeLabel(found)], ...(admin ? [] : [["Crops", found.crops.join(", ")], ["Languages", found.langs.map((l) => LANGS[l]).join(", ")]])];
  return (
    <Card size="lg" className="mx-auto max-w-3xl"><CardContent>
      <MailOpen className="size-14 text-forest" strokeWidth={1.6} aria-hidden />
      <h2 className="mt-5 text-[clamp(2.2rem,4.6vw,3.4rem)] leading-none font-bold text-forest-deep">{found.name}, you’re invited</h2>
      <p className="mt-4 text-lg text-muted-foreground">{admin ? "PhylloVex would like you to help run the service." : "PhylloVex would like you to review farmers’ reports. You skip the application list, and still show your proof, take the photo test and do a trial."}</p>
      <dl className="mt-6 divide-y rounded-leaf-sm bg-mist px-5">{rows.map(([t, d]) => <div key={t} className="grid gap-x-4 py-3 sm:grid-cols-[9rem_1fr]"><dt className="text-muted-foreground">{t}</dt><dd className="font-medium">{d}</dd></div>)}</dl>
      <div className="mt-7 flex flex-wrap gap-3"><Button size="lg" onClick={() => setStep(admin ? "password" : "apply")}>Accept <ArrowRight data-arrow /></Button><Button size="lg" variant="outline" onClick={() => void decline()}>No, thank you</Button></div>
      {error && <p role="alert" className="mt-4 font-medium text-[#8c3413]">{error}</p>}
    </CardContent></Card>
  );
}
