import { goBack, Page, Photo, Rise, Tap } from '@/components/bits';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Label } from '@/components/ui/label';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { buzz } from '@/lib/buzz';
import { problem } from '@/lib/data';
import { set, useApp } from '@/lib/store';
import { cn } from '@/lib/utils';
import { useLocalSearchParams } from 'expo-router';
import { Check, Frown, Heart, Meh, Phone, Smile, type LucideIcon } from '@/lib/icons';
import { View } from 'react-native';

const ANSWERS: { id: 'yes' | 'same' | 'worse'; title: string; note: string; icon: LucideIcon; box: string }[] = [
  { id: 'yes', title: 'Yes, it’s better', note: 'It stopped spreading', icon: Smile, box: 'bg-sprout' },
  { id: 'same', title: 'About the same', note: 'No big change', icon: Meh, box: 'bg-amber-soft' },
  { id: 'worse', title: 'No, it’s worse', note: 'More plants are sick', icon: Frown, box: 'bg-rust-soft' },
];

export default function CheckIn() {
  const s = useApp();
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = s.reports.find((x) => x.id === id);
  const p = problem(r?.problemId ?? 'faw');
  return (
    <Page title="Did it work?" footer={s.checkIn ? <Button size="lg" onPress={goBack}><Text>Done</Text></Button> : undefined}>
      <View className="flex-row items-center gap-4"><Photo name={r?.photo ?? p.photo} className="leaf-sm size-20" /><View className="flex-1"><Text className="font-title text-lg">{p.name}</Text><Text variant="small">You treated your {p.crop.toLowerCase()} 7 days ago</Text></View></View>
      <View className="border-border -mx-5 border-t">
      {ANSWERS.map((a, i) => { const on = s.checkIn === a.id; return (
        <Rise key={a.id} order={i}><Tap label={`${a.title}. ${a.note}`} selected={on} onPress={() => { buzz(true); set({ checkIn: a.id }); }} className={cn('border-border min-h-24 flex-row items-center gap-4 border-b px-5', on && 'bg-sprout')}><View className={cn('size-14 items-center justify-center rounded-full', on ? 'bg-forest-deep' : a.box)}><Icon as={a.icon} className={cn('size-9', on ? 'text-sprout' : 'text-forest-deep')} /></View><View className="flex-1"><Text className="font-title text-xl">{a.title}</Text><Text>{a.note}</Text></View>{on && <Icon as={Check} className="text-forest-deep size-7" />}</Tap></Rise>); })}</View>
      {s.checkIn === 'yes' && <Rise><Alert icon={Heart}><AlertTitle>That’s good news!</AlertTitle><AlertDescription>Your answer helps your neighbours know what works.</AlertDescription></Alert></Rise>}
      {s.checkIn && s.checkIn !== 'yes' && <Rise className="gap-4"><Text variant="h2">Let’s try something else</Text><Text className="text-lg">{p.steps[1]}</Text>
        {s.askedForHelp ? <Alert icon={Phone}><AlertTitle>A reviewer will call you</AlertTitle><AlertDescription>In this preview, nobody was really asked.</AlertDescription></Alert>
          : <><View className="gap-2"><Label nativeID="tried">What did you try? (you can skip this)</Label><Textarea aria-labelledby="tried" value={s.tried} onChangeText={(tried) => set({ tried })} placeholder="Example: I picked them off by hand" /></View><Button onPress={() => { buzz(true); set({ askedForHelp: true }); }}><Icon as={Phone} /><Text>Ask a reviewer for help</Text></Button></>}
      </Rise>}
    </Page>
  );
}
