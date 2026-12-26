import assert from "node:assert/strict";
import { test } from "node:test";
import { start } from "./helpers.ts";

const t = await start();
const state = async (b: any) => (await b.get("/state")).data;
const report = (s: any, id: string) => s.review.reports.find((r: any) => r.id === id);

test("reviewers see only their own places and crops, and nothing private", async () => {
  const s = await state(await t.reviewer());
  assert.ok(s.review.reports.length);
  assert.ok(s.review.reports.every((r: any) => r.region === "Huye"));
  assert.ok(!s.review.reports.some((r: any) => ["faw", "cmd"].includes(r.problemId)), "only coffee and beans");
  assert.deepEqual([s.applications, s.messages], [[], []]);
  assert.ok(!JSON.stringify(s.people).includes("@"), "no emails of colleagues");
  assert.ok(!/password|token|invite_code/.test(JSON.stringify(s)));
});
test("a report outside your area can't be decided", async () => {
  const b = await t.reviewer();
  assert.equal((await b.post("/reports/R-1050/decide", { status: "confirmed" })).status, 404);
  assert.equal((await b.post("/reports/R-1048/decide", { status: "confirmed" })).status, 404, "maize isn't theirs");
  assert.equal((await b.post("/outbreaks/O-31/decide", { status: "confirmed" })).status, 404);
});
test("deciding, choosing another problem, and Undo", async () => {
  const b = await t.lead();
  assert.equal((await b.post("/reports/R-1044/decide", { status: "confirmed", problemId: "faw" })).status, 400, "a maize pest on cassava");
  const { data } = await b.post("/reports/R-1044/decide", { status: "confirmed" });
  assert.equal(report(await state(b), "R-1044").status, "confirmed");
  assert.equal((await (await t.reviewer()).post(`/undo/${data.event}`)).status, 404, "only the person who did it can undo it");
  assert.equal((await b.post(`/undo/${data.event}`)).status, 200);
  assert.equal(report(await state(b), "R-1044").status, "waiting");
  assert.equal((await b.post(`/undo/${data.event}`)).status, 404, "only once");
});
test("Undo refuses when someone changed the same thing later", async () => {
  const a = await t.lead(), admin = await t.admin();
  const first = (await a.post("/reports/R-1039/decide", { status: "dismissed" })).data.event;
  await admin.post("/reports/R-1039/decide", { status: "confirmed" });
  assert.equal((await a.post(`/undo/${first}`)).status, 409);
  assert.equal(report(await state(a), "R-1039").status, "confirmed");
  await admin.post("/reports/R-1039/decide", { status: "waiting" });
});
test("a warning needs a confirmed outbreak, a ready language, and goes out once", async () => {
  const b = await t.lead();
  const warn = (id: string, more = {}) => b.post(`/outbreaks/${id}/warn`, { km: 4, lang: "en", ...more });
  assert.equal((await warn("O-31")).status, 409, "not confirmed yet");
  await b.post("/outbreaks/O-31/decide", { status: "confirmed" });
  const o = (await state(b)).review.outbreaks.find((x: any) => x.id === "O-31");
  assert.equal((await warn("O-31", { lang: "rw" })).status, 409, "no checked Kinyarwanda text");
  assert.equal((await warn("O-31", { lang: "fr" })).status, 409, "French isn't switched on");
  assert.equal((await warn("O-31", { km: 40 })).status, 400);
  const both = await Promise.all([warn("O-31"), warn("O-31")]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409], "pressing twice sends one warning");
  const reached = both.find((r) => r.status === 200)!.data.reached;
  assert.equal(reached, o.reach["4"]);
  assert.ok(reached > 0);
  assert.ok(o.reach["3"] <= o.reach["4"] && o.reach["4"] <= o.reach["5"]);
  const wrong = await t.db.q("select f.crops from deliveries d join warnings w on w.id = d.warning_id join farmers f on f.id = d.farmer_id where w.outbreak_id = 'O-31' and not 'Maize' = any(f.crops)");
  assert.equal(wrong.length, 0, "only maize growers");
  assert.equal((await b.post("/outbreaks/O-31/decide", { status: "waiting" })).status, 409, "a used decision stays");
});
test("trial decisions wait for a lead reviewer", async () => {
  const d = await t.trial(), lead = await t.lead();
  assert.equal((await d.post("/reports/R-1050/decide", { status: "confirmed" })).data.trial, true);
  assert.equal(report(await state(lead), "R-1050").status, "waiting", "nothing changed yet");
  assert.equal((await d.post("/reports/R-1050/decide", { status: "confirmed" })).status, 409, "one answer each");
  assert.equal((await d.post("/outbreaks/O-33/decide", { status: "confirmed" })).status, 403);
  assert.equal((await d.post("/outbreaks/O-33/warn", { km: 4, lang: "en" })).status, 403);
  const [s] = (await state(lead)).review.secondChecks;
  assert.equal((await d.post(`/second-checks/${s.id}`, { agree: true })).status, 403, "not their own judge");
  assert.equal((await (await t.reviewer()).post(`/second-checks/${s.id}`, { agree: true })).status, 403);
  const { data } = await lead.post(`/second-checks/${s.id}`, { agree: true });
  assert.equal(report(await state(lead), "R-1050").status, "confirmed");
  const done = async () => (await t.db.q("select trial_done as n from applications where id = 'A-186'"))[0].n;
  assert.equal(await done(), 5);
  await lead.post(`/undo/${data.event}`);
  assert.equal(await done(), 4);
  assert.equal(report(await state(lead), "R-1050").status, "waiting");
});
test("someone covering for a colleague sees their places", async () => {
  const lead = await t.lead(), b = await t.reviewer();
  const settings = { notices: {}, quiet: true, quietFrom: "20:00", quietTo: "06:00", urgent: true, lang: "en", warnLang: "en", km: 4, followUp: "7", away: true, cover: "p2", large: false, calm: false };
  assert.equal((await lead.put("/settings/reviewer", { ...settings, cover: "p1" })).status, 400, "not yourself");
  assert.equal((await lead.put("/settings/reviewer", settings)).status, 200);
  const s = await state(b);
  assert.deepEqual(s.review.places, ["Huye", "Gisagara"]);
  assert.equal(s.people.find((p: any) => p.id === "p1").status, "Away");
  await lead.put("/settings/reviewer", { ...settings, away: false });
  assert.deepEqual((await state(b)).review.places, ["Huye"]);
});
test("a farmer who needs help can be marked as contacted", async () => {
  const b = await t.lead();
  const [h] = (await state(b)).review.needsHelp;
  assert.equal((await b.post(`/help/${h.id}`, { contacted: true })).status, 200);
  assert.equal((await state(b)).review.needsHelp.find((x: any) => x.id === h.id).contacted, true);
});
