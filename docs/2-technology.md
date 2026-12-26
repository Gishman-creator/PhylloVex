# 2. Technology and architecture

Items without a mark come from the Gemini conversation. **[Assumption]** marks what was added to fill a gap.

## Recommended tools

| Part | Recommended | Why, in plain words | Status |
|---|---|---|---|
| Training the recognition | Google Colab with PyTorch or TensorFlow, starting from MobileNetV3 | Free, and builds on a model that already understands pictures | Later |
| Running it on the phone | TensorFlow Lite or ONNX Runtime | Small enough for budget Android phones, no internet needed | Later |
| Practice photos | iNaturalist, PlantDoc, GBIF, plus 50 to 100 local phone photos per problem | Real, messy field photos matter more than perfect lab ones | Later |
| Mobile app | Expo (React Native) with React Native Reusables | Requested by you. One app for Android and iPhone | **Design built now** |
| Reports waiting on the phone | SQLite | Reports wait safely until there is signal | Later |
| Backend | Node.js with Hono **[Assumption]** | Small and quick, and the same language as the website and app | **Used now** |
| Storage | PostgreSQL. PGlite, a small version that needs no installation, on your own computer **[Assumption]** | Widely used, free and dependable | **Used now** |
| Sending warnings | An SMS or WhatsApp service | Reaches farmers without internet | Later |
| Reviewer map | Leaflet or Mapbox | Interactive maps | **Leaflet used now** |
| Website and dashboards | Next.js | Requested by you; the conversation names no web framework | **Used now** |
| Web building blocks | shadcn/ui with Tailwind CSS | Requested by you. Ready-made buttons, menus and tables, restyled in the PhylloVex look | **Used now** |
| Web movement, charts and icons | TypeScript, Motion, Recharts, Lucide **[Assumption]** | Common, well supported companions to Next.js | **Used now** |

### Choices still open
- **Where to run the backend:** any service that runs Node.js with PostgreSQL. The conversation suggested Supabase or Firebase. Supabase can still provide the PostgreSQL. **[Assumption]**
- **Which SMS service:** to be chosen for each country, by price and coverage.
- **Leaflet or Mapbox:** Leaflet was chosen for the design because it needs no account or key. **[Assumption]**

## Architecture

```mermaid
flowchart LR
  subgraph Phone["Farmer's phone (later)"]
    A[Photo] --> B[Quality check] --> C[Offline recognition]
    C -->|sure or unsure| D[(Waiting reports)]
  end
  D -->|signal returns| E[Backend]
  D -.->|Bluetooth or Wi-Fi Direct| P[Another phone] -.-> E
  X[Pest records, advisories, weather] --> E
  E --> F[Group nearby reports]
  F --> G[Reviewer dashboard]
  G -->|confirm| H[Warning zone] --> I[App, SMS or WhatsApp alert]
  G -->|dismiss or correct| J[Review bucket] --> K[Improve recognition]
  I --> L[7-day check-in] --> E
  M[Admin dashboard] --> E
  N[Application or invitation] --> M
  M -->|proof, test, trial| G
```

**Today** the website, both dashboards and the backend work together, with sample data. The phone app is a design and is not connected yet. No email, SMS or WhatsApp message is sent.

## Data model **[Assumption]**

The conversation names four tables: Users, Reports, Clusters and Alerts. The rest was added. This is the short version; the exact tables are in `backend/src/schema.sql`.

| Table | Main fields |
|---|---|
| People and farmers | name, role, status, country, places, crops, languages, alert preference |
| Reports | photo, crop, suspected problem, confidence, location, time, farmer's answer, status, reviewer |
| Outbreaks (clusters) | problem, crop, centre, radius, first and last report, status |
| Warnings (alerts) | cluster, message, crop, zone, channel, sent time |
| Check-ins *(extra)* | report, due date, answer: yes, same or worse |
| Applications *(extra)* | person, how they came in, proof, checks, test score, trial result, stage, history |
| Trial decisions *(extra)* | report, decision, by whom, lead reviewer's answer |
| Countries *(extra)* | status, names of place levels, languages, readiness list, waiting list |
| Places *(extra)* | country, name, border |
| Crop packs *(extra)* | crop, problems covered, version, languages |

## Rules the system should follow

- Below the confidence limit, never guess. The conversation mentions both 70% and 75%; the design uses **75%**, the more detailed description. The right value must come from testing.
- Keep unverified reports, reviewer-confirmed outbreaks and official advisories visibly separate on the map.
- Outside data can be old or coarse. Treat it as background, never as proof of an outbreak on one farm.
- Use one naming system for all sources: scientific name plus crop, time window and location precision.
- Send a report to a reviewer approved for that crop and place. If none decides in time, send it to the company team.
- A decision by someone on trial never warns farmers by itself.
- Check the licence and credit terms of every data source.

## Privacy and safety **[Assumption]**

The conversation suggests writing a data ethics note but does not contain one. Proposed starting points:
- Never show a farmer's exact location to other farmers. Alerts give a distance and direction at most.
- Collect only what a report needs, and explain it in the farmer's language.
- Let farmers ask for their photos and account to be deleted.
- Have an agronomist approve all treatment advice before it is shown.

## Before the design becomes a live product

1. Put the backend and a PostgreSQL database online, with daily backups, and start it with `NODE_ENV=production` so no sample data is added.
2. Connect email, for invitations and new passwords, and an SMS service for warnings.
3. Connect the phone app. The backend already has the addresses it needs.
4. Decide how long to keep proof documents. They are private now, but nothing deletes them automatically yet.
5. Agree on a map tile provider. The design uses the public OpenStreetMap server, which is fine for previews and not meant for heavy traffic.
6. Have someone independent test the security.
7. Write the real privacy policy and contact details.
