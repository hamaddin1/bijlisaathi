# BijliSaathi ⚡

**Bijli ka haal, ab sab ke saath — BijliSaathi Pakistan.**

Premium, competition-ready Pakistani Social Good app for managing electricity
load-shedding: community-powered live updates, area-wise schedules, UPS battery
calculations and an accessible Urdu (RTL) / English interface.

Built for **AWS Amplify Your Ideas** (#social-good) with the **AWS Amplify skill**
from the AWS Agent Toolkit (`npx skills add aws/agent-toolkit-for-aws --skill aws-amplify`).

> **Honesty note:** all schedule/report data in this build is **DEMO data** and is
> labelled DEMO everywhere in the UI. No official utility (LESCO, K-Electric, …)
> schedule is connected, no fake live data is shown, and demo statistics are never
> presented as real impact. Community reports are stored locally in the browser
> until the Amplify backend (roadmap) is deployed.

## The problem
In load-shedding areas, families — especially elders, children and small shops —
don't know when power will cut, when it will return, or how long their UPS battery
will last. In summer heat this is a health issue, not just an inconvenience.

## Features (guest mode, no sign-up)
- **Premium dashboard** — navy blue / electric yellow / white, mobile-first cards,
  loading state, onboarding with an **Explore Demo** flow for judges.
- **Area selection** — province → city → area/locality cascade plus neighbourhood
  search (Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad + Multan, Peshawar,
  Quetta demo areas).
- **Status labels** — 🟢 Electricity Available / 🔴 Electricity Outage /
  🟡 Unverified Community Report / ⚪ No Recent Information, with confidence %,
  last-updated time, expected next outage and restoration (labelled estimate).
- **Schedule** — today's slots, upcoming outages (rolls into tomorrow), history,
  and a clear official-vs-community explanation.
- **Community reporting** — big ⚡ BIJLI GAYI / ⚡ BIJLI AA GAYI buttons with
  timestamps, transparent verification (≥3 independent reports + ≥70% agreement),
  duplicate/spam protection and one-tap correction of your own report.
- **UPS planner** — voltage, Ah, battery type, health, depth of discharge,
  inverter efficiency and load watts → usable Wh, backup hours, battery %
  remaining after the outage, and load-reduction advice. Correct formulas,
  honest disclaimer.
- **Saving tips + heat safety**, **notification preferences** (preference UI only —
  no fake notifications), **social impact dashboard** (DEMO-labelled),
  problem/solution/impact section, privacy & data-transparency footer.
- **Accessibility** — proper Urdu script with RTL layout, English toggle, large-text
  mode, high-contrast mode, screen-reader labels, skip link, reduced-motion support.
- **Persistence** — language, area, reports, UPS inputs and preferences persist in
  `localStorage` (offline-friendly).

## Run locally
```bash
npm install
npm run dev      # local development
npm test         # logic unit tests + advanced QA interaction audit (node:test)
npm run build    # production build into dist/
```

## Deploy on AWS Amplify (Gen 3, Basic $0 plan)
```bash
aws amplifygen3 create --name bijlisaathi
aws amplifygen3 deploy          # preview environment; prints the live URL
```
`amplify.jsonc` carries the Vite build settings (`npm run build` → `dist/`).
Running cost on the Basic plan: **$0/month** — if limits are reached the app pauses,
it does not bill.

## Roadmap
- Amplify Gen 3 backend (managed Postgres + data API) so community reports are
  shared across users in real time, with row-level security.
- Real schedule data per distribution company (LESCO, K-Electric, …), clearly
  labelled official when connected.
- Push notifications once a notification service is implemented and permission granted.
