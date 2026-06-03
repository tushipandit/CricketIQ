import { existsSync, readFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import { spawn } from 'child_process'

dotenv.config()

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const DATA_FILE = join(ROOT, '.tmp', 'cricketiq.json')
const PORT = Number(process.env.PORT) || 3001
const CACHE_SEC = Number(process.env.SCRAPE_CACHE_SECONDS) || 90

let cache = { data: null, at: 0 }
let fetching = false

function readDisk() {
  if (!existsSync(DATA_FILE)) return null
  try {
    return JSON.parse(readFileSync(DATA_FILE, 'utf8'))
  } catch {
    return null
  }
}

function isStale() {
  if (!cache.data?.fetchedAt) return true
  const age = (Date.now() - new Date(cache.data.fetchedAt).getTime()) / 1000
  return age > CACHE_SEC
}

function runFetch() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(ROOT, 'tools', 'fetch-all.js')], {
      cwd: ROOT,
      stdio: 'inherit',
      env: process.env,
    })
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`fetch exited ${code}`))))
  })
}

async function ensureData(force = false) {
  if (!force && cache.data && !isStale()) return cache.data
  if (fetching) return cache.data || readDisk()

  fetching = true
  try {
    await runFetch()
    cache.data = readDisk()
    cache.at = Date.now()
  } catch (err) {
    console.warn('Scrape failed, using cached file:', err.message)
    cache.data = readDisk() || cache.data
  } finally {
    fetching = false
  }
  return cache.data
}

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, stale: isStale(), fetching })
})

app.get('/api/data', async (req, res) => {
  const force = req.query.refresh === '1'
  const data = await ensureData(force)
  if (!data) {
    return res.status(503).json({
      error: 'No data yet. Run npm run fetch from project root.',
    })
  }
  res.json(data)
})

app.get('/api/matches', async (_req, res) => {
  const data = await ensureData()
  res.json({ matches: data?.matches ?? [], fetchedAt: data?.fetchedAt })
})

app.get('/api/live', async (req, res) => {
  const data = await ensureData(req.query.refresh === '1')
  res.json({
    liveMatch: data?.liveMatch,
    momentumSeries: data?.momentumSeries,
    fetchedAt: data?.fetchedAt,
    source: data?.source,
  })
})

app.get('/api/players', async (_req, res) => {
  const data = await ensureData()
  res.json({ players: data?.players ?? [], playerMap: data?.playerMap ?? {} })
})

app.post('/api/refresh', async (_req, res) => {
  try {
    const data = await ensureData(true)
    res.json({ ok: true, fetchedAt: data?.fetchedAt })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.listen(PORT, async () => {
  console.log(`CricketIQ API http://localhost:${PORT}`)
  console.log(`  Cache TTL: ${CACHE_SEC}s | Data: .tmp/cricketiq.json`)
  const existing = readDisk()
  if (existing) {
    cache.data = existing
    console.log('  Loaded cached data from', existing.fetchedAt)
  } else {
    console.log('  No cache — will scrape on first /api request')
  }
})
