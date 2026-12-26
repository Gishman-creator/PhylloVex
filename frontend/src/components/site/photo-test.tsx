"use client";

import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, CircleCheck } from "lucide-react";
import { motion } from "@/components/motion";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { api, messageOf } from "@/lib/api";
import { useApplication } from "./use-application";
import { PROBLEMS } from "@/lib/problems";

type Question = { photo: string; blur?: boolean };
const ANSWERS = [...PROBLEMS.map((p) => [p.id, p.name]), ["ok", "The plant looks healthy"], ["cant", "I can’t tell from this photo"]];

export function PhotoTest() {
  const ref = useSearchParams().get("ref") ?? "";
  const { a, error: missing } = useApplication(ref);
  // The photos come without their answers, so nobody can look them up in the page.
  const [QUESTIONS, setQuestions] = useState<Question[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { api<Question[]>("/test").then(setQuestions, (e) => setError(messageOf(e))); }, []);
  const [given, setGiven] = useState<string[]>([]);
  const [pick, setPick] = useState("");
  const [started, setStarted] = useState(false);
  const n = given.length;
  const next = async () => {
    const all = [...given, pick];
    setError("");
    if (all.length === QUESTIONS.length && a) {
      try { await api(`/applications/${ref}/test`, { body: { answers: all } }); } catch (e) { return setError(messageOf(e)); }
    }
    setGiven(all); setPick("");
  };
  const finished = n > 0 && n === QUESTIONS.length;
  const problem = missing || error;
  if (ref && !a && !missing) return <p role="status" className="text-center text-lg text-muted-foreground">Opening your test…</p>;
  if (missing || (error && !QUESTIONS.length)) return <Card size="lg" className="mx-auto max-w-3xl"><CardContent role="alert"><h2 className="text-3xl font-bold text-forest-deep">We can’t open the test</h2><p className="mt-3 text-lg text-muted-foreground">{problem}</p></CardContent></Card>;
  if (finished || a?.tested) return (
    <Card size="lg" className="mx-auto max-w-3xl"><CardContent role="status"><CircleCheck className="size-14 text-forest" strokeWidth={1.6} aria-hidden /><h2 className="mt-5 text-4xl font-bold text-forest-deep">Test finished</h2><p className="mt-3 text-lg text-muted-foreground">Thank you. A person will look at your answers and tell you what happens next. We don’t show the right answers, so the test stays fair for others.</p><Button asChild size="lg" className="mt-7"><Link href={a ? `/become-a-reviewer/status?ref=${ref}` : "/become-a-reviewer"}>{a ? "Back to my application" : "About becoming a reviewer"} <ArrowRight data-arrow /></Link></Button></CardContent></Card>
  );
  if (!started || (a && a.stage !== "test")) {
    const closed = a && a.stage !== "test";
    return (
      <Card size="lg" className="mx-auto max-w-3xl"><CardContent><Badge variant="quiet">{a ? `${a.id}, ${a.name}` : "Practice"}</Badge><h2 className="mt-4 text-[clamp(2.2rem,4.6vw,3.4rem)] leading-none font-bold text-forest-deep">What do you see?</h2><p className="mt-4 text-lg text-muted-foreground">{closed ? "The test opens after your proof has been checked." : "You will see five crop photos. Choose the answer that fits best. There is no time limit, and you can’t go back."}</p>{closed ? <Button asChild className="mt-7"><Link href={`/become-a-reviewer/status?ref=${ref}`}>Back to my application</Link></Button> : <Button size="lg" className="mt-7" onClick={() => setStarted(true)} disabled={!QUESTIONS.length}>Start <ArrowRight data-arrow /></Button>}</CardContent></Card>
    );
  }
  const q = QUESTIONS[n];
  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-lg font-semibold text-forest" role="status">Photo {n + 1} of {QUESTIONS.length}</p>
      <div className="mt-3 mb-4 flex gap-1.5" aria-hidden>{QUESTIONS.map((x, i) => <span key={x.photo} className={`h-2 grow rounded-full ${i <= n ? "bg-forest" : "bg-sage"}`} />)}</div>
      <AnimatePresence mode="wait" initial={false}><motion.div key={n} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.22 }}>
        <Card className="grid gap-0 py-0 md:grid-cols-[1.2fr_1fr]">
          <figure className="relative min-h-80 md:min-h-[34rem]"><Photo name={q.photo} decorative sizes="(min-width: 768px) 55vw, 100vw" className="absolute! inset-0" imgClassName={q.blur ? "scale-110 blur-[14px]" : ""} /><figcaption className="sr-only">Test photo {n + 1}</figcaption></figure>
          <CardContent className="flex flex-col p-6 sm:p-8"><h2 className="text-3xl font-bold text-forest-deep">What is this?</h2>
            <ToggleGroup type="single" value={pick} onValueChange={setPick} orientation="vertical" aria-label="Your answer" className="mt-5 w-full flex-col items-stretch">{ANSWERS.map(([v, l]) => <ToggleGroupItem key={v} value={v} className="h-auto min-h-12 w-full justify-start rounded-leaf-xs border border-input bg-white px-4 py-2 text-left font-medium whitespace-normal data-[state=on]:border-forest data-[state=on]:bg-sprout data-[state=on]:text-forest-deep">{l}</ToggleGroupItem>)}</ToggleGroup>
            <Button size="lg" className="mt-6" disabled={!pick} onClick={() => void next()}>{n === QUESTIONS.length - 1 ? "Finish" : "Next photo"} <ArrowRight data-arrow /></Button>{error && <p role="alert" className="mt-3 font-medium text-[#8c3413]">{error}</p>}
          </CardContent>
        </Card>
      </motion.div></AnimatePresence>
    </div>
  );
}
