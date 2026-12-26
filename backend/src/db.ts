/** One small wrapper over two databases: PostgreSQL when DATABASE_URL is set, otherwise PGlite in a local folder. */
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

export type Row = Record<string, any>;
type Run = (sql: string, params?: unknown[]) => Promise<Row[]>;
export type Db = {
  q: Run;
  /** Runs everything in `fn` as one unit: all of it happens, or none of it. */
  tx: <T>(fn: (q: Run) => Promise<T>) => Promise<T>;
  close: () => Promise<void>;
};
export type { Run };

export async function openDb(where: { url?: string; folder?: string }): Promise<Db> {
  const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
  if (where.url) {
    const { default: pg } = await import("pg");
    const pool = new pg.Pool({ connectionString: where.url });
    await pool.query(schema);
    return {
      q: async (sql, params) => (await pool.query(sql, params as any[])).rows,
      tx: async (fn) => {
        const client = await pool.connect();
        try {
          await client.query("begin");
          const out = await fn(async (sql, params) => (await client.query(sql, params as any[])).rows);
          await client.query("commit");
          return out;
        } catch (e) {
          await client.query("rollback");
          throw e;
        } finally {
          client.release();
        }
      },
      close: () => pool.end(),
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const lite = where.folder ? new PGlite(where.folder) : new PGlite();
  await lite.exec(schema);
  return {
    q: async (sql, params) => (await lite.query(sql, params as any[])).rows as Row[],
    tx: (fn) => lite.transaction((t) => fn(async (sql, params) => (await t.query(sql, params as any[])).rows as Row[])),
    close: () => lite.close(),
  };
}

export const newId = () => randomUUID();

/** Makes a change that is written in the history and can be undone. Returns the id the website needs for Undo. */
export function tracked(db: Db, actor: string, action: string, fn: (q: Run) => Promise<void>): Promise<string> {
  const id = newId();
  return db.tx(async (q) => {
    // Undo works for ten minutes. Older "before" pictures hold private details, so they don't stay.
    await q("delete from changes c using events e where e.id = c.event_id and e.created_at < now() - interval '1 day'");
    await q("insert into events (id, actor, action) values ($1, $2, $3)", [id, actor, action]);
    await q("select set_config('app.event', $1, true)", [id]);
    await fn(q);
    return id;
  });
}

const TABLES = new Set(["people", "countries", "places", "applications", "outbreaks", "reports", "trial_decisions", "deliveries", "settings", "packs", "training_photos"]);
const ident = (s: string) => `"${s.replaceAll('"', '""')}"`;

/** Puts back every row a change touched, unless someone has changed it again since. */
export function undo(db: Db, actor: string, id: string): Promise<"ok" | "missing" | "changed"> {
  return db.tx(async (q) => {
    const [ev] = await q("update events set undone = true where id = $1 and actor = $2 and not undone and created_at > now() - interval '10 minutes' returning id", [id, actor]);
    if (!ev) return "missing";
    const rows = await q("select * from changes where event_id = $1 order by no desc", [id]);
    for (const c of rows) {
      if (!TABLES.has(c.tbl)) throw new Error("Unknown table in history");
      const t = ident(c.tbl);
      // Earlier steps of the same change were already put back, so each row should match its "after" picture.
      const [same] = await q(`select 1 from (select (select to_jsonb(x) from ${t} x where id = $1 for update) as now) s where now is not distinct from $2::jsonb`, [c.row_id, c.after === null ? null : JSON.stringify(c.after)]);
      if (!same) throw new Changed();
      if (c.before === null) await q(`delete from ${t} where id = $1`, [c.row_id]);
      else {
        const cols = Object.keys(c.before).map(ident).join(", ");
        if (c.after === null) await q(`insert into ${t} (${cols}) select ${cols} from jsonb_populate_record(null::${t}, $1::jsonb)`, [JSON.stringify(c.before)]);
        else await q(`update ${t} set (${cols}) = (select ${cols} from jsonb_populate_record(null::${t}, $1::jsonb)) where id = $2`, [JSON.stringify(c.before), c.row_id]);
      }
    }
    return "ok" as const;
  }).catch((e) => { if (e instanceof Changed) return "changed" as const; throw e; });
}
class Changed extends Error {}
