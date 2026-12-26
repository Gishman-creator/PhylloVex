/** For administrators only. Every rule is checked here, not just hidden on the page. */
import { Hono } from "hono";
import * as z from "zod";
import { fingerprint, newCode, newToken, only, say, type Env } from "../auth.ts";
import { newId, tracked, type Db, type Row, type Run } from "../db.ts";
import { country, crops, email, langs, read, unique, words } from "../input.ts";
import { CHECKS, CROPS, LANGS, PROBLEM_IDS, READY, RULES } from "../rules.ts";
import { rulesNow } from "../state.ts";

const whole = (min: number, max: number) => z.number().int().min(min).max(max);
const Rules = z.object({
  limit: whole(60, 95), group: whole(2, 6), days: whole(3, 14), inactive: z.enum(["3", "7", "14"]), passMark: whole(60, 100), trialSize: whole(5, 30), minReviewers: whole(1, 10),
  handOver: z.enum(["12", "24", "48"]), applyOpen: z.boolean(), farmerLangs: z.array(z.enum(LANGS)).refine((l) => l.includes("en"), "English stays on."), firstLang: z.enum(LANGS), keep: z.enum(["6", "12", "24"]), training: z.boolean(),
}).refine((r) => r.farmerLangs.includes(r.firstLang), "New farmers must start with a language that is on.");
const Personal = z.object({ notices: z.record(z.string().max(20), z.object({ app: z.boolean(), sms: z.boolean(), email: z.boolean() })), lang: z.enum(LANGS), large: z.boolean(), calm: z.boolean() });

const Covers = z.object({ role: z.enum(["Reviewer", "Lead reviewer"]), country, places: z.array(words(80, "The place")).min(1, "Choose at least one place.").max(40), crops, langs });
const Invite = z.discriminatedUnion("role", [Covers.extend({ role: z.literal("Reviewer"), name: words(120, "The name"), email }), Covers.extend({ role: z.literal("Lead reviewer"), name: words(120, "The name"), email }), z.object({ role: z.literal("Administrator"), name: words(120, "The name"), email })]);
const INVITE_DAYS = 14;

/** Adds a country and place when they are new, so invitations and approvals never create doubles. */
async function withPlace(t: Run, code: string, place: string) {
  await t("insert into countries (id, levels, langs) values ($1, $2, $3) on conflict do nothing", [code, ["Region", "District", "Local area"], ["en"]]);
  const [has] = await t("select 1 from places where country = $1 and lower(name) = lower($2)", [code, place]);
  if (!has) await t("insert into places (id, country, name) values ($1, $2, $3)", [`${code}/${place}`, code, place]);
}

