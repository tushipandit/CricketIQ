import { PageHeader } from '../components/PageHeader'
import { useCricketPayload } from '../context/CricketDataContext'

const riskStyle = {
  low: 'bg-emerald-500/20 text-emerald-300',
  medium: 'bg-gold-500/20 text-gold-400',
  high: 'bg-ball/20 text-red-300',
}

export function Fantasy() {
  const { fantasyPicks } = useCricketPayload()
  const sorted = [...fantasyPicks].sort((a, b) => b.pointsProj - a.pointsProj)

  return (
    <>
      <PageHeader
        title="Fantasy guidance"
        subtitle="Picks ranked from scraped player profiles and current match context."
      />

      <div className="space-y-4">
        {sorted.map((pick, i) => (
          <article
            key={pick.player}
            className={`glass rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 ${
              i === 0 ? 'border-gold-500/40 glow-gold' : ''
            }`}
          >
            <div className="flex items-center gap-4 min-w-[140px]">
              <span className="text-2xl font-display text-gold-400/60">#{i + 1}</span>
              <div>
                <h4 className="font-medium text-cream">{pick.player}</h4>
                <p className="text-xs text-cream-muted">{pick.role}</p>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-sm text-cream-muted">{pick.reason}</p>
            </div>
            <div className="flex items-center gap-4 sm:text-right">
              <div>
                <p className="text-xs text-cream-muted">Proj. pts</p>
                <p className="text-xl font-semibold text-gold-400">{pick.pointsProj}</p>
              </div>
              <span className={`text-xs uppercase px-2 py-1 rounded-full ${riskStyle[pick.risk]}`}>
                {pick.risk} risk
              </span>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
