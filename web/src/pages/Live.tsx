import {
  ballsRemaining,
  buildMomentumFromMatch,
  computeWinProbability,
  formatOvers,
  runsNeeded,
} from '../lib/analytics'
import { MomentumChart } from '../components/MomentumChart'
import { PageHeader } from '../components/PageHeader'
import { StatCard } from '../components/StatCard'
import { useCricketPayload } from '../context/CricketDataContext'

export function Live() {
  const { liveMatch, momentumSeries } = useCricketPayload()
  const chase = liveMatch.innings.find((i) => i.target != null) ?? liveMatch.innings.at(-1)!
  const momentum = buildMomentumFromMatch(liveMatch, momentumSeries)
  const winProb = computeWinProbability(liveMatch)
  const chasingTeam = liveMatch.teams.find((t) => t.id === chase?.teamId)
  const defendingTeam = liveMatch.teams.find((t) => t.id !== chase?.teamId)

  return (
    <>
      <PageHeader
        title="Live match & momentum"
        subtitle="Win probability and ball-by-ball feed from scraped Cricbuzz commentary."
      />

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <StatCard label="Runs needed" value={runsNeeded(liveMatch)} accent />
        <StatCard label="Balls left" value={ballsRemaining(liveMatch)} />
        <StatCard
          label={`${chasingTeam?.short ?? 'Chaser'} win %`}
          value={`${winProb}%`}
          sub={chase ? `RR ${chase.runRate.toFixed(2)}` : ''}
          accent
        />
      </div>

      <MomentumChart
        data={momentum}
        teamA={chasingTeam?.short ?? 'Chaser'}
        teamB={defendingTeam?.short ?? 'Defender'}
      />

      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <section className="glass rounded-xl p-4">
          <h3 className="text-sm font-medium text-cream mb-3">Innings snapshot</h3>
          {liveMatch.innings.map((inn) => {
            const team = liveMatch.teams.find((t) => t.id === inn.teamId) ?? liveMatch.teams[0]
            return (
              <div
                key={`${inn.teamId}-${inn.runs}`}
                className="flex justify-between items-center py-3 border-b border-pitch-700/50 last:border-0"
              >
                <span className="font-medium" style={{ color: team.color }}>
                  {team.short}
                </span>
                <span className="text-cream">
                  {inn.runs}/{inn.wickets} ({formatOvers(inn.overs, inn.balls)})
                  {inn.target != null && (
                    <span className="text-cream-muted text-sm ml-2">target {inn.target}</span>
                  )}
                </span>
              </div>
            )
          })}
        </section>

        <section className="glass rounded-xl p-4">
          <h3 className="text-sm font-medium text-cream mb-3">Recent balls</h3>
          {liveMatch.recentBalls.length === 0 ? (
            <p className="text-sm text-cream-muted">No commentary parsed yet — refresh after scrape.</p>
          ) : (
            <ul className="space-y-3 max-h-64 overflow-y-auto">
              {liveMatch.recentBalls.map((b, i) => (
                <li key={i} className="text-sm border-l-2 border-pitch-600 pl-3">
                  <span className="text-gold-400 font-mono">
                    {b.over}.{b.ball}
                  </span>
                  <span className="text-cream ml-2">
                    {b.runs === 0 && !b.isWicket ? '·' : b.isWicket ? 'W' : b.runs}
                    {b.isBoundary && ' ◆'}
                  </span>
                  <p className="text-cream-muted mt-0.5">{b.commentary}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="glass rounded-xl p-4 mt-6 border-l-4 border-gold-500">
        <h3 className="text-sm font-medium text-gold-400">Match status</h3>
        <p className="text-cream-muted mt-2 text-sm leading-relaxed">{liveMatch.headline}</p>
      </section>
    </>
  )
}
