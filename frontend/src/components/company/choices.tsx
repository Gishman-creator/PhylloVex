"use client";

import { Check } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Pick as many as you like. The tick shows what is chosen, so colour is never the only clue. */
export function Choices({ label, value, onChange, options }: { label: string; value: string[]; onChange: (v: string[]) => void; options: { value: string; label: string }[] }) {
  return (
    <ToggleGroup type="multiple" value={value} onValueChange={onChange} spacing={2} aria-label={label} className="flex-wrap">
      {options.map((o) => <ToggleGroupItem key={o.value} value={o.value} className="h-11 gap-2 rounded-leaf-xs border border-input bg-white px-4 font-medium data-[state=on]:border-forest data-[state=on]:bg-sprout data-[state=on]:text-forest-deep">{value.includes(o.value) && <Check strokeWidth={3} aria-hidden />}{o.label}</ToggleGroupItem>)}
    </ToggleGroup>
  );
}
export const plain = (l: readonly string[]) => l.map((x) => ({ value: x, label: x }));
