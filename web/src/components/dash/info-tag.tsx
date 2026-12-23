"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Eye, Hand, Info, Leaf, Wind, type LucideIcon } from "lucide-react";
import { Photo } from "@/components/photo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { problem } from "@/lib/sample-data";
import { KindBadge } from "./kind";

/** Opens when a mouse rests on it, and on a tap or key press. */
function HoverInfo({ name, children, className = "" }: { name: string; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const byHover = useRef(false);
  const hover = (e: PointerEvent, next: boolean) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { byHover.current = next; setOpen(next); }, next ? 120 : 220);
  };
  return (
    <Popover open={open} onOpenChange={(o) => { clearTimeout(timer.current); if (!o && byHover.current) { byHover.current = false; return; } setOpen(o); }}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={name} onPointerEnter={(e) => hover(e, true)} onPointerLeave={(e) => hover(e, false)} className="inline-flex size-8 shrink-0 cursor-help items-center justify-center rounded-leaf-xs align-middle text-forest transition-colors duration-300 hover:bg-secondary data-[state=open]:bg-secondary"><Info className="size-4" aria-hidden /></button>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={8} collisionPadding={12} onPointerEnter={(e) => hover(e, true)} onPointerLeave={(e) => hover(e, false)} onOpenAutoFocus={(e) => e.preventDefault()} onEscapeKeyDown={() => { byHover.current = false; }} onInteractOutside={() => { byHover.current = false; }} className={`gap-0 overflow-hidden rounded-leaf-sm p-0 text-base shadow-[0_24px_60px_-20px_rgb(20_41_28/0.5)] ${className}`}>{children}</PopoverContent>
    </Popover>
  );
}

/** A button that opens a plain-language window about one pest or disease. */
export function ProblemInfo({ id, label }: { id: string; label?: string }) {
  const p = problem(id);
  const rows: [LucideIcon, string, string][] = [[Leaf, "What it does", p.about.harm], [Wind, "How it spreads", p.about.spread], [Eye, "Look for", p.signs.join(". ") + "."], [Hand, "A first step", p.about.first]];
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="secondary" size="sm" aria-label={`${label ?? "About"}: ${p.name}`} className="h-10 bg-secondary px-3.5 text-forest hover:bg-sprout hover:text-forest-deep"><Info aria-hidden />{label ?? `About this ${p.kind}`}</Button></DialogTrigger>
      <DialogContent className="max-h-[calc(100svh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-3xl sm:p-0 [&_[data-slot=dialog-close]]:bg-white/90 md:grid-cols-[1fr_1.35fr]">
        <Photo name={p.photo} sizes="(min-width: 768px) 340px, 100vw" className="h-48 md:h-full" />
        <div className="p-6 sm:p-8">
          <KindBadge id={id} />
          <DialogTitle className="mt-3 text-3xl leading-tight font-bold text-forest-deep">{p.name}</DialogTitle>
          <DialogDescription className="mt-1 text-base text-muted-foreground">{p.about.what}. Harms {p.crop.toLowerCase()}.</DialogDescription>
          <dl className="mt-6 space-y-4">{rows.map(([Icon, t, d]) => <div key={t} className="flex gap-3.5"><span className="grid size-10 shrink-0 place-items-center rounded-leaf-xs bg-secondary text-forest"><Icon className="size-5" aria-hidden /></span><div className="leading-snug"><dt className="font-semibold">{t}</dt><dd className="mt-0.5 text-muted-foreground">{d}</dd></div></div>)}</dl>
          {id === "cmd" && <p className="mt-5 text-sm text-muted-foreground">The leaf in this photo is healthy.</p>}
          <p className="mt-5 rounded-leaf-xs bg-amber-soft px-4 py-3 text-sm leading-snug">General information. A plant health expert must check it before launch.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** A short explanation for a word or number. */
export function HelpTip({ about, children }: { about: string; children: ReactNode }) {
  return <HoverInfo name={`What does “${about}” mean?`} className="w-72 p-4! text-[0.95rem] leading-snug">{children}</HoverInfo>;
}
