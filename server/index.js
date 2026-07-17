import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { rateLimit } from 'express-rate-limit'
import path from 'path'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import progressRoutes from './routes/progress.js'
import settingsRoutes from './routes/settings.js'
import sessionRouter from './routes/session.js'
import { getDb } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
app.set('trust proxy', 1)
const PORT = process.env.PORT || 3001
const NODE_ENV = process.env.NODE_ENV || 'development'

if (NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET environment variable is required in production')
  process.exit(1)
}

app.use(helmet({ contentSecurityPolicy: false }))
app.use(morgan(NODE_ENV === 'production' ? 'combined' : 'dev'))

const corsOptions = NODE_ENV === 'production'
  ? { origin: process.env.ALLOWED_ORIGIN || '*', credentials: true }
  : {}
app.use(cors(corsOptions))
app.use(express.json({ limit: '1mb' }))

const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: '请求过于频繁，请稍后再试' },
  standardHeaders: true,
  legacyHeaders: false,
})

const registerLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: '注册请求过于频繁，请稍后再试' },
  standardHeaders: true,
  legacyHeaders: false,
})

getDb()

app.get('/api/health', (req, res) => {
  res.json({ ok: true, uptime: process.uptime() })
})

app.use('/api/auth/login', authLimiter)
app.use('/api/auth/register', registerLimiter)
app.use('/api/auth', authRoutes)
app.use('/api/progress', progressRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/session', sessionRouter)

if (NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '../dist')
  app.use(express.static(distPath))
  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT} [${NODE_ENV}]`)
})
