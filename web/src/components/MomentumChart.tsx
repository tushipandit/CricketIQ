import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MomentumPoint } from '../types/cricket'

interface Props {
  data: MomentumPoint[]
  teamA: string
  teamB: string
}

export function MomentumChart({ data, teamA, teamB }: Props) {
  return (
    <div className="glass rounded-xl p-4 h-72">
      <h3 className="text-sm font-medium text-cream mb-3">Win probability by over</h3>
      <ResponsiveContainer width="100%" height="90%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gradA" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e40af" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#1e40af" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#165532" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="over" tick={{ fill: '#b8b0a0', fontSize: 11 }} label={{ value: 'Over', position: 'bottom', fill: '#b8b0a0', fontSize: 11 }} />
          <YAxis domain={[0, 100]} tick={{ fill: '#b8b0a0', fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
          <ReferenceLine y={50} stroke="#d4a017" strokeDasharray="4 4" />
          <Tooltip
            contentStyle={{ background: '#0a2e1a', border: '1px solid #165532', borderRadius: 8 }}
            labelStyle={{ color: '#f4f0e6' }}
            formatter={(value: number, name: string) => [
              `${value}%`,
              name === 'teamA' ? teamA : teamB,
            ]}
            labelFormatter={(o) => `Over ${o}`}
          />
          <Area type="monotone" dataKey="teamA" name={teamA} stroke="#3b82f6" fill="url(#gradA)" strokeWidth={2} />
          <Area type="monotone" dataKey="teamB" name={teamB} stroke="#facc15" fill="transparent" strokeWidth={2} strokeDasharray="4 4" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
