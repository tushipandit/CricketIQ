export type Format = 'T20' | 'ODI' | 'Test'

export interface Team {
  id: string
  name: string
  short: string
  color: string
}

export interface BallEvent {
  over: number
  ball: number
  runs: number
  isWicket: boolean
  isBoundary: boolean
  batter: string
  bowler: string
  commentary: string
}

export interface InningsState {
  teamId: string
  runs: number
  wickets: number
  overs: number
  balls: number
  runRate: number
  requiredRate?: number
  target?: number
}

export interface LiveMatch {
  id: string
  format: Format
  venue: string
  status: 'live' | 'innings_break' | 'completed'
  teams: [Team, Team]
  batting: string
  bowling: string
  innings: InningsState[]
  recentBalls: BallEvent[]
  headline: string
}

export interface PlayerStats {
  id: string
  name: string
  team: string
  role: 'batter' | 'bowler' | 'allrounder' | 'wk'
  format: Format
  matches: number
  runs: number
  average: number
  strikeRate: number
  wickets?: number
  economy?: number
  form: number[]
}

export interface MomentumPoint {
  over: number
  teamA: number
  teamB: number
  event?: string
}

export interface TrendPoint {
  season: string
  value: number
  label?: string
}

export interface Prediction {
  winner: string
  confidence: number
  projectedScore: [number, number]
  keyFactors: string[]
}

export interface FantasyPick {
  player: string
  role: string
  pointsProj: number
  reason: string
  risk: 'low' | 'medium' | 'high'
}

export interface InsightCard {
  id: string
  title: string
  body: string
  type: 'momentum' | 'comparison' | 'trend' | 'prediction' | 'fantasy'
  metric?: string
}
