"use client";

import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { COUNTRY_LIST, countryName } from "@/lib/places";

/** Type to find any country. `first` lists codes to show at the top, and `skip` hides some. */
export function CountryPick({ id, value, onChange, first = [], skip = [], placeholder = "Choose a country" }: { id?: string; value: string; onChange: (code: string) => void; first?: string[]; skip?: string[]; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const item = (code: string, name: string) => <CommandItem key={code} value={name} onSelect={() => { onChange(code); setOpen(false); }}>{name}{code === value && <Check className="ml-auto" />}</CommandItem>;
  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild><Button id={id} type="button" variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between border-input px-4 font-medium text-foreground"><span className={`truncate ${value ? "" : "text-muted-foreground"}`}>{value ? countryName(value) : placeholder}</span><ChevronsUpDown className="opacity-60" /></Button></PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-64 overflow-hidden rounded-leaf-sm p-0">
        <Command>
          <CommandInput placeholder="Type a country" />
          <CommandList className="max-h-64">
            <CommandEmpty className="text-base">No country matches that.</CommandEmpty>
            {first.length > 0 && <CommandGroup heading="With PhylloVex">{first.filter((c) => !skip.includes(c)).map((c) => item(c, countryName(c)))}</CommandGroup>}
            <CommandGroup heading={first.length ? "All other countries" : undefined}>{COUNTRY_LIST.filter(([c]) => !first.includes(c) && !skip.includes(c)).map(([c, n]) => item(c, n))}</CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
