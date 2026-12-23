"use client";

/**
 * SAMPLE DATA ONLY. Countries, people and applications for the design preview.
 * Everything lives in memory: actions on one page show up on the others until the page is refreshed.
 */
import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { countryName } from "./places";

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
  id: string; name: string; email: string; country: string; place: string; crops: string[]; langs: string[];
  job: string; years: string; proof: string[]; referee: string; interest: string;
  via: "applied" | "invited" | "more"; when: string; stage: Stage; checks: string[];
  question?: string; reply?: string; score?: number; trial?: { done: number; agreed: number }; reason?: string; person?: string; history: string[];
};

export type PersonStatus = "Active" | "Trial" | "Away" | "Invited" | "Paused";
export type PersonRole = "Reviewer" | "Lead reviewer" | "Administrator";
export type Person = { id: string; name: string; email?: string; role: PersonRole; country: string; places: string[]; crops: string[]; langs: string[]; status: PersonStatus; last: string };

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

export type Company = { countries: Country[]; people: Person[]; applications: Application[]; next: number; judged: Record<string, boolean> };

const applied = "Applied on the website";
const START: Company = {
  next: 205, judged: {},
  countries: [
    { code: "RW", status: "open", levels: ["Province", "District", "Sector"], langs: ["en", "fr", "rw"], ready: ["crops", "advice", "langs", "rules"], needs: ["Beans", "Maize"], waitlist: 0,
      places: [{ name: "Huye", farmers: 437, waiting: 7 }, { name: "Gisagara", farmers: 120, waiting: 3 }, { name: "Nyanza", farmers: 96, waiting: 1 }, { name: "Nyamagabe", farmers: 64, waiting: 1 }] },
    { code: "KE", status: "preparing", levels: ["County", "Sub-county", "Ward"], langs: ["en", "sw"], ready: ["crops", "langs"], needs: ["Maize", "Coffee"], waitlist: 23,
      places: [{ name: "Nakuru", farmers: 0, waiting: 0 }, { name: "Kiambu", farmers: 0, waiting: 0 }] },
    { code: "UG", status: "preparing", levels: ["District", "County", "Sub-county"], langs: ["en", "sw"], ready: ["crops"], needs: ["Cassava"], waitlist: 14,
      places: [{ name: "Mbarara", farmers: 0, waiting: 0 }] },
  ],
  people: [
    { id: "p1", name: "Sample Reviewer A", role: "Lead reviewer", country: "RW", places: ["Huye", "Gisagara"], crops: ["Maize", "Beans", "Cassava", "Coffee"], langs: ["en", "fr"], status: "Active", last: "Today" },
    { id: "p2", name: "Sample Reviewer B", role: "Reviewer", country: "RW", places: ["Huye"], crops: ["Coffee", "Beans"], langs: ["en", "rw"], status: "Active", last: "Today" },
    { id: "p3", name: "Sample Reviewer C", role: "Reviewer", country: "RW", places: ["Nyanza"], crops: ["Maize", "Cassava"], langs: ["fr", "rw"], status: "Away", last: "9 days ago" },
    { id: "p4", name: "Sample Reviewer D", role: "Reviewer", country: "RW", places: ["Gisagara"], crops: ["Maize", "Beans"], langs: ["en", "rw"], status: "Trial", last: "Yesterday" },
    { id: "p5", name: "Sample Reviewer E", role: "Reviewer", country: "RW", places: ["Huye"], crops: ["Cassava"], langs: ["rw"], status: "Trial", last: "Today" },
    { id: "p6", name: "Sample Reviewer F", role: "Reviewer", country: "KE", places: ["Nakuru"], crops: ["Maize"], langs: ["en", "sw"], status: "Active", last: "Yesterday" },
    { id: "p7", name: "Sample Reviewer G", email: "reviewer.g@example.com", role: "Reviewer", country: "KE", places: ["Kiambu"], crops: ["Coffee"], langs: ["en"], status: "Invited", last: "Never" },
    { id: "p8", name: "Sample Admin", role: "Administrator", country: "", places: [], crops: [], langs: ["en"], status: "Active", last: "Today" },
  ],
  applications: [
    { id: "A-204", name: "Sample Applicant K", email: "applicant.k@example.com", country: "RW", place: "Nyamagabe", crops: ["Maize", "Beans"], langs: ["en", "rw"], job: "Extension officer or farm adviser", years: "3 to 5 years", proof: ["Diploma or certificate", "Work ID"], referee: "Sample Referee 1, former supervisor", interest: "", via: "applied", when: "Today", stage: "check", checks: [], history: [`${applied}, today`] },
    { id: "A-203", name: "Sample Applicant J", email: "applicant.j@example.com", country: "KE", place: "Nakuru", crops: ["Maize"], langs: ["en", "sw"], job: "Agronomist", years: "More than 5 years", proof: ["Professional registration"], referee: "Sample Referee 2, colleague", interest: "Works part time for a shop that sells farm chemicals.", via: "applied", when: "Yesterday", stage: "check", checks: ["identity"], history: [`${applied}, yesterday`] },
    { id: "A-201", name: "Sample Applicant H", email: "applicant.h@example.com", country: "RW", place: "Nyanza", crops: ["Coffee"], langs: ["fr", "rw"], job: "Researcher or lecturer", years: "3 to 5 years", proof: ["Diploma or certificate"], referee: "Sample Referee 3, department head", interest: "", via: "applied", when: "3 days ago", stage: "test", checks: ["identity", "training", "referee", "interest"], history: [`${applied}, 3 days ago`, "Checks finished, photo test sent"] },
    { id: "A-198", name: "Sample Applicant G", email: "applicant.g@example.com", country: "KE", place: "Kiambu", crops: ["Coffee", "Beans"], langs: ["en"], job: "Farmer with training", years: "1 to 2 years", proof: ["Letter from an employer or cooperative"], referee: "Sample Referee 4, cooperative leader", interest: "", via: "applied", when: "5 days ago", stage: "test", checks: ["identity", "training", "referee", "interest"], score: 60, history: [`${applied}, 5 days ago`, "Checks finished, photo test sent", "Finished the photo test: 60%"] },
    { id: "A-195", name: "Sample Applicant F", email: "applicant.f@example.com", country: "UG", place: "Mbarara", crops: ["Cassava"], langs: ["en"], job: "Plant health expert", years: "More than 5 years", proof: ["Diploma or certificate", "Professional registration"], referee: "Sample Referee 5, colleague", interest: "", via: "invited", when: "6 days ago", stage: "test", checks: ["identity", "training", "referee", "interest"], score: 100, history: ["Accepted an invitation, 6 days ago", "Checks finished, photo test sent", "Finished the photo test: 100%"] },
    { id: "A-190", name: "Sample Reviewer E", email: "reviewer.e@example.com", country: "RW", place: "Huye", crops: ["Cassava"], langs: ["rw"], job: "Extension officer or farm adviser", years: "3 to 5 years", proof: ["Work ID"], referee: "Sample Referee 6, supervisor", interest: "", via: "applied", when: "3 weeks ago", stage: "trial", checks: ["identity", "training", "referee", "interest"], score: 80, trial: { done: 10, agreed: 9 }, person: "p5", history: [`${applied}, 3 weeks ago`, "Passed the photo test: 80%", "Trial finished: agreed on 9 of 10"] },
    { id: "A-186", name: "Sample Reviewer D", email: "reviewer.d@example.com", country: "RW", place: "Gisagara", crops: ["Maize", "Beans"], langs: ["en", "rw"], job: "Agronomist", years: "1 to 2 years", proof: ["Diploma or certificate"], referee: "Sample Referee 7, lecturer", interest: "", via: "applied", when: "4 weeks ago", stage: "trial", checks: ["identity", "training", "referee", "interest"], score: 100, trial: { done: 4, agreed: 4 }, person: "p4", history: [`${applied}, 4 weeks ago`, "Passed the photo test: 100%", "Trial started"] },
    { id: "A-171", name: "Sample Applicant B", email: "applicant.b@example.com", country: "RW", place: "Huye", crops: ["Coffee"], langs: ["en"], job: "Farm supply seller", years: "1 to 2 years", proof: ["Work ID"], referee: "Sample Referee 8, employer", interest: "Owns a shop that sells pesticides.", via: "applied", when: "6 weeks ago", stage: "declined", checks: ["identity"], reason: "They sell the products a reviewer may advise on.", history: [`${applied}, 6 weeks ago`, "Declined"] },
  ],
};

