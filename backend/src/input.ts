/** Checks everything that arrives from outside before it is used. */
import type { Context } from "hono";
import * as z from "zod";
import { say } from "./auth.ts";
import { CROPS, LANGS } from "./rules.ts";

export const words = (max: number, what = "This") => z.string().trim().min(1, `${what} is missing.`).max(max, `${what} is too long.`);
export const crops = z.array(z.enum(CROPS)).min(1, "Choose at least one crop.").max(CROPS.length);
export const langs = z.array(z.enum(LANGS)).min(1, "Choose at least one language.").max(LANGS.length);
export const country = z.string().regex(/^[A-Z]{2}$/, "Choose a country.");
export const email = z.email("Check the email address.").trim().max(200);
export const password = z.string().min(10, "Use at least 10 characters.").max(200);
export const unique = (list: string[]) => [...new Set(list)];

export function check<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const r = schema.safeParse(value);
  if (!r.success) throw say(400, r.error.issues[0]?.message ?? "Check what you filled in.");
  return r.data;
}
export async function read<T extends z.ZodType>(c: Context, schema: T): Promise<z.infer<T>> {
  return check(schema, await c.req.json().catch(() => { throw say(400, "Check what you filled in."); }));
}
