import assert from "node:assert/strict";
import { test } from "node:test";
import { PNG, start } from "./helpers.ts";

const t = await start();
const join = async (more = {}) => {
  const b = t.browser();
  const r = await b.post("/farmer/join", { country: "RW", place: "Nyanza", area: "Busasamana", crops: ["Maize"], lang: "en", lat: -2.3512345, lng: 29.7512345, ...more });
  const auth = { authorization: `Bearer ${r.data.token}` };
  const report = (more = {}) => { const f = new FormData(); for (const [k, v] of Object.entries({ problemId: "faw", confidence: "90", signsMatch: "true", area: "Busasamana", lat: "-2.351", lng: "29.751", ...more })) f.set(k, String(v)); f.set("photo", PNG()); return b.post("/farmer/reports", f, auth); };
  return { status: r.status, get: (p: string) => b.get(`/farmer${p}`, auth), post: (p: string, x: unknown) => b.post(`/farmer${p}`, x, auth), report };
};
const groups = async () => (await t.db.q("select outbreak_id, count(*)::int as n from reports where place = 'Nyanza' group by 1"));

test("farmers can join only where PhylloVex is open, in a language that is ready", async () => {
  assert.equal((await join({ country: "KE", place: "Nakuru" })).status, 409);
  assert.equal((await join({ lang: "rw" })).status, 400);
  assert.equal((await join()).status, 201);
  const [f] = await t.db.q("select lat from farmers where no >= 718 limit 1");
  assert.equal(f.lat, -2.351, "the exact farm is not stored");
  assert.equal((await t.browser().get("/farmer/reports")).status, 401);
});
test("three farmers close together make one possible outbreak, and one farmer alone doesn't", async () => {
  const [a, b, c] = [await join(), await join(), await join()];
  for (let i = 0; i < 3; i++) assert.equal((await a.report()).status, 201);
  assert.deepEqual((await groups()).map((g) => g.outbreak_id), [null]);
  await c.report({ confidence: "30" });
  await c.report({ lat: "-2.45" });
  await b.report();
  assert.deepEqual((await groups()).map((g) => g.outbreak_id), [null], "unsure and far away reports don't count");
  await c.report();
  const made = (await groups()).filter((g) => g.outbreak_id);
  assert.equal(made.length, 1);
  await b.report();
  assert.equal((await groups()).filter((g) => g.outbreak_id).length, 1, "later reports join it");
});
test("a confirmed warning reaches the farmer, who can say if it worked", async () => {
  const f = await join();
  const admin = await t.admin();
  const o = (await admin.get("/state")).data.review.outbreaks.find((x: any) => x.region === "Nyanza");
  assert.equal((await f.get("/alerts")).data.length, 0);
  await admin.post(`/outbreaks/${o.id}/decide`, { status: "confirmed" });
  assert.equal((await admin.post(`/outbreaks/${o.id}/warn`, { km: 3, lang: "en" })).status, 200);
  const [w] = (await f.get("/alerts")).data;
  assert.match(w.message, /fall armyworm within 3 km/);
  assert.ok(!/lat|lng|Farmer/.test(JSON.stringify(w)), "says how far, not whose farm");
  assert.equal(w.askNow, false);
  await t.db.q("update warnings set sent_at = now() - interval '8 days' where outbreak_id = $1", [o.id]);
  assert.equal((await f.get("/alerts")).data[0].askNow, true);
  assert.equal((await (await join()).post(`/alerts/${w.id}/answer`, { answer: "yes" })).status, 404, "someone else's");
  assert.equal((await f.post(`/alerts/${w.id}/answer`, { answer: "worse", tried: "Hand-picking" })).status, 200);
  assert.ok((await admin.get("/state")).data.review.needsHelp.some((h: any) => h.id === w.id));
  assert.equal((await f.get("/reports")).data.length, 0);
});
