# 简体中文与英文切换实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 Auto Ontology 前端完整提供简体中文和英文界面切换，默认简体中文并持久化用户选择，同时保持用户及模型生成的业务内容原样。

**Architecture:** 使用 `next-intl` 为 Next.js App Router 的服务端和客户端组件提供统一的翻译 API，使用无语言前缀的 Cookie 驱动语言选择。按产品功能域维护英文和简体中文 message JSON；根布局负责服务端读取当前 locale 与 Provider，登录页和用户菜单共享语言切换控件。

**Tech Stack:** Next.js 16.4.6 App Router、React 19、TypeScript strict、`next-intl`、Vitest、Prettier、ESLint。

## Global Constraints

- 支持语言为简体中文（`zh-CN`）和英文（`en`）；首次无偏好时默认 `zh-CN`。
- 用户选择持久化于服务端可读取的 Cookie，刷新、跨路由及重新登录后保留。
- 不改变现有 URL 结构、认证流程、API 或 OAuth 回调。
- 仅翻译产品自带的 UI 文案；用户输入、用户自建内容、数据库对象名、SQL、API 业务数据和 LLM 输出保持原样。
- `html lang` 与当前界面语言一致；服务端与客户端首屏 locale 一致，避免 hydration mismatch。
- 不覆盖或提交工作区已有的 Dockerfile、frontend/Dockerfile、frontend/prisma/migrate.sh 修改。
- 不向 GitHub 默认分支直接提交；交付通过独立 `aoyou/` 功能分支。

---

### Task 1: 接入国际化框架与 locale 服务端配置

**Files:**
- Modify: `frontend/package.json`
- Modify: `frontend/pnpm-lock.yaml`
- Modify: `frontend/next.config.ts`
- Create: `frontend/i18n/config.ts`
- Create: `frontend/i18n/request.ts`
- Modify: `frontend/app/layout.tsx`
- Test: `frontend/i18n/config.test.ts`

**Interfaces:**
- `i18n/config.ts` 导出 `SUPPORTED_LOCALES`（`['en', 'zh-CN'] as const`）、`Locale` 类型、`DEFAULT_LOCALE`（`'zh-CN'`）和 `isLocale(value: string): value is Locale`。
- `i18n/request.ts` 按 `NEXT_LOCALE` Cookie 取 locale，无有效 cookie 时返回 `DEFAULT_LOCALE`，并加载该 locale 的全部 message namespaces。

- [ ] **Step 1: 写 locale 解析测试**，覆盖 `en`、`zh-CN`、未知 locale 及空值，验证无偏好回退到 `zh-CN`。
- [ ] **Step 2: 运行 `cd frontend && pnpm exec vitest run i18n/config.test.ts`**，确认测试因模块尚不存在而失败。
- [ ] **Step 3: 添加 `next-intl` 依赖并实现 `i18n/config.ts`、`i18n/request.ts`；在 `next.config.ts` 接入官方 Next 插件，在根布局读取 server locale、设置 `<html lang>` 并安装 `NextIntlClientProvider`。** 保持现有 QueryProvider、TooltipProvider、认证判断、HydrationBoundary 和 AppTopBar/NavRail 结构不变。
- [ ] **Step 4: 重跑 locale 测试并运行 `cd frontend && pnpm exec tsc --noEmit`**；两项均通过。

### Task 2: 建立双语词条及完整性检查

**Files:**
- Create: `frontend/messages/en.json`
- Create: `frontend/messages/zh-CN.json`
- Create: `frontend/scripts/check-message-parity.ts`
- Modify: `frontend/package.json`
- Test: `frontend/i18n/messages.test.ts`

**Interfaces:**
- 两个 message 文件具有相同的 namespace 和递归 key 结构；按 `common`、`auth`、`navigation`、`search`、`data`、`exploration`、`semantic`、`chat`、`analysis`、`settings`、`oauth` 分区。
- `pnpm check:i18n` 运行 `scripts/check-message-parity.ts`，key 集合不一致或叶子值不是字符串时返回非零并指出 locale/key。

