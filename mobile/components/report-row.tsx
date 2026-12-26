import { Photo, StateBadge, Tap } from '@/components/bits';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { problem, type Report } from '@/lib/data';
import { useApp } from '@/lib/store';
import { router } from 'expo-router';
import { ChevronRight } from '@/lib/icons';
import { View } from 'react-native';

export const reportName = (r: Report) => (r.state === 'dismissed' ? `Healthy ${r.crop.toLowerCase()}` : r.sure || r.state === 'confirmed' ? problem(r.problemId).name : `${r.crop}, not sure yet`);

export function ReportRow({ id }: { id: string }) {
  const r = useApp().reports.find((x) => x.id === id)!;
  const name = reportName(r);
  return (
    <Tap label={`${name}, ${r.when}`} onPress={() => router.push(`/report/${r.id}`)}>
      <Card size="sm" className="flex-row items-center gap-4"><Photo name={r.photo} className="leaf-sm size-22" /><View className="flex-1 gap-1"><Text className="font-title text-lg">{name}</Text><Text variant="small">{r.when}, {r.area}</Text><StateBadge state={r.state} /></View><Icon as={ChevronRight} className="text-muted-foreground" /></Card>
    </Tap>
  );
}
