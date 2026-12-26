# PhylloVex

A plan to help farmers spot crop pests and diseases early, have a trained reviewer confirm them, and warn nearby farmers growing the same crop.

**Stage: being built.** The website, the sign-in and the two dashboards work and save what you do. The phone app can be tried on a phone, but it is only the design, with sample data. All people, reports and numbers are invented, and no real farmer uses PhylloVex yet.

## What is here

| Folder | What it holds |
|---|---|
| `frontend/` | The website and the dashboards for reviewers and administrators (Next.js) |
| `backend/` | Sign-in, storage and rules (Node.js) |
| `mobile/` | The farmers' phone app (Expo React Native) |
| `docs/` | The full description, in six short documents |
| `pitch/` | The PowerPoint, with notes on what to say |
| `brand/` | The logo and original photos |

## Start everything

You need [Node.js](https://nodejs.org) 24 or newer. The website needs the backend, so open **two** PowerShell windows.

**Window 1, the backend.** The first two lines after `cd` are only needed the first time.

```powershell
cd "$HOME\Documents\Projects\PhylloVex\backend"
npm install
npm run setup
npm run dev
```

**Window 2, the website.** `npm install` is only needed the first time.

```powershell
cd "$HOME\Documents\Projects\PhylloVex\frontend"
npm install
npm run dev -- --port 3100
```

If the window says the port is already in use, change `3100` to another number, such as `3105`.

Open http://localhost:3100 (or your number) and choose **Reviewer sign in**. The sample accounts and their password are in the file `backend/.env.example`. Press Ctrl+C in a window to stop it.

To start again with fresh sample data, stop the backend and delete the folder `backend/data`.

## See the phone app

```powershell
cd "$HOME\Documents\Projects\PhylloVex\mobile"
npm install
npm run dev
```

Install **Expo Go** on your phone, connect it to the same Wi-Fi, and scan the square code that appears. Or press `w` to see it in your computer's browser. The app doesn't need the backend.

## For developers

Each folder has its own short README. Never publish `backend/.env` or `backend/data`: git already ignores both.
