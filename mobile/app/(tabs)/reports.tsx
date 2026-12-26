import { Rise, Top, useBarSpace } from '@/components/bits';
import { ReportRow } from '@/components/report-row';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { buzz } from '@/lib/buzz';
import { useApp } from '@/lib/store';
import { router } from 'expo-router';
import { Camera, CloudOff } from '@/lib/icons';
import { ScrollView, View } from 'react-native';

export default function Reports() {
  const { reports } = useApp();
  const bar = useBarSpace();
  const saved = reports.filter((r) => r.state === 'saved');
  const groups = [['With a reviewer', reports.filter((r) => r.state === 'sent')], ['Answered', reports.filter((r) => r.state === 'confirmed' || r.state === 'dismissed')]] as const;
  return (
    <View className="flex-1"><Top title="Your photos"><Button variant="sprout" size="lg" onPress={() => { buzz(); router.push('/check'); }}><Icon as={Camera} className="size-7" /><Text>Take a photo</Text></Button></Top>
    <ScrollView className="flex-1" contentContainerClassName="gap-8 px-5 pt-6" contentContainerStyle={{ paddingBottom: bar }}>
      {saved.length > 0 && <View><Alert icon={CloudOff} variant="waiting"><AlertTitle className="text-lg">{saved.length === 1 ? '1 photo is waiting' : `${saved.length} photos are waiting`}</AlertTitle><AlertDescription>{saved.length === 1 ? 'It is safe on your phone, and goes out by itself' : 'They are safe on your phone, and go out by themselves'} when the signal is back.</AlertDescription></Alert>
        {saved.map((r) => <ReportRow key={r.id} id={r.id} />)}</View>}
      {groups.map(([title, list], i) => list.length > 0 && <Rise key={title} order={i}><Text variant="h2">{title}</Text>{list.map((r) => <ReportRow key={r.id} id={r.id} />)}</Rise>)}
    </ScrollView></View>
  );
}
