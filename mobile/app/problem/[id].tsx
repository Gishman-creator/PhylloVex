import { KindBadge, Page, Photo } from '@/components/bits';
import { Signs, Steps } from '@/components/steps';
import { Text } from '@/components/ui/text';
import { problem } from '@/lib/data';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

export default function ProblemPage() {
  const p = problem(useLocalSearchParams<{ id: string }>().id);
  return (
    <Page title={p.name}>
      <Photo name={p.photo} className="-mx-5 -mt-6 h-72" label={p.id === 'cmd' ? 'A healthy cassava leaf' : p.name} />
      <View className="gap-5"><KindBadge kind={p.kind} />{([['What it is', p.what], ['What it does', p.harm], ['How it spreads', p.spread]] as const).map(([t, x]) => <View key={t}><Text className="font-strong text-forest-deep">{t}</Text><Text className="text-lg">{x}</Text></View>)}</View>
      <View className="gap-4"><Text variant="h2">Look for</Text><Signs p={p} /></View>
      <View><Text variant="h2">What to do</Text><Steps p={p} /></View>
      <Text variant="small">These are examples. An agronomist will check all advice before launch.</Text>
    </Page>
  );
}
