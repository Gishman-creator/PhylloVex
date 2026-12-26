import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../src/app.ts";
import { openDb } from "../src/db.ts";
import { seed } from "../src/seed.ts";

// Test photos go to a temporary folder, never into your own data.
process.env.FILES_DIR = join(tmpdir(), "phyllovex-tests");

export const PASSWORD = "only-for-these-tests";
export const WEB = "http://web.test";

/** Set TEST_DATABASE_URL to run the same tests on a real PostgreSQL. Each test file makes its own new database there. */
async function emptyDb() {
  const server = process.env.TEST_DATABASE_URL;
  if (!server) return openDb({});
  const { default: pg } = await import("pg");
  const name = `phyllovex_test_${randomUUID().replaceAll("-", "")}`;
  const client = new pg.Client({ connectionString: server });
  await client.connect();
  await client.query(`create database ${name}`);
  await client.end();
  const url = new URL(server);
  url.pathname = `/${name}`;
  return openDb({ url: url.href });
}

/** A fresh PhylloVex with its own empty database and the sample data. */
export async function start() {
  const db = await emptyDb();
  await seed(db, PASSWORD);
  const app = createApp(db, { webUrls: [WEB] });
  let ip = 0;
  /** One browser: it keeps its own cookie, and has its own address for the limits. */
  const browser = () => {
    let cookie = "";
    const from = `10.0.0.${++ip}`;
    const call = async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
      const form = body instanceof FormData;
      const r = await app.request(`/api${path}`, { method, body: form ? body : body === undefined ? undefined : JSON.stringify(body), headers: { ...(form ? {} : { "content-type": "application/json" }), origin: WEB, "x-forwarded-for": from, cookie, ...headers } });
      const set = r.headers.get("set-cookie");
      if (set) cookie = set.split(";")[0];
      const text = await r.text();
      return { status: r.status, headers: r.headers, data: r.headers.get("content-type")?.includes("json") ? JSON.parse(text) : text };
    };
    return { get: (p: string, h?: Record<string, string>) => call("GET", p, undefined, h), post: (p: string, b: unknown = {}, h?: Record<string, string>) => call("POST", p, b, h), put: (p: string, b: unknown) => call("PUT", p, b), patch: (p: string, b: unknown) => call("PATCH", p, b), del: (p: string) => call("DELETE", p), cookie: () => cookie };
  };
  const as = async (email: string) => { const b = browser(); const r = await b.post("/sign-in", { email, password: PASSWORD }); if (r.status !== 200) throw new Error(`Could not sign in: ${r.data.error}`); return b; };
  return { db, app, browser, as, lead: () => as("reviewer.a@example.com"), reviewer: () => as("reviewer.b@example.com"), trial: () => as("reviewer.d@example.com"), admin: () => as("admin@example.com") };
}
export const PNG = () => new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3])], "leaf.png", { type: "image/png" });
export const details = (more = {}) => ({ name: "Test Person", email: "test.person@example.com", country: "RW", place: "Huye", crops: ["Maize"], langs: ["en"], job: "Agronomist", years: "3 to 5 years", proof: ["Work ID"], referee: "Someone", interest: "", promise: true, ...more });
export const formOf = (d: unknown, file?: File) => { const f = new FormData(); f.set("details", JSON.stringify(d)); if (file) f.set("file", file); return f; };
