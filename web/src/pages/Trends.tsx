import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PageHeader } from '../components/PageHeader'
import { useCricketPayload } from '../context/CricketDataContext'

export function Trends() {
  const { trends } = useCricketPayload()
  const { runRate: runRateTrend, powerplayWickets: powerplayWicketsTrend } = trends

  const combined = runRateTrend.map((r, i) => ({
    season: r.season,
    runRate: r.value,
    ppWickets: powerplayWicketsTrend[i]?.value ?? 0,
  }))

  return (
    <>
      <PageHeader
        title="Long-term trends"
        subtitle="Global T20 patterns; latest season point uses current featured match run rate when scraped."
      />

      <div className="glass rounded-xl p-4 h-80 mb-6">
        <h3 className="text-sm font-medium text-cream mb-3">T20 run rate trend</h3>
        <ResponsiveContainer width="100%" height="90%">
          <LineChart data={runRateTrend}>
            <CartesianGrid stroke="#165532" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="season" tick={{ fill: '#b8b0a0', fontSize: 11 }} />
            <YAxis domain={['auto', 'auto']} tick={{ fill: '#b8b0a0', fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: '#0a2e1a', border: '1px solid #165532', borderRadius: 8 }}
            />
            <Line type="monotone" dataKey="value" name="Run rate" stroke="#d4a017" strokeWidth={2} dot={{ fill: '#d4a017' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="glass rounded-xl p-4 h-80">
        <h3 className="text-sm font-medium text-cream mb-3">Powerplay wickets vs run rate</h3>
        <ResponsiveContainer width="100%" height="90%">
          <LineChart data={combined}>
            <CartesianGrid stroke="#165532" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="season" tick={{ fill: '#b8b0a0', fontSize: 11 }} />
            <YAxis yAxisId="left" tick={{ fill: '#b8b0a0', fontSize: 11 }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fill: '#b8b0a0', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#0a2e1a', border: '1px solid #165532', borderRadius: 8 }} />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="runRate" name="Run rate" stroke="#d4a017" strokeWidth={2} />
            <Line yAxisId="right" type="monotone" dataKey="ppWickets" name="PP wickets/match" stroke="#3b82f6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mt-6">
        {[
          {
            title: 'Scoring inflation',
            body: 'T20 run rates continue to climb; death-over hitting drives most of the delta.',
          },
          {
            title: 'Powerplay paradox',
            body: 'Early wickets rise slowly vs run rate — teams accept risk for boundary percentage.',
          },
          {
            title: 'From live data',
            body: 'Featured match innings inform the latest season point when scrape succeeds.',
          },
        ].map((card) => (
          <article key={card.title} className="glass rounded-xl p-4">
            <h4 className="font-medium text-gold-400">{card.title}</h4>
            <p className="text-sm text-cream-muted mt-2">{card.body}</p>
          </article>
        ))}
      </div>
    </>
  )
}
