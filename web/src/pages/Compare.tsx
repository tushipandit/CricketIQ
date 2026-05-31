import { useMemo, useState } from 'react'
import { players } from '../data/mock'
import { comparePlayers } from '../lib/analytics'
import { PageHeader } from '../components/PageHeader'

export function Compare() {
  const batters = players.filter((p) => p.role === 'batter' || p.role === 'allrounder')
  const [aId, setAId] = useState('kohli')
  const [bId, setBId] = useState('smith')

  const a = players.find((p) => p.id === aId)!
  const b = players.find((p) => p.id === bId)!
  const rows = useMemo(() => comparePlayers(a, b), [a, b])

  return (
    <>
      <PageHeader
        title="Player comparison"
        subtitle="Meaningful head-to-head stats with recent form — not just career averages."
      />

      <div className="flex flex-wrap gap-4 mb-6">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-cream-muted">Player A</span>
          <select
            value={aId}
            onChange={(e) => setAId(e.target.value)}
            className="bg-pitch-800 border border-pitch-600 rounded-lg px-3 py-2 text-cream"
          >
            {batters.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.team})
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-cream-muted">Player B</span>
          <select
            value={bId}
            onChange={(e) => setBId(e.target.value)}
            className="bg-pitch-800 border border-pitch-600 rounded-lg px-3 py-2 text-cream"
          >
            {batters.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.team})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-pitch-700 text-cream-muted text-left">
              <th className="p-4 font-medium">Stat</th>
              <th className="p-4 font-medium">{a.name}</th>
              <th className="p-4 font-medium">{b.name}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const aWins = row.higherBetter ? row.a > row.b : row.a < row.b
              const bWins = row.higherBetter ? row.b > row.a : row.b < row.a
              return (
                <tr key={row.stat} className="border-b border-pitch-700/50">
                  <td className="p-4 text-cream-muted">{row.stat}</td>
                  <td className={`p-4 ${aWins ? 'text-gold-400 font-semibold' : 'text-cream'}`}>
                    {typeof row.a === 'number' ? row.a.toFixed(1) : row.a}
                  </td>
                  <td className={`p-4 ${bWins ? 'text-gold-400 font-semibold' : 'text-cream'}`}>
                    {typeof row.b === 'number' ? row.b.toFixed(1) : row.b}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <FormSparkline label={`${a.name} — last 5 scores`} data={a.form} color="#3b82f6" />
        <FormSparkline label={`${b.name} — last 5 scores`} data={b.form} color="#facc15" />
      </div>

      <p className="text-sm text-cream-muted mt-6 glass rounded-xl p-4">
        <strong className="text-cream">Context:</strong> Kohli’s higher chase average and strike rate favor
        death-overs scenarios; Smith’s recent dip in T20 form (avg {(
          b.form.reduce((s, n) => s + n, 0) / b.form.length
        ).toFixed(0)}{' '}
        last 5) suggests caution for fantasy captaincy tonight.
      </p>
    </>
  )
}

function FormSparkline({ label, data, color }: { label: string; data: number[]; color: string }) {
  const max = Math.max(...data, 1)
  return (
    <div className="glass rounded-xl p-4">
      <p className="text-xs text-cream-muted mb-3">{label}</p>
      <div className="flex items-end gap-2 h-20">
        {data.map((v, i) => (
          <div
            key={i}
            className="flex-1 rounded-t transition-all"
            style={{ height: `${(v / max) * 100}%`, backgroundColor: color, opacity: 0.85 }}
            title={String(v)}
          />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-cream-muted mt-2">
        {data.map((v, i) => (
          <span key={i}>{v}</span>
        ))}
      </div>
    </div>
  )
}
