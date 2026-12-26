"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { RotateCcw, Unplug } from "lucide-react";
import { Mark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { refresh, useLoad } from "@/lib/company";
import type { Role } from "@/lib/settings";

/** Shows a dashboard only to someone who is signed in. The backend checks this again for every request. */
export function Gate({ role, children }: { role: Role; children: ReactNode }) {
  const { state, data } = useLoad();
  const router = useRouter();
  const wrong = role === "admin" && !!data && data.me.role !== "Administrator";
  useEffect(() => {
    if (state === "signed-out") router.replace("/sign-in");
    else if (wrong) router.replace("/reviewer");
  }, [state, wrong, router]);
  if (state === "ready" && !wrong) return children;
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f1f5ee] p-6 text-center">
      {state === "offline" ? (
        <div role="alert" className="max-w-md"><Unplug className="mx-auto size-12 text-forest" strokeWidth={1.6} aria-hidden /><h1 className="mt-5 text-3xl font-bold text-forest-deep">PhylloVex isn’t answering</h1><p className="mt-2 text-lg text-muted-foreground">Check your internet. If that works, our server may be resting for a moment.</p><Button className="mt-6" onClick={() => void refresh()}><RotateCcw /> Try again</Button></div>
      ) : <div role="status"><Mark className="mx-auto h-16 w-auto animate-pulse" /><p className="mt-4 text-lg font-medium text-muted-foreground">Opening your dashboard…</p></div>}
    </main>
  );
}
