# BijliSaathi ⚡

**Load-shedding saathi for Pakistani homes** — know when the power goes, and when it comes back.

Built for **AWS Amplify Your Ideas** (#social-good) with the **AWS Amplify skill** from the
AWS Agent Toolkit (`aws agent-toolkit add-skill --skill-name aws-amplify`).

## The problem
In load-shedding areas, families — especially elders, children and small shops — don't know
when power will cut, when it will return, or how long their UPS battery will last. In summer
heat this is a health issue, not just an inconvenience.

## Features (guest mode, no sign-up)
- **Area schedule timeline** — seeded demo areas (Lahore, Karachi, Faisalabad, Multan,
  Peshawar, Quetta) with today's outage slots. Demo data is clearly labelled in the app.
- **Live status + countdown** — "Bijli abhi hai / gayi hui hai", next cut or return time.
- **Community reports** — one tap "Bijli gayi / Bijli aa gayi"; a live bar shows what
  neighbours are reporting.
- **UPS battery planner** — battery Ah + fans/lights/fridge → estimated backup hours and
  plain advice (50% depth-of-discharge for lead-acid).
- **Heat safety** — simple tips for long cuts in hot weather.
- **Urdu/English toggle** and **large-text mode** for elders.
- Preferences and your report persist locally (offline-friendly).

## Run locally
```bash
npm install
npm run dev      # local development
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
- Amplify Gen 3 backend (managed Postgres + data API) so community reports are shared
  across users in real time, with row-level security.
- Real schedule data per distribution company (LESCO, K-Electric, …).
