# Typing Adventure — Railway 部署设计文档

## 1. 架构

### 现状
- 前端: React + Vite dev server (端口 5173)
- 后端: Express API (端口 3001)
- 数据库: SQLite (better-sqlite3, 文件存储)
- 部署: 本地开发

### 上线目标架构
```
[用户浏览器] → HTTPS → [Railway 域名] → [Express 单服务]
                                          ├── /api/*    → API 路由
                                          └── /*         → 前端静态文件 (dist/)
```

Express 在生产模式下同时服务 API 和前端静态文件，Railway 自动分配 HTTPS 域名。

---

## 2. 安全加固 (6项)

### 2.1 CORS 限制
- 开发环境: 允许所有来源 (已配置)
- 生产环境: 限制为 Railway 分配的域名

### 2.2 Helmet 安全头
添加 `helmet` 中间件，自动设置:
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- Strict-Transport-Security (max-age=31536000)
- 等等

### 2.3 请求限流 (Rate Limiting)
- `/api/auth/login`: 每 IP 每分钟最多 20 次
- `/api/auth/register`: 每 IP 每分钟最多 5 次
- 全局: 每 IP 每分钟最多 100 次

### 2.4 请求体大小限制
- `express.json({ limit: '1mb' })`

### 2.5 JWT_SECRET 强制环境变量
- 启动时检查 `process.env.JWT_SECRET` 是否设置
- 未设置则 `console.error` + `process.exit(1)`
- 无硬编码降级

### 2.6 请求日志
- 使用 `morgan` 记录所有 API 请求 (method, path, status, time)

---

## 3. 数据持久化

### 3.1 SQLite + Railway Volumes
- Railway 容器临时文件系统重启后数据丢失
- 使用 Railway Volumes 挂载 `/data` 目录
- SQLite 数据库文件: `process.env.DATABASE_PATH || '/data/typing-adventure.db'`
- Volume 持久化，容器重启、更新部署均不丢失数据

### 3.2 数据库备份
- 通过 Railway Dashboard SFTP 功能下载数据库文件
- 建议每周手动备份一次

---

## 4. 审计日志

### 4.1 请求日志
- `morgan` 输出到 stdout，Railway 自动收集

### 4.2 审计表 (audit_log)
```sql
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  action TEXT NOT NULL,
  detail TEXT,
  ip TEXT,
  created_at TEXT NOT NULL
);
```

记录关键事件:
- 登录成功/失败
- 注册
- 密码修改
- 进度更新 (仅记录异常情况)

---

## 5. 运营

### 5.1 Health Check
- `GET /api/health` 返回 `{ ok: true, uptime: <seconds> }`
- Railway 自动检测服务健康状态

### 5.2 部署流程
1. 代码修改 → git push → Railway 自动拉取重新部署
2. 数据不丢失 (Volume 独立于容器)
3. 零停机滚动更新

### 5.3 环境变量 (Railway Dashboard)
| 变量名 | 必填 | 说明 |
|--------|------|------|
| `JWT_SECRET` | 是 | JWT 签名密钥 (随机生成) |
| `DATABASE_PATH` | 否 | SQLite 路径, 默认 `/data/typing-adventure.db` |
| `NODE_ENV` | 否 | `production` (Railway 自动设置) |
| `PORT` | 否 | Railway 自动分配 |

### 5.4 监控
- Railway Dashboard: CPU、内存、日志面板
- 班级规模 (<50 用户): 完全够用，无需额外监控

---

## 6. 需要修改的文件

| 文件 | 修改内容 |
|------|---------|
| `server/index.js` | 添加 helmet, morgan, rate-limit, cors 限制, body limit, 静态文件服务, health check |
| `server/middleware/auth.js` | 强制 JWT_SECRET 环境变量 |
| `server/routes/auth.js` | 添加审计日志记录 |
| `server/db.js` | 添加 audit_log 表, 数据库路径可配置 |
| `package.json` | 添加 start/deploy 脚本 |
| `railway.json` | Railway 项目配置 |
| `.gitignore` | 确认 dist/ 已忽略 |
