import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import meRoutes from './routes/me.routes.js'
import accountsRoutes from './routes/accounts.routes.js'
import transactionsRoutes from './routes/transactions.routes.js'
import aiRoutes from './routes/ai.routes.js'

const app = express()
const PORT = process.env.PORT || 4000

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }))
app.use(express.json({ limit: '2mb' }))
app.use(morgan('dev'))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'Lumify Finance API', time: new Date().toISOString() })
})

app.use('/api/me', meRoutes)
app.use('/api/accounts', accountsRoutes)
app.use('/api/transactions', transactionsRoutes)
app.use('/api/ai', aiRoutes)

app.use((_req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan' }))

app.use((err, _req, res, _next) => {
  if (err.status) return res.status(err.status).json({ error: err.message })
  console.error(err)
  res.status(500).json({ error: 'Terjadi kesalahan pada server' })
})

app.listen(PORT, () => console.log(`Lumify Finance API jalan di http://localhost:${PORT}`))
