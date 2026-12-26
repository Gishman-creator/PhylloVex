import { Rise } from '@/components/bits';
import { ReportRow } from '@/components/report-row';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useApp } from '@/lib/store';
import { router } from 'expo-router';
import { Camera, CloudOff } from '@/lib/icons';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Reports() {
  const { reports } = useApp();
  const edge = useSafeAreaInsets();
  const saved = reports.filter((r) => r.state === 'saved');
  const groups = [['With a reviewer', reports.filter((r) => r.state === 'sent')], ['Answered', reports.filter((r) => r.state === 'confirmed' || r.state === 'dismissed')]] as const;
  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-3 px-4 pb-10" contentContainerStyle={{ paddingTop: edge.top + 18 }}>
      <Text variant="h1">Your photos</Text>
      {saved.length > 0 && <Card variant="amber" className="mt-2">
        <View className="flex-row items-start gap-3"><Icon as={CloudOff} className="mt-0.5 size-7" /><View className="flex-1"><CardTitle>{saved.length === 1 ? '1 photo is waiting' : `${saved.length} photos are waiting`}</CardTitle><CardDescription>{saved.length === 1 ? 'It is safe on your phone, and goes out by itself' : 'They are safe on your phone, and go out by themselves'} when the signal is back.</CardDescription></View></View>
        {saved.map((r) => <ReportRow key={r.id} id={r.id} />)}
      </Card>}
      {groups.map(([title, list], i) => list.length > 0 && <Rise key={title} order={i} className="gap-3"><Text variant="h3" aria-level="2" className="mt-4">{title}</Text>{list.map((r) => <ReportRow key={r.id} id={r.id} />)}</Rise>)}
      <Button variant="outline" size="lg" className="mt-4" onPress={() => router.push('/check')}><Icon as={Camera} /><Text>Check another plant</Text></Button>
    </ScrollView>
  );
}
