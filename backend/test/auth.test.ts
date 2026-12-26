import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "../src/app.ts";
import { PASSWORD, start, WEB } from "./helpers.ts";

const t = await start();

test("wrong passwords and unknown emails get the same answer", async () => {
  const b = t.browser();
  const wrong = await b.post("/sign-in", { email: "admin@example.com", password: "not-it-at-all" });
  const unknown = await b.post("/sign-in", { email: "nobody@example.com", password: "not-it-at-all" });
  assert.equal(wrong.status, 401);
  assert.deepEqual(wrong.data, unknown.data);
});
test("the session cookie can't be read by scripts, and signing out ends it", async () => {
  const b = t.browser();
  const r = await b.post("/sign-in", { email: " ADMIN@example.com ", password: PASSWORD });
  assert.equal(r.data.role, "Administrator");
  assert.match(r.headers.get("set-cookie")!, /HttpOnly; SameSite=Lax/i);
  const old = b.cookie();
  assert.equal((await b.get("/me")).data.me.role, "Administrator");
  await b.post("/sign-out");
  assert.equal((await t.browser().get("/state", { cookie: old })).status, 401);
});
test("only a fingerprint of the session is stored", async () => {
  const b = await t.admin();
  const rows = await t.db.q("select token_hash from sessions");
  assert.ok(!rows.some((r) => b.cookie().includes(r.token_hash)));
});
test("eight wrong tries lock the account for a while, even with the right password", async () => {
  const b = t.browser();
  for (let i = 0; i < 8; i++) await b.post("/sign-in", { email: "reviewer.b@example.com", password: `wrong-${i}` });
  assert.equal((await b.post("/sign-in", { email: "reviewer.b@example.com", password: PASSWORD })).status, 429);
});
test("another website can't act for someone who is signed in", async () => {
  const b = await t.admin();
  assert.equal((await b.post("/admin/countries", { code: "TZ" }, { origin: "http://evil.test" })).status, 403);
});
test("dashboards need a sign-in, and reviewers can't use administrator actions", async () => {
  assert.equal((await t.browser().get("/state")).status, 401);
  assert.equal((await t.browser().get("/files/x.png")).status, 401);
  const r = await t.lead();
  for (const [m, p] of [["post", "/admin/countries"], ["put", "/admin/settings"], ["post", "/admin/people"], ["post", "/admin/applications/A-204/checks"]] as const) assert.equal((await r[m](p, {})).status, 403, p);
});
test("pausing someone signs them out at once", async () => {
  const lead = await t.lead();
  const admin = await t.admin();
  const { data } = await admin.patch("/admin/people/p1", { status: "Paused" });
  assert.equal((await lead.get("/state")).status, 401);
  const blocked = await t.browser().post("/sign-in", { email: "reviewer.a@example.com", password: PASSWORD });
  assert.equal(blocked.status, 403);
  assert.equal((await admin.post(`/undo/${data.event}`)).status, 200);
  await t.lead();
});
test("a password link works once and ends older sessions", async () => {
  const lead = await t.lead();
  const { data } = await (await t.admin()).post("/admin/people/p1/link");
  const token = data.path.split("#")[1];
  assert.equal((await t.browser().post("/new-password", { token, password: "short" })).status, 400);
  assert.equal((await t.browser().post("/new-password", { token, password: "a-brand-new-one" })).status, 200);
  assert.equal((await lead.get("/state")).status, 401);
  assert.equal((await t.browser().post("/new-password", { token, password: "another-new-one" })).status, 404);
  assert.equal((await t.browser().post("/sign-in", { email: "reviewer.a@example.com", password: "a-brand-new-one" })).status, 200);
});

test("only a local start accepts the website on any port of this computer", async () => {
  const { db } = await start();
  const from = async (local: boolean, origin: string) => (await createApp(db, { webUrls: [WEB], local }).request("/api/sign-out", { method: "POST", headers: { origin } })).status;
  assert.equal(await from(false, "http://localhost:3205"), 403);
  assert.equal(await from(true, "http://localhost:3205"), 200);
  assert.equal(await from(true, "http://localhost.evil.test:3205"), 403);
  assert.equal(await from(true, "https://evil.test"), 403);
});
