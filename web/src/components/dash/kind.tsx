import { Badge } from "@/components/ui/badge";
import { problem, type Kind } from "@/lib/sample-data";

/** Pests and diseases differ by picture, shape and colour, so colour is never the only clue. */
export const KIND: Record<Kind, { label: string; plural: string; color: string; pin: string; art: string }> = {
  pest: { label: "Pest", plural: "Pests", color: "#9b2f5f", pin: "11px 3px 11px 11px", art: '<rect x="8" y="7" width="8" height="13" rx="4"/><path d="M12 11v9M8.5 3.5 10 7M15.5 3.5 14 7M3 13h5M16 13h5M4 7l4 3M20 7l-4 3M4 20l4-3M20 20l-4-3"/>' },
  disease: { label: "Disease", plural: "Diseases", color: "#2272c3", pin: "50%", art: '<circle cx="12" cy="12" r="5.5"/><path d="M12 6.5V3M12 21v-3.5M6.5 12H3M21 12h-3.5M8 8 5.6 5.6M18.4 18.4 16 16M16 8l2.4-2.4M5.6 18.4 8 16"/><g fill="currentColor" stroke="none"><circle cx="12" cy="2.6" r="1.7"/><circle cx="12" cy="21.4" r="1.7"/><circle cx="2.6" cy="12" r="1.7"/><circle cx="21.4" cy="12" r="1.7"/><circle cx="5.3" cy="5.3" r="1.7"/><circle cx="18.7" cy="18.7" r="1.7"/><circle cx="18.7" cy="5.3" r="1.7"/><circle cx="5.3" cy="18.7" r="1.7"/><circle cx="10.4" cy="11" r="1.3"/><circle cx="13.8" cy="13.4" r="1.3"/></g>' },
};
export const kindSvg = (kind: Kind, size: number) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${KIND[kind].art}</svg>`;

export function KindIcon({ kind, className = "size-4" }: { kind: Kind; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className={className} dangerouslySetInnerHTML={{ __html: KIND[kind].art }} />;
}

export function KindBadge({ id, className }: { id: string; className?: string }) {
  const { kind } = problem(id);
  return <Badge variant={kind} className={className}><KindIcon kind={kind} />{KIND[kind].label}</Badge>;
}
