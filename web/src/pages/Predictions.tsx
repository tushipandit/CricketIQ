import { liveMatch } from '../data/mock'
import { ballsRemaining, predictMatch, runsNeeded } from '../lib/analytics'
import { PageHeader } from '../components/PageHeader'
import { StatCard } from '../components/StatCard'

export function Predictions() {
  const pred = predictMatch(liveMatch)

  return (
    <>
      <PageHeader
        title="Real-time predictions"
        subtitle="Data-driven win projections and score forecasts that update with match state."
      />

      <div className="glass rounded-2xl p-6 mb-6 border-gold-500/25 glow-gold text-center">
        <p className="text-xs uppercase tracking-wider text-cream-muted">Projected winner</p>
        <p className="font-display text-4xl text-gold-400 mt-2">{pred.winner}</p>
        <p className="text-2xl font-semibold text-cream mt-1">{pred.confidence}% confidence</p>
        <p className="text-sm text-cream-muted mt-3">
          Projected chase total: {pred.projectedScore[0]} / Target {pred.projectedScore[1]}
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Runs needed" value={runsNeeded(liveMatch)} />
        <StatCard label="Balls remaining" value={ballsRemaining(liveMatch)} />
        <StatCard
          label="Scenario"
          value={pred.confidence >= 50 ? 'Chaser edge' : 'Defender edge'}
          sub="Based on RR + wickets"
        />
      </div>

      <section className="glass rounded-xl p-5">
        <h3 className="text-sm font-medium text-cream mb-4">Key factors in the model</h3>
        <ul className="space-y-3">
          {pred.keyFactors.map((f, i) => (
            <li key={i} className="flex gap-3 text-sm text-cream-muted">
              <span className="text-gold-400 font-mono">{i + 1}.</span>
              {f}
            </li>
          ))}
        </ul>
      </section>

      <section className="glass rounded-xl p-5 mt-6">
        <h3 className="text-sm font-medium text-cream mb-3">What-if scenarios</h3>
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <div className="bg-pitch-800/50 rounded-lg p-3">
            <p className="text-cream font-medium">Next wicket</p>
            <p className="text-cream-muted mt-1">Win probability drops to ~31% for India</p>
          </div>
          <div className="bg-pitch-800/50 rounded-lg p-3">
            <p className="text-cream font-medium">12-run over</p>
            <p className="text-cream-muted mt-1">Win probability rises to ~62%</p>
          </div>
          <div className="bg-pitch-800/50 rounded-lg p-3">
            <p className="text-cream font-medium">Dot-ball over</p>
            <p className="text-cream-muted mt-1">Win probability falls to ~38%</p>
          </div>
          <div className="bg-pitch-800/50 rounded-lg p-3">
            <p className="text-cream font-medium">Super over</p>
            <p className="text-cream-muted mt-1">Toss + boundary % dominate (50/50 baseline)</p>
          </div>
        </div>
      </section>
    </>
  )
}
