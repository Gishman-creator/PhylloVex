"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Menu } from "lucide-react";
import { Logo } from "@/components/logo";
import { motion } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from "@/components/ui/navigation-menu";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const LINKS = [
  ["/", "Home"],
  ["/how-it-works", "How it works"],
  ["/features", "Features"],
  ["/countries", "Countries"],
  ["/become-a-reviewer", "Reviewers"],
  ["/trust", "Trust"],
  ["/about", "About"],
] as const;
/** The phone menu has room for these too. On computers they are in the footer. */
const MORE = [["/roadmap", "Roadmap"], ["/contact", "Contact"]] as const;

export function SiteHeader() {
  const path = usePathname();
  /** Pages inside a section keep that section marked. */
  const on = (href: string) => path === href || (href !== "/" && path.startsWith(`${href}/`));
  const [hover, setHover] = useState<string | null>(null);
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-5 sm:px-7 sm:pt-7">
      <div className="pointer-events-auto mx-auto flex h-16 max-w-[80rem] items-center justify-between gap-4 rounded-leaf-sm bg-white/94 pr-2.5 pl-4 shadow-[0_16px_40px_-22px_rgb(20_41_28/0.6)] ring-1 ring-forest/8 backdrop-blur-xl">
        <Link href="/" aria-label="PhylloVex home" className="rounded-leaf-xs text-forest-deep"><Logo /></Link>
        <NavigationMenu viewport={false} aria-label="Main" className="hidden lg:flex" onMouseLeave={() => setHover(null)}>
          <NavigationMenuList className="gap-1">
            {LINKS.map(([href, label]) => (
              <NavigationMenuItem key={href}>
                <NavigationMenuLink asChild active={on(href)}>
                  <Link href={href} aria-current={path === href ? "page" : undefined} onMouseEnter={() => setHover(href)} className="relative isolate rounded-leaf-sm px-3 py-2 text-base whitespace-nowrap xl:px-3.5 font-semibold text-forest-deep hover:bg-transparent focus:bg-transparent data-active:bg-transparent data-active:hover:bg-transparent">
                    {on(href) && <motion.span layoutId="nav-current" className="absolute inset-0 -z-10 rounded-leaf-sm bg-sprout" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                    {hover === href && !on(href) && <motion.span layoutId="nav-hover" className="absolute inset-0 -z-10 rounded-leaf-sm bg-secondary" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                    {label}
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>
        <Button asChild size="sm" className="hidden h-11 lg:inline-flex"><Link href="/sign-in">Preview dashboards <ArrowRight data-arrow /></Link></Button>
        <Sheet>
          <SheetTrigger asChild><Button variant="ghost" size="icon" aria-label="Open menu" className="lg:hidden"><Menu className="size-6" /></Button></SheetTrigger>
          <SheetContent className="w-[88vw] rounded-bl-[1.75rem]">
            <SheetHeader><SheetTitle>Menu</SheetTitle><SheetDescription className="sr-only">Links to every page</SheetDescription></SheetHeader>
            <nav aria-label="Mobile" className="flex flex-col gap-1 px-4 pb-6">
              {[...LINKS, ...MORE].map(([href, label], i) => (
                <motion.div key={href} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * i }}>
                  <SheetClose asChild><Link href={href} aria-current={path === href ? "page" : undefined} className={`font-heading block rounded-leaf-sm px-4 py-2.5 text-2xl font-bold ${on(href) ? "bg-sprout text-forest-deep" : "text-forest-deep"}`}>{label}</Link></SheetClose>
                </motion.div>
              ))}
              <SheetClose asChild><Button asChild size="lg" className="mt-4"><Link href="/sign-in">Preview dashboards <ArrowRight data-arrow /></Link></Button></SheetClose>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
