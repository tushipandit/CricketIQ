import type {
  FantasyPick,
  LiveMatch,
  MomentumPoint,
  PlayerStats,
  Team,
  TrendPoint,
} from '../types/cricket'

export const teams: Team[] = [
  { id: 'ind', name: 'India', short: 'IND', color: '#1e40af' },
  { id: 'aus', name: 'Australia', short: 'AUS', color: '#facc15' },
  { id: 'eng', name: 'England', short: 'ENG', color: '#dc2626' },
  { id: 'nz', name: 'New Zealand', short: 'NZ', color: '#111827' },
]

export const liveMatch: LiveMatch = {
  id: 'm1',
  format: 'T20',
  venue: 'Wankhede Stadium, Mumbai',
  status: 'live',
  teams: [teams[0], teams[1]],
  batting: 'ind',
  bowling: 'aus',
  innings: [
    { teamId: 'aus', runs: 178, wickets: 6, overs: 20, balls: 0, runRate: 8.9 },
    {
      teamId: 'ind',
      runs: 142,
      wickets: 3,
      overs: 16,
      balls: 2,
      runRate: 8.88,
      target: 179,
      requiredRate: 12.33,
    },
  ],
  recentBalls: [
    { over: 16, ball: 1, runs: 4, isWicket: false, isBoundary: true, batter: 'Kohli', bowler: 'Starc', commentary: 'Pulled through midwicket — pressure building.' },
    { over: 16, ball: 2, runs: 1, isWicket: false, isBoundary: false, batter: 'Kohli', bowler: 'Starc', commentary: 'Quick single to long-on.' },
    { over: 16, ball: 3, runs: 6, isWicket: false, isBoundary: true, batter: 'Hardik', bowler: 'Starc', commentary: 'Massive over extra cover — momentum swing!' },
    { over: 16, ball: 4, runs: 0, isWicket: false, isBoundary: false, batter: 'Hardik', bowler: 'Starc', commentary: 'Dot — death overs discipline.' },
    { over: 16, ball: 5, runs: 2, isWicket: false, isBoundary: false, batter: 'Hardik', bowler: 'Starc', commentary: 'Worked to deep square.' },
    { over: 16, ball: 6, runs: 1, isWicket: false, isBoundary: false, batter: 'Hardik', bowler: 'Starc', commentary: 'End of over — 14 off it.' },
  ],
  headline: 'India need 37 from 22 balls — win probability tightening after Hardik’s six.',
}

export const momentumSeries: MomentumPoint[] = [
  { over: 1, teamA: 52, teamB: 48 },
  { over: 2, teamA: 55, teamB: 45 },
  { over: 3, teamA: 51, teamB: 49 },
  { over: 4, teamA: 58, teamB: 42, event: 'Powerplay wicket' },
  { over: 5, teamA: 54, teamB: 46 },
  { over: 6, teamA: 48, teamB: 52, event: 'Aus 18-run over' },
  { over: 7, teamA: 45, teamB: 55 },
  { over: 8, teamA: 50, teamB: 50 },
  { over: 9, teamA: 47, teamB: 53 },
  { over: 10, teamA: 44, teamB: 56 },
  { over: 11, teamA: 42, teamB: 58 },
  { over: 12, teamA: 40, teamB: 60, event: 'Required RR > 11' },
  { over: 13, teamA: 43, teamB: 57 },
  { over: 14, teamA: 46, teamB: 54 },
  { over: 15, teamA: 49, teamB: 51 },
  { over: 16, teamA: 54, teamB: 46, event: 'Kohli four + Hardik six' },
]

export const players: PlayerStats[] = [
  { id: 'kohli', name: 'Virat Kohli', team: 'IND', role: 'batter', format: 'T20', matches: 125, runs: 4037, average: 52.8, strikeRate: 138.2, form: [42, 82, 23, 64, 51] },
  { id: 'smith', name: 'Steve Smith', team: 'AUS', role: 'batter', format: 'T20', matches: 68, runs: 1189, average: 29.7, strikeRate: 127.4, form: [38, 12, 55, 44, 29] },
  { id: 'bumrah', name: 'Jasprit Bumrah', team: 'IND', role: 'bowler', format: 'T20', matches: 70, runs: 12, average: 0, strikeRate: 0, wickets: 74, economy: 6.62, form: [2, 1, 3, 2, 2] },
  { id: 'maxwell', name: 'Glenn Maxwell', team: 'AUS', role: 'allrounder', format: 'T20', matches: 110, runs: 2319, average: 28.9, strikeRate: 154.1, wickets: 36, economy: 8.1, form: [28, 45, 8, 62, 19] },
  { id: 'rohit', name: 'Rohit Sharma', team: 'IND', role: 'batter', format: 'T20', matches: 159, runs: 4231, average: 31.3, strikeRate: 140.1, form: [11, 76, 34, 0, 58] },
  { id: 'warner', name: 'David Warner', team: 'AUS', role: 'batter', format: 'T20', matches: 112, runs: 3277, average: 31.2, strikeRate: 142.3, form: [52, 31, 67, 22, 40] },
]

export const runRateTrend: TrendPoint[] = [
  { season: '2020', value: 7.8 },
  { season: '2021', value: 8.1 },
  { season: '2022', value: 8.4 },
  { season: '2023', value: 8.6 },
  { season: '2024', value: 8.9 },
  { season: '2025', value: 9.1 },
]

export const powerplayWicketsTrend: TrendPoint[] = [
  { season: '2020', value: 1.4 },
  { season: '2021', value: 1.6 },
  { season: '2022', value: 1.5 },
  { season: '2023', value: 1.7 },
  { season: '2024', value: 1.8 },
  { season: '2025', value: 1.9 },
]

export const fantasyPicks: FantasyPick[] = [
  { player: 'Virat Kohli', role: 'Batter', pointsProj: 78, reason: 'Chases 170+ at 145 SR in last 8 innings; favorable vs pace at death.', risk: 'low' },
  { player: 'Jasprit Bumrah', role: 'Bowler', pointsProj: 62, reason: 'Economy 6.2 in death overs this season; Wankhede assists swing.', risk: 'low' },
  { player: 'Glenn Maxwell', role: 'All-rounder', pointsProj: 71, reason: 'Strike rate 160+ vs spin in middle overs; captaincy upside.', risk: 'medium' },
  { player: 'Hardik Pandya', role: 'All-rounder', pointsProj: 85, reason: 'In-form finisher; 14 runs off last over boosts ceiling.', risk: 'medium' },
  { player: 'Mitchell Starc', role: 'Bowler', pointsProj: 48, reason: 'Yorker threat but high economy risk if dew sets in.', risk: 'high' },
]

export const dashboardInsights = [
  { id: '1', title: 'Momentum shift at over 16', body: 'India’s win probability rose +8% after back-to-back boundaries. Required rate still above 12.', type: 'momentum' as const, metric: '+8%' },
  { id: '2', title: 'Kohli vs Smith (T20)', body: 'Kohli averages 12 points higher in chases; Smith stronger in first-innings settings.', type: 'comparison' as const },
  { id: '3', title: 'T20 run-rate climbing', body: 'Global T20 run rate up 16% since 2020 — powerplay wickets lag behind scoring pace.', type: 'trend' as const, metric: '9.1 RR' },
  { id: '4', title: 'Live win projection', body: 'India 46% to win if current pair bats full overs; drops to 31% on next wicket.', type: 'prediction' as const, metric: '46%' },
  { id: '5', title: 'Fantasy captain lean', body: 'Hardik projected 85 pts — highest ceiling given match state and role.', type: 'fantasy' as const },
]
