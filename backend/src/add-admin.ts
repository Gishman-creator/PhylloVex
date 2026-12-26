/** Creates the first administrator: npm run add-admin -- "Their name" their@email. Prints a link where they choose a password. */
import { newCode } from "./auth.ts";
import { newId, openDb } from "./db.ts";

const [name, email] = process.argv.slice(2);
if (!name || !email?.includes("@")) { console.error('Use: npm run add-admin -- "Their name" their@email'); process.exit(1); }
const db = await openDb({ url: process.env.DATABASE_URL, folder: process.env.DATA_DIR ?? "data/db" });
const code = newCode();
await db.q("insert into people (id, name, email, role, langs, status, invite_code, invite_expires) values ($1, $2, $3, 'Administrator', $4, 'Invited', $5, now() + interval '14 days')", [newId(), name, email, ["en"], code]);
console.log(`Open this within 14 days: ${(process.env.WEB_URL ?? "http://localhost:3100").split(",")[0]}/invitation?code=${code}`);
await db.close();