- [ ] **Step 1: 编写词条结构测试**，验证英文和中文 key 路径集合一致、叶子值有效，并验证一个故意缺少 key 的对象会触发差异报告。
- [ ] **Step 2: 执行目标 Vitest 测试并确认缺失资源时失败。**
- [ ] **Step 3: 创建双语 namespace 骨架、完整性脚本及 `check:i18n` package script；每个 namespace 先放置通用词条并确保译文自然、语义对应。**
- [ ] **Step 4: 执行 `cd frontend && pnpm exec vitest run i18n/messages.test.ts && pnpm check:i18n`**，确认双语结构通过。

### Task 3: Cookie 持久化与全局语言切换入口

**Files:**
- Create: `frontend/app/actions/locale.ts`
- Create: `frontend/common/LanguageSwitcher.tsx`
- Modify: `frontend/common/UserMenu.tsx`
- Modify: `frontend/app/login/page.tsx`
- Modify: `frontend/app/layout.tsx`
- Test: `frontend/i18n/locale-action.test.ts`

**Interfaces:**
- Server Action `setLocale(locale: Locale): Promise<void>` 校验输入，只写 `NEXT_LOCALE` Cookie（path `/`、sameSite `lax`、httpOnly、secure 遵从 production、合理 maxAge），不接受任意 cookie key/value。
- `LanguageSwitcher` 通过 `useTranslations('common')` 显示“简体中文”和“English”，调用 `setLocale` 后刷新当前路由，保留现有 path 与 query。
- 不修改 `proxy.ts`；locale 由 next-intl request config 直接读取 Cookie，保持现有认证代理门禁原样。

- [ ] **Step 1: 编写 Server Action 的输入校验测试**，验证支持 locale 可被接受，未支持的字符串不会写 Cookie。
- [ ] **Step 2: 运行测试并确认 locale action 尚不存在时失败。**
- [ ] **Step 3: 实现 Server Action、共享切换器，并在登录表单/SSO 状态外层及已登录用户菜单加入切换入口；确保登录后调用 refresh 会沿用原地址与 query。**
- [ ] **Step 4: 执行 locale/action 测试、`pnpm exec tsc --noEmit`，并手工验证切换后 Cookie、生效 locale、刷新和路由跳转。**

### Task 4: 登录流程、全局导航与公共组件本地化

**Files:**
- Modify: `frontend/messages/en.json`
- Modify: `frontend/messages/zh-CN.json`
- Modify: `frontend/common/AppTopBar.tsx`
- Modify: `frontend/common/NavRail.tsx`
- Modify: `frontend/common/UserMenu.tsx`
- Modify: `frontend/common/GlobalSearch.tsx`
- Modify: `frontend/common/GlobalSearchResults.tsx`
- Modify: `frontend/common/GlobalSearchTabs.tsx`
- Modify: `frontend/common/Toast.tsx`
- Modify: `frontend/common/EmptyState/EmptyState.tsx`
- Modify: `frontend/common/EmptyState/NoResults.tsx`
- Modify: `frontend/app/login/page.tsx`
- Modify: `frontend/app/invite/**/page.tsx`
- Modify: `frontend/app/oauth/**/page.tsx`

**Interfaces:**
- 所有产品自带可见文字通过对应 namespace 的 `useTranslations` / `getTranslations` 读取。
- 用户名、邮箱、邀请人输入、用户生成的名称及服务端未知错误文本保留原文；产品提供的错误标题/说明使用翻译。

- [ ] **Step 1: 为 locale message 增加登录、导航、搜索、通用控件和认证 namespace 的中英文对照 key。**
- [ ] **Step 2: 按 namespace 迁移列出的登录、邀请、OAuth、导航、顶部栏、搜索及通用组件硬编码 UI 文案；保留 query/业务值插值的原始内容。**
- [ ] **Step 3: 运行 `pnpm check:i18n`、`pnpm exec tsc --noEmit` 和 `pnpm exec vitest run`，修复任何 key 不一致、类型或测试失败。**
- [ ] **Step 4: 用浏览器分别验证 `/login` 的默认中文、切换英文、SSO/密码登录显示、认证后 NavRail 和用户菜单显示正确语言。**

