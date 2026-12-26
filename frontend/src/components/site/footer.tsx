import Link from "next/link";
import { Logo, Mark } from "@/components/logo";

const GROUPS = [
  { title: "Product", links: [["/how-it-works", "How it works"], ["/features", "Features"], ["/countries", "Countries"]] },
  { title: "Project", links: [["/about", "About"], ["/trust", "Trust"], ["/credits", "Photo credits"]] },
  { title: "Reviewers", links: [["/sign-in", "Reviewer sign in"], ["/become-a-reviewer", "Become a reviewer"], ["/become-a-reviewer/apply", "Apply"], ["/become-a-reviewer/status", "Check my application"]] },
];

export function SiteFooter() {
  return (
    <footer className="p-3">
      <div className="relative overflow-hidden rounded-leaf bg-forest-deep text-white">
        <Mark mono className="absolute -right-16 -bottom-28 h-[30rem] w-auto text-white/5" />
        <div className="wrap relative grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:py-20">
          <div><Logo mono /><p className="font-heading mt-6 max-w-[20ch] text-2xl leading-tight font-bold sm:text-3xl">Warnings, confirmed by people and shared between neighbours.</p></div>
          {GROUPS.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2 className="text-lg font-bold tracking-normal text-sprout">{g.title}</h2>
              <ul className="mt-3">{g.links.map(([h, l]) => <li key={h}><Link href={h} className="inline-block bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-[position:0_88%] bg-no-repeat py-2 text-white/85 transition-[background-size,color] duration-400 ease-leaf hover:bg-[length:100%_2px] hover:text-white">{l}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <p className="wrap relative pb-7 text-right text-white/80">Built by <a href="https://migishayvan.vercel.app" target="_blank" rel="noopener" className="inline-block py-2 font-semibold text-white underline decoration-sprout decoration-2 underline-offset-4 hover:text-sprout">MIGISHA Yvan<span className="sr-only"> (opens in a new tab)</span></a></p>
      </div>
    </footer>
  );
}
