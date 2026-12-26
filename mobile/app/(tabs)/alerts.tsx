import { KindBadge, Rise, Photo, Tap } from '@/components/bits';
import { Badge } from '@/components/ui/badge';
import { Card, CardTitle } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import { problem, WARNINGS } from '@/lib/data';
import { useApp } from '@/lib/store';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Alerts() {
  const { crops, read } = useApp();
  const mine = WARNINGS.filter((w) => crops.includes(problem(w.problemId).crop));
  const edge = useSafeAreaInsets();
  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-3 px-4 pb-10" contentContainerStyle={{ paddingTop: edge.top + 18 }}>
      <Text variant="h1">Warnings near you</Text>
      <Text variant="muted" className="mb-2">A trained reviewer confirms each one first. You only get warnings for crops you grow{crops.length ? `: ${crops.join(', ').toLowerCase()}` : ''}.</Text>
      {!mine.length && <Card variant="sage"><CardTitle>No warnings right now</CardTitle><Text>We tell you as soon as something is confirmed near your farm.</Text></Card>}
      {mine.map((w, i) => { const p = problem(w.problemId); const fresh = !read.includes(w.id); return (
        <Rise key={w.id} order={i}><Tap label={`${p.name}, ${w.km} km away, ${w.when}`} onPress={() => router.push(`/alert/${w.id}`)}>
          <Card size="flush"><Photo name={p.photo} className={fresh ? 'h-44' : 'h-28'} />{fresh && <Badge variant="confirmed" className="absolute top-4 left-4"><Text>New</Text></Badge>}
            <View className="gap-2 p-5"><KindBadge kind={p.kind} /><Text className="font-title text-xl">{p.name}</Text><Text variant="muted">{w.area}, {w.km} km away. {w.when}.</Text></View></Card>
        </Tap></Rise>); })}
    </ScrollView>
  );
}
