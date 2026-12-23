"use client";

import { useSyncExternalStore } from "react";

/** Preview settings live in memory only. Refreshing the page brings back these starting values. */
export type Notices = Record<string, { app: boolean; sms: boolean; email: boolean }>;
const START = {
  reviewer: {
    notices: {
      report: { app: true, sms: false, email: false },
      outbreak: { app: true, sms: true, email: true },
      help: { app: true, sms: true, email: false },
      second: { app: true, sms: false, email: true },
      summary: { app: false, sms: false, email: true },
    } as Notices,
    quiet: true, quietFrom: "20:00", quietTo: "06:00", urgent: true,
    lang: "en", warnLang: "en", km: 4, followUp: "7",
    away: false, cover: "Sample Reviewer B",
    large: false, calm: false,
  },
  admin: {
    notices: {
      application: { app: true, sms: false, email: true },
      progress: { app: true, sms: false, email: true },
      country: { app: true, sms: false, email: false },
      noReviewer: { app: true, sms: true, email: true },
      waiting: { app: true, sms: false, email: true },
      inactive: { app: true, sms: false, email: false },
      summary: { app: false, sms: false, email: true },
    } as Notices,
    limit: 75, group: 3, days: 7, inactive: "7",
    passMark: 80, trialSize: 10, minReviewers: 2, handOver: "24", applyOpen: true,
    lang: "en", farmerLangs: ["en"] as string[], firstLang: "en",
    keep: "12", training: true,
    large: false, calm: false,
  },
};
export type Settings = typeof START;
export type Role = keyof Settings;

let now: Settings = START;
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

export function useSettings<R extends Role>(role: R): Settings[R] {
  return useSyncExternalStore(subscribe, () => now, () => START)[role];
}
export function saveSettings<R extends Role>(role: R, next: Settings[R]) {
  now = { ...now, [role]: next };
  listeners.forEach((f) => f());
}
export const startSettings = <R extends Role>(role: R): Settings[R] => START[role];
