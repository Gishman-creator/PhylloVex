/**
 * SAMPLE DATA ONLY. Every person, report, outbreak and number here is invented
 * for the design preview. Place names are real, but the events are not.
 * Replace this file with real data when a backend exists.
 */
import type { PhotoName } from "@/lib/photos";

export type ReportStatus = "waiting" | "confirmed" | "dismissed";

/** A pest is a creature that eats the crop. A disease is an illness caused by a germ. */
export type Kind = "pest" | "disease";

export type Problem = { id: string; kind: Kind; about: { what: string; harm: string; spread: string; first: string }; name: string; crop: string; growers: string; photo: PhotoName; cropPhoto: PhotoName; signs: string[] };

// General background only. A plant health expert must check it before launch.
export const PROBLEMS: Problem[] = [
  { id: "faw", kind: "pest", about: { what: "The caterpillar of a moth", harm: "It eats maize leaves and the growing centre of the plant.", spread: "The moths fly, and can travel far.", first: "Look inside the curled young leaves. Crush any eggs and caterpillars by hand." }, name: "Fall armyworm", crop: "Maize", growers: "Maize growers", photo: "armyworm-leaf", cropPhoto: "maize", signs: ["Ragged holes in young leaves", "Damp, sawdust-like droppings in the whorl"] },
  { id: "clr", kind: "disease", about: { what: "An illness caused by a fungus", harm: "Leaves fall early, so the tree gives less coffee.", spread: "Wind and rain carry its orange powder.", first: "Remove badly affected leaves, and prune so air can move through the tree." }, name: "Coffee leaf rust", crop: "Coffee", growers: "Coffee growers", photo: "coffee-rust-2", cropPhoto: "coffee", signs: ["Orange powder under the leaf", "Pale yellow spots on top"] },
  { id: "cmd", kind: "disease", about: { what: "An illness caused by a virus", harm: "Leaves twist and shrink, and the roots stay small.", spread: "Whiteflies carry it, and so do cuttings from sick plants.", first: "Pull out sick plants, and take cuttings only from healthy ones." }, name: "Cassava mosaic disease", crop: "Cassava", growers: "Cassava growers", photo: "cassava", cropPhoto: "cassava-2", signs: ["Yellow and green patches", "Twisted or smaller leaves"] },
  { id: "br", kind: "disease", about: { what: "An illness caused by a fungus", harm: "Leaves dry up and drop, so plants give fewer beans.", spread: "Wind carries its powder, and wet leaves help it grow.", first: "Remove infected plants, and stay out of the field while leaves are wet." }, name: "Bean rust", crop: "Beans", growers: "Bean growers", photo: "bean-rust", cropPhoto: "beans", signs: ["Small rust-brown raised spots", "Yellow rings around the spots"] },
];
export const problem = (id: string) => PROBLEMS.find((p) => p.id === id)!;

export type Report = {
  id: string; photo: PhotoName; problemId: string; farmer: string; area: string; when: string; confidence: number;
  farmerSays: string; blurred?: boolean; context: string; lat: number; lng: number; status: ReportStatus; outbreakId?: string;
  /** The district it belongs to. Huye when left out. */
  region?: string; asked?: string;
};
export const regionOf = (x: { region?: string }) => x.region ?? "Huye";

