import { Mark } from '@/components/brand';
import { Photo, Rise, Row, Tile, useBarSpace } from '@/components/bits';
import { ReportRow } from '@/components/report-row';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { COUNTRIES, problem, WARNINGS } from '@/lib/data';
import { useApp } from '@/lib/store';
import { router } from 'expo-router';
import { BellRing, Camera, ClipboardCheck, CloudOff, MapPin } from '@/lib/icons';
import { View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** The photo runs up behind the signal and battery icons. Once it scrolls away, a green strip keeps them easy to read. */
export default function Home() {
  const s = useApp();
  const edge = useSafeAreaInsets();
  const bar = useBarSpace();
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { y.value = e.contentOffset.y; });
  const strip = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (y.value - 250) / 80)) }));
  const waiting = s.reports.filter((r) => r.state === 'saved').length;
  const warning = WARNINGS.find((w) => !s.read.includes(w.id) && s.crops.includes(problem(w.problemId).crop));
  return (
    <View className="flex-1">
    <Animated.ScrollView className="flex-1" onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: bar }}>
      <View className="justify-between" style={{ height: 460 + edge.top, paddingTop: edge.top + 14 }}>
        <Photo name="maize" className="absolute inset-0" />
        <View className="from-forest-deep/85 absolute inset-x-0 top-0 h-44 bg-linear-to-b to-transparent" />
        <View className="from-forest-deep via-forest-deep/75 absolute inset-x-0 bottom-0 h-[72%] bg-linear-to-t to-transparent" />
        <View className="flex-row items-center gap-3 px-5">
          <Mark size={42} white />
          <View className="flex-1"><Text variant="h2" aria-level="1" className="text-white">Hello!</Text><View className="flex-row items-center gap-1"><Icon as={MapPin} className="size-4 text-white" /><Text className="text-sm text-white">{s.place || 'Huye'}, {COUNTRIES.find((c) => c.code === s.country)?.name}</Text></View></View>
        </View>
        <View className="gap-4 px-5 pb-6"><Text variant="h1" aria-level="2" className="text-4xl text-white">Something wrong with a plant?</Text>
          <Button variant="sprout" size="lg" onPress={() => router.push('/check')}><Icon as={Camera} className="size-7" /><Text>Check a plant</Text></Button></View>
      </View>

      {s.offline && <Alert icon={CloudOff} variant="waiting" className="px-5 pt-5"><AlertTitle>No signal</AlertTitle><AlertDescription>You can still check plants. {waiting ? `${waiting} ${waiting === 1 ? 'photo is' : 'photos are'} waiting to be sent.` : 'We send your photos when the signal is back.'}</AlertDescription></Alert>}

      <View className="px-5">
        {warning && <Rise order={1}><Row lead={<Tile icon={BellRing} className="bg-rust" ink="text-white" />} title={`${problem(warning.problemId).name} near you`} label={`Warning: ${problem(warning.problemId).name} near you`} onPress={() => router.push(`/alert/${warning.id}`)}>
          <Text variant="small">{warning.km} km away. Check your {problem(warning.problemId).crop.toLowerCase()} today.</Text></Row></Rise>}
        {!s.checkIn && <Rise order={2}><Row lead={<Tile icon={ClipboardCheck} className="bg-sprout" ink="text-forest-deep" />} title="Did it work?" label="Did it work? You treated your maize 7 days ago." onPress={() => router.push('/check-in/R-1031')}>
          <Text variant="small">You treated your maize 7 days ago.</Text></Row></Rise>}

        <View className="mt-9 flex-row items-center justify-between"><Text variant="h2">Your latest photos</Text><Button variant="ghost" size="sm" className="-mr-4" onPress={() => router.navigate('/reports')}><Text>See all</Text></Button></View>
        {s.reports.slice(0, 2).map((r) => <ReportRow key={r.id} id={r.id} />)}
      </View>
    </Animated.ScrollView>
    <Animated.View className="bg-forest-deep absolute inset-x-0 top-0" style={[{ height: edge.top, pointerEvents: 'none' }, strip]} />
    </View>
  );
}
