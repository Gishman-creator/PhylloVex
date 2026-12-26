import { serve } from "@hono/node-server";
import { mkdir } from "node:fs/promises";
import { createApp } from "./app.ts";
import { openDb } from "./db.ts";
import { seed } from "./seed.ts";

const live = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT ?? 4100);
const folder = process.env.DATA_DIR ?? "data/db";
if (live && !process.env.DATABASE_URL) throw new Error("Set DATABASE_URL before running the live service.");
if (live && !process.env.WEB_URL) throw new Error("Set WEB_URL to the website's address before running the live service.");
if (!process.env.DATABASE_URL) await mkdir(folder, { recursive: true });

const db = await openDb({ url: process.env.DATABASE_URL, folder });
if (!live && process.env.SEED_PASSWORD) {
  const [{ n }] = await db.q("select count(*)::int as n from people");
  if (!n) { await seed(db, process.env.SEED_PASSWORD); console.log("Added sample data."); }
}
const app = createApp(db, { webUrls: (process.env.WEB_URL ?? "http://localhost:3100").split(",").map((x) => x.trim()), local: !live });
// The website keeps connections open and uses them again. Closing them too early (5 seconds is normal) makes requests fail now and then.
const server = serve({ fetch: app.fetch, port, serverOptions: { keepAliveTimeout: 75_000, headersTimeout: 80_000 } }, () => console.log(`PhylloVex backend: http://localhost:${port}/api/health`));
for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => { server.close(); void db.close().then(() => process.exit(0)); });
