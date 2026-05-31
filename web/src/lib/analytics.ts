import type { LiveMatch, MomentumPoint, PlayerStats, Prediction } from '../types/cricket'

/** Win probability % for chasing team (heuristic model for demo). */
export function computeWinProbability(match: LiveMatch): number {
  const chase = match.innings.find((i) => i.target != null)
  if (!chase?.target) return 50

  const ballsRemaining = (20 - chase.overs) * 6 - chase.balls
  const runsNeeded = chase.target - chase.runs
  if (ballsRemaining <= 0) return chase.runs >= chase.target ? 100 : 0
  if (runsNeeded <= 0) return 100

  const reqRate = (runsNeeded / ballsRemaining) * 6
  const currentRate = chase.runRate
  const wicketsFactor = Math.max(0.4, 1 - chase.wickets * 0.12)
  const rateRatio = currentRate / reqRate
  const raw = 50 + (rateRatio - 1) * 35 * wicketsFactor
  return Math.round(Math.min(92, Math.max(8, raw)))
}

export function buildMomentumFromMatch(match: LiveMatch, series: MomentumPoint[]): MomentumPoint[] {
  const prob = computeWinProbability(match)
  const last = series[series.length - 1]
  if (!last) return series
  return [
    ...series.slice(0, -1),
    { ...last, teamA: prob, teamB: 100 - prob },
  ]
}

export function comparePlayers(a: PlayerStats, b: PlayerStats) {
  return [
    { stat: 'Average', a: a.average, b: b.average, higherBetter: true },
    { stat: 'Strike rate', a: a.strikeRate, b: b.strikeRate, higherBetter: true },
    { stat: 'Matches', a: a.matches, b: b.matches, higherBetter: true },
    { stat: 'Recent form (avg)', a: avg(a.form), b: avg(b.form), higherBetter: true },
    ...(a.wickets != null && b.wickets != null
      ? [
          { stat: 'Wickets', a: a.wickets, b: b.wickets, higherBetter: true },
          { stat: 'Economy', a: a.economy ?? 0, b: b.economy ?? 0, higherBetter: false },
        ]
      : []),
  ]
}

function avg(nums: number[]) {
  return nums.length ? nums.reduce((s, n) => s + n, 0) / nums.length : 0
}

export function predictMatch(match: LiveMatch): Prediction {
  const prob = computeWinProbability(match)
  const chase = match.innings.find((i) => i.target != null)!
  const chasingTeam = match.teams.find((t) => t.id === chase.teamId)!
  const defendingTeam = match.teams.find((t) => t.id !== chase.teamId)!

  const winner = prob >= 50 ? chasingTeam.name : defendingTeam.name
  const projectedChase = Math.round(chase.runs + (20 - chase.overs - chase.balls / 6) * chase.runRate * 0.85)

  return {
    winner,
    confidence: prob >= 50 ? prob : 100 - prob,
    projectedScore: [projectedChase, chase.target ?? 0],
    keyFactors: [
      `Required run rate ${chase.requiredRate?.toFixed(1) ?? '—'} vs current ${chase.runRate.toFixed(1)}`,
      `${chase.wickets} wickets down with ${Math.floor((20 - chase.overs) * 6 - chase.balls)} balls left`,
      prob >= 50 ? 'Boundary % in death overs favors chasers' : 'Bowling team controlling dot balls',
    ],
  }
}

export function formatOvers(overs: number, balls: number) {
  return `${overs}.${balls}`
}

export function runsNeeded(match: LiveMatch) {
  const chase = match.innings.find((i) => i.target != null)
  if (!chase?.target) return 0
  return Math.max(0, chase.target - chase.runs)
}

export function ballsRemaining(match: LiveMatch) {
  const chase = match.innings.find((i) => i.target != null)
  if (!chase) return 0
  return Math.max(0, (20 - chase.overs) * 6 - chase.balls)
}
