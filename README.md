# PhylloVex

A plan to help farmers spot crop pests and diseases early, have a trained reviewer confirm them, and warn nearby farmers growing the same crop.

**Stage: design.** The website and two dashboards can be opened and clicked. There is no phone app, backend, database or real sign-in. All dashboard data is invented.

## What is here

| Folder | What it holds |
|---|---|
| `docs/` | The full description, in six short documents |
| `pitch/` | The PowerPoint, with notes on what to say |
| `brand/` | The logo and original photos |
| `web/` | The website and dashboards (Next.js) |

## See the website

You need [Node.js](https://nodejs.org) installed. In PowerShell:

```powershell
cd "$HOME\Documents\Projects\PhylloVex\web"
npm install
npm run dev
```

`npm install` is only needed the first time. Then open http://localhost:3000. Press Ctrl+C in PowerShell to stop it.

## For developers

- `npm run build` makes the production version, and `npm run lint` checks the code.
- Our versions of the shadcn/ui components are in `web/src/components/ui`. Colours and shapes are in `web/src/app/globals.css`.
- Sample reports are in `web/src/lib/sample-data.ts`. Sample people, applications and countries are in `web/src/lib/company.ts`.
- Site photos are prepared in three sizes (640, 1600 and 2400 pixels wide, WebP) in `web/public/photos`.
- Keep the `turbopack.rules` entry in `web/next.config.ts`. Without it, all styling disappears.
