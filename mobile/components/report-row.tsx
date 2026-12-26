import { Photo, Row, StateLine } from '@/components/bits';
import { Text } from '@/components/ui/text';
import { problem, type Report } from '@/lib/data';
import { useApp } from '@/lib/store';
import { router } from 'expo-router';

export const reportName = (r: Report) => (r.state === 'dismissed' ? `Healthy ${r.crop.toLowerCase()}` : r.sure || r.state === 'confirmed' ? problem(r.problemId).name : `${r.crop}, not sure yet`);

export function ReportRow({ id }: { id: string }) {
  const r = useApp().reports.find((x) => x.id === id)!;
  const name = reportName(r);
  return (
    <Row label={`${name}, ${r.when}`} title={name} lead={<Photo name={r.photo} className="leaf-sm size-20" />} onPress={() => router.push(`/report/${r.id}`)}>
      <Text variant="small">{r.when}, {r.area}</Text><StateLine state={r.state} />
    </Row>
  );
}
