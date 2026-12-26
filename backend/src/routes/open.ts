/** What anyone can use without signing in, plus signing in itself. */
import { Hono, type Context } from "hono";
import * as z from "zod";
import { caller } from "../app.ts";
import { checkPassword, endSession, fingerprint, hashPassword, limiter, newCode, say, startSession, whoIs } from "../auth.ts";
import { newId, type Db, type Row, type Run } from "../db.ts";
import { keepFile } from "../files.ts";
import { check, country, crops, email, langs, password, read, unique, words } from "../input.ts";
import { coverOf, scoreOf, TEST } from "../rules.ts";
import { appOut, countriesOut, rulesNow } from "../state.ts";

const Application = z.object({
  name: words(120, "Your name"), email, country, place: words(80, "The place"), crops, langs,
  job: words(80, "Your work"), years: words(40, "How long you have done it"), proof: z.array(words(80)).min(1, "Choose at least one kind of proof.").max(6),
  referee: words(200, "Someone who knows your work"), interest: z.string().trim().max(1000).default(""), invite: z.string().max(40).optional(),
  promise: z.literal(true, "Please agree to the reviewer promise."),
});

export function open(db: Db) {
  const app = new Hono();
  const { q } = db;
  const tries = limiter(8, 15);
  const guesses = limiter(30, 15);
  const forms = limiter(20, 10);
  /** Codes are long and random, and wrong ones are counted, so nobody can guess their way in. */
  const slow = (c: Context) => { if (guesses.full(caller(c))) throw say(429, "Too many tries. Please wait 15 minutes."); };
  const form = (c: Context) => { if (forms.full(caller(c))) throw say(429, "That was a lot at once. Please wait a few minutes."); forms.hit(caller(c)); };

  app.get("/public", async (c) => {
    const [rules, countries, people] = await Promise.all([rulesNow(q), countriesOut(q), q("select role, country, places, status from people")]);
    return c.json({
      settings: { applyOpen: rules.applyOpen, trialSize: rules.trialSize },
      countries: countries.map((x) => ({ ...x, waitlist: 0, ready: [], places: x.places.map((p) => ({ name: p.name, farmers: 0, waiting: 0, cover: coverOf(people as any, x.code, p.name) })) })),
    });
  });

  // Signing in
  app.post("/sign-in", async (c) => {
    const b = await read(c, z.object({ email: words(200, "Your email"), password: z.string().min(1, "Your password is missing.").max(200) }));
    const key = b.email.toLowerCase();
    if (tries.full(key) || guesses.full(caller(c))) throw say(429, "Too many tries. Please wait 15 minutes.");
    const [p] = await q("select id, role, status, password_hash from people where lower(email) = $1", [key]);
    if (!(await checkPassword(b.password, p?.password_hash))) { tries.hit(key); guesses.hit(caller(c)); throw say(401, "That email and password don’t match."); }
    if (p.status === "Paused") throw say(403, "Your access is paused. Please contact PhylloVex.");
    tries.clear(key);
    await startSession(c, db, p.id);
    return c.json({ role: p.role });
  });
  app.post("/sign-out", async (c) => { await endSession(c, db); return c.json({ ok: true }); });
  app.get("/me", async (c) => { const me = await whoIs(c, db); return c.json({ me: me ? { name: me.name, role: me.role } : null }); });
  /** A new password through a one-time link made by an administrator. */
  app.post("/new-password", async (c) => {
    slow(c);
    const b = await read(c, z.object({ token: words(100), password }));
    const hash = await hashPassword(b.password);
    const id = await db.tx(async (t) => {
      const [link] = await t("delete from password_links where token_hash = $1 and expires_at > now() returning person_id", [fingerprint(b.token)]);
      if (!link) return null;
      const [p] = await t("update people set password_hash = $2 where id = $1 and status not in ('Invited', 'Paused') returning id", [link.person_id, hash]);
      if (p) await t("delete from sessions where person_id = $1", [p.id]);
      return p?.id as string | undefined;
    });
    if (!id) { guesses.hit(caller(c)); throw say(404, "This link has been used or is too old. Ask for a new one."); }
    await startSession(c, db, id);
    const [p] = await q("select role from people where id = $1", [id]);
    return c.json({ role: p.role });
  });

  // Applications
  async function create(t: Run, a: z.infer<typeof Application>, via: "applied" | "invited", file: string | null) {
    const code = newCode();
    const [{ n }] = await t("select nextval('application_no') as n");
    await t("insert into applications (id, code, name, email, country, place, crops, langs, job, years, proof, proof_file, referee, interest, via, history) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)",
      [`A-${n}`, code, a.name, a.email, a.country, a.place, unique(a.crops), unique(a.langs), a.job, a.years, a.proof, file, a.referee, a.interest, via, [via === "invited" ? "Accepted an invitation" : "Applied on the website"]]);
    return code;
  }
  app.post("/applications", async (c) => {
    form(c);
    const data = await c.req.formData().catch(() => { throw say(400, "Check what you filled in."); });
    let json: unknown;
    try { json = JSON.parse(String(data.get("details"))); } catch { throw say(400, "Check what you filled in."); }
    const a = check(Application, json);
    const rules = await rulesNow(q);
    if (!rules.applyOpen && !a.invite) throw say(403, "Applications are paused right now.");
    const proof = data.get("file");
    const file = proof instanceof File && proof.size ? await keepFile(proof, true) : null;
    const code = await db.tx(async (t) => {
      if (a.invite) {
        const [p] = await t("delete from people where invite_code = $1 and status = 'Invited' and role <> 'Administrator' and invite_expires > now() returning id", [a.invite]);
        if (!p) throw say(404, "This invitation is no longer open.");
      }
      const [same] = await t("select 1 from people where lower(email) = lower($1) union select 1 from applications where lower(email) = lower($1) and stage not in ('declined', 'approved')", [a.email]);
      if (same) throw say(409, "We can’t add another application with this email. If you applied before, use the reference you were given.");
      return create(t, a, a.invite ? "invited" : "applied", file);
    });
    return c.json({ code }, 201);
  });
  const find = async (c: Context, t: Run = q, lock = ""): Promise<Row> => {
    slow(c);
    const [a] = await t(`select a.*, (select p.password_hash is null and p.status in ('Active', 'Trial') from people p where p.id = a.person_id) as needs_password from applications a where a.code = $1 ${lock}`, [c.req.param("code")!.trim().toUpperCase()]);
    if (!a) { guesses.hit(caller(c)); throw say(404, "We can’t find that reference."); }
    return a;
  };
  /** The applicant sees their own progress. A test result stays private until a person has looked at it. */
  const view = async (a: Row) => ({ ...appOut(a), score: undefined, tested: a.score !== null, needsPassword: !!a.needs_password, trialSize: (await rulesNow(q)).trialSize });
  app.get("/applications/:code", async (c) => c.json(await view(await find(c))));
  app.post("/applications/:code/reply", async (c) => {
    const { reply } = await read(c, z.object({ reply: words(2000, "Your answer") }));
    const a = await find(c);
    const done = await q("update applications set reply = $2, history = history || 'Answered your question'::text where id = $1 and stage = 'check' and question is not null and reply is null returning id", [a.id, reply]);
    if (!done.length) throw say(409, "This question is already answered.");
    return c.json(await view(await find(c)));
  });
  app.post("/applications/:code/withdraw", async (c) => {
    const a = await find(c);
    const done = await q("update applications set stage = 'declined', reason = 'You withdrew this application.', history = history || 'Withdrawn by the applicant'::text where id = $1 and stage in ('check', 'test') returning id", [a.id]);
    if (!done.length) throw say(409, "This application can’t be withdrawn now.");
    return c.json(await view(await find(c)));
  });
  app.get("/test", (c) => c.json(TEST.map(({ photo, blur }) => ({ photo, blur }))));
  app.post("/applications/:code/test", async (c) => {
    const { answers } = await read(c, z.object({ answers: z.array(z.string().max(10)).length(TEST.length, "Answer every photo.") }));
    const a = await find(c);
    const score = scoreOf(answers);
    const done = await q("update applications set score = $2, history = history || $3::text where id = $1 and stage = 'test' and score is null returning id", [a.id, score, `Finished the photo test: ${score}%`]);
    if (!done.length) throw say(409, "This test isn’t open.");
    return c.json({ ok: true });
  });
  /** Someone on trial or approved chooses their first password here. It works once. */
  app.post("/applications/:code/password", async (c) => {
    const b = await read(c, z.object({ password }));
    const a = await find(c);
    const hash = await hashPassword(b.password);
    const [p] = a.stage === "trial" || a.stage === "approved" ? await q("update people set password_hash = $2 where id = $1 and password_hash is null and status in ('Active', 'Trial') returning id, role", [a.person_id, hash]) : [];
    if (!p) throw say(409, "You already have a password. Please sign in.");
    await startSession(c, db, p.id);
    return c.json({ role: p.role });
  });

  // Invitations
  const invited = async (c: Context) => {
    slow(c);
    const [p] = await q("select * from people where invite_code = $1 and status = 'Invited' and invite_expires > now()", [c.req.param("code")]);
    if (!p) { guesses.hit(caller(c)); throw say(404, "This invitation is no longer open."); }
    return p;
  };
  app.get("/invitations/:code", async (c) => { const p = await invited(c); return c.json({ name: p.name, email: p.email, role: p.role, country: p.country, places: p.places, crops: p.crops, langs: p.langs }); });
  app.post("/invitations/:code/decline", async (c) => { const p = await invited(c); await q("delete from people where id = $1 and status = 'Invited'", [p.id]); return c.json({ ok: true }); });
  /** Company staff only choose a password. Invited reviewers go through the application instead. */
  app.post("/invitations/:code/join", async (c) => {
    const b = await read(c, z.object({ password }));
    const p = await invited(c);
    if (p.role !== "Administrator") throw say(409, "Please fill in the application to accept.");
    const [ok] = await q("update people set status = 'Active', password_hash = $2, invite_code = null, invite_expires = null where id = $1 and status = 'Invited' returning id", [p.id, await hashPassword(b.password)]);
    if (!ok) throw say(409, "This invitation has been used.");
    await startSession(c, db, p.id);
    return c.json({ role: p.role });
  });

  // Small forms
  app.post("/waitlist", async (c) => {
    form(c);
    const b = await read(c, z.object({ country, contact: words(200, "A phone number or email") }));
    await q("insert into waitlist (id, country, contact) values ($1, $2, $3) on conflict do nothing", [newId(), b.country, b.contact.toLowerCase()]);
    return c.json({ ok: true }, 201);
  });
  app.post("/messages", async (c) => {
    form(c);
    const b = await read(c, z.object({ name: words(120, "Your name"), email, role: words(60), message: words(4000, "Your message") }));
    await q("insert into messages (id, name, email, role, message) values ($1, $2, $3, $4, $5)", [newId(), b.name, b.email, b.role, b.message]);
    return c.json({ ok: true }, 201);
  });
  return app;
}
