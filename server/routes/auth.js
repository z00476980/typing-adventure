import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { getDb, getLocalTimeString, auditLog } from '../db.js'
import { generateToken, authMiddleware } from '../middleware/auth.js'

const router = Router()

router.post('/register', (req, res) => {
  const { username, password } = req.body
  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' })
  }
  if (password.length < 6) {
    return res.status(400).json({ error: '密码至少6位' })
  }
  const db = getDb()
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username)
  if (existing) {
    return res.status(409).json({ error: '用户名已存在' })
  }
  const now = getLocalTimeString()
  const hashed = bcrypt.hashSync(password, 10)
  const result = db.prepare('INSERT INTO users (username, password, created_at, updated_at) VALUES (?, ?, ?, ?)').run(username, hashed, now, now)
  const userId = Number(result.lastInsertRowid)
  db.prepare('INSERT INTO progress (user_id, created_at, updated_at) VALUES (?, ?, ?)').run(userId, now, now)
  auditLog(userId, 'register', username, req.ip)
  const token = generateToken(userId)
  res.json({ token, userId, username })
})

router.post('/login', (req, res) => {
  const { username, password } = req.body
  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' })
  }
  const db = getDb()
  const user = db.prepare('SELECT id, password FROM users WHERE username = ?').get(username)
  if (!user || !bcrypt.compareSync(password, user.password)) {
    auditLog(null, 'login_failed', username, req.ip)
    return res.status(401).json({ error: '用户名或密码错误' })
  }
  auditLog(user.id, 'login_success', username, req.ip)
  const token = generateToken(user.id)
  res.json({ token, userId: user.id, username })
})

router.put('/password', authMiddleware, (req, res) => {
  const { oldPassword, newPassword } = req.body
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ error: '旧密码和新密码不能为空' })
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: '新密码至少6位' })
  }
  const db = getDb()
  const user = db.prepare('SELECT password FROM users WHERE id = ?').get(req.userId)
  if (!user || !bcrypt.compareSync(oldPassword, user.password)) {
    auditLog(req.userId, 'password_change_failed', '旧密码错误', req.ip)
    return res.status(401).json({ error: '旧密码错误' })
  }
  const now = getLocalTimeString()
  const hashed = bcrypt.hashSync(newPassword, 10)
  db.prepare('UPDATE users SET password = ?, updated_at = ? WHERE id = ?').run(hashed, now, req.userId)
  auditLog(req.userId, 'password_changed', null, req.ip)
  res.json({ ok: true })
})

export default router