export const REPORTS: Report[] = [
  { id: "R-1048", photo: "armyworm-leaf", problemId: "faw", farmer: "Farmer 214", area: "Mbazi", when: "25 min ago", confidence: 88, farmerSays: "The signs match", context: "Humid this week. Two similar reports within 2 km.", lat: -2.541, lng: 29.752, status: "waiting", outbreakId: "O-31" },
  { id: "R-1047", photo: "armyworm-ear", problemId: "faw", farmer: "Farmer 187", area: "Mbazi", when: "1 hour ago", confidence: 68, farmerSays: "Not certain", context: "Below the limit, so the app did not name a problem to the farmer. Two similar reports within 2 km.", lat: -2.549, lng: 29.741, status: "waiting", outbreakId: "O-31" },
  { id: "R-1045", photo: "coffee-rust", problemId: "clr", farmer: "Farmer 092", area: "Maraba", when: "3 hours ago", confidence: 82, farmerSays: "The signs match", context: "Warm days and wet leaves favour rust. Two similar reports within 3 km.", lat: -2.583, lng: 29.668, status: "waiting", outbreakId: "O-30" },
  { id: "R-1044", photo: "cassava", problemId: "cmd", farmer: "Farmer 305", area: "Tumba", when: "5 hours ago", confidence: 41, farmerSays: "Not certain", blurred: true, context: "The photo is out of focus. No similar reports nearby.", lat: -2.632, lng: 29.748, status: "waiting" },
  { id: "R-1041", photo: "armyworm-maize", problemId: "faw", farmer: "Farmer 121", area: "Mbazi", when: "Yesterday", confidence: 91, farmerSays: "The signs match", context: "Humid this week. Two similar reports within 2 km.", lat: -2.535, lng: 29.739, status: "waiting", outbreakId: "O-31" },
  { id: "R-1039", photo: "coffee-rust-3", problemId: "clr", farmer: "Farmer 078", area: "Maraba", when: "Yesterday", confidence: 79, farmerSays: "The signs match", context: "Two similar reports within 3 km.", lat: -2.592, lng: 29.657, status: "waiting", outbreakId: "O-30" },
  { id: "R-1036", photo: "coffee-rust-4", problemId: "clr", farmer: "Farmer 066", area: "Maraba", when: "2 days ago", confidence: 84, farmerSays: "The signs match", context: "Two similar reports within 3 km.", lat: -2.574, lng: 29.655, status: "waiting", outbreakId: "O-30" },
  { id: "R-1019", photo: "cassava-2", problemId: "cmd", farmer: "Farmer 150", area: "Ngoma", when: "8 days ago", confidence: 52, farmerSays: "Not certain", context: "The reviewer judged this to be dry-weather stress.", lat: -2.604, lng: 29.733, status: "dismissed" },
  { id: "R-1008", photo: "bean-rust", problemId: "br", farmer: "Farmer 240", area: "Simbi", when: "16 days ago", confidence: 86, farmerSays: "The signs match", context: "Confirmed after a field visit.", lat: -2.508, lng: 29.688, status: "confirmed", outbreakId: "O-27" },
  { id: "R-1006", photo: "bean-rust-2", problemId: "br", farmer: "Farmer 233", area: "Simbi", when: "17 days ago", confidence: 81, farmerSays: "The signs match", context: "Confirmed after a field visit.", lat: -2.516, lng: 29.697, status: "confirmed", outbreakId: "O-27" },
  { id: "R-1005", photo: "bean-rust-3", problemId: "br", farmer: "Farmer 219", area: "Simbi", when: "18 days ago", confidence: 77, farmerSays: "The signs match", context: "Confirmed after a field visit.", lat: -2.503, lng: 29.7, status: "confirmed", outbreakId: "O-27" },
  { id: "R-1050", photo: "cassava-2", problemId: "cmd", farmer: "Farmer 402", area: "Muganza", region: "Gisagara", when: "2 hours ago", confidence: 83, farmerSays: "The signs match", context: "Whiteflies seen on the plants. Two similar reports within 2 km.", lat: -2.701, lng: 29.872, status: "waiting", outbreakId: "O-33" },
  { id: "R-1049", photo: "cassava", problemId: "cmd", farmer: "Farmer 409", area: "Muganza", region: "Gisagara", when: "Yesterday", confidence: 78, farmerSays: "The signs match", context: "Two similar reports within 2 km.", lat: -2.708, lng: 29.884, status: "waiting", outbreakId: "O-33" },
  { id: "R-1046", photo: "cassava-2", problemId: "cmd", farmer: "Farmer 417", area: "Muganza", region: "Gisagara", when: "2 days ago", confidence: 76, farmerSays: "Not certain", context: "Two similar reports within 2 km.", lat: -2.713, lng: 29.868, status: "waiting", outbreakId: "O-33" },
];

