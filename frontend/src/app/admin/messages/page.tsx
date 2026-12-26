"use client";

import { Inbox, Reply } from "lucide-react";
import { DashTitle } from "@/components/dash/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { useCompany } from "@/lib/company";

export default function Page() {
  const { messages } = useCompany();
  return (
    <>
      <DashTitle title="Messages">Messages people sent through the website.</DashTitle>
      {!messages.length && <Card variant="sage" size="lg"><CardContent><Inbox className="size-10" strokeWidth={1.75} aria-hidden /><CardTitle className="mt-4"><h2>No messages yet</h2></CardTitle></CardContent></Card>}
      <ul className="grid gap-3 lg:grid-cols-2">{messages.map((m) => <li key={m.id}><Card className="h-full"><CardContent className="flex h-full flex-col"><p className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground"><Badge variant="secondary">{m.role}</Badge>{m.when}</p><CardTitle className="mt-4"><h2>{m.name}</h2></CardTitle><p className="mt-2 mb-6 break-words whitespace-pre-line">{m.message}</p><Button asChild variant="outline" size="sm" className="mt-auto self-start"><a href={`mailto:${encodeURIComponent(m.email)}`}><Reply /> Answer by email</a></Button></CardContent></Card></li>)}</ul>
    </>
  );
}
