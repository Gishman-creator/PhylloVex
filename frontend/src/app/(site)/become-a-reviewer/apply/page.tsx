import type { Metadata } from "next";
import { Suspense } from "react";
import { ApplyForm } from "@/components/site/apply-form";

export const metadata: Metadata = { title: "Apply to be a reviewer" };

export default function Page() {
  return <section className="px-3 pt-24 pb-3 sm:pt-28"><div className="min-h-[70vh] rounded-leaf bg-mist py-12 sm:py-16"><div className="wrap"><h1 className="sr-only">Apply to be a reviewer</h1><Suspense><ApplyForm /></Suspense></div></div></section>;
}
