import { Mark } from '@/components/brand';
import { Rise } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { PHOTO } from '@/lib/data';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight } from '@/lib/icons';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Welcome() {
  const edge = useSafeAreaInsets();
  return (
    <View className="bg-forest-deep flex-1">
      <StatusBar style="light" />
      <Image source={PHOTO['field-visit']} resizeMode="cover" aria-hidden style={{ position: 'absolute', width: '100%', height: '100%' }} />
      <View className="from-forest-deep via-forest-deep/85 absolute inset-x-0 bottom-0 h-[68%] bg-linear-to-t to-transparent" />
      <View className="from-forest-deep/60 absolute inset-x-0 top-0 h-36 bg-linear-to-b to-transparent" />
      <View className="flex-1 justify-between px-5" style={{ paddingTop: edge.top + 20, paddingBottom: edge.bottom + 24 }}>
        <View className="flex-row items-center gap-3"><Mark size={42} white /><Text className="font-title text-2xl text-white">PhylloVex</Text></View>
        <View>
          <Rise><Text variant="h1" className="text-4xl text-white">Is your crop sick? Take a photo.</Text></Rise>
          <Rise order={1}><Text className="mt-4 text-lg text-white/90">Find out what it may be, what to do first, and hear when it’s near your farm.</Text></Rise>
          <Rise order={2} className="mt-7 gap-3">
            <Button variant="sprout" size="lg" onPress={() => router.push('/setup')}><Text>Get started</Text><Icon as={ArrowRight} /></Button>
            <Button variant="glass" size="lg" onPress={() => router.replace('/home')}><Text>Skip, use sample answers</Text></Button>
          </Rise>
        </View>
      </View>
    </View>
  );
}
