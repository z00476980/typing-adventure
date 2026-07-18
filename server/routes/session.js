import { Router } from 'express'
import { getDb, getLocalTimeString } from '../db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

const LOCKOUT_HOURS = 4

router.post('/start', authMiddleware, (req, res) => {
  const db = getDb()
  const userId = req.userId

  const lastLocked = db.prepare(
    'SELECT locked_at FROM user_sessions WHERE locked_at IS NOT NULL ORDER BY id DESC LIMIT 1'
  ).get()

  if (lastLocked) {
    const lockedAt = new Date(lastLocked.locked_at)
    const now = new Date()
    const diffMs = now.getTime() - lockedAt.getTime()
    const cooldownMs = LOCKOUT_HOURS * 60 * 60 * 1000

    if (diffMs < cooldownMs) {
      const remainingMs = cooldownMs - diffMs
      const remainingMinutes = Math.ceil(remainingMs / 60000)
      return res.json({ locked: true, remainingMinutes, message: '4小时内只能允许玩一次' })
    }
  }

  const timerRow = db.prepare('SELECT value FROM app_settings WHERE key = ?').get('timer_minutes')
  const timerMinutes = parseInt(timerRow?.value || '15', 10)

  const now = new Date()
  const existing = db.prepare(
    'SELECT id, expires_at FROM user_sessions WHERE user_id = ? AND locked_at IS NULL AND expires_at > ?'
  ).get(userId, now.toISOString())

  if (existing) {
    return res.json({ ok: true, sessionId: existing.id, expiresAt: existing.expires_at })
  }

  const startedAt = now.toISOString()
  const expiresAt = new Date(now.getTime() + timerMinutes * 60000).toISOString()

  const result = db.prepare(
    'INSERT INTO user_sessions (user_id, timer_minutes, started_at, expires_at) VALUES (?, ?, ?, ?)'
  ).run(userId, timerMinutes, startedAt, expiresAt)

  res.json({ ok: true, sessionId: result.lastInsertRowid, expiresAt })
})

router.put('/lock', authMiddleware, (req, res) => {
  const { sessionId } = req.body
  if (!sessionId) return res.status(400).json({ error: 'sessionId required' })
  const db = getDb()
  const now = getLocalTimeString()
  db.prepare('UPDATE user_sessions SET locked_at = ? WHERE id = ?').run(now, sessionId)
  res.json({ ok: true })
})

router.get('/status', authMiddleware, (req, res) => {
  const db = getDb()
  const userId = req.userId

  const lastLocked = db.prepare(
    'SELECT locked_at FROM user_sessions WHERE locked_at IS NOT NULL ORDER BY id DESC LIMIT 1'
  ).get()

  if (!lastLocked) return res.json({ locked: false })

  const lockedAt = new Date(lastLocked.locked_at)
  const now = new Date()
  const diffMs = now.getTime() - lockedAt.getTime()
  const cooldownMs = LOCKOUT_HOURS * 60 * 60 * 1000

  if (diffMs < cooldownMs) {
    const remainingMs = cooldownMs - diffMs
    const remainingMinutes = Math.ceil(remainingMs / 60000)
    return res.json({ locked: true, remainingMinutes, message: '4小时内只能允许玩一次' })
  }

  res.json({ locked: false })
})

export default router
