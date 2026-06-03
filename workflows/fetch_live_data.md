# Workflow: Fetch live cricket data

## Objective

Refresh CricketIQ data from public sources (Cricbuzz scrape + optional CricketData.org API) and expose JSON for the web app.

## Required inputs

- Network access to cricbuzz.com
- Optional: `CRICKETDATA_API_KEY` in `.env` (free signup at https://cricketdata.org)

## Tools

| Step | Tool | Output |
|------|------|--------|
| 1 | `node tools/fetch-all.js` | `.tmp/cricketiq.json` |
| 2 | `node server/index.js` | HTTP API on port 3001 |

## Commands

```bash
npm install          # project root
npm run fetch        # scrape once
npm run server       # API + auto-refresh cache
```

Web dev (separate terminal):

```bash
cd web && npm run dev
```

## Expected outputs

- `.tmp/cricketiq.json` with `liveMatch`, `matches`, `players`, `momentumSeries`, `fantasyPicks`
- `GET http://localhost:3001/api/data` — full payload for UI

## Edge cases

- **Scrape fails**: Server serves last good `.tmp/cricketiq.json`; UI shows warning banner.
- **Rate limits**: Default cache 90s (`SCRAPE_CACHE_SECONDS`). Do not set below 60s.
- **CricketData API**: Only used when `CRICKETDATA_API_KEY` is set; scraping still works without it.
- **No live matches**: First listed match from Cricbuzz is used as featured.

## Legal note

Scraping is for personal/educational use. Not affiliated with Cricbuzz. Respect their Terms of Service and robots guidance.
