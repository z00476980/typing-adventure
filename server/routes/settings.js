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

export default router
