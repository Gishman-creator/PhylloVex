import { KindBadge, Page, Photo, Rise } from '@/components/bits';
import { Signs } from '@/components/steps';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { problem, WARNINGS } from '@/lib/data';
import { get, set } from '@/lib/store';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowRight, Camera, House, MapPin } from '@/lib/icons';
import { useEffect } from 'react';
import { View } from 'react-native';

export default function AlertPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const w = WARNINGS.find((x) => x.id === id) ?? WARNINGS[0];
  const p = problem(w.problemId);
  useEffect(() => { if (!get().read.includes(w.id)) set({ read: [...get().read, w.id] }); }, [w.id]);
  return (
    <Page title="Warning near you" footer={<><Button size="lg" onPress={() => router.push('/check')}><Icon as={Camera} /><Text>Check my {p.crop.toLowerCase()}</Text></Button>
      <Dialog><DialogTrigger asChild><Button variant="outline"><Text>How do you know?</Text></Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>How we know</DialogTitle><DialogDescription>Three or more farmers sent photos of the same problem from places close together. A trained reviewer looked at them and confirmed it. Only then did we warn the farmers nearby who grow {p.crop.toLowerCase()}.</DialogDescription></DialogHeader><DialogFooter><DialogClose asChild><Button><Text>I understand</Text></Button></DialogClose></DialogFooter></DialogContent></Dialog></>}>
      <Rise><Card size="flush"><Photo name={p.photo} className="h-52" label={p.name} /><View className="gap-2.5 p-5"><KindBadge kind={p.kind} /><Text variant="h1" aria-level="2">{p.name}</Text><Text className="text-lg">{w.text}</Text></View></Card></Rise>
      <Rise order={1}><Near km={w.km} area={w.area} when={w.when} /></Rise>
      <Card><CardTitle>What to look for</CardTitle><Signs p={p} /></Card>
      <Button variant="secondary" onPress={() => router.push(`/problem/${p.id}`)}><Text>What to do about it</Text><Icon as={ArrowRight} /></Button>
    </Page>
  );
}

/** Shows how far, without showing whose farm it is. */
function Near({ km, area, when }: { km: number; area: string; when: string }) {
  return (
    <Card variant="dark" className="flex-row items-center gap-5">
      <View className="size-28 items-center justify-center">{[112, 80, 46].map((d, i) => <View key={d} className="border-sprout absolute rounded-full" style={{ width: d, height: d, borderWidth: 1.5, opacity: 0.35 + i * 0.2 }} />)}<View className="bg-sprout size-9 items-center justify-center rounded-full"><Icon as={House} className="text-forest-deep size-5" /></View><View className="bg-rust leaf-xs absolute top-1 right-1 size-8 items-center justify-center"><Icon as={MapPin} className="size-5 text-white" /></View></View>
      <View className="flex-1"><Text className="font-title text-3xl text-white">{km} km</Text><Text className="text-white/90">from your farm, near {area}.</Text><Text className="mt-1 text-sm text-white/80">{when === 'Today' ? 'Confirmed today' : `Confirmed ${when}`}</Text></View>
    </Card>
  );
}
