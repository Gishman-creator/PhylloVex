"use client";

import { CountUp } from "@/components/motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CHECK_INS, regionOf } from "@/lib/sample-data";
import { Bars } from "./bars";
import { ProblemInfo } from "./info-tag";
import { KindBadge } from "./kind";
import { useReviewer } from "./reviewer-state";

export function Answers() {
  const { place } = useReviewer();
  const list = CHECK_INS.filter((c) => regionOf(c) === place);
  if (!list.length) return <Card variant="sage"><CardContent>No warnings have been followed up in {place} yet.</CardContent></Card>;
  return (
      <div className="grid gap-3 lg:grid-cols-2">
        {list.map((c) => {
          const n = c.yes + c.same + c.worse;
          return (
            <Card key={c.id} size="lg">
              <CardHeader><CardTitle><h3>{c.title}</h3></CardTitle><CardDescription>{n} of {c.sent} farmers answered</CardDescription><div className="mt-2 flex flex-wrap items-center gap-2"><KindBadge id={c.problemId} className="h-8" /><ProblemInfo id={c.problemId} /></div></CardHeader>
              <CardContent className="grid items-center gap-8 sm:grid-cols-[auto_1fr]">
                <p className="rounded-leaf-sm bg-sprout px-6 py-5 text-forest-deep"><span className="font-heading block text-6xl leading-none font-bold"><CountUp value={c.yes} /></span><span className="mt-1 block max-w-[12ch] leading-snug font-medium">say the spread stopped</span></p>
                <Bars max={n} rows={[["Yes, it stopped", c.yes], ["About the same", c.same], ["It got worse", c.worse]]} />
              </CardContent>
            </Card>
          );
        })}
      </div>
  );
}
