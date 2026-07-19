# 练习计时防沉迷系统 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现防沉迷功能：计时器到期后锁定界面，4小时冷却期内禁止重新使用。

**Architecture:** 后端新增 `user_sessions` 表记录会话和锁定时间，提供 start/lock/status 三个 API。前端 CountdownContext 到期时调 lock API，AuthGate 登录时检查冷却期，新增 LockScreen 组件显示锁定提示。

**Tech Stack:** Express.js, better-sqlite3, React 18, Context API

---

## File Structure

| 文件 | 操作 | 职责 |
|------|------|------|
| `server/db.js` | 修改 | 新增 `user_sessions` 表 |
| `server/routes/session.js` | 新增 | start/lock/status API |
| `server/index.js` | 修改 | 注册 session 路由 |
| `src/components/LockScreen.jsx` | 新增 | 锁定/冷却提示 UI |
| `src/store/CountdownContext.jsx` | 修改 | 到期调 lock API，暴露 sessionId |
| `src/App.jsx` | 修改 | AuthGate 冷却期检查，包裹 LockScreen |
| `src/components/GameScreen.jsx` | 修改 | 移除 per-level reset |

---

### Task 1: 数据库 — 新增 user_sessions 表

**Files:**
- Modify: `server/db.js:60-69`

- [ ] **Step 1: 在 db.js 的 CREATE TABLE 块中添加 user_sessions 表**

在 `app_settings` 表创建语句之后，添加：

```js
      CREATE TABLE IF NOT EXISTS user_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        timer_minutes INTEGER NOT NULL DEFAULT 15,
        started_at TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        locked_at TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
```

- [ ] **Step 2: 验证数据库初始化**

Run: `node -e "import('./server/db.js').then(m => { const db = m.getDb(); console.log(db.prepare(\"SELECT name FROM sqlite_master WHERE type='table' AND name='user_sessions'\").get()); })"`
Expected: `{ name: 'user_sessions' }`

- [ ] **Step 3: Commit**

```bash
git add server/db.js
git commit -m "feat: add user_sessions table for timer lockout"
```

---

### Task 2: 后端 API — session 路由

**Files:**
- Create: `server/routes/session.js`
- Modify: `server/index.js`

- [ ] **Step 1: 创建 server/routes/session.js**

```js
import { Router } from 'express'
import { getDb, getLocalTimeString } from '../db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

const LOCKOUT_HOURS = 4

router.post('/start', authMiddleware, (req, res) => {
  const db = getDb()
  const userId = req.user.userId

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
  const userId = req.user.userId

  const lastLocked = db.prepare(
    'SELECT locked_at FROM user_sessions WHERE user_id = ? AND locked_at IS NOT NULL ORDER BY id DESC LIMIT 1'
  ).get(userId)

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
```

- [ ] **Step 2: 在 server/index.js 中注册路由**

在 `import settingsRouter from './routes/settings.js'` 之后添加：

```js
import sessionRouter from './routes/session.js'
```

在 `app.use('/api/settings', settingsRouter)` 之后添加：

```js
app.use('/api/session', sessionRouter)
```

- [ ] **Step 3: 验证 API**

Run: `JWT_SECRET=dev-secret node server/index.js &`
然后测试：

```bash
# 注册/登录获取 token
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login -H 'Content-Type: application/json' -d '{"username":"missedtest","password":"test123"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")

# 测试 session status
curl -s http://localhost:3001/api/session/status -H "Authorization: Bearer $TOKEN"
# Expected: {"locked":false}

# 测试 session start
curl -s -X POST http://localhost:3001/api/session/start -H "Authorization: Bearer $TOKEN"
# Expected: {"ok":true,"sessionId":1,"expiresAt":"..."}

# 测试 session lock
curl -s -X PUT http://localhost:3001/api/session/lock -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" -d '{"sessionId":1}'
# Expected: {"ok":true}

# 再次检查 status（应该 locked）
curl -s http://localhost:3001/api/session/status -H "Authorization: Bearer $TOKEN"
# Expected: {"locked":true,"remainingMinutes":239,"message":"4小时内只能允许玩一次"}
```

- [ ] **Step 4: 清理测试数据**

```bash
node -e "import('./server/db.js').then(m => { const db = m.getDb(); db.prepare('DELETE FROM user_sessions WHERE user_id = (SELECT id FROM users WHERE username = ?)').run('missedtest'); })"
```

- [ ] **Step 5: Kill 后端进程**

Run: `kill $(lsof -t -i:3001)` (if running)

- [ ] **Step 6: Commit**

```bash
git add server/routes/session.js server/index.js
git commit -m "feat: add session API (start/lock/status) for timer lockout"
```

---

### Task 3: 前端 — LockScreen 组件

