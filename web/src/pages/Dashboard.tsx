import { Link } from 'react-router-dom'
import { ArrowRight, Radio } from 'lucide-react'
import { dashboardInsights, liveMatch } from '../data/mock'
import { computeWinProbability } from '../lib/analytics'
import { InsightBadge } from '../components/InsightBadge'
import { PageHeader } from '../components/PageHeader'
import { StatCard } from '../components/StatCard'

export function Dashboard() {
  const winProb = computeWinProbability(liveMatch)
  const chase = liveMatch.innings[1]

  return (
    <>
      <PageHeader
        title="Your cricket command center"
        subtitle="Raw ball-by-ball data turned into momentum, comparisons, trends, predictions, and fantasy picks — explained in plain language."
      />

      <div className="glass rounded-2xl p-5 mb-6 border-gold-500/20 glow-gold">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="flex items-center gap-1.5 text-xs font-medium text-ball uppercase tracking-wider">
            <Radio className="w-3 h-3 animate-pulse" /> Live
          </span>
          <span className="text-xs text-cream-muted">{liveMatch.format} · {liveMatch.venue}</span>
        </div>
        <p className="font-display text-2xl text-cream">
          {liveMatch.teams[0].short} vs {liveMatch.teams[1].short}
        </p>
        <p className="text-cream-muted mt-2">{liveMatch.headline}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          <StatCard label="Score" value={`${chase.runs}/${chase.wickets}`} sub={`${chase.overs}.${chase.balls} ov`} />
          <StatCard label="Target" value={chase.target ?? '—'} accent />
          <StatCard label="Win prob (IND)" value={`${winProb}%`} accent />
          <StatCard label="Req. rate" value={chase.requiredRate?.toFixed(1) ?? '—'} sub="runs/over" />
        </div>
        <Link
          to="/live"
          className="inline-flex items-center gap-2 mt-4 text-sm text-gold-400 hover:text-gold-500 transition-colors"
        >
          Open live momentum <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <h3 className="text-sm uppercase tracking-wider text-cream-muted mb-3">Actionable insights</h3>
      <div className="grid md:grid-cols-2 gap-4">
        {dashboardInsights.map((insight) => (
          <article key={insight.id} className="glass rounded-xl p-4 hover:border-pitch-600 transition-colors">
            <div className="flex justify-between items-start gap-2 mb-2">
              <InsightBadge type={insight.type} />
              {insight.metric && (
                <span className="text-lg font-semibold text-gold-400">{insight.metric}</span>
              )}
            </div>
            <h4 className="font-medium text-cream">{insight.title}</h4>
            <p className="text-sm text-cream-muted mt-1">{insight.body}</p>
          </article>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
        {[
          { to: '/compare', title: 'Player & team compare', desc: 'Side-by-side stats with context' },
          { to: '/trends', title: 'Long-term trends', desc: 'Run rates, wickets, format shifts' },
          { to: '/fantasy', title: 'Fantasy guidance', desc: 'Projected points and risk tiers' },
        ].map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="glass rounded-xl p-4 group hover:border-gold-500/30 transition-colors"
          >
            <h4 className="font-medium text-cream group-hover:text-gold-400 transition-colors">{card.title}</h4>
            <p className="text-sm text-cream-muted mt-1">{card.desc}</p>
          </Link>
        ))}
      </div>
    </>
  )
}
