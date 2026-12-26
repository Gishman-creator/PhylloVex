import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { buzz } from '@/lib/buzz';
import { problem, WARNINGS } from '@/lib/data';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';
import { router, Tabs } from 'expo-router';
import { BellRing, House, Images, Settings, type LucideIcon } from '@/lib/icons';
import { Pressable, View } from 'react-native';
import Animated, { ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TABS: { name: 'home' | 'reports' | 'alerts' | 'settings'; label: string; icon: LucideIcon }[] = [
  { name: 'home', label: 'Home', icon: House },
  { name: 'reports', label: 'Photos', icon: Images },
  { name: 'alerts', label: 'Warnings', icon: BellRing },
  { name: 'settings', label: 'Settings', icon: Settings },
];

/** Fills the bottom of the screen from side to side, also behind the phone's own buttons. The camera is in Photos. */
function Bar({ current }: { current: string }) {
  const edge = useSafeAreaInsets();
  const { read, crops } = useApp();
  const unread = WARNINGS.filter((w) => !read.includes(w.id) && crops.includes(problem(w.problemId).crop)).length;
  return (
    <View role="tablist" className="bg-forest-deep absolute inset-x-0 bottom-0 flex-row rounded-t-3xl px-3" style={{ paddingBottom: edge.bottom }}>
      {TABS.map((t) => {
        const on = current === t.name;
        return (
          <Pressable key={t.name} role="tab" aria-selected={on} aria-label={t.name === 'alerts' && unread ? `${t.label}, ${unread} new` : t.label} onPress={() => { buzz(); router.navigate(`/${t.name}`); }} className={cn(FOCUS, 'h-18 flex-1 items-center justify-center')}>
            {on && <Animated.View entering={ZoomIn.duration(220).reduceMotion(ReduceMotion.System)} className="leaf-sm bg-sprout absolute h-12 w-16" />}
            <View><Icon as={t.icon} className={cn('size-7', on ? 'text-forest-deep' : 'text-white')} />{t.name === 'alerts' && unread > 0 && <View className="bg-rust border-forest-deep absolute -top-2 -right-3 size-5.5 items-center justify-center rounded-full border-2"><Text maxFontSizeMultiplier={1} className="font-strong text-[11px] leading-[14px] text-white">{unread}</Text></View>}</View>
          </Pressable>
        );
      })}
    </View>
  );
}
const FOCUS = 'web:outline-none web:focus-visible:ring-[3px] web:focus-visible:ring-sprout/70';

export default function Layout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={({ state }) => <Bar current={state.routes[state.index].name} />}>
      {TABS.map((t) => <Tabs.Screen key={t.name} name={t.name} options={{ title: t.label }} />)}
    </Tabs>
  );
}
