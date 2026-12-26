# PhylloVex backend

How to start it: see [the main README](../README.md).

| Command | What it does |
|---|---|
| `npm run setup` | Makes your own `.env` settings file |
| `npm run dev` | Starts it, and restarts when the code changes |
| `npm test` | Runs all tests on a temporary database. Set `TEST_DATABASE_URL` to use a real PostgreSQL |
| `npm run check` | Checks the code |
| `npm run add-admin -- "Name" name@company.com` | Invites the first real administrator |

## How it works
- Built with [Hono](https://hono.dev). Addresses are in `src/routes`: `open.ts` (visitors), `staff.ts` (reviewers), `admin.ts` and `farmer.ts` (ready for the phone app).
- The rules, such as "three reports make an outbreak", are in `src/rules.ts`. The tables are in `src/schema.sql`.
- Data is kept in the `data` folder with PGlite, a small PostgreSQL that needs no installation. For the live service, set `DATABASE_URL` to a real PostgreSQL.
- An empty database is filled with sample data, except when `NODE_ENV=production`.

## Safety
- Passwords are stored scrambled (scrypt). Too many wrong tries means a 15-minute wait.
- Every request checks who is asking. A reviewer only receives reports for their own places and crops.
- Proof documents and farmers' photos are private files that need a sign-in.

## Not connected yet
Email, SMS and WhatsApp. Administrators copy invitation and password links and send them themselves. Warnings are saved, but no phone receives them.
