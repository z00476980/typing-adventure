import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = process.env.DATABASE_PATH || path.join(__dirname, 'typing-adventure.db')

export function getLocalTimeString() {
  return new Date().toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).replace(/\//g, '/')
}

let db
export function getDb() {
  if (!db) {
    db = new Database(dbPath)
    db.pragma('journal_mode = WAL')
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS progress (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        current_world INTEGER DEFAULT 1,
        current_level INTEGER DEFAULT 1,
        levels_completed TEXT DEFAULT '{}',
        total_coins INTEGER DEFAULT 0,
        equipped_items TEXT DEFAULT '[]',
        unlocked_achievements TEXT DEFAULT '[]',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id),
        UNIQUE(user_id)
      );
      CREATE TABLE IF NOT EXISTS audit_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        action TEXT NOT NULL,
        detail TEXT,
        ip TEXT,
        created_at TEXT NOT NULL
      );
    `)
    try { db.exec('ALTER TABLE users ADD COLUMN updated_at TEXT;') } catch {}
    try { db.exec('ALTER TABLE progress ADD COLUMN created_at TEXT;') } catch {}
    try { db.exec('ALTER TABLE progress ADD COLUMN updated_at TEXT;') } catch {}
    db.exec(`
      CREATE TABLE IF NOT EXISTS world_locks (
        world_id INTEGER PRIMARY KEY,
        locked INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS user_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        timer_minutes INTEGER NOT NULL DEFAULT 15,
        started_at TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        locked_at TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `)
    const count = db.prepare('SELECT COUNT(*) as c FROM world_locks').get()
    if (count.c === 0) {
      db.prepare('INSERT INTO world_locks (world_id, locked) VALUES (1, 0)').run()
      db.prepare('INSERT INTO world_locks (world_id, locked) VALUES (2, 0)').run()
      db.prepare('INSERT INTO world_locks (world_id, locked) VALUES (3, 0)').run()
      db.prepare('INSERT INTO world_locks (world_id, locked) VALUES (4, 0)').run()
    }
    const timerSetting = db.prepare('SELECT value FROM app_settings WHERE key = ?').get('timer_minutes')
    if (!timerSetting) {
      db.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?)').run('timer_minutes', '15')
    }
  }
  return db
}

export function auditLog(userId, action, detail = null, ip = null) {
  const db = getDb()
  db.prepare('INSERT INTO audit_log (user_id, action, detail, ip, created_at) VALUES (?, ?, ?, ?, ?)').run(
    userId, action, detail, ip, getLocalTimeString()
  )
}
