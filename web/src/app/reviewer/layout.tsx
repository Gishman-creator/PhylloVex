import type { Metadata } from "next";
import { ReviewerShell } from "@/components/dash/reviewer-shell";

export const metadata: Metadata = { title: { default: "Reviewer dashboard", template: "%s | Reviewer | PhylloVex" }, robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ReviewerShell>{children}</ReviewerShell>;
}
