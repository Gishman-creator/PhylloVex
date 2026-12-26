import assert from "node:assert/strict";
import { test } from "node:test";
import { TEST } from "../src/rules.ts";
import { details, formOf, PNG, start } from "./helpers.ts";

const t = await start();
const right = TEST.map((x) => x.answer);

test("from application to approved reviewer, with every step in order", async () => {
  const me = t.browser(), admin = await t.admin();
  const sent = await me.post("/applications", formOf(details({ email: "new.one@example.com" }), PNG()));
  assert.equal(sent.status, 201);
  const code = sent.data.code;
  const find = async () => (await admin.get("/state")).data.applications.find((a: any) => a.code === code);
  const a = await find();
  const go = (step: string, body = {}) => admin.post(`/admin/applications/${a.id}/${step}`, body);

  assert.equal((await admin.get(`/files/${a.file}`)).status, 200);
  assert.equal((await (await t.lead()).get(`/files/${a.file}`)).status, 404, "reviewers can't open proof");
  assert.equal((await go("test")).status, 409, "checks come first");
  assert.equal((await go("trial")).status, 409);
  await go("question", { question: "Where did you study?" });
  assert.equal((await me.get(`/applications/${code}`)).data.question, "Where did you study?");
  assert.equal((await me.post(`/applications/${code}/reply`, { reply: "In Huye" })).data.reply, "In Huye");
  assert.equal((await me.post(`/applications/${code}/test`, { answers: right })).status, 409, "the test isn't open yet");
  await go("checks", { checks: ["identity", "training", "referee", "interest"] });
  assert.equal((await go("test")).status, 200);
  await me.post(`/applications/${code}/test`, { answers: ["faw", "faw", "faw", "faw", "faw"] });
  const seen = (await me.get(`/applications/${code}`)).data;
  assert.equal(seen.tested, true);
  assert.equal(seen.score, undefined, "the score is not shown to the applicant");
  assert.equal((await find()).score, 20);
  assert.equal((await go("trial")).status, 409, "20% is below the pass mark");
  await go("retry");
  await me.post(`/applications/${code}/test`, { answers: right });
  assert.equal((await me.post(`/applications/${code}/test`, { answers: right })).status, 409, "only one try each time");
  assert.equal((await go("trial")).status, 200);
  assert.equal((await go("approve")).status, 409, "the trial isn't finished");

  assert.equal((await me.get(`/applications/${code}`)).data.needsPassword, true);
  assert.equal((await me.post(`/applications/${code}/password`, { password: "my-first-password" })).data.role, "Reviewer");
  assert.equal((await me.get("/state")).data.me.status, "Trial");
  assert.equal((await t.browser().post(`/applications/${code}/password`, { password: "someone-elses-try" })).status, 409, "the reference can't replace a password");
  await t.db.q("update applications set trial_done = 10, trial_agreed = 9 where code = $1", [code]);
  assert.equal((await go("approve")).status, 200);
  assert.equal((await me.get("/state")).data.me.status, "Active");
});
test("bad applications are refused", async () => {
  const b = t.browser();
  for (const bad of [{ email: "nope" }, { crops: [] }, { crops: ["Tulips"] }, { name: "  " }, { promise: false }, { country: "rwanda" }]) assert.equal((await b.post("/applications", formOf(details(bad)))).status, 400, JSON.stringify(bad));
  assert.equal((await b.post("/applications", formOf(details(), new File(["<script>"], "id.png")))).status, 400, "a file that isn't what it claims");
  assert.equal((await b.post("/applications", formOf(details({ email: "applicant.k@example.com" })))).status, 409, "one open application each");
});
test("paused applications still accept invited people", async () => {
  const admin = await t.admin();
  const s = (await admin.get("/state")).data.settings.admin;
  const personal = { notices: {}, lang: "en", large: false, calm: false };
  assert.equal((await admin.put("/admin/settings", { ...s, ...personal, applyOpen: false })).status, 200);
  assert.equal((await t.browser().post("/applications", formOf(details({ email: "late@example.com" })))).status, 403);
  const { data } = await admin.post("/admin/people", { role: "Reviewer", name: "Guest", email: "guest@example.com", country: "KE", places: ["Nakuru"], crops: ["Maize"], langs: ["en"] });
  const guest = t.browser();
  assert.equal((await guest.get(`/invitations/${data.code}`)).data.name, "Guest");
  assert.equal((await guest.post(`/invitations/${data.code}/join`, { password: "skip-the-checks" })).status, 409, "invited reviewers still do the steps");
  const sent = await guest.post("/applications", formOf(details({ email: "guest@example.com", country: "KE", place: "Nakuru", invite: data.code })));
  assert.equal(sent.status, 201);
  assert.equal((await guest.get(`/invitations/${data.code}`)).status, 404, "an invitation works once");
});
test("an invited administrator joins with a password", async () => {
  const { data } = await (await t.admin()).post("/admin/people", { role: "Administrator", name: "New Admin", email: "two@example.com" });
  const b = t.browser();
  assert.equal((await b.post(`/invitations/${data.code}/join`, { password: "a-fine-password" })).data.role, "Administrator");
  assert.equal((await b.get("/state")).data.applications.length > 5, true);
});
test("guessing references is stopped", async () => {
  const b = t.browser();
  for (let i = 0; i < 30; i++) await b.get(`/applications/PV-AAAA-BBBB-${1000 + i}`);
  assert.equal((await b.get("/applications/PV-AAAA-BBBB-CCCC")).status, 429);
});
test("a reviewer can ask for more without a trial", async () => {
  const r = await t.reviewer(), admin = await t.admin();
  assert.equal((await r.post("/ask-more", { place: "Huye", crops: ["Coffee"] })).status, 400, "already covered");
  assert.equal((await r.post("/ask-more", { place: "Huye", crops: ["Maize"] })).status, 200);
  const { request } = (await r.get("/state")).data.me;
  const id = request.id;
  assert.equal((await admin.post(`/admin/applications/${id}/test`)).status, 200);
  await r.post(`/applications/${request.code}/test`, { answers: right });
  assert.equal((await admin.post(`/admin/applications/${id}/trial`)).status, 409);
  assert.equal((await admin.post(`/admin/applications/${id}/approve`)).status, 200);
  assert.deepEqual((await r.get("/state")).data.me.crops.sort(), ["Beans", "Coffee", "Maize"]);
});
