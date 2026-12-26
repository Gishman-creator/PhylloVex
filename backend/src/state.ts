/** Collects what one signed-in person may see. Reviewers never receive applicants' details, emails or other places' reports. */
import type { Person } from "./auth.ts";
import type { Db, Row, Run } from "./db.ts";
import { ago, CROPS, distanceKm, PROBLEMS, RULES, windowOf, type ProblemId, type Rules } from "./rules.ts";

export async function rulesNow(q: Run): Promise<Rules> {
  const [r] = await q("select data from settings where id = 'rules'");
  return { ...RULES, ...(r?.data ?? {}) };
}
export const DISTANCES = [3, 3.5, 4, 4.5, 5];

/** The places and crops someone decides about, including places they cover for a colleague who is away. */
export async function scopeOf(q: Run, me: Person): Promise<{ all: boolean; country: string; places: string[]; crops: string[] }> {
  if (me.role === "Administrator") return { all: true, country: "", places: (await q("select distinct p.name from places p join countries c on c.id = p.country where c.status = 'open' order by 1")).map((x) => x.name), crops: [...CROPS] };
  const away = await q("select p.places from people p join settings s on s.id = 'reviewer:' || p.id where p.status = 'Away' and p.country = $1 and s.data->>'cover' = $2", [me.country, me.id]);
  return { all: false, country: me.country, places: [...new Set([...me.places, ...away.flatMap((x) => x.places as string[])])], crops: me.crops };
}
type Scope = Awaited<ReturnType<typeof scopeOf>>;
export const inScope = (s: Scope, r: Row) => s.all || (r.country === s.country && s.places.includes(r.place) && s.crops.includes(PROBLEMS[r.problem_id as ProblemId].crop));

export const outbreakStatus = (own: Row[]) => (own.some((r) => r.status === "confirmed") ? "confirmed" : own.some((r) => r.status === "waiting") ? "waiting" : "dismissed");

/** Farmers a warning would reach: they grow the crop, live close enough, and their country is open. */
export async function farmersNear(q: Run, o: { lat: number; lng: number; problem_id: string }, km: number) {
  // A quick square first, so the exact distance is only worked out for farmers who could be close.
  const dLat = km / 110, dLng = km / (110 * Math.max(0.1, Math.cos((o.lat * Math.PI) / 180)));
  const near = await q("select f.id, f.lat, f.lng from farmers f join countries c on c.id = f.country where c.status = 'open' and $1 = any(f.crops) and f.lat between $2 and $3 and f.lng between $4 and $5", [PROBLEMS[o.problem_id as ProblemId].crop, o.lat - dLat, o.lat + dLat, o.lng - dLng, o.lng + dLng]);
  return near.map((f) => ({ id: f.id as string, km: distanceKm(f as { lat: number; lng: number }, o) })).filter((f) => f.km <= km);
}

const reportOut = (r: Row) => ({ id: r.id, photo: r.photo, problemId: r.problem_id, farmer: `Farmer ${String(r.farmer_no).padStart(3, "0")}`, area: r.area, region: r.place, country: r.country, when: ago(r.created_at), confidence: r.confidence, farmerSays: r.farmer_says, blurred: r.blurred, context: r.context, lat: r.lat, lng: r.lng, status: r.status, outbreakId: r.outbreak_id ?? undefined, asked: r.asked ?? undefined });

async function reviewerState(db: Db, me: Person) {
  const { q } = db;
  const s = await scopeOf(q, me);
  const where = s.all ? "true" : "r.country = $1 and r.place = any($2)";
  const args = s.all ? [] : [s.country, s.places];
  const [reports, outbreaks, warnings, seconds, mine] = await Promise.all([
    q(`select r.*, f.no as farmer_no from reports r join farmers f on f.id = r.farmer_id where ${where} order by r.created_at desc limit 500`, args),
    q(`select * from outbreaks r where ${where} order by r.created_at desc limit 200`, args),
    q(`select r.*, count(d.id)::int as sent, count(*) filter (where d.answer = 'yes')::int as yes, count(*) filter (where d.answer = 'same')::int as same, count(*) filter (where d.answer = 'worse')::int as worse from warnings r left join deliveries d on d.warning_id = r.id where ${where} group by r.id order by r.sent_at desc limit 100`, args),
    me.role === "Lead reviewer" ? q("select t.*, p.name as by, a.trial_done from trial_decisions t join people p on p.id = t.person_id join applications a on a.id = t.application_id where t.country = $1 and t.place = any($2) and t.person_id <> $3 order by t.created_at desc limit 100", [s.country, s.places, me.id]) : [],
    q("select report_id from trial_decisions where person_id = $1 and report_id is not null", [me.id]),
  ]);
  const seen = reports.filter((r) => inScope(s, r));
  const sent = new Set(warnings.map((w) => w.outbreak_id));
  const own = (o: Row) => seen.filter((r) => r.outbreak_id === o.id && r.problem_id === o.problem_id);
  const help = await q(`select d.id, d.tried, d.contacted, f.no, r.area, r.place, r.problem_id, r.country from deliveries d join warnings r on r.id = d.warning_id join farmers f on f.id = d.farmer_id where d.answer = 'worse' and ${where} order by f.no desc limit 50`, args);
  return {
    places: s.places,
    reports: seen.map(reportOut),
    outbreaks: await Promise.all(outbreaks.filter((o) => inScope(s, o) && own(o).length).map(async (o) => {
      const far = await farmersNear(q, o as any, 5);
      return { id: o.id, problemId: o.problem_id, area: o.area, region: o.place, country: o.country, lat: o.lat, lng: o.lng, priority: o.priority, window: windowOf(own(o).map((r) => r.created_at)), reasons: o.reasons, across: o.across ?? undefined, reach: Object.fromEntries(DISTANCES.map((km) => [km, far.filter((f) => f.km <= km).length])) };
    })),
    sent: [...sent].filter(Boolean),
    checkIns: warnings.filter((w) => inScope(s, w)).map((w) => ({ id: w.id, region: w.place, problemId: w.problem_id, title: `${PROBLEMS[w.problem_id as ProblemId].name}, ${w.area}`, sent: w.sent, yes: w.yes, same: w.same, worse: w.worse })),
    needsHelp: help.filter((h) => inScope(s, h)).map((h) => ({ id: h.id, who: `Farmer ${String(h.no).padStart(3, "0")}`, where: h.area, region: h.place, problem: PROBLEMS[h.problem_id as ProblemId].name, tried: h.tried ?? "Not said", contacted: h.contacted })),
    secondChecks: seconds.map((t) => ({ id: t.id, by: t.by, done: t.trial_done ?? 0, photo: t.photo, crop: t.crop, place: t.place, when: ago(t.created_at), said: t.said, why: t.why, agreed: t.agreed ?? undefined })),
    trialDecided: mine.map((x) => x.report_id),
  };
}

