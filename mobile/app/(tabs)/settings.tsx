import { Tap, Top, useBarSpace } from '@/components/bits';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { COUNTRIES, CROPS } from '@/lib/data';
import { FIRST, set, setOffline, useApp } from '@/lib/store';
import { router } from 'expo-router';
import { RotateCcw } from '@/lib/icons';
import { Fragment, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const WARN = { app: 'In the app', sms: 'By SMS', both: 'In the app and by SMS' } as const;

export default function Settings() {
  const s = useApp();
  const edge = useSafeAreaInsets();
  const bar = useBarSpace();
  const inset = { top: edge.top, bottom: edge.bottom, left: 16, right: 16 };
  const places = COUNTRIES.find((c) => c.code === s.country)?.places ?? [];
  return (
    <View className="flex-1"><Top title="Settings" />
    <ScrollView className="flex-1" contentContainerClassName="gap-10 px-5 pt-6" contentContainerStyle={{ paddingBottom: bar }}>
      <View className="gap-2"><Text variant="h2">What you grow</Text>
        <View>{CROPS.map((c, i) => { const on = s.crops.includes(c.name); const last = on && s.crops.length === 1; const flip = () => { if (!last) set({ crops: on ? s.crops.filter((x) => x !== c.name) : [...s.crops, c.name] }); }; return (
          <Fragment key={c.name}>{i > 0 && <Separator />}<Tap holds label={`${c.name}, ${on ? 'chosen' : 'not chosen'}`} onPress={flip} className="min-h-14 flex-row items-center justify-between"><Text className="font-strong">{c.name}</Text><Checkbox checked={on} disabled={last} onCheckedChange={flip} aria-label={c.name} /></Tap></Fragment>); })}</View>
      </View>
      <View className="gap-5"><Text variant="h2">Warnings</Text>
        <View className="gap-2"><Label nativeID="set-place">Your place</Label><Select value={s.place ? { value: s.place, label: s.place } : undefined} onValueChange={(o) => o && set({ place: o.value })}><SelectTrigger aria-labelledby="set-place"><SelectValue placeholder="Choose your place" /></SelectTrigger><SelectContent insets={inset}>{places.map((p) => <SelectItem key={p} value={p} label={p} />)}</SelectContent></Select></View>
        <View className="gap-2"><Label nativeID="set-warn">How we warn you</Label><Select value={{ value: s.warnBy, label: WARN[s.warnBy] }} onValueChange={(o) => o && set({ warnBy: o.value as keyof typeof WARN })}><SelectTrigger aria-labelledby="set-warn"><SelectValue placeholder="Choose" /></SelectTrigger><SelectContent insets={inset}>{(Object.keys(WARN) as (keyof typeof WARN)[]).map((k) => <SelectItem key={k} value={k} label={WARN[k]} />)}</SelectContent></Select></View>
        <Line title="Quiet at night" text="No sound from 21:00 to 06:00" on={s.quiet} change={(quiet) => set({ quiet })} />
        <Line title="Use less data" text="Send smaller photos" on={s.dataSaver} change={(dataSaver) => set({ dataSaver })} />
      </View>
      <View className="gap-2"><Text variant="h2">Try it without signal</Text><Text variant="muted">See how the app behaves without signal. Take a photo, then turn the signal back on.</Text>
        <Line title="No signal" text={s.offline ? 'Photos wait on the phone' : 'Photos go out right away'} on={s.offline} change={setOffline} />
      </View>
      <AlertDialog>
        <AlertDialogTrigger asChild><Button variant="outline" size="lg"><Icon as={RotateCcw} /><Text>Start again</Text></Button></AlertDialogTrigger>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Start again?</AlertDialogTitle><AlertDialogDescription>Your answers and the photos you added in this preview will be cleared.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogAction onPress={() => { set(FIRST); router.replace('/'); }}><Text>Yes, start again</Text></AlertDialogAction><AlertDialogCancel><Text>Keep everything</Text></AlertDialogCancel></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
      <Text variant="small" className="-mt-4">An agronomist will check all advice before launch. Photo credits are on the PhylloVex website.</Text>
    </ScrollView></View>
  );
}

function Line({ title, text, on, change }: { title: string; text: string; on: boolean; change: (on: boolean) => void }): ReactNode {
  return <View className="min-h-14 flex-row items-center gap-4"><View className="flex-1"><Text className="font-strong">{title}</Text><Text variant="small">{text}</Text></View><Switch checked={on} onCheckedChange={change} aria-label={title} /></View>;
}
