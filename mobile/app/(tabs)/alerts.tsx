import { KindBadge, Photo, Rise, Row, Tap, Top, useBarSpace } from '@/components/bits';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { problem, WARNINGS } from '@/lib/data';
import { useApp } from '@/lib/store';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

/** A new warning gets a large photo. Ones already read are short lines below. */
export default function Alerts() {
  const { crops, read } = useApp();
  const mine = WARNINGS.filter((w) => crops.includes(problem(w.problemId).crop));
  const fresh = mine.filter((w) => !read.includes(w.id));
  const old = mine.filter((w) => read.includes(w.id));
  const bar = useBarSpace();
  return (
    <View className="flex-1"><Top title="Warnings near you" />
    <ScrollView className="flex-1" contentContainerClassName="px-5 pt-5" contentContainerStyle={{ paddingBottom: bar }}>
      <Text variant="muted" className="mb-6">A trained reviewer confirms each one first. You only get warnings for crops you grow{crops.length ? `: ${crops.join(', ').toLowerCase()}` : ''}.</Text>
      {!mine.length && <View className="gap-1"><Text variant="h2">No warnings right now</Text><Text className="text-lg">We tell you as soon as something is confirmed near your farm.</Text></View>}
      {fresh.map((w, i) => { const p = problem(w.problemId); return (
        <Rise key={w.id} order={i}><Tap label={`${p.name}, ${w.km} km away, ${w.when}`} onPress={() => router.push(`/alert/${w.id}`)} className="mb-6 gap-4">
          <View className="-mx-5 h-72"><Photo name={p.photo} className="absolute inset-0" /><Badge variant="confirmed" className="absolute bottom-4 left-5"><Text>New</Text></Badge></View>
          <View className="gap-1.5"><KindBadge kind={p.kind} /><Text className="font-title text-forest-deep text-3xl">{p.name}</Text><Text variant="muted">{w.area}, {w.km} km away. {w.when}.</Text></View>
        </Tap></Rise>); })}
      {old.length > 0 && <Rise order={fresh.length}><Text variant="h2" className="mt-2">{fresh.length ? 'Earlier' : 'All read'}</Text>
        {old.map((w) => { const p = problem(w.problemId); return <Row key={w.id} title={p.name} label={`${p.name}, ${w.km} km away, ${w.when}`} lead={<Photo name={p.photo} className="leaf-sm size-20" />} onPress={() => router.push(`/alert/${w.id}`)}><Text variant="small">{w.area}, {w.km} km away. {w.when}.</Text></Row>; })}</Rise>}
    </ScrollView></View>
  );
}
