import { AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import { useCricketData } from '../context/CricketDataContext'

export function DataBanner() {
  const { loading, error, usingMock, data, refresh } = useCricketData()

  if (loading && !data) {
    return (
      <div className="flex items-center gap-2 text-sm text-cream-muted mb-4 glass rounded-lg px-3 py-2">
        <Loader2 className="w-4 h-4 animate-spin text-gold-400" />
        Scraping live cricket data…
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 mb-4 glass rounded-lg px-3 py-2 text-xs">
      <div className="flex items-center gap-2 text-cream-muted">
        {usingMock ? (
          <>
            <AlertCircle className="w-4 h-4 text-gold-400 shrink-0" />
            <span>
              API offline — showing demo data. Start server: <code className="text-gold-400">npm run server</code>
            </span>
          </>
        ) : (
          <span>
            Live via <strong className="text-cream">{data?.source.primary}</strong>
            {data?.source.api && ` + ${data.source.api}`} · updated{' '}
            {data?.fetchedAt ? new Date(data.fetchedAt).toLocaleTimeString() : '—'}
          </span>
        )}
        {error && !usingMock && <span className="text-ball"> · {error}</span>}
      </div>
      <button
        type="button"
        onClick={() => refresh(true)}
        disabled={loading}
        className="flex items-center gap-1 text-gold-400 hover:text-gold-500 disabled:opacity-50"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        Refresh
      </button>
    </div>
  )
}
