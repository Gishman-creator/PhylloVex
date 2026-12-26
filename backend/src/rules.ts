/** The rules of PhylloVex, kept free of database and web code so they are easy to read and test. */

export const CROPS = ["Maize", "Beans", "Cassava", "Coffee"] as const;
export const LANGS = ["en", "fr", "rw", "sw", "es", "pt", "ar", "hi"] as const;
export const CHECKS = ["identity", "training", "referee", "interest"] as const;
export const READY = ["crops", "advice", "langs", "rules"] as const;

export const PROBLEMS = {
  faw: { name: "Fall armyworm", crop: "Maize", kind: "pest", sign: "ragged holes in young leaves" },
  clr: { name: "Coffee leaf rust", crop: "Coffee", kind: "disease", sign: "orange powder under the leaf" },
  cmd: { name: "Cassava mosaic disease", crop: "Cassava", kind: "disease", sign: "yellow and green patches" },
  br: { name: "Bean rust", crop: "Beans", kind: "disease", sign: "small rust-brown raised spots" },
} as const;
export type ProblemId = keyof typeof PROBLEMS;
export const PROBLEM_IDS = Object.keys(PROBLEMS) as [ProblemId, ...ProblemId[]];

/** Example questions. Plant health experts must write the real ones, with photos that are not on the website. */
export const TEST = [
  { photo: "armyworm-leaf", answer: "faw" },
  { photo: "coffee-rust-3", answer: "clr" },
  { photo: "bean-rust-2", answer: "br" },
  { photo: "cassava", answer: "ok" },
  { photo: "bean-rust-3", answer: "cant", blur: true },
];
export const scoreOf = (answers: string[]) => Math.round((answers.filter((a, i) => a === TEST[i]?.answer).length / TEST.length) * 100);

/** Company-wide rules an administrator can change on the settings page. */
export const RULES = {
  limit: 75, group: 3, days: 7, inactive: "7",
  passMark: 80, trialSize: 10, minReviewers: 2, handOver: "24", applyOpen: true,
  farmerLangs: ["en"] as string[], firstLang: "en", keep: "12", training: true,
};
export type Rules = typeof RULES;

/** Straight-line distance between two points on the ground, in kilometres. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Reports of the same problem closer than this can belong to one outbreak. */
export const NEAR_KM = 3;

type Point = { lat: number; lng: number };
export const middle = (list: Point[]): Point => ({ lat: list.reduce((n, p) => n + p.lat, 0) / list.length, lng: list.reduce((n, p) => n + p.lng, 0) / list.length });

/** How urgent a new group is, with the reasons in plain words. */
export function priorityOf(list: { confidence: number; created_at: Date }[], limit: number): { priority: "High" | "Medium"; reasons: string[] } {
  const clear = list.filter((r) => r.confidence >= limit).length;
  const times = list.map((r) => +r.created_at);
  const quick = Math.max(...times) - Math.min(...times) <= 2 * 86400_000;
  return {
    priority: quick && clear * 2 > list.length ? "High" : "Medium",
    reasons: [`${clear} of the ${list.length} photos ${clear === 1 ? "is a strong match" : "are strong matches"}`, quick ? "The reports arrived within two days" : "The reports arrived over several days"],
  };
}

type Cover = { role: string; country: string; places: string[]; status: string };
/** Whether anyone can decide about reports from a place. */
export function coverOf(people: Cover[], country: string, place: string): "ok" | "away" | "trial" | "none" {
  const here = people.filter((p) => p.role !== "Administrator" && p.country === country && p.places.includes(place));
  return here.some((p) => p.status === "Active") ? "ok" : here.some((p) => p.status === "Away") ? "away" : here.some((p) => p.status === "Trial") ? "trial" : "none";
}

const FR: Record<ProblemId, [string, string]> = { faw: ["Chenille légionnaire d’automne", "votre maïs"], clr: ["Rouille du caféier", "vos caféiers"], cmd: ["Mosaïque du manioc", "votre manioc"], br: ["Rouille du haricot", "vos haricots"] };
/** The words farmers receive. Languages without a text written by a fluent speaker return null and cannot be sent. */
export function warningText(id: ProblemId, km: number, lang: string): string | null {
  const p = PROBLEMS[id];
  if (lang === "en") return `PhylloVex ${p.kind} warning: our reviewers confirmed ${p.name.toLowerCase()} within ${km} km of you. Check your ${p.crop.toLowerCase()} this week. Look for: ${p.sign}.`;
  if (lang === "fr") return `PhylloVex, alerte ${p.kind === "pest" ? "ravageur" : "maladie"} : ${FR[id][0]} : cas confirmé à moins de ${km} km. Vérifiez ${FR[id][1]} cette semaine.`;
  return null;
}

/** "25 min ago", "Yesterday", "3 weeks ago". */
export function ago(d: Date | string | null, now = Date.now()): string {
  if (!d) return "Never";
  const m = Math.floor((now - +new Date(d)) / 60000);
  if (m < 2) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} ${h === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(h / 24);
  if (days === 1) return "Yesterday";
  if (days < 21) return `${days} days ago`;
  return `${Math.floor(days / 7)} weeks ago`;
}
/** "3 reports in 2 days" */
export function windowOf(times: (Date | string)[]) {
  const t = times.map((x) => +new Date(x));
  const days = Math.max(1, Math.ceil((Math.max(...t) - Math.min(...t)) / 86400_000));
  return `${times.length} ${times.length === 1 ? "report" : "reports"} in ${days} ${days === 1 ? "day" : "days"}`;
}
