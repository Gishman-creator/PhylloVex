import type { Metadata } from "next";
import { ReviewerSettings } from "@/components/dash/settings-form";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return <ReviewerSettings />;
}
