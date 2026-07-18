# 约定

## 开发策略
- 所有开发/修复 bug 操作必须遵循 superpowers 流程
- 新功能开发：brainstorming → writing-plans → TDD → implementation → verification-before-completion
- 修复 bug：systematic-debugging → TDD → verification-before-completion
- 涉及多个并行任务时：dispatching-parallel-agents 或 subagent-driven-development
- 完成任务前必须通过 verification-before-completion 验证

## 禁止操作
- 禁止删除或修改 `server/*.db`、`server/*.db-shm`、`server/*.db-wal` 等数据库文件

## 必须执行
- 测试或调试涉及 kill 后端进程（端口 3001）后，必须提醒用户重新启动：`node server/index.js &`
- 后端启动：`node server/index.js &`
- 前端启动：`npx vite`
