import { KindBadge, Page, Photo, Rise, StateLine } from '@/components/bits';
import { reportName } from '@/components/report-row';
import { Steps } from '@/components/steps';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { problem } from '@/lib/data';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowRight, Check, CloudOff, MessageCircle, PartyPopper } from '@/lib/icons';
import { View } from 'react-native';

export default function ReportPage() {
  const { id, new: fresh } = useLocalSearchParams<{ id: string; new?: string }>();
  const r = useApp().reports.find((x) => x.id === id);
  const home = () => router.dismissTo('/home');
  if (!r) return <Page title="Photo not found" back={home}><Text>It may have been cleared when the preview started again.</Text></Page>;
  const p = problem(r.problemId);
  const at = { saved: 1, sent: 2, confirmed: 4, dismissed: 4 }[r.state];
  const road = ['Photo taken', 'Sent', 'A reviewer looks at it', r.state === 'dismissed' ? 'Answer: all fine' : r.state === 'confirmed' ? 'Answer: confirmed' : 'You get an answer'];
  return (
    <Page title={fresh ? (r.state === 'saved' ? 'Saved' : 'Sent') : 'Your photo'} back={fresh ? home : undefined} footer={fresh ? <Button size="lg" onPress={home}><Text>Done</Text></Button> : undefined}>
      {fresh && <Rise><Alert variant={r.state === 'saved' ? 'waiting' : 'default'} icon={r.state === 'saved' ? CloudOff : PartyPopper}><AlertTitle>{r.state === 'saved' ? 'Your photo is safe on this phone' : 'Thank you! Your photo is on its way.'}</AlertTitle><AlertDescription>{r.state === 'saved' ? 'It goes out by itself when the signal is back.' : 'We tell you when a reviewer answers. (This is a preview, so nothing was really sent.)'}</AlertDescription></Alert></Rise>}
      <Photo name={r.photo} className={cn('-mx-5 h-72', !fresh && '-mt-6')} label={`Your photo of ${r.crop.toLowerCase()}`} />
      <View className="gap-1.5"><StateLine state={r.state} /><Text variant="h1" aria-level="2">{reportName(r)}</Text><Text variant="muted">{r.crop}, {r.area}. {r.when}. {r.id}</Text></View>
      {r.note && <View className="bg-sprout -mx-5 flex-row items-start gap-4 px-5 py-5"><Icon as={MessageCircle} className="text-forest-deep mt-0.5 size-7" /><View className="flex-1"><Text className="font-strong text-forest-deep">From the reviewer</Text><Text className="text-forest-deep text-lg">{r.note}</Text></View></View>}
      <View className="gap-4"><Text variant="h2">Where it is now</Text><View>{road.map((t, i) => { const ok = i < at; return (
        <View key={t} className="flex-row gap-3" aria-label={`${t}, ${ok ? 'done' : 'not yet'}`}><View className="items-center"><View className={cn('leaf-xs size-9 items-center justify-center', ok ? 'bg-forest' : 'bg-secondary')}>{ok ? <Icon as={Check} className="size-5 text-white" /> : <Text className="font-strong text-muted-foreground text-sm">{i + 1}</Text>}</View>{i < road.length - 1 && <View className={cn('my-1 h-5 w-1 rounded-full', i < at - 1 ? 'bg-forest' : 'bg-secondary')} />}</View><Text className={cn('pt-1.5', ok ? 'font-strong' : 'text-muted-foreground')}>{t}</Text></View>); })}</View></View>
      {r.state !== 'dismissed' && (r.sure || r.state === 'confirmed') && <View><View className="flex-row items-center justify-between"><Text variant="h2">What to do</Text><KindBadge kind={p.kind} /></View><Steps p={p} /><Button variant="ghost" className="mt-3 self-start px-0" onPress={() => router.push(`/problem/${p.id}`)}><Text>Read more about it</Text><Icon as={ArrowRight} /></Button></View>}
    </Page>
  );
}
