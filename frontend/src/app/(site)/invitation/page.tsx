import type { Metadata } from "next";
import { Suspense } from "react";
import { Invitation } from "@/components/site/invitation";

export const metadata: Metadata = { title: "Your invitation", robots: { index: false } };

export default function Page() {
  return <section className="px-3 pt-24 pb-3 sm:pt-28"><div className="min-h-[70vh] rounded-leaf bg-mist py-12 sm:py-16"><div className="wrap"><h1 className="sr-only">Your invitation</h1><Suspense><Invitation /></Suspense></div></div></section>;
}
