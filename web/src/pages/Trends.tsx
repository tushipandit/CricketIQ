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
import { powerplayWicketsTrend, runRateTrend } from '../data/mock'
import { PageHeader } from '../components/PageHeader'

const combined = runRateTrend.map((r, i) => ({
  season: r.season,
  runRate: r.value,
  ppWickets: powerplayWicketsTrend[i]?.value ?? 0,
}))

export function Trends() {
  return (
    <>
      <PageHeader
        title="Long-term trends"
        subtitle="Discover how the modern game is evolving — scoring acceleration vs. early wicket rates."
      />

      <div className="glass rounded-xl p-4 h-80 mb-6">
        <h3 className="text-sm font-medium text-cream mb-3">T20 global run rate (2020–2025)</h3>
        <ResponsiveContainer width="100%" height="90%">
          <LineChart data={runRateTrend}>
            <CartesianGrid stroke="#165532" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="season" tick={{ fill: '#b8b0a0', fontSize: 11 }} />
            <YAxis domain={[7, 10]} tick={{ fill: '#b8b0a0', fontSize: 11 }} />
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
            body: 'T20 run rates rose ~16% since 2020. Death-over specialists matter more than economy alone.',
          },
          {
            title: 'Powerplay paradox',
            body: 'Wickets per powerplay inch up, but not as fast as run rates — teams trade risk for boundary %.',
          },
          {
            title: 'Action for fans',
            body: 'When PP wickets exceed 2, chasing teams win 58% less often in 170+ games — watch early dots.',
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
