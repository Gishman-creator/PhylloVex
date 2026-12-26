import type { Metadata } from "next";
import { AdminShell } from "@/components/dash/admin-shell";

export const metadata: Metadata = { title: { default: "Admin dashboard", template: "%s | Admin | PhylloVex" }, robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
