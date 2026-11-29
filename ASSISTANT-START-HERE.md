# 助理上手指引（写给接手 W1 任务的 SEO 助理）

你（助理）在 `D:\sites\fenix-sanyamed` 项目里工作。这个目录是所有相关文档的家：

## 先读什么（按顺序）

| 顺序 | 文件 | 内容 |
|---|---|---|
| 1 | `.workbuddy/memory/assistant-task-2026-11-28.md` | **主任务书**：6 个任务的具体做法、验收标准、合规红线 |
| 2 | `.workbuddy/memory/关键词拓展方案-2026-11-28.md` | 关键词数据背景（Wordstat 实测词频+中文对照，任务书里每个目标词的出处） |
| 3 | 项目根目录 `AGENTS.md` | 技术约定：Next.js 16 有 breaking changes，写代码前查 `node_modules/next/dist/docs/` |

**读到任务书第 2、5 任务时注意**：页面真实 slug 是 `sanatoriy-khaynanya`（一个 n），目录 `src/app/sanatoriy-khaynanya/`——任务书已修正，若看到旧版本写 `khaynannya` 是笔误。

## 部署方式（任务 6）

本地改动（含站长 2026-11-28 已完成的 AI 指纹清理：`layout.tsx` + `robots.txt`）与 W1 新改动一起：

```bash
cd D:\sites\fenix-sanyamed
git add -A
git commit -m "seo: W1 geographic keywords + fingerprint cleanup"
git push origin main
```

推送后 Cloudflare Pages 自动构建（约 5-10 分钟）。部署后验收清单在主任务书"任务 6"一节。

## 别做的事

- 不要回滚 `layout.tsx` / `robots.txt` 里已删的 meta（ai-content-declaration、content-signal、llms-txt link、LLMs-TxT 指令）——站长有意删除
- 不要把 `.workbuddy/` 目录提交进 git（已在 .gitignore）
- 数据看板 `D:\Claw\tools\seo_dashboard.html` 只读，改动归站长侧自动化管

## 有问题怎么办

- Next.js API 不确定 → 查 `node_modules/next/dist/docs/`
- 关键词优先级疑问 → 主任务书与关键词方案冲突时，以任务书为准（更新）
- 数据对比基线 → `D:\Claw\tools\seo_data\metrics-2026-11-28.json`（最新一期）
