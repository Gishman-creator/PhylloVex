import { useSyncExternalStore } from 'react';
import { REPORTS, type Crop, type Report } from './data';

/** Lives only while the app is open. Real saving comes when the app is connected to the backend. */
export type State = {
  crops: Crop[]; country: string; place: string; warnBy: 'app' | 'sms' | 'both'; phone: string;
  quiet: boolean; dataSaver: boolean; offline: boolean;
  reports: Report[]; read: string[]; checkIn: 'yes' | 'same' | 'worse' | null; tried: string; askedForHelp: boolean;
};
export const FIRST: State = { crops: ['Maize', 'Beans', 'Coffee'], country: 'RW', place: 'Huye', warnBy: 'app', phone: '', quiet: true, dataSaver: true, offline: false, reports: REPORTS, read: ['W-24'], checkIn: null, tried: '', askedForHelp: false };

let now = FIRST;
const listeners = new Set<() => void>();
export const set = (part: Partial<State>) => { now = { ...now, ...part }; listeners.forEach((f) => f()); };
export const get = () => now;
export const useApp = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => now, () => FIRST);

let next = 1053;
export function addReport(r: Omit<Report, 'id' | 'when' | 'area' | 'state'>) {
  const report: Report = { ...r, id: `R-${next++}`, when: 'Just now', area: 'Mbazi', state: now.offline ? 'saved' : 'sent' };
  set({ reports: [report, ...now.reports] });
  return report;
}
/** When the signal comes back, everything that was waiting goes out by itself. */
export function setOffline(offline: boolean) {
  set({ offline, reports: offline ? now.reports : now.reports.map((r) => (r.state === 'saved' ? { ...r, state: 'sent' } : r)) });
}