### Task 5: 数据、探索、发现与语义建模界面本地化

**Files:**
- Modify: `frontend/messages/en.json`
- Modify: `frontend/messages/zh-CN.json`
- Modify: `frontend/components/dataPage/**/*.tsx`
- Modify: `frontend/components/discoveryPage/**/*.tsx`
- Modify: `frontend/components/explorationPage/**/*.tsx`
- Modify: `frontend/components/termsPage/**/*.tsx`
- Modify: `frontend/common/Connection*.tsx`
- Modify: `frontend/common/Certification*.tsx`
- Modify: `frontend/common/Tag*.tsx`
- Modify: `frontend/common/OwnersSelect.tsx`
- Modify: `frontend/common/MembersSelect.tsx`
- Modify: `frontend/common/DataTreeSelect/**/*.tsx`

**Interfaces:**
- `data`、`exploration`、`semantic` namespace 为此任务提供双语界面文案；动态 table/schema/term/tag/owner 等名称不作为 message key、不经翻译器处理。

- [ ] **Step 1: 将数据目录、连接状态、筛选、发现/搜索、探索图谱、术语列表/编辑、关系、标签、认证状态及通用选取器涉及的 UI 字串分域加入中英文 messages。**
- [ ] **Step 2: 为每个可见空状态、加载状态、表单校验、按钮、工具提示、dialog 标题/说明和 `aria-label` 提供 message key。**
- [ ] **Step 3: 替换所列组件中的产品 UI 硬编码文案；不要翻译数据库标识符、术语名称、用户内容或 API 返回的业务文本。**
- [ ] **Step 4: 执行词条检查、TypeScript、全套 Vitest 和 `pnpm lint`；浏览器检查 Data、Discovery、Exploration、Terms 页面两种语言。**

### Task 6: 聊天、分析、图表及格式化本地化

**Files:**
- Modify: `frontend/messages/en.json`
- Modify: `frontend/messages/zh-CN.json`
- Modify: `frontend/components/chatPage/**/*.tsx`
- Modify: `frontend/components/analysisPage/**/*.tsx`
- Modify: `frontend/components/analyticsPage/**/*.tsx`
- Modify: `frontend/components/ResultChart/**/*.tsx`
- Modify: `frontend/common/date.ts`
- Modify: `frontend/common/ProgressBar/**/*.tsx`
- Test: `frontend/common/date.test.ts`

**Interfaces:**
- `chat` 与 `analysis` namespace 提供产品自带的 UI 短语；assistant/user message body、SQL、数据行、图表轴业务标签保留来源原文。
- 产品日期 formatter 根据当前 locale 使用 `Intl.DateTimeFormat` / `Intl.NumberFormat`，时区和既有日期值语义保持不变。

- [ ] **Step 1: 为产品日期 formatter 写测试，覆盖英文/月日显示、简体中文年月日显示、无效值行为及既有时区约定。**
- [ ] **Step 2: 执行目标测试并确认当前硬编码 formatter 不符合 locale 测试。**
- [ ] **Step 3: 增加 chat、analysis、analytics、chart UI 的双语 key；迁移加载/空状态、会话操作、输入按钮、停止生成、下载、筛选、错误提示及无障碍标签。**
- [ ] **Step 4: 让产品日期、数字、图表工具栏/导出控件和图表空状态使用当前 locale；仅本地化产品 chrome，不改 SQL、LLM 输出和数据列值。**
- [ ] **Step 5: 执行 formatter 测试、词条检查、全套 Vitest、lint；浏览器验证 Chat/Analysis 两种语言。**

### Task 7: 设置页面、表单反馈与覆盖审计

