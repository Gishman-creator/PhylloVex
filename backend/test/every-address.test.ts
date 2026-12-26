/** Calls every address there is, as a stranger, a reviewer and an administrator, with input that makes no sense. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { start } from "./helpers.ts";

const JUNK: unknown[] = [undefined, null, [], "text", 7, {}, { status: 1, name: {}, km: "x", crops: "x", places: [null], email: [], role: "King", answers: 5, checks: {}, on: "yes", agree: null }, { name: "x".repeat(50_000), question: " ", reason: "\u0000", message: "\u0000bad", email: "a@b" }];
const IDS = ["nothing-here", "%00", "%27%20or%201=1--", "..%2F..%2Fetc%2Fpasswd", "%E0%A4%A", "x".repeat(3000)];

test("no address breaks on nonsense, and each one keeps strangers out", async () => {
  const s = await start();
  const seen = new Set<string>();
  const routes = s.app.routes.filter((r) => r.method !== "ALL" && !seen.has(r.method + r.path) && seen.add(r.method + r.path));
  assert.ok(routes.length > 40, `Only ${routes.length} addresses found`);
  const people = { stranger: s.browser(), reviewer: await s.reviewer(), admin: await s.admin() };
  const wrong: string[] = [];
  const open = await s.app.request("/api/public");
  assert.equal(open.status, 200);
  for (const r of routes) {
    if (r.path.endsWith("/sign-out")) continue;
    const path = r.path.replace(/^\/api/, "");
    for (const [who, b] of Object.entries(people)) {
      const send = (p: string, body: unknown) => { const call = { GET: () => b.get(p), POST: () => b.post(p, body), PUT: () => b.put(p, body), PATCH: () => b.patch(p, body), DELETE: () => b.del(p) }[r.method as "GET"]; return call(); };
      const tries: [string, unknown][] = path.includes(":") ? IDS.map((id) => [path.replace(/:\w+/, id), {}]) : [];
      if (r.method !== "GET" || !path.includes(":")) tries.push(...(r.method === "GET" || r.method === "DELETE" ? [undefined] : JUNK).map((j) => [path.replace(/:\w+/, "nothing-here"), j] as [string, unknown]));
      for (const [p, body] of tries) {
        const { status, data } = await send(p, body);
        const label = `${who} ${r.method} ${p.slice(0, 60)} ${JSON.stringify(body)?.slice(0, 60)} gave ${status}`;
        if (status >= 500) wrong.push(label);
        if (status >= 400 && typeof data?.error !== "string") wrong.push(`${label} without a message`);
        if (who === "reviewer" && path.startsWith("/admin") && status !== 403) wrong.push(label);
        if (who === "stranger" && path.startsWith("/admin") && status !== 401) wrong.push(label);
      }
    }
  }
  assert.deepEqual([...new Set(wrong)], []);
  await s.db.close();
});
