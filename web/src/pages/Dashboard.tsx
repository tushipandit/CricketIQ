import { Link } from 'react-router-dom'
import { ArrowRight, Radio } from 'lucide-react'
import { computeWinProbability } from '../lib/analytics'
import { InsightBadge } from '../components/InsightBadge'
import { PageHeader } from '../components/PageHeader'
import { StatCard } from '../components/StatCard'
import { useCricketPayload } from '../context/CricketDataContext'

export function Dashboard() {
  const { liveMatch, dashboardInsights, matches } = useCricketPayload()
  const winProb = computeWinProbability(liveMatch)
  const chase = liveMatch.innings[liveMatch.innings.length - 1] ?? liveMatch.innings[0]

  return (
    <>
      <PageHeader
        title="Your cricket command center"
        subtitle="Ball-by-ball data scraped from public sources, turned into momentum, comparisons, trends, predictions, and fantasy picks."
      />

      <div className="glass rounded-2xl p-5 mb-6 border-gold-500/20 glow-gold">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="flex items-center gap-1.5 text-xs font-medium text-ball uppercase tracking-wider">
            <Radio className="w-3 h-3 animate-pulse" /> {liveMatch.status === 'live' ? 'Live' : 'Match'}
          </span>
          <span className="text-xs text-cream-muted">
            {liveMatch.format} · {liveMatch.venue}
          </span>
        </div>
        <p className="font-display text-2xl text-cream">
          {liveMatch.teams[0].short} vs {liveMatch.teams[1].short}
        </p>
        <p className="text-cream-muted mt-2">{liveMatch.headline}</p>
        {chase && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
            <StatCard label="Score" value={`${chase.runs}/${chase.wickets}`} sub={`${chase.overs}.${chase.balls} ov`} />
            {chase.target != null && <StatCard label="Target" value={chase.target} accent />}
            <StatCard label="Win prob" value={`${winProb}%`} accent />
            {chase.requiredRate != null && (
              <StatCard label="Req. rate" value={chase.requiredRate.toFixed(1)} sub="runs/over" />
            )}
          </div>
        )}
        <Link
          to="/live"
          className="inline-flex items-center gap-2 mt-4 text-sm text-gold-400 hover:text-gold-500 transition-colors"
        >
          Open live momentum <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {matches.length > 0 && (
        <>
          <h3 className="text-sm uppercase tracking-wider text-cream-muted mb-3">More live matches</h3>
          <ul className="glass rounded-xl divide-y divide-pitch-700/50 mb-6 max-h-48 overflow-y-auto">
            {matches.slice(0, 8).map((m) => (
              <li key={m.id} className="px-4 py-2 text-sm flex justify-between gap-2">
                <span className="text-cream truncate">{m.team1} vs {m.team2}</span>
                <span className="text-cream-muted shrink-0">{m.status.slice(0, 40)}</span>
              </li>
            ))}
          </ul>
        </>
      )}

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
          { to: '/compare', title: 'Player & team compare', desc: 'Scraped profile stats' },
          { to: '/trends', title: 'Long-term trends', desc: 'Run rates and powerplay patterns' },
          { to: '/fantasy', title: 'Fantasy guidance', desc: 'Projected points from live form' },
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
