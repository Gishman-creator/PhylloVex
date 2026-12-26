/** For anyone signed in: reviewers, lead reviewers, people on trial and administrators. */
import { Hono } from "hono";
import * as z from "zod";
import { newCode, only, say, type Env, type Person } from "../auth.ts";
import { newId, tracked, undo, type Db, type Row, type Run } from "../db.ts";
import { sendFile } from "../files.ts";
import { crops, read, unique, words } from "../input.ts";
import { LANGS, PROBLEM_IDS, PROBLEMS, warningText, type ProblemId } from "../rules.ts";
import { farmersNear, inScope, outbreakStatus, rulesNow, scopeOf, stateFor } from "../state.ts";

const Status = z.enum(["waiting", "confirmed", "dismissed"]);
const Hour = z.string().regex(/^\d{2}:00$/);
const Notices = z.record(z.string().max(20), z.object({ app: z.boolean(), sms: z.boolean(), email: z.boolean() }));
const Personal = z.object({ notices: Notices, quiet: z.boolean(), quietFrom: Hour, quietTo: Hour, urgent: z.boolean(), lang: z.enum(LANGS), warnLang: z.enum(LANGS), km: z.number().min(3).max(5), followUp: z.enum(["5", "7", "14"]), away: z.boolean(), cover: z.string().max(60), large: z.boolean(), calm: z.boolean() });

