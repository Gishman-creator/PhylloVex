import { Hono, type Context } from "hono";
import { getConnInfo } from "@hono/node-server/conninfo";
import { HTTPException } from "hono/http-exception";
import { bodyLimit } from "hono/body-limit";
import { secureHeaders } from "hono/secure-headers";
import type { Db } from "./db.ts";
import type { Env } from "./auth.ts";
import { admin } from "./routes/admin.ts";
import { farmer } from "./routes/farmer.ts";
import { open } from "./routes/open.ts";
import { staff } from "./routes/staff.ts";

/** `local` accepts the website on any port of this same computer. Never use it for the live service. */
export type Options = { webUrls: string[]; local?: boolean };
const HERE = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;

/** Who is asking, for the limits on repeated tries. The website passes requests on from this same computer, so only then is its note believed. */
export function caller(c: Context) {
  let ip = "local";
  try { ip = getConnInfo(c).remote.address ?? ip; } catch { /* tests have no network address */ }
  const here = ip === "local" || ip === "::1" || ip.endsWith("127.0.0.1");
  return (here && c.req.header("x-forwarded-for")?.split(",").at(-1)?.trim()) || ip;
}

export function createApp(db: Db, { webUrls, local = false }: Options) {
  const app = new Hono<Env>().basePath("/api");
  app.use(secureHeaders());
  app.use(bodyLimit({ maxSize: 7 * 1024 * 1024, onError: (c) => c.json({ error: "The file is too big. Use one under 6 MB." }, 413) }));
  // Other websites must not be able to act for someone who is signed in here.
  app.use(async (c, next) => {
    const from = c.req.header("origin");
    if (!["GET", "HEAD"].includes(c.req.method) && from && !webUrls.includes(from) && !(local && HERE.test(from))) return c.json({ error: "This request came from another website." }, 403);
    if (!c.req.path.startsWith("/api/files/")) c.header("cache-control", "no-store");
    await next();
  });
  app.get("/health", async (c) => { await db.q("select 1"); return c.json({ ok: true }); });
  app.route("/", open(db));
  app.route("/farmer", farmer(db));
  app.route("/admin", admin(db));
  app.route("/", staff(db));
  app.notFound((c) => c.json({ error: "Nothing here." }, 404));
  app.onError((e, c) => {
    if (e instanceof HTTPException) return c.json({ error: e.message }, e.status);
    // 22021 and 22P05: text with a hidden character that can't be stored.
    if (["22021", "22P05"].includes((e as { code?: string }).code ?? "")) return c.json({ error: "Check what you filled in." }, 400);
    // 23505: PostgreSQL's code for "this must be unique".
    if ((e as { code?: string }).code === "23505") return c.json({ error: "That already exists." }, 409);
    console.error(e);
    return c.json({ error: "Something went wrong on our side. Please try again." }, 500);
  });
  return app;
}
