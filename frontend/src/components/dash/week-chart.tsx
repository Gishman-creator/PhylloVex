"use client";

import { Bar, BarChart, CartesianGrid, LabelList, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCompany } from "@/lib/company";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function WeekChart({ className }: { className?: string }) {
  const DATA = useCompany().weeks.map(([week, reports]) => ({ week: day.format(new Date(week)), reports }));
  return (
    <Card size="lg" className={className}>
      <Tabs defaultValue="chart" className="grow gap-4">
        <CardHeader className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle><h2>Reports each week</h2></CardTitle><CardDescription>By the week starting. This week isn’t finished.</CardDescription></div><TabsList><TabsTrigger value="chart">Chart</TabsTrigger><TabsTrigger value="table">Table</TabsTrigger></TabsList></CardHeader>
        <CardContent className="grow">
          <TabsContent value="chart" className="h-full">
            <ChartContainer config={{ reports: { label: "Reports", color: "var(--chart-1)" } }} className="aspect-auto h-72 w-full text-sm">
              <BarChart accessibilityLayer data={DATA} margin={{ top: 26, left: 0, right: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={10} interval="preserveStartEnd" />
                <ChartTooltip cursor={{ fill: "var(--muted)" }} content={<ChartTooltipContent />} />
                <Bar dataKey="reports" fill="var(--color-reports)" radius={[4, 4, 0, 0]} maxBarSize={52}><LabelList dataKey="reports" position="top" className="fill-foreground" fontSize={14} fontWeight={600} /></Bar>
              </BarChart>
            </ChartContainer>
          </TabsContent>
          <TabsContent value="table"><Table><TableHeader><TableRow><TableHead>Week starting</TableHead><TableHead className="text-right">Reports</TableHead></TableRow></TableHeader><TableBody>{DATA.map((d) => <TableRow key={d.week}><TableCell className="py-2">{d.week}</TableCell><TableCell className="py-2 text-right font-semibold tabular-nums">{d.reports}</TableCell></TableRow>)}</TableBody></Table></TabsContent>
        </CardContent>
      </Tabs>
    </Card>
  );
}
