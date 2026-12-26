import { goBack, KindBadge, Page, Photo, Rise, Tap } from '@/components/bits';
import { Signs, Steps } from '@/components/steps';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Progress } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { buzz } from '@/lib/buzz';
import { CROPS, problem, SHOTS, type Crop, type Shot } from '@/lib/data';
import { addReport, useApp } from '@/lib/store';
import { cn } from '@/lib/utils';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, Camera, CloudOff, Focus, RotateCcw, Send, UserRoundSearch, X } from '@/lib/icons';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Choose a crop, take a photo, then see what it may be. The camera is pretend: it uses sample photos. */
export default function Check() {
  const { crops } = useApp();
  const mine = CROPS.filter((c) => crops.includes(c.name));
  const [crop, setCrop] = useState<Crop | null>(mine.length === 1 ? mine[0].name : null);
  const [shot, setShot] = useState<Shot | null>(null);
  const [done, setDone] = useState(false);
  const again = () => { setShot(null); setDone(false); };
  if (!crop) return (
    <Page title="Which plant is it?"><View className="-mx-5 -mt-6 gap-1">{(mine.length ? mine : CROPS).map((c, i) => <Rise key={c.name} order={i}><Tap label={c.name} onPress={() => { buzz(); setCrop(c.name); }} className="h-44 justify-end">
      <Photo name={c.photo} className="absolute inset-0" /><View className="from-forest-deep/90 absolute inset-x-0 bottom-0 h-28 bg-linear-to-t to-transparent" />
      <View className="flex-row items-center justify-between px-5 pb-4"><Text className="font-title text-3xl text-white">{c.name}</Text><Icon as={ArrowRight} className="size-7 text-white" /></View></Tap></Rise>)}</View></Page>
  );
  if (!shot) return <Finder crop={crop} onTake={setShot} />;
  if (!done) return <Looking shot={shot} onDone={() => setDone(true)} />;
  return shot.result === 'blurry' ? <Blurry shot={shot} again={again} /> : <Result crop={crop} shot={shot} again={again} />;
}

function Finder({ crop, onTake }: { crop: Crop; onTake: (s: Shot) => void }) {
  const edge = useSafeAreaInsets();
  const [aim, setAim] = useState(SHOTS[crop][0]);
  const corner = 'absolute size-12 border-sprout';
  return (
    <View className="flex-1 bg-[#0b1a10]" style={{ paddingTop: edge.top + 12, paddingBottom: edge.bottom + 16 }}>
      <StatusBar style="light" />
      <View className="flex-row items-center justify-between px-4"><Button variant="glass" size="icon" aria-label="Close" onPress={goBack}><Icon as={X} /></Button><Badge variant="glass" className="self-center"><Text>{crop}</Text></Badge><View className="size-12" /></View>
      <View className="leaf mx-4 my-4 flex-1 overflow-hidden">
        <Photo name={aim.photo} blurry={aim.result === 'blurry'} className="absolute inset-0" />
        <View className="absolute inset-x-7 inset-y-16">
          <View className={cn(corner, 'top-0 left-0 rounded-tl-3xl border-t-4 border-l-4')} /><View className={cn(corner, 'top-0 right-0 border-t-4 border-r-4')} />
          <View className={cn(corner, 'bottom-0 left-0 rounded-bl-3xl border-b-4 border-l-4')} /><View className={cn(corner, 'right-0 bottom-0 rounded-br-3xl border-r-4 border-b-4')} />
        </View>
        <View className="bg-forest-deep/85 leaf-xs absolute inset-x-4 top-4 px-4 py-2.5"><Text className="font-strong text-center text-white">Fill the box with one leaf</Text></View>
      </View>
      <Text className="mb-2 text-center text-sm text-white/85">Sample photos. Pick one to see each answer.</Text>
      <View className="mb-5 flex-row justify-center gap-2.5 px-4">{SHOTS[crop].map((x) => <Tap key={x.id} label={`Sample: ${x.label}`} selected={x.id === aim.id} onPress={() => setAim(x)} className={cn('leaf-xs min-h-12 flex-1 items-center justify-center px-2', x.id === aim.id ? 'bg-sprout' : 'bg-white/15')}><Text className={cn('font-strong text-center text-sm', x.id === aim.id ? 'text-forest-deep' : 'text-white')}>{x.label}</Text></Tap>)}</View>
      <Tap label="Take photo" onPress={() => { buzz(true); onTake(aim); }} className="size-22 items-center justify-center self-center rounded-full border-4 border-white p-1.5"><View className="bg-sprout size-full items-center justify-center rounded-full"><Icon as={Camera} className="text-forest-deep size-8" /></View></Tap>
    </View>
  );
}

