"use client";

import { useSyncExternalStore } from "react";
import { NewPassword } from "@/components/site/new-password";
import { Card, CardContent } from "@/components/ui/card";

const subscribe = (f: () => void) => { addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); };

/** The secret sits after the "#" in the link, so it is never sent along when a page loads. */
export function PasswordFromLink() {
  const token = useSyncExternalStore(subscribe, () => location.hash.slice(1), () => "");
  return (
    <Card size="lg" className="mx-auto max-w-xl"><CardContent>
      <h1 className="text-4xl font-bold text-forest-deep">Choose a new password</h1>
      {token ? <div className="mt-6"><NewPassword path="/new-password" token={token} /></div> : <p className="mt-4 text-lg text-muted-foreground">This page needs a private link from a PhylloVex administrator.</p>}
    </CardContent></Card>
  );
}
