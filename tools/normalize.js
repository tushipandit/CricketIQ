import { PLAYER_PROFILES } from './scrape-cricbuzz.js'

const TEAM_COLORS = {
  IND: '#1e40af',
  AUS: '#facc15',
  ENG: '#dc2626',
  NZ: '#111827',
  GT: '#1d4ed8',
  RCB: '#dc2626',
  CSK: '#facc15',
  MI: '#2563eb',
}

function teamId(name) {
  const short = name.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, '') || 'TM1'
  return {
    id: short.toLowerCase(),
    name: name.length > 3 ? titleCase(name) : short,
    short,
    color: TEAM_COLORS[short] || '#165532',
  }
}

function titleCase(s) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase())
}

function parseScoreString(str) {
  if (!str) return null
  const m = str.match(/(\d+)-(\d+)\s*\((\d+)(?:\.(\d+))?\)/)
  if (!m) return null
  return {
    runs: parseInt(m[1], 10),
    wickets: parseInt(m[2], 10),
    overs: parseInt(m[3], 10),
    balls: m[4] ? parseInt(m[4], 10) : 0,
  }
}

function detectFormat(slug, title) {
  const t = `${slug} ${title}`.toLowerCase()
  if (t.includes('test')) return 'Test'
  if (t.includes('odi') || t.includes('one-day')) return 'ODI'
  return 'T20'
}

/**
 * @param {import('./scrape-cricbuzz.js').ScrapedMatch} listed
 * @param {{ scorecard: ReturnType<import('./scrape-cricbuzz.js').parseScorecard>, commentary: ReturnType<import('./scrape-cricbuzz.js').parseCommentary> }} detail
 */
export function toLiveMatch(listed, detail) {
  const t1 = teamId(listed.team1.replace(/\s+FINAL.*$/i, '').trim())
  const t2 = teamId(listed.team2.replace(/\s+FINAL.*$/i, '').trim())
  const format =
    detail?.scorecard?.format || detectFormat(listed.slug, listed.title)

  const sc = detail?.scorecard
  const inningsRaw = sc?.innings?.length ? sc.innings : []

  let innings = inningsRaw.map((inn, i) => {
    const teamName = (inn.team || '').toUpperCase()
    const tid =
      teamName.includes(t1.short) || teamName.includes(t1.id.toUpperCase())
        ? t1.id
        : teamName.includes(t2.short) || teamName.includes(t2.id.toUpperCase())
          ? t2.id
          : i === 0
            ? t1.id
            : t2.id
    const rr = inn.overs + inn.balls / 6 > 0 ? inn.runs / (inn.overs + inn.balls / 6) : 0
    return {
      teamId: tid,
      runs: inn.runs,
      wickets: inn.wickets,
      overs: inn.overs,
      balls: inn.balls,
      runRate: Math.round(rr * 100) / 100,
    }
  })

  if (innings.length === 0) {
    const s1 = parseScoreString(listed.score1)
    const s2 = parseScoreString(listed.score2)
    if (s1) innings.push({ teamId: t1.id, ...s1, runRate: 8 })
    if (s2) innings.push({ teamId: t2.id, ...s2, runRate: 8 })
  }

  if (innings.length >= 2) {
    const first = innings[0]
    const second = innings[1]
    second.target = first.runs + 1
    const ballsLeft = format === 'T20' ? (20 - second.overs) * 6 - second.balls : 0
    const runsNeed = second.target - second.runs
    if (ballsLeft > 0) {
      second.requiredRate = Math.round((runsNeed / ballsLeft) * 6 * 100) / 100
    }
  }

  const chase = innings.find((i) => i.target != null)
  const batting = chase?.teamId ?? innings[innings.length - 1]?.teamId ?? t1.id
  const bowling = batting === t1.id ? t2.id : t1.id

  const recentBalls = (detail?.commentary || []).map((b) => ({
    ...b,
    batter: '',
    bowler: '',
  }))

  return {
    id: listed.id,
    format,
    venue: sc?.venue || 'Live venue',
    status: listed.isLive || /in progress|need \d+ runs/i.test(sc?.statusLine || '') ? 'live' : 'completed',
    teams: [t1, t2],
    batting,
    bowling,
    innings,
    recentBalls,
    headline: sc?.statusLine || listed.status,
  }
}

export function buildMomentumFromInnings(innings, format = 'T20') {
  const maxOvers = format === 'T20' ? 20 : format === 'ODI' ? 50 : 90
  const chase = innings.find((i) => i.target != null)
  if (!chase) return []

  const points = []
  for (let o = 1; o <= Math.min(maxOvers, chase.overs + 1); o++) {
    const progress = o / maxOvers
    const runsNeed = (chase.target ?? 0) - chase.runs
    const base = 50 + (chase.runRate - (chase.requiredRate ?? 10)) * 4
    const teamA = Math.round(Math.min(85, Math.max(15, base + progress * 10 - o * 0.5)))
    points.push({
      over: o,
      teamA,
      teamB: 100 - teamA,
      event: o === chase.overs ? 'Current over' : undefined,
    })
  }
  return points.length ? points : [{ over: 1, teamA: 50, teamB: 50 }]
}

export function buildInsights(liveMatch, winProb) {
  const chase = liveMatch.innings.find((i) => i.target != null)
  return [
    {
      id: '1',
      title: 'Live from scraper',
      body: liveMatch.headline,
      type: 'momentum',
      metric: chase ? `RR ${chase.runRate}` : undefined,
    },
    {
      id: '2',
      title: 'Win probability',
      body: `${liveMatch.teams.find((t) => t.id === chase?.teamId)?.short ?? 'Chaser'} estimated at ${winProb}% to win.`,
      type: 'prediction',
      metric: `${winProb}%`,
    },
    {
      id: '3',
      title: 'Data source',
      body: 'Scores scraped from public Cricbuzz pages; optional CricketData.org API when API key is configured.',
      type: 'trend',
    },
  ]
}

export function playersFromKeys(keys, scrapedPlayers) {
  const merged = keys.map((k) => scrapedPlayers[k]).filter(Boolean)
  return merged.length ? merged : Object.keys(PLAYER_PROFILES).map((k) => ({ key: k, ...PLAYER_PROFILES[k] }))
}
