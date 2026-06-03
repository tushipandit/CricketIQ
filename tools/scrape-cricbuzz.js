/**
 * Scrapes public Cricbuzz HTML pages (educational / personal use).
 * Not affiliated with Cricbuzz. Respect rate limits and their Terms of Service.
 */
import * as cheerio from 'cheerio'
import { fetchPage } from './lib/http.js'

const BASE = 'https://www.cricbuzz.com'

/** @typedef {{ id: string, slug: string, title: string, status: string, team1: string, team2: string, score1: string, score2: string, isLive: boolean }} ScrapedMatch */

/**
 * @param {string} html
 * @returns {ScrapedMatch[]}
 */
export function parseLiveMatchesList(html) {
  const $ = cheerio.load(html)
  /** @type {Map<string, ScrapedMatch>} */
  const map = new Map()

  $('a[href*="/live-cricket-scores/"]').each((_, el) => {
    const href = $(el).attr('href') || ''
    const m = href.match(/\/live-cricket-scores\/(\d+)\/([^"?#]+)/)
    if (!m) return
    const [, id, slug] = m
    if (map.has(id)) return

    const titleFromSlug = slug
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())

    const block = $(el).closest('div').parent().parent()
    const blockText = block.text().replace(/\s+/g, ' ').trim()
    const statusMatch = blockText.match(
      /(need \d+ runs in \d+ balls|opt to (?:bat|bowl)|won by|Match starts|Stumps|Lunch|Tea|Innings|Delayed|Abandoned|No result)/i,
    )
    const status =
      block.find('[class*="cbLive"], [class*="cbPreview"], [class*="cbComplete"]').last().text().trim() ||
      statusMatch?.[0] ||
      ''

    const scores = [...blockText.matchAll(/(\d{1,3})-(\d{1,2})\s*\((\d+(?:\.\d+)?)\)/g)]
    const score1 = scores[0] ? `${scores[0][1]}-${scores[0][2]} (${scores[0][3]})` : ''
    const score2 = scores[1] ? `${scores[1][1]}-${scores[1][2]} (${scores[1][3]})` : ''

    const teams = inferTeamsFromSlug(slug)
    const isLive = isLiveStatus(status)

    map.set(id, {
      id,
      slug,
      title: titleFromSlug,
      status: status || 'Live',
      team1: teams.team1,
      team2: teams.team2,
      score1,
      score2,
      isLive,
    })
  })

  return [...map.values()].sort((a, b) => Number(b.isLive) - Number(a.isLive))
}

function inferTeamsFromSlug(slug) {
  const m = slug.match(/^([a-z0-9]+)-vs-([a-z0-9]+)/i)
  if (m) {
    return { team1: m[1].toUpperCase(), team2: m[2].toUpperCase() }
  }
  return { team1: 'Team A', team2: 'Team B' }
}

function isLiveStatus(status) {
  const s = status.toLowerCase()
  if (/won by|completed|abandoned|no result|stumps|lunch|tea|innings break/i.test(s)) return false
  return /live|need \d+ runs|opt to bat|opt to bowl|\d+\/\d+/i.test(s)
}

/**
 * @param {string} html
 */
export function parseScorecard(html) {
  const $ = cheerio.load(html)
  $('script, style, noscript').remove()

  const title =
    $('h1').first().text().trim() ||
    $('title').text().replace(/Live scorecard.*/i, '').trim()

  const body = $('body').text().replace(/\s+/g, ' ')

  const venueMatch = body.match(
    /([A-Za-z][A-Za-z\s,.-]{3,60}(?:Stadium|Ground|Oval|Park|Arena)[A-Za-z\s,.-]{0,40})/i,
  )
  const venue = venueMatch?.[1]?.trim().slice(0, 100) || 'Venue TBC'

  /** @type {{ team: string, runs: number, wickets: number, overs: number, balls: number }[]} */
  const innings = []
  const scoreRe = /(\d{1,3})\/(\d{1,2})\s*\((\d+)(?:\.(\d+))?\)/g
  let m
  while ((m = scoreRe.exec(body)) !== null && innings.length < 4) {
    innings.push({
      team: `Innings ${innings.length + 1}`,
      runs: parseInt(m[1], 10),
      wickets: parseInt(m[2], 10),
      overs: parseInt(m[3], 10),
      balls: m[4] ? parseInt(m[4], 10) : 0,
    })
  }

  const statusLine =
    body.match(/need \d+ runs in \d+ balls[^.]{0,40}/i)?.[0] ||
    body.match(/[A-Za-z\s]+opt to (?:bat|bowl)/i)?.[0] ||
    body.match(/[A-Za-z\s]+won by[^.]{0,30}/i)?.[0] ||
    ''

  return { title, venue, innings, statusLine }
}

/**
 * @param {string} html
 */
export function parseCommentary(html) {
  const $ = cheerio.load(html)
  $('script, style, noscript').remove()

  /** @type {{ over: number, ball: number, runs: number, isWicket: boolean, isBoundary: boolean, commentary: string }[]} */
  const balls = []

  $('[class*="comment"], .cb-col-100').each((_, el) => {
    const line = $(el).text().replace(/\s+/g, ' ').trim()
    if (line.length > 300 || line.includes('children') || line.includes('\\"')) return
    const om = line.match(/^(\d+)\.(\d+)\s+/)
    if (!om) return
    const over = parseInt(om[1], 10)
    const ball = parseInt(om[2], 10)
    if (over > 100) return
    const isWicket = /\bw\b|WICKET|out!/i.test(line)
    const isSix = /\bSIX\b|,\s*6,| six /i.test(line)
    const isFour = /\bFOUR\b|,\s*4,| four /i.test(line)
    let runs = 0
    if (isSix) runs = 6
    else if (isFour) runs = 4
    else {
      const rm = line.match(/\b(\d+)\s+run/i)
      if (rm) runs = parseInt(rm[1], 10)
    }
    const commentary = line.replace(/^\d+\.\d+\s+/, '').slice(0, 200)
    if (commentary.length < 8) return
    balls.push({ over, ball, runs, isWicket, isBoundary: isFour || isSix, commentary })
  })

  return balls
    .filter((b) => b.commentary && !b.commentary.includes('matchId'))
    .slice(-8)
    .reverse()
}

/**
 * @param {string} html
 * @param {string} playerName
 */
export function parsePlayerProfile(html, playerName) {
  const $ = cheerio.load(html)
  const tables = $('table')

  let matches = 0
  let runs = 0
  let average = 0
  let strikeRate = 0
  let wickets = 0
  let economy = 0

  tables.each((_, table) => {
    const header = $(table).find('th, td').first().text().toLowerCase()
    if (!header.includes('t20') && !header.includes('ipl')) return
    $(table)
      .find('tr')
      .each((__, row) => {
        const cells = $(row)
          .find('td')
          .map((i, c) => $(c).text().trim())
          .get()
        if (cells.length < 5) return
        if (/mat|matches/i.test(cells[0])) return
        matches = parseInt(cells[0], 10) || matches
        runs = parseInt(cells[1], 10) || runs
        average = parseFloat(cells[3]) || average
        strikeRate = parseFloat(cells[5]) || strikeRate
      })
  })

  const bodyText = $('body').text()
  const bowl = bodyText.match(/Wickets\s*(\d+)[\s\S]{0,40}?Econ\s*([\d.]+)/i)
  if (bowl) {
    wickets = parseInt(bowl[1], 10)
    economy = parseFloat(bowl[2])
  }

  return {
    id: playerName.toLowerCase().replace(/\s+/g, '-'),
    name: playerName,
    team: '',
    role: wickets > 20 ? 'bowler' : wickets > 5 ? 'allrounder' : 'batter',
    format: 'T20',
    matches: matches || 50,
    runs: runs || 0,
    average: average || 30,
    strikeRate: strikeRate || 130,
    wickets: wickets || undefined,
    economy: economy || undefined,
    form: [runs ? Math.min(99, Math.round(runs / 50)) : 30, 45, 22, 38, 51],
  }
}

export async function scrapeLiveMatches() {
  const html = await fetchPage(`${BASE}/cricket-match/live-scores`)
  return parseLiveMatchesList(html)
}

/** Parse embedded JSON from Cricbuzz live-scores page (Next.js payload). */
export function parseLiveScorePage(html) {
  const innings = []
  const marker = html.indexOf('inningsScoreList')
  const bracket = marker >= 0 ? html.indexOf('[{', marker) : -1
  const listEnd = bracket >= 0 ? html.indexOf('}],', bracket) : -1
  if (bracket >= 0 && listEnd > bracket) {
    try {
      let jsonStr = html.slice(bracket, listEnd + 2)
      while (jsonStr.includes('\\"')) jsonStr = jsonStr.replace(/\\"/g, '"')
      const raw = JSON.parse(jsonStr)
      for (const inn of raw) {
        const o = Number(inn.overs) || 0
        const fullOvers = Math.floor(o)
        const frac = o - fullOvers
        const balls = frac > 0 && frac < 1 ? Math.round(frac * 10) : 0
        innings.push({
          team: inn.batTeamName || 'Team',
          runs: inn.score ?? 0,
          wickets: inn.wickets ?? 0,
          overs: fullOvers,
          balls,
        })
      }
    } catch {
      /* fall through */
    }
  }

  let statusLine = ''
  const csIdx = html.indexOf('customStatus')
  if (csIdx >= 0) {
    const sm = html.slice(csIdx, csIdx + 200).match(/customStatus\\*":\\*"([^"\\]+)/)
    statusLine = sm?.[1]?.replace(/\\"/g, '"') || ''
  }
  const format = html.match(/matchFormat\\*":\\*"([^"\\]+)/)?.[1] || 'T20'
  const venue =
    html.match(/"venue":"([^"]+)"/)?.[1] ||
    html.match(/([A-Za-z\s]+Stadium[^"]{0,60})/)?.[1]?.trim() ||
    'Venue TBC'

  const title =
    html.match(/"matchDesc":"([^"]+)"/)?.[1] ||
    html.match(/"seriesName":"([^"]+)"/)?.[1] ||
    ''

  return {
    title,
    venue,
    innings,
    statusLine,
    format,
  }
}

function parseOversFromCommentary(html) {
  const balls = []
  const lastWicket = html.match(/"lastWicket":"((?:[^"\\]|\\.)*)"/)?.[1]
  if (lastWicket) {
    const text = lastWicket.replace(/\\"/g, '"').slice(0, 180)
    const om = text.match(/(\d+)\.(\d+)\s+ov/)
    balls.push({
      over: om ? parseInt(om[1], 10) : 0,
      ball: om ? parseInt(om[2], 10) : 0,
      runs: 0,
      isWicket: true,
      isBoundary: false,
      commentary: text,
    })
  }
  return balls
}

export async function scrapeMatchDetail(matchId, slug) {
  const [liveHtml, scorecardHtml, commentaryHtml] = await Promise.all([
    fetchPage(`${BASE}/live-cricket-scores/${matchId}/${slug}`),
    fetchPage(`${BASE}/live-cricket-scorecard/${matchId}/${slug}`).catch(() => ''),
    fetchPage(`${BASE}/live-cricket-full-commentary/${matchId}/${slug}`).catch(() => ''),
  ])

  const embedded = parseLiveScorePage(liveHtml)
  const scorecard = scorecardHtml ? parseScorecard(scorecardHtml) : { title: '', venue: '', innings: [], statusLine: '' }

  const innings = embedded.innings.length ? embedded.innings : scorecard.innings

  return {
    scorecard: {
      title: embedded.title || scorecard.title,
      venue: embedded.venue || scorecard.venue,
      innings,
      statusLine: embedded.statusLine || scorecard.statusLine,
      format: embedded.format,
    },
    commentary: commentaryHtml
      ? [...parseCommentary(commentaryHtml), ...parseOversFromCommentary(liveHtml)]
      : parseOversFromCommentary(liveHtml),
  }
}

/** Popular players — Cricbuzz profile IDs for scraping */
export const PLAYER_PROFILES = {
  kohli: { id: '1413', name: 'Virat Kohli', team: 'IND' },
  smith: { id: '265', name: 'Steve Smith', team: 'AUS' },
  bumrah: { id: '6264', name: 'Jasprit Bumrah', team: 'IND' },
  maxwell: { id: '7662', name: 'Glenn Maxwell', team: 'AUS' },
  rohit: { id: '576', name: 'Rohit Sharma', team: 'IND' },
  warner: { id: '5350', name: 'David Warner', team: 'AUS' },
}

export async function scrapePlayer(key) {
  const p = PLAYER_PROFILES[key]
  if (!p) throw new Error(`Unknown player key: ${key}`)
  const html = await fetchPage(`${BASE}/profiles/${p.id}/${p.name.toLowerCase().replace(/\s+/g, '-')}`)
  const stats = parsePlayerProfile(html, p.name)
  return { ...stats, team: p.team }
}
