"use client";

import { AnimatePresence } from "motion/react";
import { Check, CircleCheck, X } from "lucide-react";
import { motion } from "@/components/motion";
import { Photo } from "@/components/photo";
import { ProblemInfo } from "@/components/dash/info-tag";
import { KindBadge } from "@/components/dash/kind";
import { useReviewer } from "@/components/dash/reviewer-state";
import { DashTitle } from "@/components/dash/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { act } from "@/lib/company";
import { problem } from "@/lib/problems";
import { useSettings } from "@/lib/settings";

export default function Page() {
  const { me, secondChecks } = useReviewer();
  const { trialSize } = useSettings("admin");
  if (me.role !== "Lead reviewer") return <><DashTitle title="Second checks">Only lead reviewers check trial decisions.</DashTitle><Card variant="sage"><CardContent>Ask an administrator if you should be a lead reviewer.</CardContent></Card></>;
  const left = secondChecks.filter((s) => s.agreed === undefined);
  const done = secondChecks.filter((s) => s.agreed !== undefined);
  return (
    <>
      <DashTitle title="Second checks">People on trial made these decisions. Nothing happens until you agree.</DashTitle>
      <ul className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3"><AnimatePresence initial={false} mode="popLayout">
        {left.map((s) => { const p = s.said ? problem(s.said) : null; return (
          <motion.li layout key={s.id} exit={{ opacity: 0, scale: 0.95 }}><Card className="h-full gap-0 pt-0">
            <Photo name={s.photo} sizes="(min-width: 1024px) 40vw, 100vw" className="h-64" />
            <CardContent className="flex grow flex-col pt-6">
              <p className="flex flex-wrap justify-between gap-2 text-muted-foreground"><span>{s.crop} in {s.place}</span><span>{s.when}</span></p>
              <CardTitle className="mt-3"><h2>{s.by} says: {p ? p.name.toLowerCase() : "can’t tell"}</h2></CardTitle>
              {s.why && <CardDescription className="mt-1.5">“{s.why}”</CardDescription>}
              {p && <div className="mt-4 flex flex-wrap items-center gap-2"><KindBadge id={p.id} className="h-8" /><ProblemInfo id={p.id} /></div>}
              {<p className="mt-4 text-[0.95rem] text-muted-foreground">Trial so far: {s.done} of {trialSize} checked.</p>}
              <div className="mt-auto grid grid-cols-2 gap-2.5 pt-6"><Button onClick={() => void act("You agreed", `/second-checks/${s.id}`, { agree: true }, { description: p ? "The decision now counts." : "The report stays open for someone else to look at." })}><Check /> Agree</Button><Button variant="outline" onClick={() => void act("You disagreed", `/second-checks/${s.id}`, { agree: false }, { description: "The report stays open to be reviewed again." })}><X /> Disagree</Button></div>
            </CardContent>
          </Card></motion.li>
        ); })}
      </AnimatePresence></ul>
      {!left.length && <Card variant="sage" size="lg"><CardContent><CircleCheck className="size-10" strokeWidth={1.75} aria-hidden /><CardTitle className="mt-4"><h2>All checked</h2></CardTitle><p className="mt-1">New trial decisions will appear here.</p></CardContent></Card>}
      {done.length > 0 && <><h2 className="mt-10 mb-4 text-2xl font-bold">Already checked</h2><ul className="space-y-2">{done.map((s) => <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-leaf-sm bg-white px-5 py-4"><span>{s.said ? problem(s.said).name : "Can’t tell"}, by {s.by}</span><Badge variant={s.agreed ? "good" : "quiet"}>{s.agreed ? <Check strokeWidth={3} /> : <X strokeWidth={3} />}{s.agreed ? "You agreed" : "You disagreed"}</Badge></li>)}</ul></>}
    </>
  );
}