function Looking({ shot, onDone }: { shot: Shot; onDone: () => void }) {
  const [part, setPart] = useState(0);
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad), reduceMotion: ReduceMotion.System }), -1, true);
    const a = setTimeout(() => setPart(1), 900);
    const b = setTimeout(onDone, shot.result === 'blurry' ? 1000 : 2300);
    return () => { clearTimeout(a); clearTimeout(b); };
    // Runs once for each photo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const line = useAnimatedStyle(() => ({ top: `${4 + y.value * 90}%` }));
  return (
    <View className="bg-forest-deep flex-1 justify-center gap-7 px-6" role="status">
      <StatusBar style="light" />
      <View className="leaf h-[46%] overflow-hidden"><Photo name={shot.photo} blurry={shot.result === 'blurry'} className="absolute inset-0" /><Animated.View style={[{ position: 'absolute', left: 0, right: 0, height: 4, backgroundColor: '#d3e593' }, line]} /></View>
      <View className="gap-4"><Text variant="h1" className="text-center text-white">{part ? 'Looking for signs…' : 'Is the photo clear?'}</Text><Text className="text-center text-white/85">This happens on your phone, so it works without signal.</Text><Progress value={part ? 85 : 35} className="bg-white/20" indicatorClassName="bg-sprout" /></View>
    </View>
  );
}

function Blurry({ shot, again }: { shot: Shot; again: () => void }) {
  return (
    <Page title="Let’s try again" back={again} footer={<><Button size="lg" onPress={again}><Icon as={RotateCcw} /><Text>Take a new photo</Text></Button><Button variant="ghost" onPress={goBack}><Text>Stop</Text></Button></>}>
      <Photo name={shot.photo} blurry className="-mx-5 -mt-6 h-72" label="Your photo" />
      <Alert variant="waiting" icon={Focus}><AlertTitle>The photo is too blurry</AlertTitle><AlertDescription>A clear photo gives a better answer.</AlertDescription></Alert>
      <View className="gap-4"><Text variant="h2">Three small tips</Text>{['Hold the phone still, about one hand away.', 'Keep the leaf in the light, without your shadow on it.', 'Show one leaf, not the whole plant.'].map((t, i) => <View key={t} className="flex-row items-start gap-4"><Text className="font-title text-leaf w-6 text-2xl">{i + 1}</Text><Text className="flex-1 pt-0.5 text-lg">{t}</Text></View>)}</View>
    </Page>
  );
}

function Result({ crop, shot, again }: { crop: Crop; shot: Shot; again: () => void }) {
  const { offline } = useApp();
  const p = problem(CROPS.find((c) => c.name === crop)!.problem);
  const sure = shot.result === 'sure';
  const send = () => { buzz(true); const r = addReport({ crop, photo: shot.photo, problemId: p.id, sure, percent: shot.sure ?? 0 }); router.replace(`/report/${r.id}?new=1`); };
  return (
    <Page title={sure ? 'This may be…' : 'We’re not sure'} back={again} footer={<><Button size="lg" onPress={send}><Icon as={offline ? CloudOff : Send} /><Text>{offline ? 'Save, and send later' : 'Send to a reviewer'}</Text></Button><Button variant="ghost" onPress={again}><Text>Take another photo</Text></Button></>}>
      <Photo name={shot.photo} className="-mx-5 -mt-6 h-72" label="Your photo" />
      <View className="gap-3">{sure ? <><KindBadge kind={p.kind} /><Text variant="h1" aria-level="2">{p.name}</Text></> : <><Badge variant="waiting"><Icon as={UserRoundSearch} className="size-4" /><Text>Needs a person</Text></Badge><Text variant="h3" aria-level="2">A trained reviewer should look at this one.</Text></>}
          <View className="gap-1.5"><View className="flex-row justify-between"><Text variant="small">How sure the app is</Text><Text className="font-strong text-sm">{shot.sure}%</Text></View><Progress value={shot.sure} indicatorClassName={sure ? undefined : 'bg-amber'} /></View>
          <Text variant="small">{sure ? 'The app can be wrong. A person checks it too.' : 'Below 75%, the app never guesses.'}</Text></View>
      {sure ? <>
        <View className="gap-4"><Text variant="h2">Do you see this too?</Text><Signs p={p} /></View>
        <View><Text variant="h2">What to do first</Text><Steps p={p} /></View>
      </> : <View className="gap-2"><Text variant="h2">While you wait</Text><Text className="text-lg">Don’t spray anything yet. Keep tools and hands clean, so nothing spreads to other plants.</Text></View>}
    </Page>
  );
}