let now: Company = START;
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const put = (next: Company) => { now = next; listeners.forEach((f) => f()); };

export const useCompany = () => useSyncExternalStore(subscribe, () => now, () => START);
export const change = (fn: (c: Company) => Company) => put(fn(now));

/** Makes a change, says so, and offers Undo. */
export function act(message: string, fn: (c: Company) => Company, description = "Preview only. Nothing was saved or sent.") {
  const before = now;
  put(fn(now));
  toast.success(message, { description, action: { label: "Undo", onClick: () => put(before) } });
}

export const editApp = (id: string, patch: Partial<Application>, note?: string) => (c: Company): Company => ({
  ...c, applications: c.applications.map((a) => (a.id === id ? { ...a, ...patch, history: note ? [...a.history, note] : a.history } : a)),
});
export const editPerson = (id: string, patch: Partial<Person>) => (c: Company): Company => ({ ...c, people: c.people.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
export const editCountry = (code: string, patch: Partial<Country>) => (c: Company): Company => ({ ...c, countries: c.countries.map((x) => (x.code === code ? { ...x, ...patch } : x)) });

/** Adds a place to a country unless it is already there, so invitations and applications never create doubles. */
const withPlace = (c: Company, code: string, name: string): Company => {
  if (!code || !name) return c;
  const has = c.countries.find((x) => x.code === code);
  const place = { name, farmers: 0, waiting: 0 };
  if (!has) return { ...c, countries: [...c.countries, { ...blankCountry(code), places: [place] }] };
  return has.places.some((p) => p.name.toLowerCase() === name.toLowerCase()) ? c : editCountry(code, { places: [...has.places, place] })(c);
};
export const blankCountry = (code: string): Country => ({ code, status: "preparing", levels: ["Region", "District", "Local area"], langs: ["en"], places: [], ready: [], needs: [], waitlist: 0 });

export type NewApplication = Pick<Application, "name" | "email" | "country" | "place" | "crops" | "langs" | "job" | "years" | "proof" | "referee" | "interest" | "via"> & { person?: string };

/** Returns the reference number the applicant keeps. */
export function apply(a: NewApplication) {
  const id = `A-${now.next}`;
  const note = { applied: `${applied}, just now`, invited: "Accepted an invitation, just now", more: "Asked for more crops or places, just now" }[a.via];
  const people = a.via === "invited" ? now.people.filter((p) => p.id !== a.person) : now.people;
  put({ ...now, next: now.next + 1, people, applications: [{ ...a, person: a.via === "more" ? a.person : undefined, id, when: "Just now", stage: "check", checks: a.via === "more" ? ["identity", "training", "referee", "interest"] : [], history: [note] }, ...now.applications] });
  return id;
}

const personFrom = (a: Application, status: PersonStatus): Person => ({ id: `n-${a.id}`, name: a.name, email: a.email, role: "Reviewer", country: a.country, places: [a.place], crops: a.crops, langs: a.langs, status, last: "Just now" });
const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];

export const startTrial = (a: Application) => (c: Company) => {
  const p = personFrom(a, "Trial");
  return withPlace(editApp(a.id, { stage: "trial", trial: { done: 0, agreed: 0 }, person: p.id }, "Trial started")({ ...c, people: [p, ...c.people] }), a.country, a.place);
};
export const approve = (a: Application) => (c: Company) => {
  const done = editApp(a.id, { stage: "approved" }, "Approved")(c);
  const p = c.people.find((x) => x.id === a.person);
  if (!p) return withPlace({ ...done, people: [personFrom(a, "Active"), ...done.people] }, a.country, a.place);
  return withPlace(editPerson(p.id, a.via === "more" ? { crops: union(p.crops, a.crops), places: union(p.places, [a.place]) } : { status: "Active" })(done), a.country, a.place);
};
/** Someone on trial loses access when declined. A reviewer who only asked for more keeps what they had. */
export const decline = (a: Application, reason: string) => (c: Company) => {
  const next = editApp(a.id, { stage: "declined", reason }, "Declined")(c);
  return a.stage === "trial" ? { ...next, people: next.people.filter((p) => p.id !== a.person) } : next;
};
/** An experienced reviewer agrees or disagrees with a trial decision. The applicant's trial moves on by one. */
export const judge = (id: string, app: string, agree: boolean) => (c: Company): Company => {
  const a = c.applications.find((x) => x.id === app);
  const next = { ...c, judged: { ...c.judged, [id]: agree } };
  return a?.trial && a.stage === "trial" ? editApp(app, { trial: { done: a.trial.done + 1, agreed: a.trial.agreed + (agree ? 1 : 0) } })(next) : next;
};
export const invite = (p: Omit<Person, "id" | "status" | "last">) => (c: Company): Company => p.places.reduce((x, place) => withPlace(x, p.country, place), { ...c, next: c.next + 1, people: [{ ...p, id: `i-${c.next}`, status: "Invited" as const, last: "Never" }, ...c.people] });

/** Who can decide about reports from a place. */
export function cover(c: Company, code: string, place: string) {
  const here = c.people.filter((p) => p.role !== "Administrator" && p.country === code && p.places.includes(place));
  const active = here.filter((p) => p.status === "Active");
  const state: "ok" | "trial" | "away" | "none" = active.length ? "ok" : here.some((p) => p.status === "Away") ? "away" : here.some((p) => p.status === "Trial") ? "trial" : "none";
  return { here, active, state };
}
export const activeReviewers = (c: Company, code: string) => c.people.filter((p) => p.role !== "Administrator" && p.country === code && p.status === "Active").length;

/** True when an administrator has something to do on this application. */
export const needsAdmin = (a: Application, trialSize: number) => (a.stage === "check" && (!a.question || !!a.reply)) || (a.stage === "test" && a.score !== undefined) || (a.stage === "trial" && !!a.trial && a.trial.done >= trialSize);

export const placeLabel = (p: { country: string; places?: string[]; place?: string }) => (!p.country ? "Everywhere" : `${(p.places ?? [p.place ?? ""]).join(" and ")}, ${countryName(p.country)}`);
