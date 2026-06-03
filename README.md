# CricketIQ

Intelligent cricket analytics: turn ball-by-ball data into momentum insights, comparisons, trends, live predictions, and fantasy guidance.

## Quick start

**Terminal 1 — API + scraper** (project root):

```bash
npm install
cp .env.example .env    # optional: add CRICKETDATA_API_KEY from cricketdata.org
npm run fetch           # scrape Cricbuzz → .tmp/cricketiq.json
npm run server          # http://localhost:3001
```

**Terminal 2 — web UI:**

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The UI proxies `/api` to the data server.

### Data sources (free)

| Source | Type | Notes |
|--------|------|--------|
| **Cricbuzz** | HTML scraping | Live scores, scorecard, commentary, player profiles (`tools/scrape-cricbuzz.js`) |
| **CricketData.org** | Free REST API | Optional; set `CRICKETDATA_API_KEY` in `.env` (100 req/day free tier) |

Scraping is for personal/educational use; not affiliated with Cricbuzz.

## What's included

| Area | Path | Description |
|------|------|-------------|
| Web UI | `web/` | React + Vite dashboard (demo data) |
| Architecture | `ARCHITECTURE.md` | WAT framework + system design |
| Agent ops | `CricketIQ.md` | Workflows / agents / tools instructions |

### Tools (WAT layer)

| Script | Purpose |
|--------|---------|
| `npm run fetch` | `tools/fetch-all.js` — scrape + write `.tmp/cricketiq.json` |
| `npm run server` | Express API with 90s cache + auto-refresh |

See `workflows/fetch_live_data.md` for the full SOP.

### Web features

- **Dashboard** — Live match summary + actionable insight cards
- **Live & momentum** — Win probability chart, ball-by-ball feed
- **Compare** — Head-to-head player stats + form sparklines
- **Trends** — Multi-season run rate & powerplay analysis
- **Predictions** — Win %, projected score, what-if scenarios
- **Fantasy** — Ranked picks with projected points and risk

## Production data

Live data flows: **Cricbuzz scrape** → `.tmp/cricketiq.json` → **API server** → **web app**.

If the API server is down, the UI falls back to demo data in `web/src/data/mock.ts`.

## Build

```bash
cd web
npm run build
npm run preview
```
