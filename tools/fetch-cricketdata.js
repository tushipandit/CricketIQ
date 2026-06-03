/**
 * Optional free-tier API: https://cricketdata.org (sign up for CRICKETDATA_API_KEY)
 * 100 requests/day on free plan — used to enrich match list when key is set.
 */
import { fetchPage } from './lib/http.js'

const BASE = 'https://api.cricapi.com/v1'

export async function fetchCurrentMatches(apiKey) {
  if (!apiKey) return null
  const url = `${BASE}/currentMatches?apikey=${encodeURIComponent(apiKey)}&offset=0`
  try {
    const text = await fetchPage(url)
    const json = JSON.parse(text)
    if (json.status !== 'success' && json.data == null) return null
    return json.data
  } catch {
    return null
  }
}

export async function fetchMatchScorecard(apiKey, matchId) {
  if (!apiKey || !matchId) return null
  const url = `${BASE}/match_scorecard?apikey=${encodeURIComponent(apiKey)}&id=${matchId}`
  try {
    const text = await fetchPage(url)
    return JSON.parse(text)
  } catch {
    return null
  }
}