export function staff(db: Db) {
  const app = new Hono<Env>();
  const { q } = db;
  app.use(only(db, "staff"));
  /** People on trial, away or not reviewing can look, but their decisions must not reach farmers by themselves. */
  const full = (me: Person) => { if (me.status === "Trial") throw say(403, "While you are on trial, a lead reviewer confirms this."); };

  app.get("/state", async (c) => c.json(await stateFor(db, c.get("me"))));
  app.post("/undo/:id", async (c) => {
    const r = await undo(db, c.get("me").id, c.req.param("id"));
    if (r === "missing") throw say(404, "This can’t be undone any more.");
    if (r === "changed") throw say(409, "Someone changed this after you, so it was not undone.");
    return c.json({ ok: true });
  });

  /** Locks the reports and makes sure this person may decide about every one of them. */
  async function mine(t: Run, me: Person, ids: string[]) {
    const scope = await scopeOf(t, me);
    const rows = await t("select * from reports where id = any($1) order by id for update", [ids]);
    if (!rows.length || rows.length !== new Set(ids).size || !rows.every((r) => inScope(scope, r))) throw say(404, "That report isn’t in your area.");
    return rows;
  }
  /** A report already used in a warning keeps its decision, because farmers have acted on it. */
  async function notWarned(t: Run, outbreaks: (string | null)[]) {
    const [w] = await t("select 1 from warnings where outbreak_id = any($1)", [outbreaks.filter(Boolean)]);
    if (w) throw say(409, "Farmers were already warned about this outbreak, so its decision stays.");
  }
  const setStatus = (t: Run, me: Person, ids: string[], status: string, problem?: string) =>
    t("update reports set status = $2, problem_id = coalesce($3, problem_id), decided_by = case when $2 = 'waiting' then null else $4 end, decided_at = case when $2 = 'waiting' then null else now() end where id = any($1)", [ids, status, problem ?? null, me.id]);

  app.post("/reports/:id/decide", async (c) => {
    const me = c.get("me");
    const b = await read(c, z.object({ status: Status, problemId: z.enum(PROBLEM_IDS).optional() }));
    const id = c.req.param("id");
    if (me.status === "Trial") {
      // Their answer waits for a lead reviewer. The report itself does not change.
      const event = await tracked(db, me.id, `Trial decision on ${id}`, async (t) => {
        const [r] = await mine(t, me, [id]);
        if (r.status !== "waiting" || b.status === "waiting") throw say(409, "This report is already decided.");
        const [a] = await t("select id from applications where person_id = $1 and stage = 'trial'", [me.id]);
        const [again] = await t("select 1 from trial_decisions where person_id = $1 and report_id = $2", [me.id, id]);
        if (!a || again) throw say(409, "You already answered this one.");
        const said = b.status === "confirmed" ? b.problemId ?? r.problem_id : "";
        await t("insert into trial_decisions (id, person_id, application_id, report_id, photo, crop, place, country, said) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)", [`T-${newId().slice(0, 8)}`, me.id, a.id, id, r.photo, PROBLEMS[r.problem_id as ProblemId].crop, r.place, r.country, said]);
      });
      return c.json({ event, trial: true });
    }
    const event = await tracked(db, me.id, `${id}: ${b.status}`, async (t) => {
      const [r] = await mine(t, me, [id]);
      if (b.problemId && PROBLEMS[b.problemId].crop !== PROBLEMS[r.problem_id as ProblemId].crop) throw say(400, "That problem belongs to another crop.");
      await notWarned(t, [r.outbreak_id]);
      await setStatus(t, me, [id], b.status, b.problemId);
    });
    return c.json({ event });
  });
  app.post("/reports/:id/ask", async (c) => {
    const me = c.get("me");
    const b = await read(c, z.object({ who: words(120).nullable(), note: z.string().trim().max(1000).default("") }));
    const event = await tracked(db, me.id, `Asked about ${c.req.param("id")}`, async (t) => {
      const [r] = await mine(t, me, [c.req.param("id")]);
      if (r.status !== "waiting") throw say(409, "This report is already decided.");
      await t("update reports set asked = $2, asked_note = $3 where id = $1", [r.id, b.who, b.who ? b.note || null : null]);
    });
    return c.json({ event });
  });

  async function outbreak(t: Run, me: Person, id: string) {
    const [o] = await t("select * from outbreaks where id = $1 for update", [id]);
    if (!o || !inScope(await scopeOf(t, me), o)) throw say(404, "That outbreak isn’t in your area.");
    return { o, own: await t("select * from reports where outbreak_id = $1 and problem_id = $2 order by id for update", [id, o.problem_id]) };
  }
  app.post("/outbreaks/:id/decide", async (c) => {
    const me = c.get("me");
    full(me);
    const b = await read(c, z.object({ status: Status }));
    const event = await tracked(db, me.id, `Outbreak ${c.req.param("id")}: ${b.status}`, async (t) => {
      const { o, own } = await outbreak(t, me, c.req.param("id"));
      await notWarned(t, [o.id]);
      await setStatus(t, me, own.map((r) => r.id), b.status);
    });
    return c.json({ event });
  });
  /** Prepares a warning for farmers' phones. It can't be undone, so the website asks first. */
  app.post("/outbreaks/:id/warn", async (c) => {
    const me = c.get("me");
    full(me);
    const b = await read(c, z.object({ km: z.number().min(3).max(5), lang: z.enum(LANGS), followUp: z.number().int().min(1).max(30).default(7) }));
    const reached = await db.tx(async (t) => {
      const { o, own } = await outbreak(t, me, c.req.param("id"));
      if (outbreakStatus(own) !== "confirmed") throw say(409, "Confirm the outbreak first.");
      const [sent] = await t("select 1 from warnings where outbreak_id = $1", [o.id]);
      if (sent) throw say(409, "Farmers were already warned about this outbreak.");
      const rules = await rulesNow(t);
      const message = warningText(o.problem_id, b.km, b.lang);
      if (!message || !rules.farmerLangs.includes(b.lang)) throw say(409, "This language isn’t ready for farmers yet.");
      const near = await farmersNear(t, o as any, b.km);
      const id = newId();
      await t("insert into warnings (id, outbreak_id, problem_id, country, place, area, km, message, lang, follow_up_days, sent_by) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)", [id, o.id, o.problem_id, o.country, o.place, o.area, b.km, message, b.lang, b.followUp, me.id]);
      await t("insert into deliveries (id, warning_id, farmer_id) select gen_random_uuid()::text, $1, unnest($2::text[])", [id, near.map((f) => f.id)]);
      await t("insert into events (id, actor, action) values ($1, $2, $3)", [newId(), me.id, `Warned ${near.length} farmers about ${o.id}`]);
      return near.length;
    });
    return c.json({ reached });
  });

  app.post("/second-checks/:id", async (c) => {
    const me = c.get("me");
    if (me.role !== "Lead reviewer" || me.status === "Trial") throw say(403, "Only lead reviewers check trial decisions.");
    const { agree } = await read(c, z.object({ agree: z.boolean() }));
    const event = await tracked(db, me.id, `Second check ${c.req.param("id")}: ${agree ? "agreed" : "disagreed"}`, async (t) => {
      const scope = await scopeOf(t, me);
      const [d] = await t("select * from trial_decisions where id = $1 for update", [c.req.param("id")]);
      if (!d || d.person_id === me.id || d.country !== scope.country || !scope.places.includes(d.place)) throw say(404, "That decision isn’t in your area.");
      if (d.agreed !== null) throw say(409, "This one is already checked.");
      await t("update trial_decisions set agreed = $2, judged_by = $3 where id = $1", [d.id, agree, me.id]);
      await t("update applications set trial_done = trial_done + 1, trial_agreed = trial_agreed + $2 where id = $1 and stage = 'trial'", [d.application_id, agree ? 1 : 0]);
      if (agree && d.said && d.report_id) await t("update reports set status = 'confirmed', problem_id = $2, decided_by = $3, decided_at = now() where id = $1 and status = 'waiting'", [d.report_id, d.said, me.id]);
    });
    return c.json({ event });
  });

  app.post("/help/:id", async (c) => {
    const me = c.get("me");
    const b = await read(c, z.object({ contacted: z.boolean() }));
    const event = await tracked(db, me.id, "Follow-up with a farmer", async (t) => {
      const [d] = await t("select d.id, w.country, w.place, w.problem_id from deliveries d join warnings w on w.id = d.warning_id where d.id = $1 for update of d", [c.req.param("id")]);
      if (!d || !inScope(await scopeOf(t, me), d)) throw say(404, "That farmer isn’t in your area.");
      await t("update deliveries set contacted = $2 where id = $1", [d.id, b.contacted]);
    });
    return c.json({ event });
  });

  /** A reviewer asks for more crops or another place. No second trial is needed. */
  app.post("/ask-more", async (c) => {
    const me = c.get("me");
    if (me.role === "Administrator" || me.status !== "Active") throw say(403, "Only active reviewers can ask for more.");
    const b = await read(c, z.object({ place: words(80, "The place"), crops }));
    const extra = b.crops.filter((x) => !me.crops.includes(x));
    if (!extra.length && me.places.includes(b.place)) throw say(400, "Choose a crop or place you don’t cover yet.");
    const event = await tracked(db, me.id, "Asked to cover more", async (t) => {
      const [has] = await t("select 1 from applications where via = 'more' and person_id = $1 and stage not in ('approved', 'declined')", [me.id]);
      if (has) throw say(409, "You already asked. Please wait for an answer.");
      const [{ n }] = await t("select nextval('application_no') as n");
      await t("insert into applications (id, code, name, email, country, place, crops, langs, job, years, proof, referee, via, person_id, checks, history) values ($1,$2,$3,$4,$5,$6,$7,$8,'Already a reviewer','Known to us','{}','Their past decisions','more',$9,$10,$11)",
        [`A-${n}`, newCode(), me.name, me.email, me.country, b.place, unique(extra.length ? extra : me.crops), me.langs, me.id, ["identity", "training", "referee", "interest"], ["Asked for more crops or places"]]);
    });
    return c.json({ event });
  });

  app.put("/settings/reviewer", async (c) => {
    const me = c.get("me");
    const b = await read(c, Personal);
    const event = await tracked(db, me.id, "Changed their settings", async (t) => {
      if (b.away && b.cover !== "team") {
        const [p] = await t("select 1 from people where id = $1 and id <> $2 and status = 'Active' and country = $3 and role <> 'Administrator'", [b.cover, me.id, me.country]);
        if (!p) throw say(400, "Choose an active reviewer in your country to cover for you.");
      }
      await t("insert into settings (id, data) values ($1, $2::jsonb) on conflict (id) do update set data = excluded.data", [`reviewer:${me.id}`, JSON.stringify(b)]);
      if (me.status === "Active" || me.status === "Away") await t("update people set status = $2 where id = $1 and status in ('Active', 'Away')", [me.id, b.away ? "Away" : "Active"]);
    });
    return c.json({ event });
  });

  app.get("/files/:name", async (c) => {
    const me = c.get("me");
    const name = c.req.param("name");
    if (me.role !== "Administrator") {
      const scope = await scopeOf(q, me);
      const rows: Row[] = await q("select country, place, problem_id from reports where photo = $1", [name]);
      if (!rows.some((r) => inScope(scope, r))) throw say(404, "File not found.");
    }
    return sendFile(name);
  });
  return app;
}
