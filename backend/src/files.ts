/** Photos and proof documents. They are kept outside the website folder and are only given to people allowed to see them. */
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { say } from "./auth.ts";

const folder = () => process.env.FILES_DIR ?? "data/files";
const MAX = 6 * 1024 * 1024;
const starts = (b: Uint8Array, ...n: number[]) => n.every((x, i) => b[i] === x);
/** Looks at the first bytes instead of trusting the file name. */
function typeOf(b: Uint8Array) {
  if (starts(b, 0xff, 0xd8, 0xff)) return "jpg";
  if (starts(b, 0x89, 0x50, 0x4e, 0x47)) return "png";
  if (starts(b, 0x52, 0x49, 0x46, 0x46) && starts(b.subarray(8), 0x57, 0x45, 0x42, 0x50)) return "webp";
  if (starts(b, 0x25, 0x50, 0x44, 0x46)) return "pdf";
}
const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", pdf: "application/pdf" };

export async function keepFile(file: unknown, allowPdf: boolean) {
  if (!(file instanceof File) || !file.size) throw say(400, "Add a photo.");
  if (file.size > MAX) throw say(413, "The file is too big. Use one under 6 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = typeOf(bytes);
  if (!type || (type === "pdf" && !allowPdf)) throw say(400, allowPdf ? "Use a JPG, PNG, WebP or PDF file." : "Use a JPG, PNG or WebP photo.");
  const name = `${randomUUID()}.${type}`;
  await mkdir(folder(), { recursive: true });
  await writeFile(join(folder(), name), bytes);
  return name;
}
export async function sendFile(name: string) {
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp|pdf)$/.test(name)) throw say(404, "File not found.");
  const bytes = await readFile(join(folder(), name)).catch(() => { throw say(404, "File not found."); });
  return new Response(new Uint8Array(bytes), { headers: { "content-type": MIME[name.split(".")[1]], "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; sandbox", "cache-control": "private, max-age=300" } });
}
