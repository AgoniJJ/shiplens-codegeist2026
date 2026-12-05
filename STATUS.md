# ShipLens STATUS

## 重要更正
Codegeist 2026 实际是 **Atlassian Forge 黑客松**（不是 Cloudflare Workers）。
母任务假设有误，本项目按真实赛题执行。

## 选题理由
- 赛题主题 "Build with context"：用 Teamwork Graph 让团队拥有共享上下文。
- 真实痛点：Jira 新 issue 分诊靠人肉，stale/状态翻转的 issue 无系统预警。
- demo 可完整跑通：jira:projectPage 面板 + Rovo agent，逻辑全部本地可测。
- 命中类目：Apps for Software Teams；bonus：Rovo/Assignable Agents + Teamwork Graph。

## 评审标准（各 20%）
Technological Implementation / Design / Potential Impact / Innovation / Presentation（5分钟视频）。

## 进度
- [x] 比赛详情抓取（curl + /tmp/dp.jar）
- [x] 选题定稿：ShipLens（context digest + triage copilot）
- [x] Forge 项目脚手架：manifest.yml / resolvers / @forge/react 前端 / vitest
- [x] 本地 vitest 单测通过（5/5，vitest 2.1.9 / Node 22）
- [x] GitHub repo: https://github.com/AgoniJJ/shiplens-codegeist2026 （已推送 main）
- [ ] 部署到 Jira 云站做真实 demo
- [ ] 5 分钟 demo 视频
- [ ] Devpost 提交（留待项目成型后）

## 待办
- Forge CLI 部署需要 Atlassian 账号登录（forge register）。
- 如限流可扩展：MCP bonus（expose MCP server）、Marketplace listing。
