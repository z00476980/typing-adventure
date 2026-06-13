# 约定

## 禁止操作
- 禁止删除或修改 `server/*.db`、`server/*.db-shm`、`server/*.db-wal` 等数据库文件

## 必须执行
- 测试或调试涉及 kill 后端进程（端口 3001）后，必须提醒用户重新启动：`node server/index.js &`
- 后端启动：`node server/index.js &`
- 前端启动：`npx vite`
