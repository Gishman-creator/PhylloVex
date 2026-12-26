/** Pests, diseases and the shapes of the review data. The reports themselves come from the backend. */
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
  id: string; photo: string; problemId: string; farmer: string; area: string; when: string; confidence: number;
  farmerSays: string; blurred?: boolean; context: string; lat: number; lng: number; status: ReportStatus; outbreakId?: string;
  /** The place it belongs to, such as a district. */
  region: string; asked?: string;
};
export type Outbreak = { id: string; problemId: string; area: string; region: string; lat: number; lng: number; priority: "High" | "Medium" | "Watch"; window: string; reasons: string[]; across?: string; /** How many farmers would be warned, for each distance in kilometres. */ reach: Record<string, number> };
export type CheckIn = { id: string; region: string; problemId: string; title: string; sent: number; yes: number; same: number; worse: number };
export type NeedsHelp = { id: string; who: string; where: string; region: string; problem: string; tried: string; contacted: boolean };
/** A decision by someone on trial. A lead reviewer checks each one before it counts. */
export type SecondCheck = { id: string; by: string; done: number; photo: string; crop: string; place: string; when: string; said: string; why: string; agreed?: boolean };

export const SOURCES = [
  { name: "GBIF", use: "Where species have been recorded", note: "Check licence for each dataset" },
  { name: "FAO FAMEWS", use: "Fall armyworm background information", note: "Ask about access and terms" },
  { name: "iNaturalist", use: "Photos for training", note: "Licences differ from photo to photo" },
  { name: "PlantDoc", use: "Field photos for training", note: "Check licence and credit" },
  { name: "Weather service", use: "Humidity, rain and wind", note: "Provider not chosen yet" },
  { name: "Country and region borders", use: "Sending reports to the right reviewer", note: "Find an official source for each country" },
];