**Files:**
- Create: `src/components/LockScreen.jsx`

- [ ] **Step 1: 创建 LockScreen 组件**

```jsx
import { useAuth } from '../store/AuthContext'

export default function LockScreen({ type, remainingMinutes }) {
  const { logout } = useAuth()

  if (type === 'cooldown') {
    return (
      <div className="fixed inset-0 z-[100] bg-gradient-to-b from-green-100 via-green-200 to-emerald-300 flex flex-col items-center justify-center px-4">
        <div className="text-8xl mb-6">🌿</div>
        <h1 className="text-3xl font-display text-forest-800 mb-4 text-center">休息一下眼睛吧</h1>
        <p className="text-xl text-forest-600 mb-2 text-center">4小时内只能允许玩一次</p>
        <p className="text-lg text-forest-500 mb-8 text-center">
          还需等待 {Math.ceil(remainingMinutes / 60)} 小时 {remainingMinutes % 60} 分钟
        </p>
        <button
          onClick={logout}
          className="bg-forest-500 hover:bg-forest-600 text-white text-xl px-10 py-3 rounded-2xl shadow-lg font-display"
        >
          退出
        </button>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-b from-green-100 via-green-200 to-emerald-300 flex flex-col items-center justify-center px-4">
      <div className="text-8xl mb-6">⏰</div>
      <h1 className="text-3xl font-display text-forest-800 mb-4 text-center">时间到了！</h1>
      <p className="text-xl text-forest-600 mb-8 text-center">请休息一下眼睛 🌿</p>
      <button
        onClick={logout}
        className="bg-forest-500 hover:bg-forest-600 text-white text-xl px-10 py-3 rounded-2xl shadow-lg font-display"
      >
        退出
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/LockScreen.jsx
git commit -m "feat: add LockScreen component for timer lockout and cooldown"
```

---

### Task 4: 前端 — CountdownContext 改造

**Files:**
- Modify: `src/store/CountdownContext.jsx`

- [ ] **Step 1: 重写 CountdownContext**

替换整个文件内容：

```jsx
import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from './AuthContext'

const CountdownContext = createContext(null)

export function CountdownProvider({ children }) {
  const { user, logout } = useAuth()
  const [totalSeconds, setTotalSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [isExpired, setIsExpired] = useState(false)
  const [configuredMinutes, setConfiguredMinutes] = useState(15)
  const [sessionId, setSessionId] = useState(null)
  const intervalRef = useRef(null)

  const stop = useCallback(() => {
    setIsRunning(false)
    clearInterval(intervalRef.current)
  }, [])

  useEffect(() => {
    if (!user) {
      stop()
      setTotalSeconds(0)
      setIsExpired(false)
      setSessionId(null)
      return
    }
    fetch('/api/session/start', {
      method: 'POST',
      headers: { Authorization: `Bearer ${user.token}` }
    }).then(r => r.json()).then(d => {
      if (d.ok) {
        setSessionId(d.sessionId)
        const expiresAt = new Date(d.expiresAt).getTime()
        const now = Date.now()
        const remaining = Math.max(0, Math.floor((expiresAt - now) / 1000))
        if (remaining <= 0) {
          setIsExpired(true)
          setIsRunning(false)
          setTotalSeconds(0)
        } else {
          setTotalSeconds(remaining)
          setIsRunning(true)
          setIsExpired(false)
        }
      }
    }).catch(() => {
      setTotalSeconds(15 * 60)
      setIsRunning(true)
    })
  }, [user?.userId])

  useEffect(() => {
    if (!isRunning) {
      clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setTotalSeconds(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current)
          setIsRunning(false)
          setIsExpired(true)
          if (sessionId) {
            fetch('/api/session/lock', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user?.token}` },
              body: JSON.stringify({ sessionId })
            }).catch(() => {})
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [isRunning, sessionId])

  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  return (
    <CountdownContext.Provider value={{ totalSeconds, minutes, seconds, formatted, isRunning, isExpired, configuredMinutes, sessionId }}>
      {children}
    </CountdownContext.Provider>
  )
}