**Files:**
- Modify: `frontend/messages/en.json`
- Modify: `frontend/messages/zh-CN.json`
- Modify: `frontend/app/settings/**/*.tsx`
- Modify: `frontend/components/settings/**/*.tsx`
- Modify: `frontend/common/modal/**/*.tsx`
- Modify: `frontend/common/Input/**/*.tsx`
- Modify: `frontend/common/Button/**/*.tsx`
- Modify: `frontend/common/Popover*.tsx`
- Modify: `frontend/common/SortMenu.tsx`
- Modify: `frontend/common/FilterMenu.tsx`
- Modify: `frontend/common/DatePicker.tsx`

- [ ] **Step 1: 按设置区域梳理并录入 connections、users、groups、SSO、themes、tags、rules、management、semantic input、import/export、file management 和 zones 的所有产品 UI 文案。**
- [ ] **Step 2: 迁移设置导航、表单、确认/创建/编辑对话框、按钮、成功/失败提示、空状态、权限说明及可访问性文本；数据库连接字符串、用户输入、SSO 配置值保持原样。**
- [ ] **Step 3: 用 `rg -n '>[[:space:]]*[A-Z][A-Za-z ]{2,}[[:space:]]*<' frontend/app frontend/common frontend/components --glob '*.tsx'` 和 `rg -n '(aria-label|placeholder|title)="[A-Z]' ...` 审计剩余英文 UI 命中；逐项确认是产品 UI 并迁移，或明确属于品牌、代码、数据内容并保留。**
- [ ] **Step 4: 执行 `pnpm check:i18n`、`pnpm exec tsc --noEmit`、`pnpm lint`、`pnpm exec vitest run`；浏览器检查关键设置页两种语言及提交表单反馈。**

### Task 8: 容器构建、部署验证与交付检查

**Files:**
- Verify: `frontend/Dockerfile`
- Verify: `docker-compose.yml`
- Verify: `frontend/messages/en.json`
- Verify: `frontend/messages/zh-CN.json`
- Verify: `docs/superpowers/specs/2026-12-14-simplified-chinese-i18n-design.md`

- [ ] **Step 1: 执行 `cd frontend && pnpm format:check && pnpm check:i18n && pnpm lint && pnpm exec vitest run && pnpm build`，确认所有检查通过。**
- [ ] **Step 2: 从功能 worktree 执行 `docker build --build-arg PYTHON_API_URL=http://auto-ontology:3001 -t auto-ontology-frontend:latest -f frontend/Dockerfile frontend`，随后回到现有部署目录执行 `docker compose up -d --no-deps --wait --wait-timeout 180 auto-ontology-frontend`；只替换前端容器，不运行 `down -v`，不重启 Docker Desktop，不改动数据库卷。**
- [ ] **Step 3: 验证 `http://localhost:3000`、登录页语言切换、Cookie 持久化、`html lang`、OAuth discovery 返回 200、双语的登录后页面；记录实际结果。**
- [ ] **Step 4: 确认 `git diff --name-only` 中不含三项既有 Docker 换行修复；只暂存本功能文件。创建带签名标识的本地提交，并在推送前检查目标仓库 `aoyousky/auto-ontology` 的默认分支是否包含当前基线、是否可创建/推送功能分支。**
- [ ] **Step 5: 将功能分支推送到用户指定仓库；若无 GitHub 写权限、提交者身份或需要先同步的分支差异，则停止并报告精确阻碍，不覆盖远端历史。**

---

## 完成核对

- 新会话默认简体中文，登录、邀请、OAuth 和登录后全站界面一致。
- 英文切换即时生效并跨刷新、页面导航和重新登录保留。
- 所有产品 UI message namespace 两种语言 key 完整；自动脚本通过。
- 用户/数据库/LLM 动态内容保持原文。
- 格式化、lint、TypeScript、Vitest、生产构建均通过。
- Docker 前端容器健康、UI 与 OAuth discovery 可访问，Postgres 数据卷保留。
- 仅国际化文件进入提交；用户此前的 Docker 换行修复仍在工作区。
