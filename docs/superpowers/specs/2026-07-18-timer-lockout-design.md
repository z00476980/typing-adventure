# Design: 练习计时防沉迷系统

## 目标

防止儿童过度使用，保护眼睛。计时器从登录开始，全程共享，到期后锁定整个界面。4小时冷却期内禁止重新使用。

## 方案

方案 B：后端 `user_sessions` 表，服务端记录会话状态和锁定时间。

## 数据模型

### 新增 `user_sessions` 表

```sql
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

- `started_at` — 会话开始时间
- `expires_at` — 倒计时到期时间 = `started_at + timer_minutes`
- `locked_at` — 到期锁定时间，NULL 表示未锁定

## API 设计

### `POST /api/session/start` — 开始会话

从 JWT 获取 user_id，从 app_settings 读取 timer_minutes。复用未锁定的活跃会话，否则新建。

**响应：** `{ ok: true, sessionId, expiresAt }`

### `PUT /api/session/lock` — 标记锁定

前端倒计时到期时调用，写入 `locked_at = now`。

**请求：** `{ sessionId }`

**响应：** `{ ok: true }`

### `GET /api/session/status` — 登录时检查冷却期

查最近 `locked_at IS NOT NULL` 的记录：
- `now - locked_at < 4h` → `{ locked: true, remainingMinutes, message }`
- 否则 → `{ locked: false }`

## 前端流程

### 登录流程

1. 登录成功 → AuthContext 设置 user
2. AuthGate 调 `GET /api/session/status`
3. `locked: true` → 弹出全屏提示「4小时内只能允许玩一次」+ 剩余时间 + 退出按钮
4. `locked: false` → 调 `POST /api/session/start` → 进入主界面 → 启动倒计时

### 倒计时到期流程

1. CountdownContext `isExpired` 变 true
2. 调 `PUT /api/session/lock` 写入锁定
3. 全屏锁定层：「时间到了！请休息一下眼睛 🌿」+ 退出按钮
4. 禁用所有操作，只有退出可用

### 组件变化

- 新增 `LockScreen` 组件（冷却期提示 / 到期锁定共用）
- `AuthGate` 增加冷却期检查分支
- `AppContent` 包裹 LockScreen，isExpired 时显示
- 移除 GameScreen 中 per-level 的 reset 逻辑

## 修改的文件

| 文件 | 变更 |
|------|------|
| `server/db.js` | 新增 `user_sessions` 表 |
| `server/routes/session.js` | **新增** start/lock/status 三个 API |
| `server/index.js` | 注册 session 路由 |
| `src/components/LockScreen.jsx` | **新增** 锁定/冷却提示组件 |
| `src/store/CountdownContext.jsx` | 到期时调 lock API，移除 per-level reset |
| `src/store/AuthContext.jsx` | 登录时检查 session status |
| `src/App.jsx` | AuthGate 增加冷却期分支，包裹 LockScreen |
| `src/components/GameScreen.jsx` | 移除 per-level reset 逻辑 |
