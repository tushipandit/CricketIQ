import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  accent?: boolean
  icon?: ReactNode
}

export function StatCard({ label, value, sub, accent, icon }: StatCardProps) {
  return (
    <div
      className={`glass rounded-xl p-4 ${accent ? 'glow-gold border-gold-500/30' : ''}`}
    >
      <div className="flex justify-between items-start gap-2">
        <p className="text-xs uppercase tracking-wider text-cream-muted">{label}</p>
        {icon}
      </div>
      <p className={`text-2xl font-semibold mt-1 ${accent ? 'text-gold-400' : 'text-cream'}`}>
        {value}
      </p>
      {sub && <p className="text-sm text-cream-muted mt-1">{sub}</p>}
    </div>
  )
}
