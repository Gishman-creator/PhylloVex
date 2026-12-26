"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ClipboardCheck, ClipboardList, Database, Globe2, Images, LayoutDashboard, Mail, Home, LogOut, Map as MapIcon, MapPinned, Megaphone, Search, Settings, Sprout, UserRoundCheck, Users, type LucideIcon } from "lucide-react";
import { Logo, Mark } from "@/components/logo";
import { MotionConfig } from "motion/react";
import { motion } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

import { toast } from "sonner";
import { messageOf } from "@/lib/api";
import { useCompany, signOut } from "@/lib/company";
import { Notifications, type Notice } from "./notifications";
import { useSettings } from "@/lib/settings";

type Item = { href: string; label: string; icon: LucideIcon };
type Role = "reviewer" | "admin";
const settingsOf = (role: Role): Item => ({ href: `/${role}/settings`, label: "Settings", icon: Settings });
const NAV: Record<Role, { title: string; items: Item[]; other: Item }> = {
  reviewer: {
    title: "Reviewer",
    items: [
      { href: "/reviewer", label: "Overview", icon: MapIcon },
      { href: "/reviewer/reports", label: "Reports", icon: Images },
      { href: "/reviewer/outbreaks", label: "Outbreaks", icon: MapPinned },
      { href: "/reviewer/alerts", label: "Alerts", icon: Megaphone },
      { href: "/reviewer/check-ins", label: "Check-ins", icon: ClipboardCheck },
      { href: "/reviewer/second-checks", label: "Second checks", icon: UserRoundCheck },
    ],
    other: { href: "/admin", label: "Admin dashboard", icon: LayoutDashboard },
  },
  admin: {
    title: "Administrator",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/applications", label: "Applications", icon: ClipboardList },
      { href: "/admin/people", label: "People", icon: Users },
      { href: "/admin/countries", label: "Countries", icon: Globe2 },
      { href: "/admin/crops", label: "Crops", icon: Sprout },
      { href: "/admin/sources", label: "Sources", icon: Database },
      { href: "/admin/messages", label: "Messages", icon: Mail },
    ],
    other: { href: "/reviewer", label: "Reviewer dashboard", icon: MapIcon },
  },
};

