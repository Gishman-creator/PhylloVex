import { FlaskConical, Hand, Leaf } from "lucide-react";
import { Reveal } from "@/components/motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const STEPS = [
  { cost: "Free", title: "Work by hand", text: "Pick off pests, put ash or soil in the maize whorl, or remove infected plants.", variant: "sage", icon: Hand, h: "lg:mt-0" },
  { cost: "Low cost", title: "Use gentler controls", text: "Try options such as neem extract, or plant trap crops between rows.", variant: "leaf", icon: Leaf, h: "lg:mt-14" },
  { cost: "Last resort", title: "Target with chemicals", text: "Only past a set level of damage, with protective gear and the waiting time before harvest.", variant: "dark", icon: FlaskConical, h: "lg:mt-28" },
] as const;

export function TreatmentSteps() {
  return (
    <>
      <ol className="mt-12 grid gap-3 lg:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className={s.h}>
            <Reveal delay={i * 0.12} className="h-full">
              <Card variant={s.variant} size="lg" interactive className="h-full min-h-80">
                <CardHeader className="flex items-start justify-between"><span className="font-heading text-6xl leading-none font-bold">{i + 1}</span><s.icon className="size-9" strokeWidth={1.75} aria-hidden /></CardHeader>
                <CardContent className="mt-auto"><p className="font-semibold">{s.cost}</p><CardTitle className="mt-1">{s.title}</CardTitle><CardDescription className={`mt-2 ${s.variant === "sage" ? "text-forest-deep/85" : ""}`}>{s.text}</CardDescription></CardContent>
              </Card>
            </Reveal>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-muted-foreground">These are examples. A qualified agronomist will approve all advice before launch.</p>
    </>
  );
}
