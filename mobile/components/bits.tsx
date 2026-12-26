import { KindIcon } from '@/components/brand';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { PHOTO, type Kind, type PhotoName, type ReportState } from '@/lib/data';
import { cn } from '@/lib/utils';
import { router } from 'expo-router';
import { ArrowLeft, Check, CloudOff, Send, UserRoundCheck, type LucideIcon } from '@/lib/icons';
import type { ReactNode } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function Photo({ name, className, label, blurry }: { name: PhotoName; className?: string; label?: string; blurry?: boolean }) {
  return (
    <View className={cn('bg-sage overflow-hidden', className)}>
      <Image source={PHOTO[name]} resizeMode="cover" blurRadius={blurry ? 7 : 0} accessibilityLabel={label} aria-hidden={!label} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} />
    </View>
  );
}

/** Slides a block in gently. Phones set to reduce motion skip it. */
export function Rise({ children, order = 0, className }: { children: ReactNode; order?: number; className?: string }) {
  return <Animated.View entering={FadeInDown.duration(380).delay(order * 70).reduceMotion(ReduceMotion.System)} className={className}>{children}</Animated.View>;
}

/** A page opened from a tab, with a back button and an optional button fixed at the bottom. */
export function Page({ title, children, footer, back }: { title: string; children: ReactNode; footer?: ReactNode; back?: () => void }) {
  const edge = useSafeAreaInsets();
  return (
    <View className="bg-background flex-1">
      <View className="flex-row items-center gap-3 px-4 pb-3" style={{ paddingTop: edge.top + 12 }}>
        <Button variant="outline" size="icon" aria-label="Back" onPress={back ?? goBack}><Icon as={ArrowLeft} /></Button>
        <Text variant="h2" aria-level="1" className="shrink">{title}</Text>
      </View>
      <ScrollView className="flex-1" contentContainerClassName="gap-3 px-4 pt-1" contentContainerStyle={{ paddingBottom: footer ? 20 : edge.bottom + 28 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      {footer ? <View className="border-border gap-2.5 border-t bg-white px-4 pt-4" style={{ paddingBottom: edge.bottom + 16 }}>{footer}</View> : null}
    </View>
  );
}
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/home'));

export function KindBadge({ kind }: { kind: Kind }) {
  return <Badge variant={kind}><KindIcon kind={kind} size={16} /><Text>{kind === 'pest' ? 'Pest' : 'Disease'}</Text></Badge>;
}

export const STATE: Record<ReportState, { label: string; badge: 'waiting' | 'quiet' | 'confirmed' | 'good'; icon: LucideIcon }> = {
  saved: { label: 'Waiting for signal', badge: 'waiting', icon: CloudOff },
  sent: { label: 'With a reviewer', badge: 'quiet', icon: Send },
  confirmed: { label: 'Confirmed', badge: 'confirmed', icon: UserRoundCheck },
  dismissed: { label: 'Checked, all fine', badge: 'good', icon: Check },
};
export function StateBadge({ state }: { state: ReportState }) {
  const s = STATE[state];
  return <Badge variant={s.badge}><Icon as={s.icon} className="size-4" /><Text>{s.label}</Text></Badge>;
}

/** The leaf-shaped picture tile used to lead a row or a card. */
export function Tile({ icon, className, dark }: { icon: LucideIcon; className?: string; dark?: boolean }) {
  return <View className={cn('leaf-xs size-12 shrink-0 items-center justify-center', dark ? 'bg-forest-deep' : 'bg-secondary', className)}><Icon as={icon} className={cn('size-6', dark ? 'text-sprout' : 'text-forest')} /></View>;
}

/** A whole card or row you can tap. With `holds`, it contains its own tick box or choice, which screen readers use instead. */
export function Tap({ children, onPress, label, className, selected, holds }: { children: ReactNode; onPress: () => void; label: string; className?: string; selected?: boolean; holds?: boolean }) {
  return <Pressable {...(holds ? { accessible: false, tabIndex: -1 as const } : { role: 'button' as const, 'aria-label': label, 'aria-pressed': selected })} onPress={onPress} className={cn('active:opacity-85 web:outline-none web:focus-visible:ring-[3px] web:focus-visible:ring-ring/60', className)}>{children}</Pressable>;
}

export const SampleNote = ({ className }: { className?: string }) => <Badge variant="waiting" className={className}><Text>Sample data</Text></Badge>;
