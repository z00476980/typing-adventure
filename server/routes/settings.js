import { Router } from 'express'
import { getDb } from '../db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.get('/world-locks', authMiddleware, (req, res) => {
  const db = getDb()
  const rows = db.prepare('SELECT world_id, locked FROM world_locks ORDER BY world_id').all()
  const locks = {}
  for (const r of rows) {
    locks[r.world_id] = !!r.locked
  }
  res.json(locks)
})

router.put('/world-locks', authMiddleware, (req, res) => {
  const { worldId, locked } = req.body
  if (typeof worldId !== 'number' || typeof locked !== 'boolean') {
    return res.status(400).json({ error: '参数错误' })
  }
  const db = getDb()
  db.prepare('UPDATE world_locks SET locked = ? WHERE world_id = ?').run(locked ? 1 : 0, worldId)
  res.json({ ok: true })
})

router.get('/timer', authMiddleware, (req, res) => {
  const db = getDb()
  const row = db.prepare('SELECT value FROM app_settings WHERE key = ?').get('timer_minutes')
  res.json({ minutes: parseInt(row?.value || '15', 10) })
})

router.put('/timer', authMiddleware, (req, res) => {
  const { minutes } = req.body
  if (typeof minutes !== 'number' || minutes < 1 || minutes > 120) {
    return res.status(400).json({ error: '时间范围 1-120 分钟' })
  }
  const db = getDb()
  db.prepare('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)').run('timer_minutes', String(minutes))
  res.json({ ok: true, minutes })
})

export default router
