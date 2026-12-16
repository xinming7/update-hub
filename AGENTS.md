# update-hub

自托管更新汇总服务（Cloudflare Workers + D1 + Hono）。实现与约束以 `src/`、`wrangler.toml`、`package.json`、测试和 CI 为准，不要把可推导的配置、行号或用例数量复制到这里。

## 提交前

- 运行 `npm run check`（typecheck + unit + invariants）；涉及路由、DB 或配置时，再按 `README.md` 启动本地服务并运行 `npm run test:smoke`。
- 每次改完代码，在 commit/push 前先告诉用户 `README.md` 是否更新、具体行和内容，等用户确认后再提交；若 `AGENTS.md` 的环境事实受影响也一并更新。

## 仓库外约束

- `POST /api/projects/:name/updates` 被 apple-update-checker（`ios-update-check`）与 github-repo-watcher（`github-repo-watcher`）调用；不要无故破坏字段、状态码或去重响应。
- 若 apple-update-checker 的 `daily-digest.yml` 也推送同一 Telegram 汇总，本仓库的 Telegram digest 与它二选一。
- 线上部署为手动 `npm run deploy`；线上 `database_id` 已写入 `wrangler.toml`，换环境时替换。

## GitHub 交付（强制）

- 非 trivial 改动：先查/建 Issue，从 Issue 建 `<type>/<issue-number>-<short-slug>` 分支，首次有效提交后立即创建关联该 Issue 的 Draft PR（正文按 `.github/pull_request_template.md`）。
- 禁止直接 push `main`；未经用户明确同意不得合并 PR。
- 完成前运行相关测试、自查完整 diff、更新 PR 描述/评论记录关键决策与结果，并处理所有 review comments。
- 新行为测试必须验证真实行为；breaking change 必须明确标注。
