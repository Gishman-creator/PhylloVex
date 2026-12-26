import { goBack, Photo, Rise, Tap } from '@/components/bits';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { buzz } from '@/lib/buzz';
import { COUNTRIES, CROPS, LANGUAGES, type Crop } from '@/lib/data';
import { set, useApp } from '@/lib/store';
import { cn } from '@/lib/utils';
import { router } from 'expo-router';
import { ArrowLeft, ArrowRight, Check, Clock3, MapPin, MessageSquareText, Smartphone, type LucideIcon } from '@/lib/icons';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TITLES = ['Choose your language', 'What do you grow?', 'Where is your farm?', 'How should we warn you?'];
const WAYS: { id: 'app' | 'sms' | 'both'; name: string; note: string; icon: LucideIcon }[] = [
  { id: 'app', name: 'In the app', note: 'Needs internet sometimes', icon: Smartphone },
  { id: 'sms', name: 'By SMS', note: 'Works on any signal', icon: MessageSquareText },
  { id: 'both', name: 'Both', note: 'The safest choice', icon: Check },
];

export default function Setup() {
  const s = useApp();
  const edge = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState('en');
  const [found, setFound] = useState(false);
  const country = COUNTRIES.find((c) => c.code === s.country)!;
  const flip = (c: Crop) => { buzz(); set({ crops: s.crops.includes(c) ? s.crops.filter((x) => x !== c) : [...s.crops, c] }); };
  const needsPhone = s.warnBy !== 'app';
  const ok = [true, s.crops.length > 0, country.open && !!s.place, !needsPhone || s.phone.replace(/\D/g, '').length >= 7][step];
  const next = () => { buzz(); if (step < 3) setStep(step + 1); else router.replace('/home'); };
  const inset = { top: edge.top, bottom: edge.bottom, left: 16, right: 16 };

  return (
    <View className="bg-background flex-1">
      <View className="bg-forest-deep flex-row items-center gap-2 px-3 pr-5 pb-4" style={{ paddingTop: edge.top + 10 }}>
        <Button variant="ghost" size="icon" aria-label="Back" onPress={() => (step ? setStep(step - 1) : router.canGoBack() ? goBack() : router.replace('/'))} className="web:hover:bg-white/15 active:bg-white/15"><Icon as={ArrowLeft} className="text-white" /></Button>
        <View className="flex-1 gap-1.5"><Text className="text-sm text-white/90">Step {step + 1} of 4</Text><Progress value={(step + 1) * 25} className="bg-white/20" indicatorClassName="bg-sprout" /></View>
      </View>
      <ScrollView className="flex-1" contentContainerClassName="gap-3 px-5 pb-6" keyboardShouldPersistTaps="handled">
        <Text variant="h1" className="mt-3 mb-3">{TITLES[step]}</Text>
        {step === 0 && <Rise key="lang"><RadioGroup value={lang} onValueChange={setLang}>
          {LANGUAGES.map((l) => (
            <Tap holds key={l.code} label={`${l.name}, ${l.note}`} onPress={() => l.ready && setLang(l.code)} className={cn('border-border -mx-5 min-h-20 flex-row items-center gap-4 border-b px-5 py-4', lang === l.code && 'bg-mist')}>
              <View className="flex-1"><Text className="font-title text-xl">{l.name}</Text><View className="flex-row items-center gap-1.5">{!l.ready && <Icon as={Clock3} className="text-muted-foreground size-4" />}<Text variant="small">{l.note}</Text></View></View>
              <RadioGroupItem value={l.code} disabled={!l.ready} aria-label={l.name} />
            </Tap>
          ))}
        </RadioGroup></Rise>}
        {step === 1 && <Rise key="crops"><Text variant="muted" className="mb-4">Choose all that you grow. We only save what those crops need on your phone.</Text>
          <View className="-mx-5 flex-row flex-wrap justify-between gap-y-1">
            {CROPS.map((c) => { const on = s.crops.includes(c.name); return (
              <Tap holds key={c.name} label={`${c.name}, ${on ? 'chosen' : 'not chosen'}`} onPress={() => flip(c.name)} className={'h-48 w-[49.6%] justify-end'}>
                <Photo name={c.photo} className="absolute inset-0" /><View className="from-forest-deep/90 absolute inset-x-0 bottom-0 h-28 bg-linear-to-t to-transparent" />
                <View className="flex-row items-center justify-between px-4 pb-3.5"><Text className="font-title text-xl text-white">{c.name}</Text><Checkbox checked={on} onCheckedChange={() => flip(c.name)} aria-label={c.name} className={cn('border-white', !on && 'bg-white/25')} /></View>
              </Tap>); })}
          </View></Rise>}
        {step === 2 && <Rise key="place" className="gap-5">
          <Button variant="secondary" size="lg" onPress={() => { buzz(true); set({ country: 'RW', place: 'Huye' }); setFound(true); }}><Icon as={found ? Check : MapPin} /><Text>{found ? 'Found: Huye, Rwanda' : 'Use where I am now'}</Text></Button>
          <View className="flex-row items-center gap-3"><View className="bg-border h-px flex-1" /><Text variant="small">or choose</Text><View className="bg-border h-px flex-1" /></View>
          <View className="gap-2"><Label nativeID="country">Country</Label>
            <Select value={{ value: country.code, label: country.name }} onValueChange={(o) => { if (o) { set({ country: o.value, place: '' }); setFound(false); } }}>
              <SelectTrigger aria-labelledby="country"><SelectValue placeholder="Choose a country" /></SelectTrigger>
              <SelectContent insets={inset}>{COUNTRIES.map((c) => <SelectItem key={c.code} value={c.code} label={c.name} />)}</SelectContent>
            </Select></View>
          {country.open ? <View className="gap-2"><Label nativeID="place">{country.level}</Label>
            <Select value={s.place ? { value: s.place, label: s.place } : undefined} onValueChange={(o) => { if (o) { set({ place: o.value }); setFound(false); } }}>
              <SelectTrigger aria-labelledby="place"><SelectValue placeholder={`Choose your ${country.level.toLowerCase()}`} /></SelectTrigger>
              <SelectContent insets={inset}>{country.places.map((p) => <SelectItem key={p} value={p} label={p} />)}</SelectContent>
            </Select></View>
            : <Alert icon={Clock3} variant="waiting"><AlertTitle>{country.name} is getting ready</AlertTitle><AlertDescription>We need local reviewers there first. Choose Rwanda to look around this preview.</AlertDescription></Alert>}
          <Text variant="small">Your exact place is only used to send warnings and find a reviewer. Other farmers never see it.</Text>
        </Rise>}
        {step === 3 && <Rise key="warn" className="gap-4"><RadioGroup value={s.warnBy} onValueChange={(v) => set({ warnBy: v as typeof s.warnBy })}>
          {WAYS.map((w) => (
            <Tap holds key={w.id} label={`${w.name}. ${w.note}`} onPress={() => { buzz(); set({ warnBy: w.id }); }} className={cn('border-border -mx-5 min-h-20 flex-row items-center gap-4 border-b px-5 py-4', s.warnBy === w.id && 'bg-mist')}>
              <View className={cn('leaf-xs size-12 items-center justify-center', s.warnBy === w.id ? 'bg-sprout' : 'bg-secondary')}><Icon as={w.icon} className="text-forest-deep" /></View>
              <View className="flex-1"><Text className="font-title text-lg">{w.name}</Text><Text variant="small">{w.note}</Text></View>
              <RadioGroupItem value={w.id} aria-label={w.name} />
            </Tap>
          ))}</RadioGroup>
          {needsPhone && <View className="gap-2"><Label nativeID="phone">Your phone number</Label><Input aria-labelledby="phone" value={s.phone} onChangeText={(phone) => set({ phone })} keyboardType="phone-pad" autoComplete="tel" placeholder="Example: 07…" /><Text variant="small">Any number works here. This preview sends nothing.</Text></View>}
        </Rise>}
      </ScrollView>
      <View className="px-5 pt-3" style={{ paddingBottom: edge.bottom + 16 }}><Button size="lg" disabled={!ok} onPress={next}><Text>{step < 3 ? 'Next' : 'Finish'}</Text><Icon as={step < 3 ? ArrowRight : Check} /></Button></View>
    </View>
  );
}
