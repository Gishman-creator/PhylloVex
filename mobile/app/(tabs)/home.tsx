import { Mark } from '@/components/brand';
import { Photo, Rise, SampleNote, Tap, Tile } from '@/components/bits';
import { ReportRow } from '@/components/report-row';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { COUNTRIES, problem, WARNINGS } from '@/lib/data';
import { useApp } from '@/lib/store';
import { router } from 'expo-router';
import { ArrowRight, BellRing, Camera, ChevronRight, ClipboardCheck, CloudOff, MapPin } from '@/lib/icons';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Home() {
  const s = useApp();
  const edge = useSafeAreaInsets();
  const waiting = s.reports.filter((r) => r.state === 'saved').length;
  const warning = WARNINGS.find((w) => !s.read.includes(w.id) && s.crops.includes(problem(w.problemId).crop));
  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-3 px-4 pb-10" contentContainerStyle={{ paddingTop: edge.top + 14 }}>
      <View className="mb-1 flex-row items-center gap-3">
        <Mark size={42} />
        <View className="flex-1"><Text variant="h2" aria-level="1">Hello!</Text><View className="flex-row items-center gap-1"><Icon as={MapPin} className="text-muted-foreground size-4" /><Text variant="small">{s.place || 'Huye'}, {COUNTRIES.find((c) => c.code === s.country)?.name}</Text></View></View>
        <SampleNote className="self-center" />
      </View>

      {s.offline && <Alert icon={CloudOff} variant="waiting"><AlertTitle>No signal</AlertTitle><AlertDescription>You can still check plants. {waiting ? `${waiting} ${waiting === 1 ? 'photo is' : 'photos are'} waiting to be sent.` : 'We send your photos when the signal is back.'}</AlertDescription></Alert>}

      <Rise><Card size="flush" variant="dark" className="relative h-80">
        <Photo name="maize" className="absolute inset-0" />
        <View className="from-forest-deep via-forest-deep/60 absolute inset-0 bg-linear-to-t to-transparent" />
        <View className="flex-1 justify-end gap-4 p-5"><Text variant="h1" className="text-white">Something wrong with a plant?</Text>
          <Button variant="sprout" size="lg" onPress={() => router.push('/check')}><Icon as={Camera} className="size-7" /><Text>Check a plant</Text></Button></View>
      </Card></Rise>

      {warning && <Rise order={1}><Tap label={`Warning: ${problem(warning.problemId).name} near you`} onPress={() => router.push(`/alert/${warning.id}`)}>
        <Card variant="rust" size="sm" className="flex-row items-center"><View className="leaf-xs size-12 items-center justify-center bg-white/20"><Icon as={BellRing} className="text-white" /></View><View className="flex-1"><Text className="font-title text-lg text-white">{problem(warning.problemId).name} near you</Text><Text className="text-white/90">{warning.km} km away. Check your {problem(warning.problemId).crop.toLowerCase()} today.</Text></View><Icon as={ChevronRight} className="text-white" /></Card>
      </Tap></Rise>}

      {!s.checkIn && <Rise order={2}><Card variant="sprout">
        <View className="flex-row items-start gap-3"><Tile icon={ClipboardCheck} dark /><View className="flex-1"><CardTitle>Did it work?</CardTitle><CardDescription>You treated your maize 7 days ago.</CardDescription></View></View>
        <Button onPress={() => router.push('/check-in/R-1031')}><Text>Tell us in one tap</Text><Icon as={ArrowRight} /></Button>
      </Card></Rise>}

      <View className="mt-4 flex-row items-center justify-between"><Text variant="h3" aria-level="2">Your latest photos</Text><Button variant="ghost" size="sm" onPress={() => router.navigate('/reports')}><Text>See all</Text></Button></View>
      {s.reports.slice(0, 2).map((r) => <ReportRow key={r.id} id={r.id} />)}
    </ScrollView>
  );
}
