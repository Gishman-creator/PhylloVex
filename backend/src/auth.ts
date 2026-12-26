import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { Context, MiddlewareHandler } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import type { Db, Row } from "./db.ts";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number, o: object) => Promise<Buffer>;
const COST = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}.${(await scrypt(pw.normalize("NFKC"), salt, 32, COST)).toString("base64")}`;
}
// Checked when the email is unknown, so a wrong email takes as long as a wrong password.
const nobody = hashPassword(randomBytes(12).toString("hex"));
export async function checkPassword(pw: string, stored?: string | null) {
  const [salt, hash] = (stored ?? (await nobody)).split(".").map((x) => Buffer.from(x, "base64"));
  const same = timingSafeEqual(await scrypt(pw.normalize("NFKC"), salt, 32, COST), hash);
  return same && !!stored;
}

export const fingerprint = (token: string) => createHash("sha256").update(token).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");
/** Easy to read aloud and copy: no 0, O, 1, I or L. */
export function newCode() {
  const set = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  const c = Array.from({ length: 12 }, () => { let b = 255; while (b >= 248) b = randomBytes(1)[0]; return set[b % 31]; }).join("");
  return `PV-${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`;
}

const COOKIE = "phyllovex_session";
const DAYS = 7;
export type Person = Row & { id: string; name: string; role: string; country: string; places: string[]; crops: string[]; status: string };
export type Env = { Variables: { me: Person } };
export const say = (status: 400 | 401 | 403 | 404 | 409 | 413 | 429, message: string) => new HTTPException(status, { message });

export async function startSession(c: Context, db: Db, personId: string) {
  const token = newToken();
  await db.q("delete from sessions where expires_at < now()");
  await db.q("insert into sessions (token_hash, person_id, expires_at) values ($1, $2, now() + make_interval(days => $3))", [fingerprint(token), personId, DAYS]);
  setCookie(c, COOKIE, token, { httpOnly: true, sameSite: "Lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400 });
}
export async function endSession(c: Context, db: Db) {
  const token = getCookie(c, COOKIE);
  if (token) await db.q("delete from sessions where token_hash = $1", [fingerprint(token)]);
  deleteCookie(c, COOKIE, { path: "/" });
}
export async function whoIs(c: Context, db: Db): Promise<Person | null> {
  const token = getCookie(c, COOKIE);
  if (!token) return null;
  const [p] = await db.q("select p.* from sessions s join people p on p.id = s.person_id where s.token_hash = $1 and s.expires_at > now() and p.status not in ('Invited', 'Paused')", [fingerprint(token)]);
  if (p && (!p.last_seen || Date.now() - +new Date(p.last_seen) > 60_000)) await db.q("update people set last_seen = now() where id = $1", [p.id]);
  return (p as Person) ?? null;
}
export const only = (db: Db, kind: "staff" | "admin"): MiddlewareHandler<Env> => async (c, next) => {
  const me = await whoIs(c, db);
  if (!me) throw say(401, "Please sign in.");
  if (kind === "admin" && me.role !== "Administrator") throw say(403, "Only administrators can do this.");
  c.set("me", me);
  await next();
};

/** Stops someone from trying again and again. Kept in memory, so it starts fresh when the server restarts. */
export function limiter(max: number, minutes: number) {
  const seen = new Map<string, { n: number; until: number }>();
  const get = (key: string) => {
    const now = Date.now();
    if (seen.size > 5000) for (const [k, v] of seen) if (v.until < now) seen.delete(k);
    const x = seen.get(key);
    return x && x.until > now ? x : undefined;
  };
  return {
    full: (key: string) => (get(key)?.n ?? 0) >= max,
    hit: (key: string) => { const x = get(key); if (x) x.n++; else seen.set(key, { n: 1, until: Date.now() + minutes * 60_000 }); },
    clear: (key: string) => { seen.delete(key); },
  };
}
