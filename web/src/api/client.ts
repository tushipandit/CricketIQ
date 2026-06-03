import type {
  FantasyPick,
  InsightCard,
  LiveMatch,
  MomentumPoint,
  PlayerStats,
  TrendPoint,
} from '../types/cricket'

export interface CricketDataPayload {
  fetchedAt: string
  source: { primary: string; api: string | null }
  matches: Array<{
    id: string
    slug: string
    title: string
    status: string
    team1: string
    team2: string
    score1: string
    score2: string
    isLive: boolean
  }>
  liveMatch: LiveMatch
  momentumSeries: MomentumPoint[]
  players: PlayerStats[]
  playerMap: Record<string, PlayerStats>
  dashboardInsights: InsightCard[]
  fantasyPicks: FantasyPick[]
  trends: {
    runRate: TrendPoint[]
    powerplayWickets: TrendPoint[]
  }
}

const API = '/api'

export async function fetchCricketData(refresh = false): Promise<CricketDataPayload> {
  const q = refresh ? '?refresh=1' : ''
  const res = await fetch(`${API}/data${q}`)
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { error?: string }).error || `API ${res.status}`)
  }
  return res.json()
}

export async function refreshData(): Promise<void> {
  const res = await fetch(`${API}/refresh`, { method: 'POST' })
  if (!res.ok) throw new Error('Refresh failed')
}
