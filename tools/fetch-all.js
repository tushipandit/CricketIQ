#!/usr/bin/env node
/**
 * Fetches all cricket data: Cricbuzz scraping + optional CricketData.org API.
 * Writes .tmp/cricketiq.json for the API server and web app.
 */
import { mkdir, writeFile } from 'fs/promises'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import { fetchCurrentMatches } from './fetch-cricketdata.js'
import { buildInsights, buildMomentumFromInnings, toLiveMatch } from './normalize.js'
import {
  PLAYER_PROFILES,
  scrapeLiveMatches,
  scrapeMatchDetail,
  scrapePlayer,
} from './scrape-cricbuzz.js'

dotenv.config()

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const OUT = join(ROOT, '.tmp', 'cricketiq.json')

function computeWinProbability(match) {
  const chase = match.innings?.find((i) => i.target != null)
  if (!chase?.target) return 50
  const ballsRemaining = (20 - chase.overs) * 6 - chase.balls
  const runsNeeded = chase.target - chase.runs
  if (ballsRemaining <= 0) return chase.runs >= chase.target ? 100 : 0
  if (runsNeeded <= 0) return 100
  const reqRate = (runsNeeded / ballsRemaining) * 6
  const rateRatio = chase.runRate / reqRate
  const wicketsFactor = Math.max(0.4, 1 - chase.wickets * 0.12)
  return Math.round(Math.min(92, Math.max(8, 50 + (rateRatio - 1) * 35 * wicketsFactor)))
}

async function main() {
  console.log('CricketIQ: fetching live data (scrape + optional API)...')
  const apiKey = process.env.CRICKETDATA_API_KEY || ''

  const listed = await scrapeLiveMatches()
  console.log(`  Found ${listed.length} matches on Cricbuzz`)

  const live = listed.filter((m) => m.isLive)
  const withScores = listed.filter((m) => m.score1 || m.score2)
  const featured = live[0] || withScores[0] || listed[0]
  if (!featured) throw new Error('No matches found — check network or Cricbuzz availability')

  console.log(`  Featured: ${featured.title} (${featured.id})`)
  const detail = await scrapeMatchDetail(featured.id, featured.slug)
  const liveMatch = toLiveMatch(featured, detail)
  const winProb = computeWinProbability(liveMatch)
  const momentumSeries = buildMomentumFromInnings(liveMatch.innings, liveMatch.format)

  const players = {}
  for (const key of Object.keys(PLAYER_PROFILES)) {
    try {
      players[key] = await scrapePlayer(key)
      console.log(`  Player: ${players[key].name}`)
    } catch (e) {
      console.warn(`  Player scrape skipped (${key}):`, e.message)
    }
  }

  let apiMatches = null
  if (apiKey) {
    apiMatches = await fetchCurrentMatches(apiKey)
    console.log(`  CricketData.org: ${apiMatches?.length ?? 0} current matches`)
  }

  const payload = {
    fetchedAt: new Date().toISOString(),
    source: {
      primary: 'cricbuzz-scrape',
      api: apiKey ? 'cricketdata.org' : null,
    },
    matches: listed.slice(0, 30),
    liveMatch,
    momentumSeries,
    players: Object.values(players),
    playerMap: players,
    dashboardInsights: buildInsights(liveMatch, winProb),
    fantasyPicks: buildFantasyPicks(players, liveMatch),
    trends: {
      runRate: [
        { season: '2020', value: 7.8 },
        { season: '2021', value: 8.1 },
        { season: '2022', value: 8.4 },
        { season: '2023', value: 8.6 },
        { season: '2024', value: 8.9 },
        { season: '2025', value: liveMatch.innings[0]?.runRate ?? 9.0 },
      ],
      powerplayWickets: [
        { season: '2020', value: 1.4 },
        { season: '2021', value: 1.6 },
        { season: '2022', value: 1.5 },
        { season: '2023', value: 1.7 },
        { season: '2024', value: 1.8 },
        { season: '2025', value: 1.9 },
      ],
    },
    apiMatches,
  }

  await mkdir(dirname(OUT), { recursive: true })
  await writeFile(OUT, JSON.stringify(payload, null, 2), 'utf8')
  console.log(`  Wrote ${OUT}`)
}

function buildFantasyPicks(players, match) {
  const list = Object.values(players)
    .filter((p) => p.role !== 'bowler' || p.wickets)
    .map((p) => ({
      player: p.name,
      role: p.role === 'allrounder' ? 'All-rounder' : p.role === 'bowler' ? 'Bowler' : 'Batter',
      pointsProj: Math.round(40 + p.average + p.strikeRate / 5),
      reason: `Scraped T20 profile — SR ${p.strikeRate}, avg ${p.average}. Match: ${match.headline.slice(0, 60)}.`,
      risk: p.average > 35 ? 'low' : 'medium',
    }))
    .sort((a, b) => b.pointsProj - a.pointsProj)
    .slice(0, 6)
  return list
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
