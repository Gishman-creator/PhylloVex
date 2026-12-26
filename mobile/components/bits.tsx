import { KindIcon } from '@/components/brand';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { PHOTO, type Kind, type PhotoName, type ReportState } from '@/lib/data';
import { cn } from '@/lib/utils';
import { router } from 'expo-router';
import { ArrowLeft, Check, ChevronRight, CloudOff, Send, UserRoundCheck, type LucideIcon } from '@/lib/icons';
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

/** The green top of a page. It runs up behind the phone's own signal and battery icons. */
export function Top({ title, children }: { title: string; children?: ReactNode }) {
  const edge = useSafeAreaInsets();
  return <View className="bg-forest-deep gap-4 px-5 pb-5" style={{ paddingTop: edge.top + 16 }}><Text variant="h1" className="text-white">{title}</Text>{children}</View>;
}

/** A page opened from a tab, with a back button and an optional button fixed at the bottom. */
export function Page({ title, children, footer, back }: { title: string; children: ReactNode; footer?: ReactNode; back?: () => void }) {
  const edge = useSafeAreaInsets();
  return (
    <View className="bg-background flex-1">
      <View className="bg-forest-deep flex-row items-center gap-2 px-3 pb-3" style={{ paddingTop: edge.top + 10 }}>
        <Button variant="ghost" size="icon" aria-label="Back" onPress={back ?? goBack} className="web:hover:bg-white/15 active:bg-white/15"><Icon as={ArrowLeft} className="text-white" /></Button>
        <Text variant="h2" aria-level="1" className="shrink text-white">{title}</Text>
      </View>
      <ScrollView className="flex-1" contentContainerClassName="gap-7 px-5 pt-6" contentContainerStyle={{ paddingBottom: footer ? 24 : edge.bottom + 28 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      {footer ? <View className="bg-background gap-1.5 px-5 pt-3" style={{ paddingBottom: edge.bottom + 12 }}>{footer}</View> : null}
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
const INK = { waiting: 'text-[#6b4600]', quiet: 'text-muted-foreground', confirmed: 'text-rust-deep', good: 'text-leaf' };
/** Where a photo is now: a small picture and a few words. */
export function StateLine({ state }: { state: ReportState }) {
  const s = STATE[state];
  return <View className="flex-row items-center gap-1.5"><Icon as={s.icon} className={cn('size-4', INK[s.badge])} /><Text className={cn('font-strong text-sm', INK[s.badge])}>{s.label}</Text></View>;
}

/** One line of a list. Thin lines keep items apart, so nothing needs a box. */
export function Row({ lead, title, children, onPress, label, className }: { lead?: ReactNode; title: string; children?: ReactNode; onPress: () => void; label: string; className?: string }) {
  return <Tap label={label} onPress={onPress} className={cn('border-border min-h-18 flex-row items-center gap-4 border-b py-4', className)}>{lead}<View className="flex-1 gap-0.5"><Text className="font-title text-lg">{title}</Text>{children}</View><Icon as={ChevronRight} className="text-forest size-5" /></Tap>;
}

/** Space the tab bar takes, so the end of a page is never hidden behind it. */
export const useBarSpace = () => useSafeAreaInsets().bottom + 96;

/** The leaf-shaped picture tile used to lead a row. */
export function Tile({ icon, className, ink = 'text-forest' }: { icon: LucideIcon; className?: string; ink?: string }) {
  return <View className={cn('leaf-xs size-12 shrink-0 items-center justify-center', 'bg-secondary', className)}><Icon as={icon} className={cn('size-6', ink)} /></View>;
}

/** A whole row or picture you can tap. With `holds`, it contains its own tick box or choice, which screen readers use instead. */
export function Tap({ children, onPress, label, className, selected, holds }: { children: ReactNode; onPress: () => void; label: string; className?: string; selected?: boolean; holds?: boolean }) {
  return <Pressable {...(holds ? { accessible: false, tabIndex: -1 as const } : { role: 'button' as const, 'aria-label': label, 'aria-pressed': selected })} onPress={onPress} className={cn('active:opacity-85 web:outline-none web:focus-visible:ring-[3px] web:focus-visible:ring-ring/60', className)}>{children}</Pressable>;
}
