# PhylloVex website

How to start it: see [the main README](../README.md). It needs the backend.

- `npm run build` makes the production version, and `npm run lint` checks the code.
- The website passes everything under `/api` to the backend. Set `BACKEND_URL` **when you build** if the backend isn't at `http://localhost:4100`.
- `src/lib/api.ts` talks to the backend. `src/lib/company.ts` holds what the dashboards show, and `src/lib/public.ts` what visitors may see.
- Our versions of the shadcn/ui components are in `src/components/ui`. Colours and shapes are in `src/app/globals.css`.
- Site photos are prepared in three sizes (640, 1600 and 2400 pixels wide, WebP) in `public/photos`.
- Keep the `turbopack.rules` entry in `next.config.ts`. Without it, all styling disappears.
