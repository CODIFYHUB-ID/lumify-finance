import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
// Urutan: env dari panel hosting > backend/.env.<NODE_ENV> > backend/.env
dotenv.config({ path: [path.join(backendDir, `.env.${process.env.NODE_ENV || 'development'}`), path.join(backendDir, '.env')], quiet: true })

const isProd = process.env.NODE_ENV === 'production'
const AI_ENABLED = process.env.AI_ENABLED === 'true'

// Import rute setelah env dimuat (config Firebase membaca env saat diimpor)
const { default: meRoutes } = await import('./routes/me.routes.js')
const { default: accountsRoutes } = await import('./routes/accounts.routes.js')
const { default: transactionsRoutes } = await import('./routes/transactions.routes.js')

const app = express()
const PORT = process.env.PORT || 4000

app.set('trust proxy', 1) // di belakang proxy hosting (HTTPS)
app.disable('x-powered-by')

app.use(
  helmet({
    // Popup login Google (Firebase) butuh akses ke window pembuka
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", 'https://apis.google.com', 'https://www.gstatic.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://*.googleusercontent.com'],
        connectSrc: [
          "'self'",
          'https://*.googleapis.com',
          'https://*.firebaseapp.com',
          'https://apis.google.com',
          'https://api.bigdatacloud.net',
        ],
        frameSrc: ["'self'", 'https://*.firebaseapp.com', 'https://accounts.google.com', 'https://apis.google.com'],
        workerSrc: ["'self'"],
        manifestSrc: ["'self'"],
        objectSrc: ["'none'"],
      },
    },
  }),
)
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',').map((s) => s.trim()), credentials: true }))
app.use(express.json({ limit: '2mb' }))
app.use(morgan(isProd ? 'combined' : 'dev'))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'Lumify Finance API', ai: AI_ENABLED, time: new Date().toISOString() })
})

app.use('/api/me', meRoutes)
app.use('/api/accounts', accountsRoutes)
app.use('/api/transactions', transactionsRoutes)
if (AI_ENABLED) {
  const { default: aiRoutes } = await import('./routes/ai.routes.js')
  app.use('/api/ai', aiRoutes)
}

app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan' }))

// Production: sajikan hasil build frontend dari server yang sama (satu domain, satu app Node)
const distDir = path.resolve(backendDir, '..', 'frontend', 'dist')
if (fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      index: false,
      setHeaders: (res, file) => {
        // Aset ber-hash boleh di-cache lama; sw.js & index.html selalu dicek ulang
        if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        else res.setHeader('Cache-Control', 'no-cache')
      },
    }),
  )
  // iOS/Safari meminta ikon di root; arahkan ke ikon yang sebenarnya
  app.get(['/apple-touch-icon.png', '/apple-touch-icon-precomposed.png'], (_req, res) => res.redirect(301, '/icons/apple-touch-icon.png'))
  app.get('/favicon.ico', (_req, res) => res.redirect(301, '/favicon.svg'))
  // Permintaan file yang tidak ada (robots.txt, sitemap.xml, .well-known/..., dll.) harus 404,
  // bukan index.html — kalau tidak, crawler & Google menerima HTML dengan status 200.
  app.get(/\.[a-z0-9]{2,5}$/i, (_req, res) => res.status(404).type('text/plain').send('Not found'))
  // SPA fallback: semua rute non-API dilayani index.html
  app.get(/^(?!\/api\/).*/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache')
    res.sendFile(path.join(distDir, 'index.html'))
  })
} else if (isProd) {
  console.warn('PERINGATAN: frontend/dist belum ada. Jalankan "npm run build" di root project.')
}

app.use((err, _req, res, _next) => {
  if (err.status) return res.status(err.status).json({ error: err.message })
  console.error(err)
  res.status(500).json({ error: 'Terjadi kesalahan pada server' })
})

app.listen(PORT, () => console.log(`Lumify Finance jalan di port ${PORT} (${isProd ? 'production' : 'development'}, AI ${AI_ENABLED ? 'aktif' : 'nonaktif'})`))
