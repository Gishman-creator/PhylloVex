import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { buzz } from '@/lib/buzz';
import { problem, WARNINGS } from '@/lib/data';
import { useApp } from '@/lib/store';
import { cn } from '@/lib/utils';
import { router, Tabs } from 'expo-router';
import { BellRing, Camera, House, Images, Settings, type LucideIcon } from '@/lib/icons';
import { Fragment } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TABS: { name: 'home' | 'reports' | 'alerts' | 'settings'; label: string; icon: LucideIcon }[] = [
  { name: 'home', label: 'Home', icon: House },
  { name: 'reports', label: 'Photos', icon: Images },
  { name: 'alerts', label: 'Warnings', icon: BellRing },
  { name: 'settings', label: 'Settings', icon: Settings },
];

/** The camera is always in the middle, because taking a photo is what the app is for. */
function Bar({ current }: { current: string }) {
  const edge = useSafeAreaInsets();
  const { read, crops } = useApp();
  const unread = WARNINGS.filter((w) => !read.includes(w.id) && crops.includes(problem(w.problemId).crop)).length;
  return (
    <View role="tablist" className="border-border flex-row items-end justify-between border-t bg-white px-2 pt-2" style={{ paddingBottom: Math.max(edge.bottom, 10) }}>
      {TABS.map((t, i) => {
        const on = current === t.name;
        return (
          <Fragment key={t.name}>
            {i === 2 && <Button variant="default" size="icon" aria-label="Check a plant" onPress={() => { buzz(); router.push('/check'); }} className="leaf-sm bg-forest -mt-8 size-18 border-4 border-white"><Icon as={Camera} className="text-sprout size-8" /></Button>}
            <Pressable role="tab" aria-selected={on} aria-label={t.name === 'alerts' && unread ? `${t.label}, ${unread} new` : t.label} onPress={() => { buzz(); router.navigate(`/${t.name}`); }} className="web:outline-none web:focus-visible:ring-[3px] web:focus-visible:ring-ring/60 min-h-14 flex-1 items-center gap-0.5">
              <View className={cn('leaf-xs h-8 w-14 items-center justify-center', on && 'bg-sprout')}><Icon as={t.icon} className={cn('size-6', on ? 'text-forest-deep' : 'text-muted-foreground')} />{t.name === 'alerts' && unread > 0 && <View className="bg-rust absolute -top-1 right-1.5 size-5 items-center justify-center rounded-full"><Text className="font-strong text-xs text-white">{unread}</Text></View>}</View>
              <Text className={cn('text-xs', on ? 'font-strong text-forest-deep' : 'text-muted-foreground')}>{t.label}</Text>
            </Pressable>
          </Fragment>
        );
      })}
    </View>
  );
}

export default function Layout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={({ state }) => <Bar current={state.routes[state.index].name} />}>
      {TABS.map((t) => <Tabs.Screen key={t.name} name={t.name} options={{ title: t.label }} />)}
    </Tabs>
  );
}
