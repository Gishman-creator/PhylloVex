/** Ready for the mobile app. The app shows sample data for now and does not call this yet. */
import { Hono, type Context } from "hono";
import * as z from "zod";
import { caller } from "../app.ts";
import { fingerprint, limiter, newToken, say } from "../auth.ts";
import { newId, type Db, type Row, type Run } from "../db.ts";
import { keepFile } from "../files.ts";
import { check, country, crops, read, unique, words } from "../input.ts";
import { ago, distanceKm, LANGS, middle, NEAR_KM, priorityOf, PROBLEM_IDS, PROBLEMS, type ProblemId } from "../rules.ts";
import { rulesNow } from "../state.ts";

const Where = { lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) };
const Report = z.object({ problemId: z.enum(PROBLEM_IDS), confidence: z.coerce.number().int().min(0).max(100), signsMatch: z.enum(["true", "false"]), area: words(80, "The area"), ...Where });
/** Below this, the phone was so unsure that the report should not help to form an outbreak. */
const MIN_FOR_GROUP = 50;

/** Joins a report to an outbreak nearby, or starts one when enough similar reports are close together. */
async function group(t: Run, r: Row) {
  const rules = await rulesNow(t);
  const recent = await t("select * from reports where country = $1 and problem_id = $2 and status <> 'dismissed' and confidence >= $3 and id <> $4 and created_at > now() - make_interval(days => $5)", [r.country, r.problem_id, MIN_FOR_GROUP, r.id, rules.days]);
  const near = recent.filter((x) => distanceKm(x as any, r as any) <= NEAR_KM);
  await t("update reports set context = $2 where id = $1", [r.id, near.length ? `${near.length} similar ${near.length === 1 ? "report" : "reports"} within ${NEAR_KM} km.` : "No similar reports nearby."]);
  if (r.confidence < MIN_FOR_GROUP) return;
  // Farmers already warned about an outbreak are not warned again for the same one, so later reports start a new group.
  const [open] = await t("select o.id from outbreaks o where o.id = any($1) and not exists (select 1 from warnings w where w.outbreak_id = o.id) limit 1", [near.map((x) => x.outbreak_id).filter(Boolean)]);
  if (open) { await t("update reports set outbreak_id = $2 where id = $1", [r.id, open.id]); return; }
  const free = [r, ...near.filter((x) => !x.outbreak_id)];
  if (free.length < rules.group || new Set(free.map((x) => x.farmer_id)).size < rules.group) return;
  const at = middle(free as any);
  const { priority, reasons } = priorityOf(free as any, rules.limit);
  const [{ n }] = await t("select nextval('outbreak_no') as n");
  await t("insert into outbreaks (id, problem_id, country, place, area, lat, lng, priority, reasons) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)", [`O-${n}`, r.problem_id, r.country, r.place, r.area, at.lat, at.lng, priority, reasons]);
  await t("update reports set outbreak_id = $2 where id = any($1)", [free.map((x) => x.id), `O-${n}`]);
}

export function farmer(db: Db) {
  const app = new Hono();
  const { q } = db;
  const joins = limiter(20, 60);
  const sends = limiter(30, 60);
  const who = async (c: Context) => {
    const token = c.req.header("authorization")?.replace(/^Bearer /, "");
    const [f] = token ? await q("select * from farmers where token_hash = $1", [fingerprint(token)]) : [];
    if (!f) throw say(401, "Please set up the app again.");
    return f;
  };
  /** Farmers need no name, email or password. The phone keeps a secret key instead. */
  app.post("/join", async (c) => {
    if (joins.full(caller(c))) throw say(429, "Too many phones were added from here. Please wait an hour.");
    const b = await read(c, z.object({ country, place: words(80, "The place"), area: words(80, "The area"), crops, lang: z.enum(LANGS), ...Where }));
    const [ok] = await q("select langs from countries c where id = $1 and status = 'open' and exists (select 1 from places p where p.country = c.id and p.name = $2)", [b.country, b.place]);
    if (!ok) throw say(409, "PhylloVex isn’t open there yet.");
    if (!ok.langs.includes(b.lang) || !(await rulesNow(q)).farmerLangs.includes(b.lang)) throw say(400, "This language isn’t ready yet.");
    joins.hit(caller(c));
    const token = newToken();
    // About 100 metres is precise enough to know who is near, without storing the exact farm.
    const r = (n: number) => Math.round(n * 1000) / 1000;
    await q("insert into farmers (id, no, token_hash, country, place, area, crops, lang, lat, lng) values ($1, nextval('farmer_no'), $2,$3,$4,$5,$6,$7,$8,$9)", [newId(), fingerprint(token), b.country, b.place, b.area, unique(b.crops), b.lang, r(b.lat), r(b.lng)]);
    return c.json({ token }, 201);
  });
  app.post("/reports", async (c) => {
    const f = await who(c);
    if (sends.full(f.id)) throw say(429, "That was a lot of reports. Please wait a while.");
    const data = await c.req.formData().catch(() => { throw say(400, "Add a photo."); });
    const b = check(Report, Object.fromEntries([...data].filter(([k]) => k !== "photo")));
    const photo = await keepFile(data.get("photo"), false);
    sends.hit(f.id);
    const id = await db.tx(async (t) => {
      // One at a time per country, so two reports arriving together can't start the same outbreak twice.
      await t("select 1 from countries where id = $1 for update", [f.country]);
      const [{ n }] = await t("select nextval('report_no') as n");
      const [r] = await t("insert into reports (id, farmer_id, photo, problem_id, country, place, area, lat, lng, confidence, farmer_says) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning *", [`R-${n}`, f.id, photo, b.problemId, f.country, f.place, b.area, b.lat, b.lng, b.confidence, b.signsMatch === "true" ? "The signs match" : "Not certain"]);
      await group(t, r);
      return r.id;
    });
    return c.json({ id }, 201);
  });
  app.get("/reports", async (c) => {
    const f = await who(c);
    const rows = await q("select id, problem_id, area, status, created_at from reports where farmer_id = $1 order by created_at desc limit 100", [f.id]);
    return c.json(rows.map((r) => ({ id: r.id, problem: PROBLEMS[r.problem_id as ProblemId].name, area: r.area, status: r.status, when: ago(r.created_at) })));
  });
  /** Warnings only say roughly how far away a problem is, never whose farm it was. */
  app.get("/alerts", async (c) => {
    const f = await who(c);
    const rows = await q("select w.*, d.id as delivery, d.answer from deliveries d join warnings w on w.id = d.warning_id where d.farmer_id = $1 order by w.sent_at desc limit 50", [f.id]);
    return c.json(rows.map((w) => ({ id: w.delivery, problem: PROBLEMS[w.problem_id as ProblemId].name, km: w.km, message: w.message, when: ago(w.sent_at), answer: w.answer, askNow: !w.answer && Date.now() - +new Date(w.sent_at) >= w.follow_up_days * 86400_000 })));
  });
  app.post("/alerts/:id/answer", async (c) => {
    const f = await who(c);
    const b = await read(c, z.object({ answer: z.enum(["yes", "same", "worse"]), tried: z.string().trim().max(300).optional() }));
    const done = await q("update deliveries set answer = $3, tried = $4, contacted = false where id = $1 and farmer_id = $2 returning id", [c.req.param("id"), f.id, b.answer, b.tried || null]);
    if (!done.length) throw say(404, "Warning not found.");
    return c.json({ ok: true });
  });
  return app;
}