export function useCountdown() {
  const ctx = useContext(CountdownContext)
  if (!ctx) throw new Error('useCountdown must be used within CountdownProvider')
  return ctx
}
```

- [ ] **Step 2: Commit**

```bash
git add src/store/CountdownContext.jsx
git commit -m "feat: rewrite CountdownContext with server-side session and lock API"
```

---

### Task 5: 前端 — AuthGate 冷却期检查 + LockScreen 集成

**Files:**
- Modify: `src/App.jsx`

- [ ] **Step 1: 在 App.jsx 顶部添加 LockScreen import**

在 `import SettingsPage from './pages/SettingsPage'` 之后添加：

```js
import LockScreen from './components/LockScreen'
```

- [ ] **Step 2: 改造 AuthGate，增加冷却期检查**

将整个 `AuthGate` 函数替换为：

```jsx
function AuthGate({ children }) {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [authScreen, setAuthScreen] = useState('login')
  const [cooldown, setCooldown] = useState(null)

  useEffect(() => {
    if (!user && !loading) navigate('/', { replace: true })
  }, [user, loading])

  useEffect(() => {
    if (!user) return
    fetch('/api/session/status', {
      headers: { Authorization: `Bearer ${user.token}` }
    }).then(r => r.json()).then(d => {
      if (d.locked) setCooldown(d)
    }).catch(() => {})
  }, [user?.userId])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-100 via-green-200 to-emerald-300">
        <p className="text-xl text-green-700">加载中...</p>
      </div>
    )
  }

  if (!user) {
    if (authScreen === 'login') {
      return <LoginPage onSwitch={() => setAuthScreen('register')} />
    }
    return <RegisterPage onSwitch={() => setAuthScreen('login')} />
  }

  if (cooldown) {
    return <LockScreen type="cooldown" remainingMinutes={cooldown.remainingMinutes} />
  }

  return children
}
```

- [ ] **Step 3: 在 AppContent 中添加 LockScreen 包裹（isExpired 时显示）**

在 `AppContent` 函数中，找到 `const { isExpired, isRunning } = useCountdown()`（如果没有这行，在 `const [worldLocks, setWorldLocks] = useState({})` 之后添加）。

然后在每个 screen 的 return 中，`<ClockOverlay />` 之前添加 LockScreen。最简单的方式：在 AppContent 的 return 最外层包裹。

找到 AppContent 中所有 `return (...)` 语句，在每个 return 的最外层 div 中，`<ClockOverlay />` 之前添加 `{isExpired && <LockScreen type="expired" />}`。

或者更简洁：在 AppContent 函数顶部（`const { screen, progress, progressLoaded } = state` 之后）添加：

```js
  const { isExpired } = useCountdown()
```

然后在每个 screen return 中，`<ClockOverlay />` 之前添加 `{isExpired && <LockScreen type="expired" />}`。

具体修改每个 screen return，以 map 为例：

```jsx
  if (screen === 'map') return (
    <div>
      {isExpired && <LockScreen type="expired" />}
      <WorldMap progress={progress} onSelectLevel={handleSelectLevel} worldLocks={worldLocks} />
      ...
      <ClockOverlay />
    </div>
  )
```

对所有 screen（title, map, game, complete, shop, achievements, fallingLetters, settings, changePassword, 以及 default return）都做相同修改。

- [ ] **Step 4: 验证构建**

Run: `npx vite build`
Expected: 成功，无错误

- [ ] **Step 5: Commit**

```bash
git add src/App.jsx
git commit -m "feat: add cooldown check in AuthGate and LockScreen overlay on expiry"
```

---

### Task 6: 清理 — 移除 GameScreen per-level reset

**Files:**
- Modify: `src/components/GameScreen.jsx`

- [ ] **Step 1: 移除 per-level reset 逻辑**

在 GameScreen.jsx 中找到并删除以下代码块（约第 24-33 行）：

```jsx
  const prevLevelRef = useRef(levelId)

  if (prevLevelRef.current !== levelId) {
    prevLevelRef.current = levelId
    completedRef.current = false
  }

  useEffect(() => {
    reset(configuredMinutes)
    return () => {}
  }, [levelId])
```

同时从 `useCountdown()` 解构中移除 `reset` 和 `configuredMinutes`：

```jsx
  const { isExpired } = useCountdown()
```

- [ ] **Step 2: 验证构建**

Run: `npx vite build`
Expected: 成功

- [ ] **Step 3: Commit**

```bash
git add src/components/GameScreen.jsx
git commit -m "refactor: remove per-level timer reset from GameScreen"
```

---

### Task 7: 端到端验证

- [ ] **Step 1: 启动后端**

Run: `JWT_SECRET=dev-secret node server/index.js &`

- [ ] **Step 2: 启动前端**

Run: `npx vite`

- [ ] **Step 3: 测试完整流程**

1. 登录 → 应正常进入，右侧显示倒计时
2. 闯关 → 倒计时持续运行，不会每关重置
3. 等倒计时到期（或改 timer_minutes 为 1 分钟测试）→ 应弹出全屏锁定，只有退出按钮
4. 退出 → 重新登录 → 应弹出「4小时内只能允许玩一次」冷却提示
5. 等 4 小时（或清数据库测试）→ 再次登录 → 应正常进入

- [ ] **Step 4: 清理并 Commit**

```bash
kill $(lsof -t -i:3001) 2>/dev/null
git add -A
git commit -m "feat: complete timer lockout system with 4-hour cooldown"
```
