import type { Metadata } from "next";
import { Suspense } from "react";
import { PhotoTest } from "@/components/site/photo-test";

export const metadata: Metadata = { title: "Photo test" };

export default function Page() {
  return <section className="px-3 pt-24 pb-3 sm:pt-28"><div className="min-h-[70vh] rounded-leaf bg-mist py-12 sm:py-16"><div className="wrap"><h1 className="sr-only">Photo test</h1><Suspense><PhotoTest /></Suspense></div></div></section>;
}
