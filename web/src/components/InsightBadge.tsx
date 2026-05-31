import type { InsightCard } from '../types/cricket'

const styles: Record<InsightCard['type'], string> = {
  momentum: 'bg-blue-500/20 text-blue-300',
  comparison: 'bg-purple-500/20 text-purple-300',
  trend: 'bg-emerald-500/20 text-emerald-300',
  prediction: 'bg-gold-500/20 text-gold-400',
  fantasy: 'bg-ball/20 text-red-300',
}

export function InsightBadge({ type }: { type: InsightCard['type'] }) {
  return (
    <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full ${styles[type]}`}>
      {type}
    </span>
  )
}
