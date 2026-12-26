"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { Check, HelpCircle, Wifi, WifiOff, Smile, Frown, Meh } from "lucide-react";
import { motion } from "@/components/motion";
import { Photo } from "@/components/photo";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Drag to see what the planned app would do at each level of confidence. */
export function ConfidenceCard({ className }: { className?: string }) {
  const [v, setV] = useState([46]);
  const sure = v[0] >= 75;
  return (
    <Card size="lg" className={`gap-0 pt-0 ${className ?? ""}`}>
      <div className="relative min-h-64 grow"><Photo name="bean-rust-3" sizes="(min-width: 1024px) 60vw, 100vw" className="absolute! inset-0" /><div aria-hidden className="absolute inset-0 transition-[backdrop-filter] duration-300" style={{ backdropFilter: `blur(${Math.max(0, (75 - v[0]) / 6)}px)` }} />
        <AnimatePresence mode="wait" initial={false}><motion.div key={String(sure)} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="absolute bottom-4 left-4 flex items-center gap-3 rounded-leaf-sm bg-white py-3 pr-5 pl-3 shadow-xl" role="status">
          <span className={`grid size-11 place-items-center rounded-leaf-xs ${sure ? "bg-forest text-white" : "bg-amber-soft text-amber"}`}>{sure ? <Check strokeWidth={3} /> : <HelpCircle />}</span><span className="leading-snug"><b className="block text-lg">{sure ? "Likely bean rust" : "Not sure. Ask a person."}</b><span className="text-muted-foreground">{sure ? "Shows signs to check" : "Goes to a reviewer"}</span></span>
        </motion.div></AnimatePresence>
      </div>
      <CardContent className="pt-7">
        <CardTitle>When it isn’t sure, it says so</CardTitle>
        <CardDescription className="mt-2 max-w-[56ch]">Drag to change how clear the photo is. Below about 75%, the app won’t name a problem.</CardDescription>
        <div className="mt-4 flex items-center gap-4"><Slider value={v} onValueChange={setV} min={10} max={98} aria-label="How sure the app is" /><b className="font-heading w-16 text-right text-2xl tabular-nums">{v[0]}%</b></div>
      </CardContent>
    </Card>
  );
}

const QUEUE = ["Maize leaf", "Bean leaf", "Coffee leaf"];
export function OfflineCard({ className }: { className?: string }) {
  const [on, setOn] = useState(false);
  return (
    <Card variant="dark" size="lg" className={className}>
      <CardHeader><CardTitle>Made for fields with no signal</CardTitle><CardDescription>Reports wait safely on the phone. Turn the signal on and watch them go.</CardDescription></CardHeader>
      <CardContent className="mt-auto">
        <ul className="space-y-2" aria-live="polite">
          {QUEUE.map((q, i) => (
            <motion.li key={q} animate={{ x: on ? 0 : i * 10 }} transition={{ delay: i * 0.12 }} className={`flex items-center justify-between rounded-leaf-xs px-4 py-3 font-semibold transition-colors duration-500 ${on ? "bg-sprout text-forest-deep" : "bg-white/10"}`} style={{ transitionDelay: `${i * 160}ms` }}>{q}<span className="flex items-center gap-1.5 text-sm">{on ? <><Check className="size-4" strokeWidth={3} />Sent</> : "Waiting"}</span></motion.li>
          ))}
        </ul>
        <label className="mt-5 flex cursor-pointer items-center justify-between gap-3 font-semibold"><span className="flex items-center gap-2.5">{on ? <Wifi className="text-sprout" /> : <WifiOff />}{on ? "Signal found" : "No signal"}</span><Switch checked={on} onCheckedChange={setOn} aria-label="Phone signal" className="data-checked:bg-sprout data-unchecked:bg-white/25" /></label>
      </CardContent>
    </Card>
  );
}

const SMS = {
  en: "PhylloVex: Bean rust confirmed about 4 km away. Check your beans this week.",
  fr: "PhylloVex : rouille du haricot confirmée à environ 4 km. Vérifiez vos haricots cette semaine.",
};
export function LanguageCard({ className }: { className?: string }) {
  return (
    <Card variant="sage" size="lg" className={className}>
      <CardHeader><CardTitle>In your language, on any phone</CardTitle><CardDescription className="text-forest-deep/85">Planned for app or SMS, in the languages of each country.</CardDescription></CardHeader>
      <CardContent className="mt-auto">
        <Tabs defaultValue="en" className="gap-4">
          {(["en", "fr"] as const).map((l) => <TabsContent key={l} value={l} className="flex-none"><motion.p lang={l} initial={{ opacity: 0, scale: 0.94, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.45 }} style={{ transformOrigin: "0 100%" }} className="min-h-28 rounded-[1.4rem_1.4rem_1.4rem_0.3rem] bg-white p-5 text-lg leading-snug font-medium">{SMS[l]}</motion.p></TabsContent>)}
          <TabsList className="bg-white/60"><TabsTrigger value="en">English</TabsTrigger><TabsTrigger value="fr">Français</TabsTrigger></TabsList>
        </Tabs>
      </CardContent>
    </Card>
  );
}

const ANSWERS = [["yes", "Yes", Smile, "Good. This shows what works here."], ["same", "Same", Meh, "We’ll suggest the next step."], ["worse", "Worse", Frown, "A reviewer will be told."]] as const;
export function FollowUpCard({ className }: { className?: string }) {
  const [a, setA] = useState("");
  return (
    <Card variant="sprout" size="lg" className={className}>
      <CardHeader><Badge className="mb-2">7 days later</Badge><CardTitle>Has the spread stopped?</CardTitle><CardDescription>One tap tells everyone which advice really helps.</CardDescription></CardHeader>
      <CardContent className="mt-auto">
        <ToggleGroup type="single" value={a} onValueChange={setA} spacing={2} className="grid w-full grid-cols-3" aria-label="Has the spread stopped?">
          {ANSWERS.map(([v, l, Icon]) => <ToggleGroupItem key={v} value={v} className="h-24 flex-col gap-1.5 rounded-leaf-sm bg-white/65 px-1 text-forest-deep hover:bg-white [&_svg]:size-7!"><Icon />{l}</ToggleGroupItem>)}
        </ToggleGroup>
        <p role="status" className="mt-4 min-h-7 font-semibold">{ANSWERS.find((x) => x[0] === a)?.[3] ?? "Try an answer."}</p>
      </CardContent>
    </Card>
  );
}
