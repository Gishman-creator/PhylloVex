"use client";

/** Everything the dashboards show. It is loaded from the backend, and loaded again after every change. */
import { useEffect, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { api, ApiError, messageOf } from "./api";
import { countryName } from "./places";
import type { CheckIn, NeedsHelp, Outbreak, Report, SecondCheck } from "./problems";

export type Stage = "check" | "test" | "trial" | "approved" | "declined";
export const STAGES: Record<Stage, string> = { check: "To check", test: "Photo test", trial: "Trial", approved: "Approved", declined: "Declined" };

/** What an administrator must tick before someone may take the photo test. */
export const CHECKS = [
  ["identity", "They are who they say they are", "Compare the name on their proof with the name they gave."],
  ["training", "Their training or work is real", "Look at the certificate, or contact the employer."],
  ["referee", "Someone vouches for them", "Contact the person they named."],
  ["interest", "No conflict of interest", "Read their answer about selling farm products."],
] as const;

export type Application = {
  id: string; code: string; name: string; email: string; country: string; place: string; crops: string[]; langs: string[];
  job: string; years: string; proof: string[]; file?: string; referee: string; interest: string;
  via: "applied" | "invited" | "more"; when: string; stage: Stage; checks: string[];
  question?: string; reply?: string; score?: number; trial?: { done: number; agreed: number }; reason?: string; person?: string; history: string[];
};

export type PersonStatus = "Active" | "Trial" | "Away" | "Invited" | "Paused";
export type PersonRole = "Reviewer" | "Lead reviewer" | "Administrator";
export type Person = { id: string; name: string; email?: string; invite?: string; role: PersonRole; country: string; places: string[]; crops: string[]; langs: string[]; status: PersonStatus; last: string };

export type Place = { name: string; farmers: number; waiting: number };
export type Country = { code: string; status: "open" | "preparing"; levels: string[]; langs: string[]; places: Place[]; ready: string[]; needs: string[]; waitlist: number };

/** What must be true before farmers in a country can join. Reviewer numbers are counted separately. */
export const READY = [
  ["crops", "First crops and problems chosen", "Picked with a plant health expert who knows the country."],
  ["advice", "Treatment advice approved", "It follows local pesticide rules."],
  ["langs", "Messages checked by fluent speakers", "In every language farmers there can choose."],
  ["rules", "Local rules checked", "Data protection, and who may issue pest warnings."],
] as const;

export const CROPS = ["Maize", "Beans", "Cassava", "Coffee"];
export const LANGS: Record<string, string> = { en: "English", fr: "French", rw: "Kinyarwanda", sw: "Swahili", es: "Spanish", pt: "Portuguese", ar: "Arabic", hi: "Hindi" };


export type Review = { places: string[]; reports: Report[]; outbreaks: Outbreak[]; sent: string[]; checkIns: CheckIn[]; needsHelp: NeedsHelp[]; secondChecks: SecondCheck[]; trialDecided: string[] };
export type Message = { id: string; name: string; email: string; role: string; message: string; when: string };
export type TrainingPhoto = { id: string; name: string; note: string; photo: string; blurred: boolean };
export type Company = {
  /** True while the backend holds invented people and reports. */
  sample: boolean;
  me: Person & { request?: { id: string; code: string } };
  countries: Country[]; people: Person[]; applications: Application[]; review: Review; messages: Message[];
  weeks: [string, number][]; packs: string[]; photos: TrainingPhoto[];
  settings: { reviewer: Record<string, unknown>; admin: Record<string, unknown> };
};

type Now = { state: "loading" | "ready" | "signed-out" | "offline"; data: Company | null };
let now: Now = { state: "loading", data: null };
const FIRST = now;
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const put = (next: Now) => { now = next; listeners.forEach((f) => f()); };

let asked = 0;
export async function refresh() {
  const mine = ++asked;
  try {
    const data = await api<Company>("/state");
    // A slower, older answer must not replace a newer one.
    if (mine === asked) put({ state: "ready", data });
  } catch (e) {
    if (mine !== asked) return;
    if (e instanceof ApiError && e.status === 401) put({ state: "signed-out", data: null });
    else if (!now.data) put({ state: "offline", data: null });
  }
}
export async function signOut() {
  await api("/sign-out", { method: "POST" });
  asked++;
  put({ state: "signed-out", data: null });
}

/** Used once, by the frame around the dashboards. Keeps the page fresh while it is open. */
export function useLoad() {
  useEffect(() => {
    void refresh();
    const again = () => { if (document.visibilityState === "visible") void refresh(); };
    const timer = setInterval(again, 60_000);
    addEventListener("focus", again);
    return () => { clearInterval(timer); removeEventListener("focus", again); };
  }, []);
  return useSyncExternalStore(subscribe, () => now, () => FIRST);
}
export const useCompany = () => {
  const { data } = useSyncExternalStore(subscribe, () => now, () => FIRST);
  if (!data) throw new Error("useCompany must be used inside a dashboard");
  return data;
};

/** Changes that are being saved right now, so a double click never sends the same thing twice. */
const saving = new Set<string>();

/** Saves a change, says so, and offers Undo when the backend can take it back. Returns true when it worked. */
export async function act(message: string, path: string, body: unknown = {}, { method, description }: { method?: string; description?: string } = {}) {
  const key = `${method ?? "POST"} ${path}`;
  if (saving.has(key)) return false;
  saving.add(key);
  try {
    const { event } = await api<{ event?: string }>(path, { method: method ?? "POST", body });
    await refresh();
    toast.success(message, { description, action: event ? { label: "Undo", onClick: () => void undo(event) } : undefined });
    return true;
  } catch (e) {
    toast.error(messageOf(e));
    void refresh();
    return false;
  } finally {
    saving.delete(key);
  }
}
async function undo(event: string) {
  try { await api(`/undo/${event}`, { method: "POST" }); await refresh(); toast.success("Undone"); } catch (e) { toast.error(messageOf(e)); void refresh(); }
}
/** For small switches: saves without a message, and only speaks up when something goes wrong. */
export async function save(path: string, body: unknown, method = "POST") {
  try { await api(path, { method, body }); } catch (e) { toast.error(messageOf(e)); }
  await refresh();
}

/** Who can decide about reports from a place. */
export function cover(c: Pick<Company, "people">, code: string, place: string) {
  const here = c.people.filter((p) => p.role !== "Administrator" && p.country === code && p.places.includes(place));
  const active = here.filter((p) => p.status === "Active");
  const state: "ok" | "trial" | "away" | "none" = active.length ? "ok" : here.some((p) => p.status === "Away") ? "away" : here.some((p) => p.status === "Trial") ? "trial" : "none";
  return { here, active, state };
}
export const activeReviewers = (c: Pick<Company, "people">, code: string) => c.people.filter((p) => p.role !== "Administrator" && p.country === code && p.status === "Active").length;

/** True when an administrator has something to do on this application. */
export const needsAdmin = (a: Application, trialSize: number) => (a.stage === "check" && (!a.question || !!a.reply)) || (a.stage === "test" && a.score !== undefined) || (a.stage === "trial" && !!a.trial && a.trial.done >= trialSize);

export const placeLabel = (p: { country: string; places?: string[]; place?: string }) => (!p.country ? "Everywhere" : `${(p.places ?? [p.place ?? ""]).join(" and ")}, ${countryName(p.country)}`);
