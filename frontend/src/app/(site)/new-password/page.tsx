import type { Metadata } from "next";
import { PasswordFromLink } from "@/components/site/password-from-link";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function Page() {
  return <section className="px-3 pt-24 pb-3 sm:pt-28"><div className="min-h-[70vh] rounded-leaf bg-mist py-12 sm:py-16"><div className="wrap"><PasswordFromLink /></div></div></section>;
}
