"use client";

import { useEffect, useState } from "react";
import { api, messageOf } from "@/lib/api";
import type { Application } from "@/lib/company";

export type MyApplication = Pick<Application, "id" | "name" | "country" | "place" | "crops" | "stage" | "question" | "reply" | "reason" | "trial"> & { tested: boolean; needsPassword: boolean; trialSize: number };

/** One application, opened with the private reference its owner was given. */
export function useApplication(ref: string) {
  const [got, setGot] = useState<{ ref: string; a?: MyApplication; error?: string }>({ ref: "" });
  useEffect(() => {
    if (!ref) return;
    let gone = false;
    api<MyApplication>(`/applications/${encodeURIComponent(ref)}`).then((a) => !gone && setGot({ ref, a }), (e) => !gone && setGot({ ref, error: messageOf(e) }));
    return () => { gone = true; };
  }, [ref]);
  const mine = got.ref === ref ? got : undefined;
  return { a: mine?.a, error: mine?.error ?? "", setA: (a: MyApplication) => setGot({ ref, a }) };
}
