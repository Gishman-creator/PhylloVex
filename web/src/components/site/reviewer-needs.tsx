"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { useCompany } from "@/lib/company";
import { countryName } from "@/lib/places";

/** Follows the crops an administrator marks as needed on the Countries page. */
export function ReviewerNeeds() {
  const needs = useCompany().countries.filter((c) => c.needs.length);
  return (
    <Card size="lg" className="text-foreground"><CardContent>
      <CardTitle><h2>Where help is wanted</h2></CardTitle><CardDescription className="mt-1">Examples. You can apply from any country.</CardDescription>
      <ul className="mt-6 divide-y">{needs.map((c) => <li key={c.code} className="flex flex-wrap items-center justify-between gap-3 py-4"><span className="text-lg"><b className="block">{countryName(c.code)}</b><span className="text-muted-foreground">{c.needs.join(", ")}</span></span><Button asChild variant="secondary" size="sm"><Link href={`/become-a-reviewer/apply?country=${c.code}`}>Apply here <ArrowRight data-arrow /></Link></Button></li>)}{!needs.length && <li className="py-4">No special requests right now.</li>}</ul>
    </CardContent></Card>
  );
}
