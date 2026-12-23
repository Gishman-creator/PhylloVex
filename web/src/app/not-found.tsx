import Link from "next/link";
import { Mark } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return <main className="wrap grid min-h-dvh content-center justify-items-start"><Mark className="h-20 w-auto" /><h1 className="h-section mt-7">We can’t find that page</h1><p className="mt-3 text-lg text-muted-foreground">The address may be wrong, or the page may have moved.</p><Button asChild size="lg" className="mt-7"><Link href="/">Go to the home page</Link></Button></main>;
}
