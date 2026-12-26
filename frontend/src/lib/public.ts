"use client";

/** What visitors may know: where PhylloVex is open, and whether people can apply. */
import { useSyncExternalStore } from "react";
import { api } from "./api";

export type PublicCountry = { code: string; status: "open" | "preparing"; levels: string[]; langs: string[]; needs: string[]; places: { name: string; cover: "ok" | "away" | "trial" | "none" }[] };
export type Public = { state: "loading" | "ready" | "offline"; countries: PublicCountry[]; settings: { applyOpen: boolean; trialSize: number } };

const FIRST: Public = { state: "loading", countries: [], settings: { applyOpen: true, trialSize: 10 } };
let now = FIRST;
let started = 0;
const listeners = new Set<() => void>();
const put = (next: Public) => { now = next; listeners.forEach((f) => f()); };
function load() {
  if (Date.now() - started < 30_000 && now.state !== "offline") return;
  started = Date.now();
  api<Omit<Public, "state">>("/public").then((d) => put({ ...d, state: "ready" }), () => { if (now.state !== "ready") put({ ...FIRST, state: "offline" }); });
}
const subscribe = (f: () => void) => { listeners.add(f); load(); return () => { listeners.delete(f); }; };
export const usePublic = () => useSyncExternalStore(subscribe, () => now, () => FIRST);
