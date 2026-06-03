import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { fetchCricketData, type CricketDataPayload } from '../api/client'
import {
  dashboardInsights as mockInsights,
  fantasyPicks as mockFantasy,
  liveMatch as mockLive,
  momentumSeries as mockMomentum,
  players as mockPlayers,
  powerplayWicketsTrend,
  runRateTrend,
} from '../data/mock'

interface CricketDataState {
  data: CricketDataPayload | null
  loading: boolean
  error: string | null
  usingMock: boolean
  refresh: (force?: boolean) => Promise<void>
}

const CricketDataContext = createContext<CricketDataState | null>(null)

const POLL_MS = 90_000

function mockPayload(): CricketDataPayload {
  return {
    fetchedAt: new Date().toISOString(),
    source: { primary: 'mock', api: null },
    matches: [],
    liveMatch: mockLive,
    momentumSeries: mockMomentum,
    players: mockPlayers,
    playerMap: Object.fromEntries(mockPlayers.map((p) => [p.id, p])),
    dashboardInsights: mockInsights,
    fantasyPicks: mockFantasy,
    trends: { runRate: runRateTrend, powerplayWickets: powerplayWicketsTrend },
  }
}

export function CricketDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CricketDataPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [usingMock, setUsingMock] = useState(false)

  const refresh = useCallback(async (force = false) => {
    setLoading(true)
    setError(null)
    try {
      const payload = await fetchCricketData(force)
      setData(payload)
      setUsingMock(false)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load data'
      setError(msg)
      setData((prev) => {
        if (prev) return prev
        setUsingMock(true)
        return mockPayload()
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const id = setInterval(() => void refresh(), POLL_MS)
    return () => clearInterval(id)
  }, [refresh])

  const value = useMemo(
    () => ({ data, loading, error, usingMock, refresh }),
    [data, loading, error, usingMock, refresh],
  )

  return <CricketDataContext.Provider value={value}>{children}</CricketDataContext.Provider>
}

export function useCricketData() {
  const ctx = useContext(CricketDataContext)
  if (!ctx) throw new Error('useCricketData must be used within CricketDataProvider')
  return ctx
}

export function useCricketPayload() {
  const { data, usingMock } = useCricketData()
  const payload = data ?? mockPayload()
  return { ...payload, usingMock }
}
