# CHANGELOG — fenix-sanyamed.com（Санаторий ТАЙЦЗИ）

> 版本号 = git tag（`v<主>.<次>.<修>`）。规则见 `D:\Claw\docs\版本号规则与文件归位规范.md`。
> 本文件从此版本起建立；此前历史见 `git log`。

## [0.2.0] — 2026-12-16

### 加了

- **表单「输入即存」兜底：填了没点发送，线索不再归零**
  - 背景：线上表单只在访客**点按钮**时才打开信使，访客要在信使里再按一次「发送」才算送达。填完直接走 = 网站侧什么都没留下（12-16 01:16 一笔 Direct 流量的提交就是这样，诊所 WhatsApp 没收到，Metrika 只记到「点了按钮」）
  - **草稿自动保存**（`src/lib/leadDraft.ts`）：姓名 / 联系方式 / 邮箱 / 留言 / 项目选项输入即存到浏览器 `localStorage`，**30 天**有效，按语言分开（`fenix-lead-draft:v1:<lang>`）；过期自动清
  - **回到表单自动恢复** + 恢复提示条：`Мы восстановили вашу предыдущую запись — можно продолжить с того же места.`（我们已恢复您上次填写的内容，可以从原地继续。）+ `Очистить`（清除）按钮；提交成功后草稿清除
  - **填了联系方式就上报 Metrika**（`ContactForm.tsx` v2.1）：联系方式输入框失焦（blur）且内容像电话/邮箱时，发目标 `lead-drafted` + 会话参数 `lead.{contact, name, source_page, drafted_at}` → **不点按钮也能在 Metrika 里看到号码**
  - 改动面：`src/components/ContactForm.tsx`（+88/−2）、`src/lib/leadDraft.ts`（新增 158 行）。**`src/app/` 零改动** → title / description / canonical / sitemap 一个字没碰，title 锁（至 2027-01-05）不受影响
  - 生效页面（8 个用 `ContactForm` 的页）：`/kontakty/`、`/czeny/`、`/reviews/`、`/sanatorium-tajczi/`、`/klinika-kitajskoj-meditsiny-sanya/`、`/terapii/igloukalyvanie/`、`/blog/otzyvy-patsientov-tkm/`、`/en/kontakty/`
  - 验证：本地 `next build --webpack` exit 0；Playwright 行为测试 20/20；线上 09:14 实测 8 页全 200、均引用含本功能的 chunk（`2828-b2b1d4a6ab463aac.js`），bundle 指纹与源码一致（`lead-drafted` / `fenix-lead-draft:v1:` / `source_page` / `drafted_at`），kontakty title 与改前构建产物**逐字节相同**；`POST /api/lead` 仍 405（本功能**不依赖**它）
  - commit: `18a5ae7`

### 待办（本版带出的）

- ⚠️ Metrika 目标 `lead-drafted` **要用户在网页建**（`action` 类型、条件 exact `lead-drafted`）——API token 只读，实测 `POST /goals` 403。目标没建前，**号码本身已能通过会话参数看到**（报表 → 参数），只是漏斗里没有这一行的数字
- ⚠️ 口径取舍（用户 12-16 拍板「方案 B」）：上报的是**完整联系方式**，经 Metrika **会话参数**（`params`）而非用户参数（`userParams`——官方不建议放个人数据、值 50 字符上限、数小时延迟）。已知代价：Metrika 账号谁能看报表谁就能看到号码；**不上报**留言正文、邮箱、项目选项

## [0.1.2] — 2026-12-15

### 改了

- **10 个病种页 title 补地域词「и на Хайнане」（在海南）（双站快速起流量·阶段 1）**
  - 统一为 `Как лечат X в Китае и на Хайнане — Санаторий ТАЙЦЗИ, Санья`（在中国和海南如何治疗 X —— 太极疗养院，三亚）
  - 病种：牛皮癣 / 骨软骨病 / 椎间盘突出 / 关节病 / 失眠 / 中风后康复 / 胃病 / 前列腺炎 / 糖尿病 / 过敏
  - 「海南」0/10 → 10/10；只改 `metadata.title`，H1 / slug / 正文不动；上线后**锁 3 周（至 2027-01-05）**
  - 线上实测（12-15）：10 页全 200，title 82–94 字符。⚠️ 模板尾巴 `| Санаторий ТАЙЦЗИ` 由 `layout.tsx` 的 `template` 追加，品牌在 title 里仍重复一次（本次未处理，见待办）
  - commit: `54cb950`

### 没上线（留在本地 `main`，未随本版发布）

- kontakty 三个提交（`299d275` / `86e9144` / `bbf4f17`）：含 Phase 3 表单服务端直投 `functions/api/lead.js`
  - **前置未完成**：CF Pages production 环境变量 `RESEND_API_KEY` 实测未配置（12-15 API 核实，env vars = 0），推上去表单接口会一直 500（前端有信使兜底，不丢线索）
  - `86e9144` 里夹带 `docs/RESEND-密钥配置操作卡-20261214.md`：仓库公开，该卡写明密钥存放位置，推前需移出仓库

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