export function admin(db: Db) {
  const app = new Hono<Env>();
  app.use(only(db, "admin"));

  // Applications: check, test, trial, approved. Each step is only possible from the one before it.
  const step = (path: string, action: string, from: string[], fn: (t: Run, a: Row, body: any) => Promise<void>, schema: z.ZodType = z.any()) =>
    app.post(`/applications/:id/${path}`, async (c) => {
      const body = await read(c, schema);
      const id = c.req.param("id")!;
      const event = await tracked(db, c.get("me").id, `${id}: ${action}`, async (t) => {
        const [a] = await t("select * from applications where id = $1 for update", [id]);
        if (!a) throw say(404, "Application not found.");
        if (!from.includes(a.stage)) throw say(409, "This application has already moved on.");
        await fn(t, a, body);
      });
      return c.json({ event });
    });
  const note = (t: Run, id: string, set: string, text: string, ...values: unknown[]) => t(`update applications set ${set}, history = history || $2::text where id = $1`, [id, text, ...values]);

  step("checks", "checks changed", ["check"], async (t, a, b) => { await t("update applications set checks = $2 where id = $1", [a.id, unique(b.checks)]); }, z.object({ checks: z.array(z.enum(CHECKS)) }));
  step("question", "asked a question", ["check"], async (t, a, b) => { await note(t, a.id, "question = $3, reply = null", "You asked a question", b.question); }, z.object({ question: words(2000, "Your question") }));
  step("test", "photo test sent", ["check"], async (t, a) => {
    if (!CHECKS.every((x) => a.checks.includes(x))) throw say(409, "Finish all four checks first.");
    await note(t, a.id, "stage = 'test', score = null", "Checks finished, photo test sent");
  });
  step("retry", "second test sent", ["test"], async (t, a) => {
    if (a.score === null) throw say(409, "They haven’t finished the first test yet.");
    await note(t, a.id, "score = null", "Second photo test sent");
  });
  const passed = async (t: Run, a: Row) => { if (a.score === null || a.score < (await rulesNow(t)).passMark) throw say(409, "They need to pass the photo test first."); };
  step("trial", "trial started", ["test"], async (t, a) => {
    if (a.via === "more") throw say(409, "They are already a reviewer, so no trial is needed.");
    await passed(t, a);
    const id = newId();
    const [taken] = await t("select 1 from people where lower(email) = lower($1)", [a.email]);
    if (taken) throw say(409, "Someone with this email is already on the team.");
    await t("insert into people (id, name, email, role, country, places, crops, langs, status) values ($1,$2,$3,'Reviewer',$4,$5,$6,$7,'Trial')", [id, a.name, a.email, a.country, [a.place], a.crops, a.langs]);
    await withPlace(t, a.country, a.place);
    await note(t, a.id, "stage = 'trial', trial_done = 0, trial_agreed = 0, person_id = $3", "Trial started", id);
  });
  step("approve", "approved", ["test", "trial"], async (t, a) => {
    const [p] = await t("select * from people where id = $1 for update", [a.person_id]);
    if (!p) throw say(409, "This person is no longer on the team.");
    if (a.via === "more") {
      await passed(t, a);
      await t("update people set crops = $2, places = $3 where id = $1", [p.id, unique([...p.crops, ...a.crops]), unique([...p.places, a.place])]);
    } else {
      if (a.stage !== "trial" || a.trial_done < (await rulesNow(t)).trialSize) throw say(409, "Their trial isn’t finished yet.");
      await t("update people set status = 'Active' where id = $1", [p.id]);
    }
    await withPlace(t, a.country, a.place);
    await note(t, a.id, "stage = 'approved'", "Approved");
  });
  step("decline", "declined", ["check", "test", "trial"], async (t, a, b) => {
    // Someone on trial loses access. A reviewer who only asked for more keeps what they had.
    if (a.stage === "trial") await t("delete from people where id = $1 and status = 'Trial'", [a.person_id]);
    await note(t, a.id, "stage = 'declined', reason = $3", "Declined", b.reason);
  }, z.object({ reason: words(1000, "The reason") }));
  step("reopen", "opened again", ["declined"], async (t, a) => {
    await note(t, a.id, `stage = 'check', reason = null, score = null, trial_done = null, trial_agreed = null, person_id = ${a.via === "more" ? "person_id" : "null"}`, "Opened again");
  });

  // People
  app.post("/people", async (c) => {
    const p = await read(c, Invite);
    const code = newCode();
    const event = await tracked(db, c.get("me").id, `Invited ${p.name}`, async (t) => {
      const [taken] = await t("select 1 from people where lower(email) = lower($1)", [p.email]);
      if (taken) throw say(409, "Someone with this email is already on the list.");
      const x = p.role === "Administrator" ? { country: "", places: [], crops: [], langs: ["en"] } : { ...p, places: unique(p.places), crops: unique(p.crops) };
      for (const place of x.places) await withPlace(t, x.country, place);
      await t("insert into people (id, name, email, role, country, places, crops, langs, status, invite_code, invite_expires) values ($1,$2,$3,$4,$5,$6,$7,$8,'Invited',$9, now() + make_interval(days => $10))", [newId(), p.name, p.email, p.role, x.country, x.places, x.crops, x.langs, code, INVITE_DAYS]);
    });
    return c.json({ event, code }, 201);
  });
  const person = async (t: Run, id: string) => { const [p] = await t("select * from people where id = $1 for update", [id]); if (!p) throw say(404, "Person not found."); return p; };
  app.patch("/people/:id", async (c) => {
    const b = await read(c, z.union([z.object({ status: z.enum(["Active", "Away", "Paused"]) }), Covers]));
    const event = await tracked(db, c.get("me").id, "Changed a person", async (t) => {
      const p = await person(t, c.req.param("id"));
      if (p.role === "Administrator" || p.status === "Invited") throw say(409, "This can’t be changed for them.");
      if ("status" in b) {
        if (p.status === "Trial") throw say(409, "They are still on trial.");
        await t("update people set status = $2 where id = $1", [p.id, b.status]);
        if (b.status === "Paused") await t("delete from sessions where person_id = $1", [p.id]);
      } else {
        if (p.status === "Trial" && b.role !== "Reviewer") throw say(409, "Someone on trial can’t be a lead reviewer yet.");
        for (const place of b.places) await withPlace(t, b.country, place);
        await t("update people set role = $2, country = $3, places = $4, crops = $5, langs = $6 where id = $1", [p.id, b.role, b.country, unique(b.places), unique(b.crops), unique(b.langs)]);
      }
    });
    return c.json({ event });
  });
  app.delete("/people/:id", async (c) => {
    const me = c.get("me");
    if (c.req.param("id") === me.id) throw say(409, "You can’t remove yourself.");
    const event = await tracked(db, me.id, "Removed a person", async (t) => {
      const p = await person(t, c.req.param("id"));
      await t("delete from sessions where person_id = $1", [p.id]);
      await t("delete from people where id = $1", [p.id]);
    });
    return c.json({ event });
  });
  /** There is no email service yet, so the administrator copies the link and sends it themselves. */
  app.post("/people/:id/link", async (c) => {
    const id = c.req.param("id");
    const out = await db.tx(async (t) => {
      const p = await person(t, id);
      if (p.status === "Paused") throw say(409, "Their access is paused.");
      if (p.status === "Invited") {
        const code = newCode();
        await t("update people set invite_code = $2, invite_expires = now() + make_interval(days => $3) where id = $1", [id, code, INVITE_DAYS]);
        return { path: `/invitation?code=${code}` };
      }
      const token = newToken();
      await t("delete from password_links where person_id = $1 or expires_at < now()", [id]);
      await t("insert into password_links (token_hash, person_id, expires_at) values ($1, $2, now() + interval '1 day')", [fingerprint(token), id]);
      await t("insert into events (id, actor, action) values ($1, $2, $3)", [newId(), c.get("me").id, `Made a password link for ${p.name}`]);
      return { path: `/new-password#${token}` };
    });
    return c.json(out);
  });

  // Countries
  app.post("/countries", async (c) => {
    const b = await read(c, z.object({ code: country }));
    const event = await tracked(db, c.get("me").id, `Added ${b.code}`, async (t) => {
      const done = await t("insert into countries (id, levels, langs) values ($1, $2, $3) on conflict do nothing returning id", [b.code, ["Region", "District", "Local area"], ["en"]]);
      if (!done.length) throw say(409, "This country is already on the list.");
    });
    return c.json({ event }, 201);
  });
  app.patch("/countries/:code", async (c) => {
    const b = await read(c, z.strictObject({ status: z.enum(["open", "preparing"]), levels: z.array(words(40, "The name")).length(3), langs, ready: z.array(z.enum(READY)), needs: z.array(z.enum(CROPS)) }).partial());
    const code = c.req.param("code");
    const event = await tracked(db, c.get("me").id, `Changed ${code}`, async (t) => {
      const [x] = await t("select * from countries where id = $1 for update", [code]);
      if (!x) throw say(404, "Country not found.");
      if (b.ready && x.status === "open") throw say(409, "Pause the country before changing its list.");
      if (b.status === "open") {
        const [{ n }] = await t("select count(*)::int as n from people where country = $1 and status = 'Active' and role <> 'Administrator'", [code]);
        if (!READY.every((r) => x.ready.includes(r)) || n < (await rulesNow(t)).minReviewers) throw say(409, "Finish everything on the list before opening this country.");
      }
      const next: Row = { ...x, ...b };
      await t("update countries set status = $2, levels = $3, langs = $4, ready = $5, needs = $6 where id = $1", [code, next.status, next.levels, unique(next.langs), unique(next.ready), unique(next.needs)]);
    });
    return c.json({ event });
  });
  app.post("/countries/:code/places", async (c) => {
    const b = await read(c, z.object({ name: words(80, "The place") }));
    const code = c.req.param("code");
    const event = await tracked(db, c.get("me").id, `Added ${b.name}`, async (t) => {
      const [x] = await t("select 1 from countries where id = $1", [code]);
      const [has] = await t("select 1 from places where country = $1 and lower(name) = lower($2)", [code, b.name]);
      if (!x) throw say(404, "Country not found.");
      if (has) throw say(409, `${b.name} is already on the list.`);
      await withPlace(t, code, b.name);
    });
    return c.json({ event }, 201);
  });

  // Rules, crops and photos
  app.put("/settings", async (c) => {
    const all = await c.req.raw.clone().json().catch(() => ({}));
    const rules = await read(c, Rules);
    const own = Personal.safeParse(all);
    if (!own.success) throw say(400, "Check what you filled in.");
    const me = c.get("me");
    const event = await tracked(db, me.id, "Changed the settings", async (t) => {
      const put = (id: string, data: unknown) => t("insert into settings (id, data) values ($1, $2::jsonb) on conflict (id) do update set data = excluded.data", [id, JSON.stringify(data)]);
      await put("rules", rules satisfies typeof RULES);
      await put(`admin:${me.id}`, own.data);
    });
    return c.json({ event });
  });
  app.put("/packs/:id", async (c) => {
    const b = await read(c, z.object({ on: z.boolean() }));
    const id = z.enum(PROBLEM_IDS).safeParse(c.req.param("id"));
    if (!id.success) throw say(404, "Crop not found.");
    const event = await tracked(db, c.get("me").id, `Crop pack ${id.data}`, async (t) => { await t("insert into packs (id, first_version) values ($1, $2) on conflict (id) do update set first_version = excluded.first_version", [id.data, b.on]); });
    return c.json({ event });
  });
  app.post("/training-photos/:id", async (c) => {
    const b = await read(c, z.object({ keep: z.boolean() }));
    const event = await tracked(db, c.get("me").id, b.keep ? "Kept a photo" : "Left out a photo", async (t) => {
      const done = await t("update training_photos set keep = $2 where id = $1 and keep is null returning id", [c.req.param("id"), b.keep]);
      if (!done.length) throw say(409, "This photo is already sorted.");
    });
    return c.json({ event });
  });
  return app;
}
