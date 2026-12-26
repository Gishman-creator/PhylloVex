import assert from "node:assert/strict";
import { test } from "node:test";
import { start } from "./helpers.ts";

const t = await start();
const admin = await t.admin();
const state = async () => (await admin.get("/state")).data;
const land = async (code: string) => (await state()).countries.find((c: any) => c.code === code);

test("a country opens only when its whole list is done", async () => {
  assert.equal((await admin.patch("/admin/countries/KE", { status: "open" })).status, 409);
  await admin.patch("/admin/countries/KE", { ready: ["crops", "advice", "langs", "rules"] });
  assert.equal((await admin.patch("/admin/countries/KE", { status: "open" })).status, 409, "one reviewer is not enough");
  await t.db.q("insert into people (id, name, email, role, country, places, status) values ('x', 'X', 'x@example.com', 'Reviewer', 'KE', '{Kiambu}', 'Active')");
  assert.equal((await admin.patch("/admin/countries/KE", { status: "open" })).status, 200);
  assert.equal((await admin.patch("/admin/countries/KE", { ready: [] })).status, 409, "pause it first");
  assert.equal((await admin.patch("/admin/countries/KE", { id: "XX" })).status, 400, "unknown fields are refused");
});
test("adding countries and places, without doubles", async () => {
  const { data } = await admin.post("/admin/countries", { code: "TZ" });
  assert.equal((await admin.post("/admin/countries", { code: "TZ" })).status, 409);
  assert.equal((await admin.post("/admin/countries/TZ/places", { name: "Arusha" })).status, 201);
  assert.equal((await admin.post("/admin/countries/TZ/places", { name: "arusha" })).status, 409);
  assert.equal((await land("TZ")).places.length, 1);
  assert.equal((await admin.post(`/undo/${data.event}`)).status, 200);
  assert.equal(await land("TZ"), undefined);
});
test("inviting and removing people, with Undo", async () => {
  const p = { role: "Reviewer", name: "Sample Z", email: "z@example.com", country: "UG", places: ["Gulu"], crops: ["Beans"], langs: ["en"] };
  assert.equal((await admin.post("/admin/people", { ...p, places: [] })).status, 400);
  const { data } = await admin.post("/admin/people", p);
  assert.equal((await admin.post("/admin/people", { ...p, email: "Z@example.com" })).status, 409);
  assert.ok((await land("UG")).places.some((x: any) => x.name === "Gulu"));
  await admin.post(`/undo/${data.event}`);
  assert.ok(!(await land("UG")).places.some((x: any) => x.name === "Gulu"));
  const gone = (await admin.del("/admin/people/p2")).data.event;
  assert.ok(!(await state()).people.some((x: any) => x.id === "p2"));
  await admin.post(`/undo/${gone}`);
  assert.equal((await state()).people.find((x: any) => x.id === "p2").name, "Sample Reviewer B");
  await t.reviewer();
  assert.equal((await admin.del("/admin/people/p8")).status, 409, "not yourself");
});
test("nobody can be made an administrator by editing", async () => {
  assert.equal((await admin.patch("/admin/people/p2", { role: "Administrator", country: "RW", places: ["Huye"], crops: ["Beans"], langs: ["en"] })).status, 400);
  assert.equal((await admin.patch("/admin/people/p4", { status: "Active" })).status, 409, "a trial can't be skipped");
});
test("rules are checked before they are saved", async () => {
  const s = { ...(await state()).settings.admin, notices: {}, lang: "en", large: false, calm: false };
  assert.equal((await admin.put("/admin/settings", { ...s, group: 1 })).status, 400);
  assert.equal((await admin.put("/admin/settings", { ...s, farmerLangs: [] })).status, 400, "English stays on");
  assert.equal((await admin.put("/admin/settings", { ...s, group: 4 })).status, 200);
  assert.equal((await state()).settings.admin.group, 4);
});
test("weeks, photos, packs and public information", async () => {
  const s = await state();
  assert.equal(s.weeks.length, 8);
  assert.equal(s.countries.find((c: any) => c.code === "RW").places.reduce((n: number, p: any) => n + p.farmers, 0), 717);
  await admin.post("/admin/training-photos/a", { keep: true });
  assert.equal((await admin.post("/admin/training-photos/a", { keep: false })).status, 409);
  assert.equal((await state()).photos.length, 3);
  await admin.put("/admin/packs/clr", { on: false });
  assert.ok(!(await state()).packs.includes("clr"));
  const open = await t.browser().get("/public");
  assert.ok(!/@|Sample|limit/.test(JSON.stringify(open.data)), "no people or inner rules in public");
});
test("messages and the waiting list are kept", async () => {
  const b = t.browser();
  await b.post("/messages", { name: "Test", email: "a@example.com", role: "Farmer", message: "Hello" });
  assert.equal((await state()).messages[0].message, "Hello");
  const before = (await land("UG")).waitlist;
  for (const contact of ["me@example.com", "ME@example.com"]) await b.post("/waitlist", { country: "UG", contact });
  assert.equal((await land("UG")).waitlist, before + 1, "the same person counts once");
});
