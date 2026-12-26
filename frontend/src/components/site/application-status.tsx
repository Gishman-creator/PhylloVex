"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Check, Clock3, MessageCircleQuestion, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, messageOf } from "@/lib/api";
import { placeLabel } from "@/lib/company";
import { NewPassword } from "./new-password";
import { useApplication, type MyApplication } from "./use-application";

const ORDER = ["check", "test", "trial", "approved"] as const;
const NAMES = ["We check your proof", "You take the photo test", "You do a trial", "You are approved"];
const HEADS = { check: "We’re checking your proof", test: "Your photo test", trial: "You’re on trial", approved: "You’re approved", declined: "Not this time" };

function now(a: MyApplication, trial: number) {
  if (a.stage === "check") return a.question && !a.reply ? "We need one more thing from you before we can continue." : "A person is looking at your proof. You don’t need to do anything.";
  if (a.stage === "test") return !a.tested ? "Your photo test is ready. It has five photos." : "Your test is finished. A person is looking at the result.";
  if (a.stage === "trial") return `An experienced reviewer has checked ${a.trial?.done ?? 0} of your first ${trial} decisions.`;
  if (a.stage === "approved") return "Welcome. You can now review reports for your crops and area.";
  return "We can’t approve this application.";
}

export function ApplicationStatus() {
    const router = useRouter();
  const ref = (useSearchParams().get("ref") ?? "").toUpperCase();
  const [text, setText] = useState("");
  const [reply, setReply] = useState("");
  const { a, error, setA } = useApplication(ref);
  const [wrong, setWrong] = useState("");
  const [leaving, setLeaving] = useState(false);
  const send = async (what: string, body?: unknown) => { setWrong(""); try { setA(await api<MyApplication>(`/applications/${ref}/${what}`, { method: "POST", body })); } catch (e) { setWrong(messageOf(e)); } };
  const at = a ? ORDER.indexOf(a.stage as (typeof ORDER)[number]) : -1;
  const open = (id: string) => router.push(`/become-a-reviewer/status?ref=${encodeURIComponent(id.trim().toUpperCase())}`);
  if (ref && !a && !error) return <p role="status" className="text-center text-lg text-muted-foreground">Looking for your application…</p>;
  if (!a) return (
    <div className="mx-auto max-w-3xl">
      <h2 className="text-[clamp(2.2rem,4.6vw,3.6rem)] leading-none font-bold text-forest-deep">How is my application going?</h2>
      <Card size="lg" className="mt-8"><CardContent>
        <form onSubmit={(e) => { e.preventDefault(); open(text); }}><Label htmlFor="s-ref">Your reference</Label><div className="mt-2 flex gap-2"><Input id="s-ref" required placeholder="PV-XXXX-XXXX-XXXX" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} /><Button><Search /> Find</Button></div></form>
        {ref && <p role="alert" className="mt-4 rounded-leaf-xs bg-rust-soft px-4 py-3 font-medium text-[#8c3413]">{error} Check that you typed all of it.</p>}
        <p className="mt-4 text-muted-foreground">You were given it when you applied. It starts with PV.</p>
      </CardContent></Card>
      <p className="mt-5">Not applied yet? <Link href="/become-a-reviewer/apply" className="font-semibold text-forest underline underline-offset-4">Start an application</Link></p>
    </div>
  );
  return (
    <div className="mx-auto grid max-w-5xl gap-3 lg:grid-cols-[1.3fr_1fr]">
      <Card size="lg"><CardContent>
        <p className="text-muted-foreground">{a.id}, {a.name}</p>
        <h2 className="mt-3 text-4xl leading-tight font-bold text-forest-deep">{HEADS[a.stage]}</h2>
        <p className="mt-2 text-lg text-muted-foreground" role="status">{now(a, a.trialSize)}</p>
        {a.stage === "declined" && <p className="mt-5 rounded-leaf-sm bg-mist p-4"><b className="block">The reason</b>{a.reason}</p>}
        {a.stage === "check" && a.question && (a.reply ? <p className="mt-5 rounded-leaf-sm bg-mist p-4"><b className="block">You answered</b>{a.reply}</p> : (
          <form className="mt-6 rounded-leaf-sm bg-amber-soft p-5" onSubmit={(e) => { e.preventDefault(); void send("reply", { reply }); }}><p className="flex gap-3 font-semibold"><MessageCircleQuestion className="shrink-0" aria-hidden />{a.question}</p><Label htmlFor="s-reply" className="mt-4">Your answer</Label><Textarea id="s-reply" required className="mt-2 bg-white" value={reply} onChange={(e) => setReply(e.target.value)} /><Button className="mt-3">Send answer</Button></form>
        ))}
        {a.needsPassword && <div className="mt-6 rounded-leaf-sm bg-mist p-5"><p className="text-xl font-bold text-forest-deep">Choose a password to start</p><p className="mt-1 mb-4 text-muted-foreground">You will sign in with the email you applied with.</p><NewPassword path={`/applications/${ref}/password`} /></div>}
        {wrong && <p role="alert" className="mt-4 rounded-leaf-xs bg-rust-soft px-4 py-3 font-medium text-[#8c3413]">{wrong}</p>}
        <div className="mt-7 flex flex-wrap gap-3">
          {a.stage === "test" && !a.tested && <Button asChild size="lg"><Link href={`/become-a-reviewer/test?ref=${ref}`}>Start the photo test <ArrowRight data-arrow /></Link></Button>}
          {(a.stage === "approved" || a.stage === "trial") && !a.needsPassword && <Button asChild size="lg"><Link href="/sign-in">Reviewer sign in <ArrowRight data-arrow /></Link></Button>}
          {(a.stage === "check" || a.stage === "test") && <Button variant={leaving ? "destructive" : "ghost"} onClick={() => (leaving ? void send("withdraw") : setLeaving(true))}>{leaving ? "Yes, withdraw it" : "Withdraw"}</Button>}
          <Button asChild variant="ghost"><Link href="/become-a-reviewer/status">Another reference</Link></Button>
        </div>
      </CardContent></Card>
      <Card variant="dark" size="lg"><CardContent>
        <CardTitle>{a.crops.join(", ").toLowerCase().replace(/^./, (x) => x.toUpperCase())}</CardTitle><CardDescription>{placeLabel(a)}</CardDescription>
        <ol className="mt-7 space-y-5">{NAMES.map((n, i) => { const done = i < at || a.stage === "approved"; const on = i === at && !done; return <li key={n} className="flex items-center gap-3.5"><span className={`grid size-10 shrink-0 place-items-center rounded-leaf-xs ${done ? "bg-sprout text-forest-deep" : on ? "bg-white text-forest-deep" : "bg-white/12 text-white/80"}`}>{done ? <Check className="size-5" strokeWidth={3} /> : on ? <Clock3 className="size-5" /> : a.stage === "declined" ? <X className="size-5" /> : i + 1}</span><span className={`leading-snug ${on ? "font-semibold" : ""}`}>{n}<span className="sr-only">{done ? " (done)" : on ? " (now)" : ""}</span></span></li>; })}</ol>
      </CardContent></Card>
    </div>
  );
}
