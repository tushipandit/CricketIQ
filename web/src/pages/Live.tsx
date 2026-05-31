import { liveMatch, momentumSeries } from '../data/mock'
import { ballsRemaining, buildMomentumFromMatch, computeWinProbability, formatOvers, runsNeeded } from '../lib/analytics'
import { MomentumChart } from '../components/MomentumChart'
import { PageHeader } from '../components/PageHeader'
import { StatCard } from '../components/StatCard'

export function Live() {
  const chase = liveMatch.innings[1]
  const momentum = buildMomentumFromMatch(liveMatch, momentumSeries)
  const winProb = computeWinProbability(liveMatch)

  return (
    <>
      <PageHeader
        title="Live match & momentum"
        subtitle="Ball-by-ball context translated into win probability swings and what actually changed the game."
      />

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <StatCard label="Runs needed" value={runsNeeded(liveMatch)} accent />
        <StatCard label="Balls left" value={ballsRemaining(liveMatch)} />
        <StatCard
          label={`${liveMatch.teams[0].short} win %`}
          value={`${winProb}%`}
          sub={`Chasing ${chase.target} at RR ${chase.runRate.toFixed(2)}`}
          accent
        />
      </div>

      <MomentumChart
        data={momentum}
        teamA={liveMatch.teams.find((t) => t.id === chase.teamId)!.short}
        teamB={liveMatch.teams.find((t) => t.id !== chase.teamId)!.short}
      />

      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <section className="glass rounded-xl p-4">
          <h3 className="text-sm font-medium text-cream mb-3">Innings snapshot</h3>
          {liveMatch.innings.map((inn) => {
            const team = liveMatch.teams.find((t) => t.id === inn.teamId)!
            return (
              <div
                key={inn.teamId}
                className="flex justify-between items-center py-3 border-b border-pitch-700/50 last:border-0"
              >
                <span className="font-medium" style={{ color: team.color }}>
                  {team.short}
                </span>
                <span className="text-cream">
                  {inn.runs}/{inn.wickets} ({formatOvers(inn.overs, inn.balls)})
                  {inn.target && <span className="text-cream-muted text-sm ml-2">target {inn.target}</span>}
                </span>
              </div>
            )
          })}
        </section>

        <section className="glass rounded-xl p-4">
          <h3 className="text-sm font-medium text-cream mb-3">Recent balls</h3>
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
        </section>
      </div>

      <section className="glass rounded-xl p-4 mt-6 border-l-4 border-gold-500">
        <h3 className="text-sm font-medium text-gold-400">Momentum insight</h3>
        <p className="text-cream-muted mt-2 text-sm leading-relaxed">
          After over 16, India’s win probability jumped ~8 points — driven by Kohli’s four and Hardik’s six
          against Starc. The model still flags required rate above 12 as the primary risk; one wicket drops
          projected win chance below 35%.
        </p>
      </section>
    </>
  )
}
