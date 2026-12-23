import type { Metadata } from "next";
import { Unplug } from "lucide-react";
import { DashTitle } from "@/components/dash/shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SOURCES } from "@/lib/sample-data";

export const metadata: Metadata = { title: "Data sources" };
const Off = () => <Badge variant="quiet"><Unplug aria-hidden />Not connected</Badge>;

export default function Page() {
  return (
    <>
      <DashTitle title="Data sources">Outside information planned for PhylloVex. It gives background, and never confirms an outbreak alone.</DashTitle>
      <Card className="hidden py-2 lg:flex"><Table>
        <TableHeader><TableRow><TableHead>Source</TableHead><TableHead>What it is for</TableHead><TableHead>Still to do</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
        <TableBody>{SOURCES.map((s) => <TableRow key={s.name}><TableCell className="py-5 text-lg font-semibold">{s.name}</TableCell><TableCell>{s.use}</TableCell><TableCell className="text-muted-foreground">{s.note}</TableCell><TableCell><Off /></TableCell></TableRow>)}</TableBody>
      </Table></Card>
      <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">{SOURCES.map((s) => <li key={s.name}><Card className="h-full"><CardContent><Off /><CardTitle className="mt-4"><h2>{s.name}</h2></CardTitle><p className="mt-1">{s.use}</p><CardDescription className="mt-2">To do: {s.note[0].toLowerCase() + s.note.slice(1)}</CardDescription></CardContent></Card></li>)}</ul>
      <Card variant="sage" className="mt-3"><CardContent>Each source needs its licence and terms checked before it is connected.</CardContent></Card>
    </>
  );
}