function JumpTo({ role, admin }: { role: Role; admin: boolean }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "k" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); setOpen((o) => !o); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  const go = (href: string) => { setOpen(false); router.push(href); };
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} aria-label="Go to a page" className="h-11 border-border px-3.5 font-medium text-muted-foreground lg:w-64 lg:justify-start"><Search /><span className="hidden lg:inline">Go to a page</span><kbd className="ml-auto hidden rounded-leaf-xs bg-muted px-2 py-0.5 text-sm lg:block">Ctrl K</kbd></Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Go to a page" description="Type to find a dashboard page">
        <Command>
          <CommandInput placeholder="Where do you want to go?" />
          <CommandList>
            <CommandEmpty className="text-base">No page matches that.</CommandEmpty>
            {(admin ? ([role, role === "reviewer" ? "admin" : "reviewer"] as Role[]) : [role]).map((r) => (
              <CommandGroup key={r} heading={NAV[r].title}>
                {[...NAV[r].items, settingsOf(r)].map((i) => <CommandItem key={i.href} value={`${NAV[r].title} ${i.label}`} onSelect={() => go(i.href)}><i.icon />{i.label}</CommandItem>)}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}

export function Shell({ role, badges = {}, notices, sub, extra, where, children }: { role: Role; badges?: Record<string, number>; notices: Notice[]; sub: string; extra?: ReactNode; where?: string; children: ReactNode }) {
  const path = usePathname();
  const { me, sample } = useCompany();
  const admin = me.role === "Administrator";
  const nav = NAV[role];
  const dark = role === "reviewer";
  const { large, calm } = useSettings(role);
  const settings = settingsOf(role);
  useEffect(() => {
    document.documentElement.classList.toggle("text-larger", large);
    document.documentElement.classList.toggle("less-movement", calm);
    return () => document.documentElement.classList.remove("text-larger", "less-movement");
  }, [large, calm]);
  return (
    <MotionConfig reducedMotion={calm ? "always" : "user"}>
    <SidebarProvider className={`bg-[#f1f5ee] text-base ${dark ? "theme-reviewer" : ""}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <Sidebar collapsible="icon" variant="floating">
        <SidebarHeader>
          <Link href="/" aria-label="PhylloVex website" className="flex h-12 items-center rounded-leaf-xs px-1.5"><Logo mono={dark} className="group-data-[collapsible=icon]:hidden" /><Mark mono={dark} className="hidden h-8 w-auto group-data-[collapsible=icon]:block" /></Link>
          <div className="mt-3 rounded-leaf-sm bg-sidebar-foreground/8 px-4 py-3 group-data-[collapsible=icon]:hidden"><p className="font-semibold">{me.name}</p><p className="text-[0.95rem] opacity-80">{sub}</p>{extra}</div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup><SidebarGroupContent><nav aria-label={`${nav.title} dashboard`}><SidebarMenu>
            {nav.items.map(({ href, label, icon: Icon }) => (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton asChild isActive={path === href} tooltip={label}><Link href={href} aria-current={path === href ? "page" : undefined}><Icon aria-hidden /><span>{label}</span></Link></SidebarMenuButton>
                {!!badges[href] && <SidebarMenuBadge><span className="sr-only">Waiting: </span>{badges[href]}</SidebarMenuBadge>}
              </SidebarMenuItem>
            ))}
          </SidebarMenu></nav></SidebarGroupContent></SidebarGroup>
        </SidebarContent>
        <SidebarFooter><SidebarMenu>
          {[settings, ...(admin ? [nav.other] : []), { href: "/", label: "Website", icon: Home }].map(({ href, label, icon: Icon }) => <SidebarMenuItem key={href}><SidebarMenuButton asChild isActive={path === href} tooltip={label}><Link href={href} aria-current={path === href ? "page" : undefined}><Icon aria-hidden /><span>{label}</span></Link></SidebarMenuButton></SidebarMenuItem>)}
          <SidebarMenuItem><SidebarMenuButton tooltip="Sign out" onClick={() => void signOut().catch((e) => toast.error(messageOf(e)))} className="cursor-pointer"><LogOut aria-hidden /><span>Sign out</span></SidebarMenuButton></SidebarMenuItem>
        </SidebarMenu></SidebarFooter>
      </Sidebar>

      <div className="min-w-0 grow">
        <header className="sticky top-0 z-30 flex items-center gap-2 bg-[#f1f5ee]/90 px-3 py-2.5 backdrop-blur-lg sm:px-6">
          <SidebarTrigger className="size-11 text-forest hover:bg-secondary [&_svg]:size-5" />
          <Link href="/" aria-label="PhylloVex website" className="grid size-11 place-items-center md:hidden"><Mark className="h-8 w-auto" /></Link>
          <p className="mr-auto min-w-0 leading-tight font-semibold md:hidden">{nav.title}{where && <span className="block text-sm font-medium text-muted-foreground">{where}</span>}</p>
          {sample ? <p className="mr-auto hidden min-w-0 items-center gap-2 rounded-leaf-xs bg-amber-soft px-3 py-2 text-sm md:flex"><strong className="font-semibold whitespace-nowrap">Sample data</strong><span className="hidden xl:inline">People and reports here are invented. Your changes are saved.</span></p> : <span className="mr-auto max-md:hidden" />}
          <JumpTo role={role} admin={admin} />
          <Notifications role={role} items={notices} />
        </header>
        {sample && <p className="mx-3 rounded-leaf-xs bg-amber-soft px-3 py-2 text-sm md:hidden"><strong className="font-semibold">Sample data.</strong> People and reports here are invented.</p>}
        <motion.main key={path} id="main" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="mx-auto max-w-[88rem] px-3 pt-5 pb-28 sm:px-6 md:pb-12">{children}</motion.main>
      </div>

      <nav aria-label="Main sections" className="fixed inset-x-2 bottom-2 z-30 mb-[env(safe-area-inset-bottom)] grid grid-cols-5 gap-1 rounded-leaf-sm bg-white p-1.5 shadow-[0_12px_40px_-10px_rgb(20_41_28/0.5)] ring-1 ring-forest/10 md:hidden">
        {nav.items.slice(0, 5).map(({ href, label, icon: Icon }) => {
          const on = path === href;
          return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-leaf-xs text-xs font-semibold ${on ? "text-forest-deep" : "text-muted-foreground"}`}>{on && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-leaf-xs bg-sprout" />}<Icon size={21} aria-hidden className="relative" /><span className="relative">{label}</span></Link>;
        })}
      </nav>
    </SidebarProvider>
    </MotionConfig>
  );
}

export function DashTitle({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-[2rem] leading-[1.05] font-bold text-forest-deep sm:text-[2.6rem]">{title}</h1>{children && <p className="mt-2 max-w-[64ch] text-muted-foreground sm:text-lg">{children}</p>}</div>
      {action}
    </div>
  );
}