export type Outbreak = { id: string; problemId: string; area: string; lat: number; lng: number; priority: "High" | "Medium" | "Watch"; window: string; reasons: string[]; reach: number; region?: string; across?: string };

export const OUTBREAKS: Outbreak[] = [
  { id: "O-31", problemId: "faw", area: "Mbazi", lat: -2.542, lng: 29.744, priority: "High", window: "3 reports in 2 days", reasons: ["Humidity is high this week", "Two of the three photos are strong matches", "Maize is at a young, vulnerable stage"], reach: 64 },
  { id: "O-30", problemId: "clr", area: "Maraba", lat: -2.583, lng: 29.66, priority: "Medium", window: "3 reports in 3 days", reasons: ["Warm, wet weather favours rust", "All three farmers say the signs match"], reach: 41 },
  { id: "O-27", problemId: "br", area: "Simbi", lat: -2.509, lng: 29.695, priority: "Watch", window: "3 reports in 2 days", reasons: ["Confirmed after a field visit", "No new reports since the warning"], reach: 38 },
  { id: "O-33", problemId: "cmd", area: "Muganza", region: "Gisagara", across: "BI", lat: -2.707, lng: 29.875, priority: "Medium", window: "3 reports in 3 days", reasons: ["Whiteflies were seen on the plants", "Close to the border with Burundi"], reach: 29 },
];

export const CHECK_INS: { id: string; region?: string; problemId: string; title: string; sent: number; yes: number; same: number; worse: number }[] = [
  { id: "O-27", problemId: "br", title: "Bean rust, Simbi", sent: 38, yes: 19, same: 8, worse: 2 },
  { id: "O-22", problemId: "faw", title: "Fall armyworm, Ngoma", sent: 29, yes: 15, same: 5, worse: 1 },
];
export const NEEDS_HELP: { who: string; where: string; region?: string; problem: string; tried: string }[] = [
  { who: "Farmer 233", where: "Simbi", problem: "Bean rust", tried: "Removed infected plants" },
  { who: "Farmer 251", where: "Simbi", problem: "Bean rust", tried: "Neem extract" },
  { who: "Farmer 164", where: "Ngoma", problem: "Fall armyworm", tried: "Hand-picking" },
];

/** Decisions made by people on trial. An experienced reviewer checks each one before it counts. */
export type SecondCheck = { id: string; by: string; app: string; photo: PhotoName; crop: string; place: string; when: string; said: string; why: string };
export const SECOND_CHECKS: SecondCheck[] = [
  { id: "T-18", by: "Sample Reviewer D", app: "A-186", photo: "armyworm-maize", crop: "Maize", place: "Gisagara", when: "1 hour ago", said: "faw", why: "Fresh holes, and a caterpillar in the whorl." },
  { id: "T-17", by: "Sample Reviewer D", app: "A-186", photo: "bean-rust", crop: "Beans", place: "Gisagara", when: "4 hours ago", said: "br", why: "Brown raised spots on most leaves." },
  { id: "T-16", by: "Sample Reviewer D", app: "A-186", photo: "armyworm-ear", crop: "Maize", place: "Gisagara", when: "Yesterday", said: "", why: "I could not see enough of the plant." },
];

export const WEEKS = [
  ["2 Nov", 9], ["9 Nov", 12], ["16 Nov", 11], ["23 Nov", 17], ["30 Nov", 15], ["7 Dec", 22], ["14 Dec", 19], ["21 Dec", 11],
] as const;

export const SOURCES = [
  { name: "GBIF", use: "Where species have been recorded", note: "Check licence for each dataset" },
  { name: "FAO FAMEWS", use: "Fall armyworm background information", note: "Ask about access and terms" },
  { name: "iNaturalist", use: "Photos for training", note: "Licences differ from photo to photo" },
  { name: "PlantDoc", use: "Field photos for training", note: "Check licence and credit" },
  { name: "Weather service", use: "Humidity, rain and wind", note: "Provider not chosen yet" },
  { name: "Country and region borders", use: "Sending reports to the right reviewer", note: "Find an official source for each country" },
];
