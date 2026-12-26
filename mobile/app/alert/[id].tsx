import { KindBadge, Page, Photo, Rise, Row, Tile } from '@/components/bits';
import { Signs } from '@/components/steps';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { problem, WARNINGS } from '@/lib/data';
import { get, set } from '@/lib/store';
import { router, useLocalSearchParams } from 'expo-router';
import { Camera, HandHelping, House, MapPin } from '@/lib/icons';
import { useEffect } from 'react';
import { View } from 'react-native';

export default function AlertPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const w = WARNINGS.find((x) => x.id === id) ?? WARNINGS[0];
  const p = problem(w.problemId);
  useEffect(() => { if (!get().read.includes(w.id)) set({ read: [...get().read, w.id] }); }, [w.id]);
  return (
    <Page title="Warning near you" footer={<><Button size="lg" onPress={() => router.push('/check')}><Icon as={Camera} /><Text>Check my {p.crop.toLowerCase()}</Text></Button>
      <Dialog><DialogTrigger asChild><Button variant="ghost"><Text>How do you know?</Text></Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>How we know</DialogTitle><DialogDescription>Three or more farmers sent photos of the same problem from places close together. A trained reviewer looked at them and confirmed it. Only then did we warn the farmers nearby who grow {p.crop.toLowerCase()}.</DialogDescription></DialogHeader><DialogFooter><DialogClose asChild><Button><Text>I understand</Text></Button></DialogClose></DialogFooter></DialogContent></Dialog></>}>
      <Photo name={p.photo} className="-mx-5 -mt-6 h-72" label={p.name} />
      <Rise className="gap-3"><KindBadge kind={p.kind} /><Text variant="h1" aria-level="2">{p.name}</Text><Text className="text-lg">{w.text}</Text></Rise>
      <Rise order={1}><Near km={w.km} area={w.area} when={w.when} /></Rise>
      <View className="gap-4"><Text variant="h2">What to look for</Text><Signs p={p} /></View>
      <Row className="border-t" title="What to do about it" label="What to do about it" lead={<Tile icon={HandHelping} />} onPress={() => router.push(`/problem/${p.id}`)}><Text variant="small">Free and simple steps first</Text></Row>
    </Page>
  );
}

/** Shows how far, without showing whose farm it is. */
function Near({ km, area, when }: { km: number; area: string; when: string }) {
  return (
    <View className="flex-row items-center gap-5">
      <View className="size-28 items-center justify-center">{[112, 80, 46].map((d, i) => <View key={d} className="border-leaf absolute rounded-full" style={{ width: d, height: d, borderWidth: 1.5, opacity: 0.35 + i * 0.2 }} />)}<View className="bg-forest size-9 items-center justify-center rounded-full"><Icon as={House} className="text-white size-5" /></View><View className="bg-rust leaf-xs absolute top-1 right-1 size-8 items-center justify-center"><Icon as={MapPin} className="size-5 text-white" /></View></View>
      <View className="flex-1"><Text className="font-title text-forest-deep text-4xl">{km} km</Text><Text className="text-lg">from your farm, near {area}.</Text><Text variant="small">{when === 'Today' ? 'Confirmed today' : `Confirmed ${when}`}</Text></View>
    </View>
  );
}
