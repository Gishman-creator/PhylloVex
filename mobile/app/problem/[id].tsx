import { KindBadge, Page, Photo } from '@/components/bits';
import { Signs, Steps } from '@/components/steps';
import { Card, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { problem } from '@/lib/data';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

export default function ProblemPage() {
  const p = problem(useLocalSearchParams<{ id: string }>().id);
  return (
    <Page title={p.name}>
      <Photo name={p.photo} className="leaf h-56" label={p.id === 'cmd' ? 'A healthy cassava leaf' : p.name} />
      <Card><KindBadge kind={p.kind} />{([['What it is', p.what], ['What it does', p.harm], ['How it spreads', p.spread]] as const).map(([t, x], i) => <View key={t} className="gap-3">{i > 0 && <Separator />}<View><Text className="font-strong text-forest-deep">{t}</Text><Text>{x}</Text></View></View>)}</Card>
      <Card variant="sage"><CardTitle>Look for</CardTitle><Signs p={p} /></Card>
      <Text variant="h3" aria-level="2" className="mt-4">What to do</Text><Steps p={p} />
      <Text variant="small">These are examples. An agronomist will check all advice before launch.</Text>
    </Page>
  );
}
