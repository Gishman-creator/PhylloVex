"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, CheckCheck, Settings, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useSettings, type Role } from "@/lib/settings";

/** `type` matches a row on the settings page, so turning off "Dashboard" there hides it here. */
export type Notice = { id: string; type: string; icon: LucideIcon; title: string; text: string; href: string; onOpen?: () => void };

export function Notifications({ role, items }: { role: Role; items: Notice[] }) {
  const { notices } = useSettings(role);
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState<string[]>([]);
  const list = items.filter((n) => (notices[n.type] ?? { app: true }).app);
  const fresh = list.filter((n) => !read.includes(n.id)).length;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" aria-label={`Notifications, ${fresh} new`} className="relative size-11 border-border data-[state=open]:bg-sprout"><Bell />{fresh > 0 && <span aria-hidden className="absolute -top-1.5 -right-1.5 grid h-5.5 min-w-5.5 place-items-center rounded-full bg-rust px-1 text-xs font-bold text-white ring-2 ring-white">{fresh}</span>}</Button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} collisionPadding={12} aria-label="Notifications" className="max-h-(--radix-popover-content-available-height) w-[min(25rem,calc(100vw-1.5rem))] gap-0 overflow-hidden rounded-leaf p-0 text-base shadow-[0_24px_60px_-20px_rgb(20_41_28/0.5)]">
        <div className="flex items-center justify-between gap-3 py-3 pr-3 pl-5"><p className="font-heading text-xl font-bold text-forest-deep">Notifications</p>{fresh > 0 && <Button variant="ghost" size="sm" onClick={() => setRead(list.map((n) => n.id))}><CheckCheck /> Mark all read</Button>}</div>
        {list.length ? (
          <ul className="min-h-0 overflow-y-auto px-2 pb-2">
            {list.map((n) => {
              const isNew = !read.includes(n.id);
              return (
                <li key={n.id}><Link href={n.href} onClick={() => { setRead((r) => [...r, n.id]); n.onOpen?.(); setOpen(false); }} className="flex gap-3.5 rounded-leaf-sm p-3 transition-colors duration-200 hover:bg-mist">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-leaf-xs ${isNew ? "bg-sprout text-forest-deep" : "bg-secondary text-forest"}`}><n.icon className="size-5" aria-hidden /></span>
                  <span className="min-w-0 grow leading-snug"><span className={`block ${isNew ? "font-semibold" : ""}`}>{n.title}</span><span className="mt-0.5 block text-[0.95rem] text-muted-foreground">{n.text}</span></span>
                  {isNew && <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-rust"><span className="sr-only">New</span></span>}
                </Link></li>
              );
            })}
          </ul>
        ) : <p className="px-5 pb-6 text-muted-foreground">Nothing new right now.</p>}
        <Link href={`/${role}/settings`} onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-2.5 border-t px-5 font-semibold text-forest hover:bg-mist"><Settings className="size-4.5" aria-hidden /> Choose what you’re told about</Link>
      </PopoverContent>
    </Popover>
  );
}
