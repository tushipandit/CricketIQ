# CricketIQ

Intelligent cricket analytics: turn ball-by-ball data into momentum insights, comparisons, trends, live predictions, and fantasy guidance.

## Quick start (web app)

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## What's included

| Area | Path | Description |
|------|------|-------------|
| Web UI | `web/` | React + Vite dashboard (demo data) |
| Architecture | `ARCHITECTURE.md` | WAT framework + system design |
| Agent ops | `CricketIQ.md` | Workflows / agents / tools instructions |

### Web features

- **Dashboard** — Live match summary + actionable insight cards
- **Live & momentum** — Win probability chart, ball-by-ball feed
- **Compare** — Head-to-head player stats + form sparklines
- **Trends** — Multi-season run rate & powerplay analysis
- **Predictions** — Win %, projected score, what-if scenarios
- **Fantasy** — Ranked picks with projected points and risk

## Production data

The UI uses realistic **mock data** in `web/src/data/mock.ts`. Connect live feeds via:

1. Add API keys to `.env` (see `CricketIQ.md`)
2. Add deterministic fetch/transform scripts under `tools/`
3. Point the web app at your API or serve processed JSON from `.tmp/`

## Build

```bash
cd web
npm run build
npm run preview
```
