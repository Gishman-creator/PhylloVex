/** SAMPLE DATA ONLY. Every person, farmer, report and number here is invented. Place names are real, but the events are not. */
import { hashPassword, newCode } from "./auth.ts";
import type { Db } from "./db.ts";
import { PROBLEM_IDS, RULES } from "./rules.ts";

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;

export async function seed(db: Db, password: string) {
  if (process.env.NODE_ENV === "production") throw new Error("Sample data must never be added to the live service.");
  const now = Date.now();
  const at = (ms: number) => new Date(now - ms).toISOString();
  const hash = await hashPassword(password);
  await db.tx(async (q) => {
    const add = async (table: string, rows: Record<string, unknown>[]) => {
      for (const r of rows) { const k = Object.keys(r); await q(`insert into ${table} (${k.join(", ")}) values (${k.map((_, i) => `$${i + 1}`).join(", ")})`, Object.values(r)); }
    };
    await add("countries", [
      { id: "RW", status: "open", levels: ["Province", "District", "Sector"], langs: ["en", "fr", "rw"], ready: ["crops", "advice", "langs", "rules"], needs: ["Beans", "Maize"], created_at: at(90 * DAY) },
      { id: "KE", status: "preparing", levels: ["County", "Sub-county", "Ward"], langs: ["en", "sw"], ready: ["crops", "langs"], needs: ["Maize", "Coffee"], created_at: at(60 * DAY) },
      { id: "UG", status: "preparing", levels: ["District", "County", "Sub-county"], langs: ["en", "sw"], ready: ["crops"], needs: ["Cassava"], created_at: at(50 * DAY) },
    ]);
    await add("places", [["RW", "Huye"], ["RW", "Gisagara"], ["RW", "Nyanza"], ["RW", "Nyamagabe"], ["KE", "Nakuru"], ["KE", "Kiambu"], ["UG", "Mbarara"]].map(([country, name], i) => ({ id: `${country}/${name}`, country, name, created_at: at((50 - i) * DAY) })));

    const p = (n: number, id: string, name: string, role: string, country: string, places: string[], crops: string[], langs: string[], status: string, seen: number | null, signIn: boolean) =>
      ({ id, name, email: name === "Sample Admin" ? "admin@example.com" : `reviewer.${name.at(-1)!.toLowerCase()}@example.com`, role, country, places, crops, langs, status, last_seen: seen === null ? null : at(seen), password_hash: signIn ? hash : null, invite_code: status === "Invited" ? newCode() : null, invite_expires: status === "Invited" ? new Date(now + 14 * DAY).toISOString() : null, created_at: at((40 + n) * DAY) });
    await add("people", [
      p(1, "p1", "Sample Reviewer A", "Lead reviewer", "RW", ["Huye", "Gisagara"], ["Maize", "Beans", "Cassava", "Coffee"], ["en", "fr"], "Active", 2 * HOUR, true),
      p(2, "p2", "Sample Reviewer B", "Reviewer", "RW", ["Huye"], ["Coffee", "Beans"], ["en", "rw"], "Active", 3 * HOUR, true),
      p(3, "p3", "Sample Reviewer C", "Reviewer", "RW", ["Nyanza"], ["Maize", "Cassava"], ["fr", "rw"], "Away", 9 * DAY, false),
      p(4, "p4", "Sample Reviewer D", "Reviewer", "RW", ["Gisagara"], ["Maize", "Beans", "Cassava"], ["en", "rw"], "Trial", DAY, true),
      p(5, "p5", "Sample Reviewer E", "Reviewer", "RW", ["Huye"], ["Cassava"], ["rw"], "Trial", 4 * HOUR, false),
      p(6, "p6", "Sample Reviewer F", "Reviewer", "KE", ["Nakuru"], ["Maize"], ["en", "sw"], "Active", DAY, false),
      p(7, "p7", "Sample Reviewer G", "Reviewer", "KE", ["Kiambu"], ["Coffee"], ["en"], "Invited", null, false),
      p(8, "p8", "Sample Admin", "Administrator", "", [], [], ["en"], "Active", HOUR, true),
    ]);

    const all = ["identity", "training", "referee", "interest"];
    const applied = "Applied on the website";
    const a = (no: number, name: string, days: number, rest: Record<string, unknown>) => ({ id: `A-${no}`, code: newCode(), name, email: `${name.replace("Sample ", "").replace(" ", ".").toLowerCase()}@example.com`, interest: "", via: "applied", checks: all, created_at: at(days * DAY), history: [applied], ...rest });
    await add("applications", [
      a(204, "Sample Applicant K", 0.2, { country: "RW", place: "Nyamagabe", crops: ["Maize", "Beans"], langs: ["en", "rw"], job: "Extension officer or farm adviser", years: "3 to 5 years", proof: ["Diploma or certificate", "Work ID"], referee: "Sample Referee 1, former supervisor", checks: [] }),
      a(203, "Sample Applicant J", 1, { country: "KE", place: "Nakuru", crops: ["Maize"], langs: ["en", "sw"], job: "Agronomist", years: "More than 5 years", proof: ["Professional registration"], referee: "Sample Referee 2, colleague", interest: "Works part time for a shop that sells farm chemicals.", checks: ["identity"] }),
      a(201, "Sample Applicant H", 3, { country: "RW", place: "Nyanza", crops: ["Coffee"], langs: ["fr", "rw"], job: "Researcher or lecturer", years: "3 to 5 years", proof: ["Diploma or certificate"], referee: "Sample Referee 3, department head", stage: "test", history: [applied, "Checks finished, photo test sent"] }),
      a(198, "Sample Applicant G", 5, { country: "KE", place: "Kiambu", crops: ["Coffee", "Beans"], langs: ["en"], job: "Farmer with training", years: "1 to 2 years", proof: ["Letter from an employer or cooperative"], referee: "Sample Referee 4, cooperative leader", stage: "test", score: 60, history: [applied, "Checks finished, photo test sent", "Finished the photo test: 60%"] }),
      a(195, "Sample Applicant F", 6, { country: "UG", place: "Mbarara", crops: ["Cassava"], langs: ["en"], job: "Plant health expert", years: "More than 5 years", proof: ["Diploma or certificate", "Professional registration"], referee: "Sample Referee 5, colleague", via: "invited", stage: "test", score: 100, history: ["Accepted an invitation", "Checks finished, photo test sent", "Finished the photo test: 100%"] }),
      a(190, "Sample Reviewer E", 21, { country: "RW", place: "Huye", crops: ["Cassava"], langs: ["rw"], job: "Extension officer or farm adviser", years: "3 to 5 years", proof: ["Work ID"], referee: "Sample Referee 6, supervisor", stage: "trial", score: 80, trial_done: 10, trial_agreed: 9, person_id: "p5", history: [applied, "Passed the photo test: 80%", "Trial started"] }),
      a(186, "Sample Reviewer D", 28, { country: "RW", place: "Gisagara", crops: ["Maize", "Beans", "Cassava"], langs: ["en", "rw"], job: "Agronomist", years: "1 to 2 years", proof: ["Diploma or certificate"], referee: "Sample Referee 7, lecturer", stage: "trial", score: 100, trial_done: 4, trial_agreed: 4, person_id: "p4", history: [applied, "Passed the photo test: 100%", "Trial started"] }),
      a(171, "Sample Applicant B", 42, { country: "RW", place: "Huye", crops: ["Coffee"], langs: ["en"], job: "Farm supply seller", years: "1 to 2 years", proof: ["Work ID"], referee: "Sample Referee 8, employer", interest: "Owns a shop that sells pesticides.", stage: "declined", checks: ["identity"], reason: "They sell the products a reviewer may advise on.", history: [applied, "Declined"] }),
    ]);

    const R = (no: number, photo: string, problem_id: string, farmer: number, area: string, ago: number, confidence: number, sure: boolean, context: string, lat: number, lng: number, outbreak_id: string | null, more: Record<string, unknown> = {}) => ({ id: `R-${no}`, photo, problem_id, farmer_id: `f${farmer}`, country: "RW", place: "Huye", area, created_at: at(ago), confidence, farmer_says: sure ? "The signs match" : "Not certain", context, lat, lng, outbreak_id, ...more });
    const done = { status: "confirmed", decided_by: "p1", decided_at: at(15 * DAY) };
    const gis = { place: "Gisagara" };
    const reports = [
      R(1048, "armyworm-leaf", "faw", 214, "Mbazi", 25 * MIN, 88, true, "Humid this week. Two similar reports within 2 km.", -2.541, 29.752, "O-31"),
      R(1047, "armyworm-ear", "faw", 187, "Mbazi", HOUR, 68, false, "Below the limit, so the app did not name a problem to the farmer. Two similar reports within 2 km.", -2.549, 29.741, "O-31"),
      R(1045, "coffee-rust", "clr", 92, "Maraba", 3 * HOUR, 82, true, "Warm days and wet leaves favour rust. Two similar reports within 3 km.", -2.583, 29.668, "O-30"),
      R(1044, "cassava", "cmd", 305, "Tumba", 5 * HOUR, 41, false, "The photo is out of focus. No similar reports nearby.", -2.632, 29.748, null, { blurred: true }),
      R(1041, "armyworm-maize", "faw", 121, "Mbazi", 30 * HOUR, 91, true, "Humid this week. Two similar reports within 2 km.", -2.535, 29.739, "O-31"),
      R(1039, "coffee-rust-3", "clr", 78, "Maraba", 32 * HOUR, 79, true, "Two similar reports within 3 km.", -2.592, 29.657, "O-30"),
      R(1036, "coffee-rust-4", "clr", 66, "Maraba", 54 * HOUR, 84, true, "Two similar reports within 3 km.", -2.574, 29.655, "O-30"),
      R(1019, "cassava-2", "cmd", 150, "Ngoma", 8 * DAY, 52, false, "The reviewer judged this to be dry-weather stress.", -2.604, 29.733, null, { status: "dismissed", decided_by: "p1", decided_at: at(7 * DAY) }),
      R(1008, "bean-rust", "br", 240, "Simbi", 16.2 * DAY, 86, true, "Confirmed after a field visit.", -2.508, 29.688, "O-27", done),
      R(1006, "bean-rust-2", "br", 233, "Simbi", 17 * DAY, 81, true, "Confirmed after a field visit.", -2.516, 29.697, "O-27", done),
      R(1005, "bean-rust-3", "br", 219, "Simbi", 18 * DAY, 77, true, "Confirmed after a field visit.", -2.503, 29.7, "O-27", done),
      R(1050, "cassava-2", "cmd", 402, "Muganza", 2 * HOUR, 83, true, "Whiteflies seen on the plants. Two similar reports within 2 km.", -2.701, 29.872, "O-33", gis),
      R(1049, "cassava", "cmd", 409, "Muganza", 28 * HOUR, 78, true, "Two similar reports within 2 km.", -2.708, 29.884, "O-33", gis),
      R(1046, "cassava-2", "cmd", 417, "Muganza", 52 * HOUR, 76, false, "Two similar reports within 2 km.", -2.713, 29.868, "O-33", gis),
    ];

    // 717 invented farmers. A fixed list of "random" numbers makes every fresh start look the same.
    let s = 7;
    const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
    const CENTRES: Record<string, [number, number]> = { Huye: [-2.56, 29.7], Gisagara: [-2.66, 29.84], Nyanza: [-2.35, 29.75], Nyamagabe: [-2.47, 29.47] };
    const homes: string[] = Array.from({ length: 717 }, (_, i) => (i < 440 ? "Huye" : i < 557 ? "Gisagara" : i < 653 ? "Nyanza" : "Nyamagabe"));
    for (const n of [402, 409, 417]) homes[n - 1] = "Gisagara";
    const CROP: Record<string, string> = { faw: "Maize", clr: "Coffee", cmd: "Cassava", br: "Beans" };
    const crops = ["Maize", "Beans", "Cassava", "Coffee"];
    const farmers = homes.map((place, i) => {
      const r = reports.find((x) => x.farmer_id === `f${i + 1}`);
      const main = r ? CROP[r.problem_id] : crops[Math.floor(rnd() * 4)];
      const second = crops[Math.floor(rnd() * 4)];
      return { id: `f${i + 1}`, no: i + 1, country: "RW", place, area: r?.area ?? "", crops: [...new Set([main, second])], lat: r?.lat ?? CENTRES[place][0] + (rnd() - 0.5) * 0.16, lng: r?.lng ?? CENTRES[place][1] + (rnd() - 0.5) * 0.16 };
    });
    for (let i = 0; i < farmers.length; i += 100) {
      const part = farmers.slice(i, i + 100);
      await q("insert into farmers (id, no, country, place, area, crops, lat, lng) select id, no, country, place, area, crops, lat, lng from jsonb_to_recordset($1::jsonb) as x(id text, no int, country text, place text, area text, crops text[], lat float8, lng float8)", [JSON.stringify(part)]);
    }
    await add("outbreaks", [
      { id: "O-31", problem_id: "faw", country: "RW", place: "Huye", area: "Mbazi", lat: -2.542, lng: 29.744, priority: "High", reasons: ["Humidity is high this week", "Two of the three photos are strong matches", "Maize is at a young, vulnerable stage"], across: null, created_at: at(25 * MIN) },
      { id: "O-30", problem_id: "clr", country: "RW", place: "Huye", area: "Maraba", lat: -2.583, lng: 29.66, priority: "Medium", reasons: ["Warm, wet weather favours rust", "All three farmers say the signs match"], across: null, created_at: at(3 * HOUR) },
      { id: "O-27", problem_id: "br", country: "RW", place: "Huye", area: "Simbi", lat: -2.509, lng: 29.695, priority: "Watch", reasons: ["Confirmed after a field visit", "No new reports since the warning"], across: null, created_at: at(16 * DAY) },
      { id: "O-33", problem_id: "cmd", country: "RW", place: "Gisagara", area: "Muganza", lat: -2.707, lng: 29.875, priority: "Medium", reasons: ["Whiteflies were seen on the plants", "Close to the border with Burundi"], across: "BI", created_at: at(2 * HOUR) },
    ]);
    await add("reports", reports);

    // Two past warnings with invented answers.
    const past = async (id: string, outbreak: string | null, problem: string, area: string, days: number, sent: number, yes: number, same: number, worse: [number, string][]) => {
      await add("warnings", [{ id, outbreak_id: outbreak, problem_id: problem, country: "RW", place: "Huye", area, km: 4, message: "Sample warning", lang: "en", sent_by: "p1", sent_at: at(days * DAY) }]);
      const asked = worse.map(([n]) => n);
      const others = farmers.filter((f) => f.place === "Huye" && f.crops.includes(CROP[problem]) && !asked.includes(f.no)).slice(0, sent - worse.length);
      await add("deliveries", [...worse.map(([n, tried]) => ({ id: `${id}-${n}`, warning_id: id, farmer_id: `f${n}`, answer: "worse", tried })), ...others.map((f, i) => ({ id: `${id}-${f.no}`, warning_id: id, farmer_id: f.id, answer: i < yes ? "yes" : i < yes + same ? "same" : null, tried: null }))]);
    };
    await past("w27", "O-27", "br", "Simbi", 14, 38, 19, 8, [[233, "Removed infected plants"], [251, "Neem extract"]]);
    await past("w22", null, "faw", "Ngoma", 30, 29, 15, 5, [[164, "Hand-picking"]]);

    const T = (n: number, photo: string, crop: string, ago: number, said: string, why: string) => ({ id: `T-${n}`, person_id: "p4", application_id: "A-186", photo, crop, place: "Gisagara", said, why, created_at: at(ago) });
    await add("trial_decisions", [
      T(18, "armyworm-maize", "Maize", HOUR, "faw", "Fresh holes, and a caterpillar in the whorl."),
      T(17, "bean-rust", "Beans", 4 * HOUR, "br", "Brown raised spots on most leaves."),
      T(16, "armyworm-ear", "Maize", 26 * HOUR, "", "I could not see enough of the plant."),
    ]);
    await add("settings", [{ id: "rules", data: JSON.stringify(RULES) }]);
    await add("packs", PROBLEM_IDS.map((id) => ({ id })));
    await add("training_photos", [
      { id: "a", name: "Fall armyworm", note: "Clear and close", photo: "armyworm-leaf" }, { id: "b", name: "Coffee leaf rust", note: "Whole leaf visible", photo: "coffee-rust" },
      { id: "c", name: "Cassava leaf", note: "Out of focus", photo: "cassava", blurred: true }, { id: "d", name: "Bean rust", note: "Spots easy to see", photo: "bean-rust-2" },
    ]);
    for (const [i, n] of [9, 12, 11, 17, 15, 22, 19].entries()) await q("insert into archived_weeks (id, week, reports) values ($1, (date_trunc('week', now()) - make_interval(weeks => $2))::date, $3)", [`w${i}`, 7 - i, n]);
    await add("waitlist", [...Array(23).keys()].map((i) => ({ id: `ke${i}`, country: "KE", contact: `farmer.${i}@example.com` })));
    await add("waitlist", [...Array(14).keys()].map((i) => ({ id: `ug${i}`, country: "UG", contact: `farmer.${i}@example.com` })));
  });
}
