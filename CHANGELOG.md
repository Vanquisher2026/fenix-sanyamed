# CHANGELOG — fenix-sanyamed.com（Санаторий ТАЙЦЗИ）

> 版本号 = git tag（`v<主>.<次>.<修>`）。规则见 `D:\Claw\docs\版本号规则与文件归位规范.md`。
> 本文件从此版本起建立；此前历史见 `git log`。

## [0.1.1] — 2026-12-11

### 修了

- **Telegram 链接修正（丢线索的洞）**：`t.me/8613158954278` → `t.me/+8613158954278`
  - 原因：Telegram 把不带 `+` 的路径当用户名解析，302 甩到 telegram.org 首页；带 `+` 才按手机号找人
  - 实测（12-11）：`t.me/+8613158954278` → 200，页面「Chat with +86 131 5895 4278 / Open Chat」
  - 波及面：联系页 Telegram 大按钮、表单「Отправить в Telegram」按钮、全站页脚、`geo.json` / `geo.en.json`（给 AI 搜索读的机构联系方式）
  - 改动点 3 处：`src/data/contacts.ts`（单一来源）、`public/geo.json`、`public/geo.en.json`
  - commit: 见本版本 tag

### 背景

- 12-11 03:42 Metrika 记到 `/kontakty/` 一次「表单提交 + 留了联系方式」（Russia / PC），诊所 WhatsApp 未收到。表单本身不落服务器，只拼好消息后打开通讯软件，由访客再按一次发送；Telegram 这条路当时是断的。
