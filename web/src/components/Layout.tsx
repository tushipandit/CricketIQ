import { NavLink, Outlet } from 'react-router-dom'
import { Activity, BarChart3, GitCompare, Home, Sparkles, TrendingUp, Trophy } from 'lucide-react'

const nav = [
  { to: '/', label: 'Dashboard', icon: Home },
  { to: '/live', label: 'Live & Momentum', icon: Activity },
  { to: '/compare', label: 'Compare', icon: GitCompare },
  { to: '/trends', label: 'Trends', icon: TrendingUp },
  { to: '/predict', label: 'Predictions', icon: BarChart3 },
  { to: '/fantasy', label: 'Fantasy', icon: Trophy },
]

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <aside className="lg:w-56 lg:min-h-screen border-b lg:border-b-0 lg:border-r border-pitch-700/50 glass lg:sticky lg:top-0">
        <div className="p-5 lg:p-6">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-ball flex items-center justify-center text-xs font-bold text-white shadow-lg">
              IQ
            </div>
            <div>
              <h1 className="font-display text-xl text-gold-400 leading-none">CricketIQ</h1>
              <p className="text-[10px] uppercase tracking-widest text-cream-muted mt-0.5">Analytics</p>
            </div>
          </div>
        </div>
        <nav className="flex lg:flex-col gap-1 px-3 pb-4 overflow-x-auto">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-gold-500/15 text-gold-400 border border-gold-500/30'
                    : 'text-cream-muted hover:text-cream hover:bg-pitch-800/50'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden lg:block px-5 pb-6 mt-auto">
          <div className="glass rounded-xl p-3 text-xs text-cream-muted border-gold-500/20">
            <Sparkles className="w-4 h-4 text-gold-400 mb-2" />
            Demo data — wire <code className="text-gold-400/80">tools/</code> + live APIs for production.
          </div>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  )
}
