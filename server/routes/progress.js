import { Router } from 'express'
import { getDb, getLocalTimeString } from '../db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.get('/', authMiddleware, (req, res) => {
  const db = getDb()
  const row = db.prepare('SELECT * FROM progress WHERE user_id = ?').get(req.userId)
  if (!row) {
    return res.json({ currentWorld: 1, currentLevel: 1, levelsCompleted: {}, totalCoins: 0, equippedItems: [], unlockedAchievements: [] })
  }
  res.json({
    currentWorld: row.current_world,
    currentLevel: row.current_level,
    levelsCompleted: JSON.parse(row.levels_completed || '{}'),
    totalCoins: row.total_coins,
    equippedItems: JSON.parse(row.equipped_items || '[]'),
    unlockedAchievements: JSON.parse(row.unlocked_achievements || '[]'),
  })
})

router.put('/', authMiddleware, (req, res) => {
  const { currentWorld, currentLevel, levelsCompleted, totalCoins, equippedItems, unlockedAchievements } = req.body
  const now = getLocalTimeString()
  const db = getDb()
  db.prepare(`
    INSERT INTO progress (user_id, current_world, current_level, levels_completed, total_coins, equipped_items, unlocked_achievements, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      current_world = excluded.current_world,
      current_level = excluded.current_level,
      levels_completed = excluded.levels_completed,
      total_coins = excluded.total_coins,
      equipped_items = excluded.equipped_items,
      unlocked_achievements = excluded.unlocked_achievements,
      updated_at = excluded.updated_at
  `).run(
    req.userId,
    currentWorld ?? 1,
    currentLevel ?? 1,
    JSON.stringify(levelsCompleted ?? {}),
    totalCoins ?? 0,
    JSON.stringify(equippedItems ?? []),
    JSON.stringify(unlockedAchievements ?? []),
    now,
    now,
  )
  res.json({ ok: true })
})

export default router
