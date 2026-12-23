import { Check, Clock3, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ReportStatus } from "@/lib/sample-data";

const LOOK = {
  waiting: { icon: Clock3, label: "Waiting", variant: "waiting" },
  confirmed: { icon: Check, label: "Confirmed", variant: "confirmed" },
  dismissed: { icon: X, label: "Dismissed", variant: "quiet" },
} as const;

export function StatusBadge({ status, className }: { status: ReportStatus; className?: string }) {
  const s = LOOK[status];
  return <Badge variant={s.variant} className={className}><s.icon aria-hidden strokeWidth={2.6} />{s.label}</Badge>;
}