const personOut = (p: Row, full: boolean) => ({ id: p.id, name: p.name, role: p.role, country: p.country, places: p.places, crops: p.crops, langs: p.langs, status: p.status, last: ago(p.last_seen), ...(full ? { email: p.email, invite: p.status === "Invited" ? p.invite_code : undefined } : {}) });
export const appOut = (a: Row) => ({
  id: a.id, name: a.name, country: a.country, place: a.place, crops: a.crops, stage: a.stage, via: a.via,
  question: a.question ?? undefined, reply: a.reply ?? undefined, score: a.score ?? undefined, reason: a.reason ?? undefined,
  trial: a.trial_done === null ? undefined : { done: a.trial_done, agreed: a.trial_agreed },
});

export async function countriesOut(q: Run) {
  const [countries, places, farmers, waiting, list] = await Promise.all([
    q("select * from countries order by status, created_at, id"), q("select * from places order by created_at, id"),
    q("select country, place, count(*)::int as n from farmers group by 1, 2"), q("select country, place, count(*)::int as n from reports where status = 'waiting' group by 1, 2"),
    q("select country, count(*)::int as n from waitlist group by 1"),
  ]);
  const n = (rows: Row[], c: string, p: string) => rows.find((x) => x.country === c && x.place === p)?.n ?? 0;
  return countries.map((c) => ({ code: c.id, status: c.status, levels: c.levels, langs: c.langs, ready: c.ready, needs: c.needs, waitlist: list.find((w) => w.country === c.id)?.n ?? 0, places: places.filter((p) => p.country === c.id).map((p) => ({ name: p.name, farmers: n(farmers, c.id, p.name), waiting: n(waiting, c.id, p.name) })) }));
}

/** Reports in each of the last eight weeks, starting on Mondays. Older weeks may come from the archive. */
async function weeks(q: Run) {
  const rows = await q(`select to_char(w, 'YYYY-MM-DD') as day, coalesce((select a.reports from archived_weeks a where a.week = w::date), (select count(*)::int from reports r where r.created_at >= w and r.created_at < w + interval '7 days')) as n
    from generate_series(date_trunc('week', now()) - interval '7 weeks', date_trunc('week', now()), interval '1 week') w order by w`);
  return rows.map((r) => [r.day, r.n]);
}

export async function stateFor(db: Db, me: Person) {
  const { q } = db;
  const admin = me.role === "Administrator";
  const [rules, saved, countries, people, review, more] = await Promise.all([
    rulesNow(q), q("select id, data from settings where id = any($1)", [[`reviewer:${me.id}`, `admin:${me.id}`]]), countriesOut(q),
    q("select * from people order by created_at desc, id"), reviewerState(db, me),
    q("select id, code from applications where via = 'more' and person_id = $1 and stage not in ('approved', 'declined') limit 1", [me.id]),
  ]);
  const get = (k: string) => saved.find((s) => s.id === `${k}:${me.id}`)?.data ?? {};
  const base = {
    sample: process.env.NODE_ENV !== "production",
    me: { ...personOut(me, true), request: more[0] },
    countries: admin ? countries : countries.map((c) => ({ ...c, waitlist: 0 })),
    people: people.filter((p) => admin || (p.role !== "Administrator" && p.status !== "Invited")).map((p) => personOut(p, admin)),
    settings: { reviewer: get("reviewer"), admin: admin ? { ...get("admin"), ...rules } : rules },
    review,
  };
  if (!admin) return { ...base, applications: [], weeks: [], packs: [], photos: [], messages: [] };
  const [apps, w, packs, photos, messages] = await Promise.all([
    q("select * from applications order by created_at desc"), weeks(q), q("select id from packs where first_version"),
    q("select * from training_photos where keep is null order by id"), q("select * from messages order by created_at desc limit 100"),
  ]);
  return {
    ...base, weeks: w, packs: packs.map((p) => p.id), photos: photos.map((p) => ({ id: p.id, name: p.name, note: p.note, photo: p.photo, blurred: p.blurred })),
    messages: messages.map((m) => ({ id: m.id, name: m.name, email: m.email, role: m.role, message: m.message, when: ago(m.created_at) })),
    applications: apps.map((a) => ({ ...appOut(a), code: a.code, email: a.email, langs: a.langs, job: a.job, years: a.years, proof: a.proof, file: a.proof_file ?? undefined, referee: a.referee, interest: a.interest, checks: a.checks, history: a.history, person: a.person_id ?? undefined, when: ago(a.created_at) })),
  };
}
