import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { Problem } from '@/lib/data';
import { cn } from '@/lib/utils';
import { FlaskConical, Hand, Leaf, Search } from '@/lib/icons';
import { View } from 'react-native';

export function Signs({ p }: { p: Problem }) {
  return (
    <View className="gap-2.5">{p.signs.map((s) => <View key={s} className="flex-row items-start gap-3"><Icon as={Search} className="text-leaf mt-0.5" /><Text className="flex-1">{s}</Text></View>)}</View>
  );
}

const LOOK = [
  { cost: 'Free', title: 'Work by hand', icon: Hand, tile: 'bg-sprout', ink: 'text-forest-deep' },
  { cost: 'Low cost', title: 'Gentler ways', icon: Leaf, tile: 'bg-sage', ink: 'text-forest-deep' },
  { cost: 'Last choice', title: 'Chemicals', icon: FlaskConical, tile: 'bg-rust-soft', ink: 'text-rust-deep' },
];

/** The cheapest and safest step is always first, and the only one that is open. */
export function Steps({ p }: { p: Problem }) {
  return (
    <Accordion type="single" collapsible defaultValue="0" className="gap-2.5">
      {LOOK.map((l, i) => (
        <AccordionItem key={l.title} value={String(i)} className="mb-2.5">
          <AccordionTrigger><View className="flex-1 flex-row items-center gap-3"><View className={cn('leaf-xs size-12 items-center justify-center', l.tile)}><Icon as={l.icon} className={l.ink} /></View><View className="shrink"><Text className="font-title text-lg">{i + 1}. {l.title}</Text><Text className="font-body text-muted-foreground text-sm">{l.cost}</Text></View></View></AccordionTrigger>
          <AccordionContent><Text>{p.steps[i]}</Text></AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
