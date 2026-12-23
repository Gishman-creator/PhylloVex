import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion";
import { Photo } from "@/components/photo";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Dashboard preview" };

const ROLES = [
  { href: "/reviewer", title: "Reviewer", text: "Review photos, confirm outbreaks and prepare warnings for the places you cover.", photo: "coffee-rust-3" },
  { href: "/admin", title: "Administrator", text: "For PhylloVex staff: applications, people, countries and crops.", photo: "hills" },
] as const;

export default function Page() {
  return (
    <section className="px-3 pt-24 pb-3 sm:pt-28"><div className="rounded-leaf bg-mist"><div className="wrap pt-12 pb-10 sm:pt-16 sm:pb-14">
      <Reveal><h1 className="max-w-[14ch] text-[clamp(2.6rem,5.6vw,4.8rem)] leading-[0.98] font-bold text-forest-deep">Which dashboard shall we open?</h1><p className="mt-5 max-w-[54ch] text-lg text-muted-foreground">You don’t need an account or password. Everything inside is sample data, and nothing you click is saved.</p></Reveal>
      <div className="mt-10 grid gap-3 md:grid-cols-2">
        {ROLES.map((r, i) => (
          <Reveal key={r.href} delay={0.1 + i * 0.1}>
            <Link href={r.href} className="group block rounded-leaf"><Card variant="photo" size="lg" interactive className="min-h-[24rem]"><Photo name={r.photo} decorative sizes="(min-width: 768px) 50vw, 100vw" className="absolute! inset-0 -z-20" imgClassName="transition-transform duration-[1.6s] ease-leaf group-hover:scale-106" /><div className="absolute inset-0 -z-10 bg-linear-to-t from-forest-deep via-forest-deep/60 to-forest-deep/5" />
              <CardContent className="mt-auto flex items-end justify-between gap-5"><div><CardTitle className="text-3xl"><h2>{r.title}</h2></CardTitle><CardDescription className="mt-2 max-w-[38ch]">{r.text}</CardDescription></div><span className="grid size-14 shrink-0 place-items-center rounded-leaf-sm bg-sprout text-forest-deep transition-transform duration-500 ease-leaf group-hover:translate-x-1"><ArrowRight /></span></CardContent>
            </Card></Link>
          </Reveal>
        ))}
      </div>
      <p className="mt-6 text-lg">Applying to be a reviewer? <Link href="/become-a-reviewer/status" className="font-semibold text-forest underline underline-offset-4">Check your application</Link></p>
    </div></div></section>
  );
}
