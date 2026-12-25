> 本文保留迁移前的金融项目设计记录。部署、同步与安全约定以 [Learning Atlas 设计](../../../docs/LEARNING_ATLAS_DESIGN.md) 为准。已停用浏览器令牌写回，公开站不再提供 AI 输入或导入工作台。

# MacroPulse — 项目整体设计与未来演进蓝图（Master Blueprint）

> **文档定位**：本文档是 `MacroPulse` 的总设计说明书与**跨 Session 交接上下文**。后续开启新对话进行任意阶段优化时，直接让 AI 先阅读本文档即可无缝衔接。
>
> **最后更新**：2026-12-25  
> **项目路径**：`learning-atlas/apps/macro-pulse`

---

## 一、项目愿景与设计原则

**MacroPulse（政经与商业知识蒸馏台）** 是一个面向前端开发者的个人长期认知成长工具，将「每日多视角政经新闻拆解」与「周末龙头公司财报解剖」合二为一。

### 5 条不可动摇的核心原则
1. **双节奏防信息过载**：
   * **每日 5 分钟**：只精读 **1 条** 跨国/跨行业头号政经大事（客观事实 + 西方/中文/市场三视角对照 + 提炼新概念 + 龙头传导联动）。
   * **周末 20 分钟**：只精读 **1 家** 观察池龙头公司的财报或商业专题（KPI + 季度趋势图 + 营收流向桑基图 + 护城河与风险 + 财务小课堂）。
2. **极度聚焦的「13 家龙头观察池」**：按商业模式原型挑选全球/行业第一梯队龙头，`13 家 × 4 次季报 = 52 份/年`，精准对应一年 52 周。
3. **0-Token 漏斗前置**：永远先用 Python 规则脚本完成多源采集、去重与关键词加权初筛（新闻 500 条 → Top 5；财报先取结构化财务表），绝不把海量原始网页或 200 页 PDF 硬塞给大模型。
4. **概念掌握度反馈闭环**：所有学到的金融/宏观/地缘/财务概念沉淀进 `data/concepts.json`（掌握度 `0~3`）。标记为 `>= 2`（已掌握/融会贯通）的词条，在生成后续 Prompt 时**自动加入排除清单**，AI 不再重复科普。
5. **双模式完全兼容**：同一套 JSON Schema 同时兼容「云端/CLI 全自动 API 蒸馏」与「手动复制 Prompt 喂给 Gemini Pro / GPT Plus 网页端再贴回 JSON 导入」。

---

## 二、当前基线状态（Phase 1 已完成）

### 1. 技术栈与视觉规范
* **前端驾驶舱 (`web/`)**：Vite 6 + React 19 + TypeScript + Tailwind CSS v4 + ECharts 5 + Lucide React。
* **视觉风格**：**白 + 蓝科技风**（纯白卡片、冰蓝微网格底纹、科技蓝 `#2563eb` / 天青 `#0284c7` 渐变高亮，锁定 `color-scheme: light` 保证办公室白天高可读性；原生 `<dialog closedby="any">` 模态弹窗 + Safari 降级支持）。
* **数据流水线 (`pipeline/`)**：Python 3.11 + `feedparser` + `requests`（极简零重依赖）。
* **数据存储 (`data/` & `config/`)**：Git-as-a-Database 纯 JSON 文件；本地 `pnpm dev` 时通过 `web/vite.config.ts` 内置 Dev API 中间件直接写回磁盘；生产静态部署自动降级为 `localStorage` + 一键导出 JSON。

### 2. 目录结构与文件职责
```text
learning-atlas/apps/macro-pulse/
├── README.md                              # 快速上手与文档入口
├── config/
│   └── watchlist.json                     # 13 家行业龙头观察池 + 宏观关键词表（全局单一数据源）
├── data/
│   ├── concepts.json                      # 个人政经商概念词典（含掌握度 0~3 与关联事件）
│   ├── daily/2026-12-21.json              # 每日 5 分钟简报数据（按 YYYY-MM-DD.json 命名）
│   ├── weekly/2026-W51-NVDA.json          # 周末 20 分钟财报数据（按 YYYY-Www-TICKER.json 命名）
│   └── raw/                               # 0-Token 脚本生成的每日 Top 5 候选与 Prompt 素材包
├── pipeline/
│   ├── requirements.txt                   # Python 依赖清单
│   ├── fetch_daily_candidates.py          # 0-Token 多源 RSS 抓取 + 去重 + 加权初筛 + 自动拼装 Prompt
│   ├── generate_brief_ai.py               # 可选自动蒸馏脚本（调用 Gemini API 生成标准 JSON 并合并概念）
│   └── import_json.py                     # CLI 校验导入工具（自动同步 concepts.json）
├── .github/workflows/
│   └── daily-pipeline.yml                 # 周一至周五北京时间 08:00 自动跑初筛（配置 Key 后自动蒸馏并 commit）
├── docs/
│   ├── PROJECT_BLUEPRINT.md               # 【本文档】总设计说明、云端方案与跨 Session 演进蓝图
│   ├── ARCHITECTURE.md                    # 架构细节与 Google AI Pro / Labs 权益分工
│   ├── DATA_SCHEMA.md                     # 三大 JSON Schema 规范
│   ├── PROMPT_TEMPLATES.md                # Daily & Weekly Prompt 设计原则
│   └── ROADMAP.md                         # 里程碑清单
└── web/src/
    ├── App.tsx                            # 顶栏导航（5 大模块）+ 状态管理 + Toast + 弹窗调度
    ├── types/schema.ts                    # 严格 TS Schema 定义
    ├── lib/storage.ts                     # 静态 JSON 加载 + localStorage 合并 + Dev 磁盘直写
    ├── lib/promptBuilder.ts               # 动态生成 Daily / Weekly Prompt（自动注入已掌握排除列表）
    └── components/
        ├── DailyBriefView.tsx             # 每日 5 分钟多视角简报 + 概念掌握度打标 + 龙头联动
        ├── WeeklyDeepDiveView.tsx         # 周末财报 KPI + ECharts 季度趋势图 + 营收桑基图
        ├── WatchlistView.tsx              # 13 家龙头观察池 + 一键生成单公司财报 Prompt
        ├── ConceptDictionary.tsx          # 概念词典搜索/筛选 + 个人笔记 + 反向跳转原事件
        ├── UserGuideView.tsx              # 精简版页面内使用手册（3 步闭环 + 4 模块速览）
        └── PromptImportDialog.tsx         # 原生 <dialog> 双模式工作台（复制 Prompt / 校验导入 JSON）
```

### 3. 当前 13 家行业龙头观察池（`config/watchlist.json`）
| # | 代码 | 公司 | 市场 / 数据源 | 商业模式原型 |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `NVDA` | NVIDIA（英伟达） | US / yfinance + SEC | AI 算力卖铲子霸权 · CUDA 生态锁定 |
| 2 | `TSM` | 台积电（TSMC） | US / yfinance + SEC | 先进晶圆代工重资产壁垒 · CapEx 周期 |
| 3 | `MSFT` | Microsoft（微软） | US / yfinance + SEC | 企业级 SaaS 订阅复利 · 云底座 |
| 4 | `GOOGL` | Alphabet（谷歌） | US / yfinance + SEC | 数字广告双边注意力垄断 · AI 入口 |
| 5 | `AAPL` | Apple（苹果） | US / yfinance + SEC | 高端硬件入口 · 服务高毛利 + 回购 |
| 6 | `0700.HK` | 腾讯控股 | HK / yfinance | 超级 App 流量底座 · 游戏递延收入 |
| 7 | `AMZN` | Amazon（亚马逊） | US / yfinance + SEC | 电商履约飞轮 · AWS 与广告双利润引擎 |
| 8 | `COST` | Costco（开市客） | US / yfinance + SEC | 极致低毛利高周转 · 会员费盈利模型 |
| 9 | `002594.SZ` | 比亚迪（BYD） | CN / yfinance | 全产业链垂直整合 · 规模降本与出海 |
| 10 | `0992.HK` | 联想集团（Lenovo） | HK / yfinance | 全球供应链调度 · PC 霸主向 AI 服务器转型 |
| 11 | `XOM` | 埃克森美孚（ExxonMobil） | US / yfinance + SEC | 全球能源与大宗商品周期 · 上游资源与分红纪律 |
| 12 | `LLY` | 礼来（Eli Lilly） | US / yfinance + SEC | 全球创新药 · 高研发壁垒与 GLP-1 专利周期 |
| 13 | `V` | Visa | US / yfinance + SEC | 全球支付清算收费站 · 50%+ 净利率 |

---

## 三、云端部署架构评估（GitHub + GitHub Pages + Gemini 会员）

### 结论：完全可行，且近乎 0 成本

```text
GitHub Actions (周一至周五 08:00 UTC+8)
  ├── 1. python pipeline/fetch_daily_candidates.py  (0-Token 抓取与初筛)
  ├── 2. python pipeline/generate_brief_ai.py       (调用 Gemini API 自动蒸馏 JSON)
  ├── 3. git commit & push data/
  └── 4. 自动触发 deploy-pages.yml -> 构建 web/dist -> 发布到 https://<user>.github.io/<repo>/
```

### 3 个必须提前规划好的关键点
1. **Gemini 网页会员 vs API 额度（防踩坑）**：
   * **禁止**在 GitHub Actions 里用 Cookie 模拟 Gemini / ChatGPT 网页端登录（极易失效且有封号风险）。
   * **正确方案**：使用 [Google AI Studio](https://aistudio.google.com/) 免费档 API Key，或领取 **Google AI Pro 附带的每月 \$10 Google Cloud / Developer 额度**（走 Gemini 2.5 Flash 每天只蒸馏 1 条简报，月耗通常 < \$0.5，远低于赠送额度）。
   * 周末长篇财报或深度专题仍可继续使用 **Gemini Pro 网页端 + NotebookLM Plus（音频播客）+ ChatGPT Plus Deep Research**，输出 JSON 后一键导入。
2. **GitHub Pages 仓库可见性取舍**：
   * GitHub Free 账号下，GitHub Pages 仅支持 **Public 仓库**。本项目数据均为公开新闻、公开财报与通用概念笔记，API Key 存放在 GitHub Secrets 中不会泄露，公开部署安全可行。
   * 如未来希望仓库保持 Private（比如开始记录私密投资复盘笔记），可零改造成本切换至 **Cloudflare Pages 或 Vercel**（均免费支持私有 GitHub 仓库 + 免费域名）。
3. **静态站点的“云端多端写回”解法（Phase 2.5）**：
   * GitHub Pages 为纯静态站，默认在网页点「已掌握」或「导入 JSON」仅存当前设备浏览器 `localStorage`。
   * **零后端升级方案**：在前端设置弹窗增加一个可选的 `GitHub Fine-grained PAT`（仅授予当前仓库 `Contents: Read & Write` 权限，且**仅保存在你自己的浏览器本地**）。配置后，你在手机/办公室网页点「已掌握」或「导入 JSON」，前端直接调用 GitHub Contents REST API 自动提交 commit 到 `data/` 目录，触发自动重部署，实现全设备无缝同步。

---

## 四、未来分阶段规划（后续新 Session 拆解清单）

每个任务均设计为**可在单个独立 Session 内完成并验证**的颗粒度：

### Phase 2：GitHub 云端全自动上线（优先级：最高）
- [x] **Task 2.1 · GitHub Pages 静态构建适配与上线配置**
  - 仓库地址：`https://github.com/SamWon/learning-atlas`
  - 线上访问域名：`https://samwon.github.io/learning-atlas/macro-pulse/`
  - 已在 `web/vite.config.ts` 增加 `base: process.env.VITE_BASE_PATH || '/'`（支持 GitHub Pages 子路径）。
  - 已新增 `.github/workflows/deploy-pages.yml`（监听 `main` 推送及 `MacroPulse Daily Pipeline` 完成后通过 `workflow_run` 自动串联部署，避免 `GITHUB_TOKEN` 自动 commit 不触发 `push` 事件的限制）。
  - 已在仓库设置配置：`Settings -> Pages -> Source = GitHub Actions`、`Settings -> Secrets and variables -> Actions -> GEMINI_API_KEY`。
- [x] **Task 2.2 · 多厂商（OpenAI / Gemini）免代码热切换与每日自动蒸馏**
  - 已重构 `pipeline/generate_brief_ai.py` 与 `.github/workflows/daily-pipeline.yml`，实现 **Key、厂商、模型名称、Base URL 全部可配置**，后续切换模型或厂商无需改代码、无需重新 push：
    - **Secrets（`Settings -> Secrets and variables -> Actions -> Secrets`）**：`OPENAI_API_KEY`、`GEMINI_API_KEY`（配任意一个或两个都配）。
    - **Variables（同页面 `Variables` 标签页）**：`AI_PROVIDER`（`openai` / `gemini` / `auto`，默认 `auto` 优先 OpenAI 并在失败时自动回退 Gemini）、`OPENAI_MODEL`（默认 `gpt-4o-mini`）、`OPENAI_BASE_URL`（可选，支持中转/DeepSeek/OpenRouter）、`GEMINI_MODEL`（默认 `gemini-3.5-flash-lite`）。
    - **手动触发临时覆盖**：在 Actions 页面点 `Run workflow` 时可直接通过下拉框选择 `provider` 并填写临时 `model`。
  - 内置超时保护（OpenAI 120s + 自动兼容推理模型无 `temperature` 参数；Gemini 150s + 遇 404/429/超时自动回退下一模型）。
  - 后续可继续优化：根据实际跑出的每日简报质量微调 `fetch_daily_candidates.py` 的 RSS 源与关键词权重，可选增加微信/飞书/邮件每日推送通知。
- [x] **Task 2.3 · 纯前端直连 GitHub API 回写（多端同步）**
  - 已在前端新增「云端同步设置」弹窗，支持配置仅存本地的 `owner/repo` + `Fine-grained PAT`。
  - 已封装 `web/src/lib/githubSync.ts`：手机/电脑端下单、记账或修改概念掌握度时，可直接调用 GitHub Contents REST API 同步更新仓库中的 `data/portfolio/ledger.json` 与 `data/concepts.json`，并支持随时一键拉取云端最新数据。

### Phase 5：跨市场长线模拟实战系统（Paper Trading）
详细规范见 [docs/PAPER_TRADING_SPEC.md](./PAPER_TRADING_SPEC.md)。
- [x] **Task 5.1 · 模拟实战 V1（已上线，支持 A 股 / 港股 / 美股长期练手）**
  - 统一人民币资金池（初始 ¥300,000 + 每月 ¥1,500 模拟定投入金）与不可变事件流水账本（`data/portfolio/`）。
  - 全市场搜索与行情获取（隔离的腾讯 Smartbox 搜索、完整代码查询、文本行情、每日参考汇率，Actions 更新缓存与净值快照）。
  - 两级「新手防坑教练」（红牌拦截 A 股 100 股/T+1/涨跌停、港股真实每手股数；黄牌预警佣金磨损、短期卖出、重仓梭哈、追高割肉等，并可一键收录至概念词典）。
  - 中国大陆居民卖出税费与实得预演器（A 股、港股通、境外港股、美股 W-8BEN 与 20% 境外资本利得税年内盈亏互抵估算）。
  - 借力 `finlytic` 计算 XIRR，配套 TWR、最大回撤、股价/汇率/税费收益归因与影子大盘对比曲线（沪深300 / 标普500 / 纳指100）。
- [x] **Task 5.2 · 模拟实战 V2（已完成核心升级）**
  - 真实除权除息（分红、拆股、红利税，含 ADR / 复权还原）自动入账回放与手动补录。
  - 中国居民年度境外所得汇算清缴模拟汇总表与 CSV 导出。
  - 场外公募/QDII 联接基金（15:00 今晚净值时间差提示、赎回在途资金独立核算、不满 7 天 1.50% 惩罚费）。
  - 长期陪伴与行为纪律：核心大盘温度计（近 2 年分位）、目标资产配置与每月定投增量再平衡建议、交易纪律与行为体检（遵守教练 vs 忽略黄牌对比 + 年化换手率 + 卖出后至今涨跌）、长线冷静模式、财报窗口期预警与最坏情景压力测试。
  - 待续：自动定投日历与微笑曲线打卡提醒。

### Phase 3：周末 20 分钟财报自动化引擎
- [x] **Task 3.1 · 13 家龙头结构化财务抓取脚本 (`pipeline/fetch_weekly_earnings.py`)**
  - 统一接入 `yfinance`（自动校准 `financialCurrency` 与交易币种汇率差异、按日期跨度匹配 QoQ/YoY）+ SEC EDGAR（含 10-Q/10-K/20-F/6-K），配套 `.github/workflows/weekly-pipeline.yml` 周末自动抓取并蒸馏 V2 财报 JSON。
- [ ] **Task 3.2 · 财报日历与 52 周轮换排期**
  - 已在模拟盘行情缓存中自动抓取并展示观察池/持仓个股的下一财报日（`nextEarningsDate`）；后续可在「龙头观察池」顶部增加「本周推荐精读公司」与非财报季跨公司横向对比专题。
- [ ] **Task 3.3 · NotebookLM Plus 协同导出**
  - 财报抓取脚本同步生成一份干净的 Markdown 财报摘要包，方便一键拖进 Google Labs 的 **NotebookLM Plus** 生成 10 分钟通勤音频播客。

### Phase 4：认知复利进阶与前端工程打磨
- [ ] **Task 4.1 · 接入 `ts-fsrs` 概念闪卡复习**
  - 引入 `open-spaced-repetition/ts-fsrs`（纯 TypeScript 现代间隔重复算法），在「概念词典」页新增「每日 1 分钟闪卡」模式，只推需要巩固的 `mastery <= 1` 概念。
- [ ] **Task 4.2 · 个人「判断与预测复盘本」**
  - 在每日简报和周末财报底部增加可选的简短个人复盘记录框（记录你的判断 + 信心概率 + 设定 1~3 个月后的复盘日期），到期自动提醒回看当时的逻辑是对是错。
- [x] **Task 4.3 · 前端性能与交互精进**
  - 已通过 `web/src/lib/echarts.ts` 按需引入 ECharts 核心模块 + `React.lazy` 懒加载财报与模拟实战视图 + Vite `manualChunks`，将主入口包体积由 ~1.85MB 降至 ~270KB（gzip 降幅超 68%），并补充全局 `ErrorBoundary` 与 Top-Layer `popover="manual"` Toast。

---

## 五、新 Session 快速接手提示词

以后开启新对话时，直接复制下面这句话发给 AI 即可立即进入开发状态：

> 请先阅读仓库中的 `apps/macro-pulse/docs/PROJECT_BLUEPRINT.md`，了解 MacroPulse 项目的当前状态、白+蓝科技风规范与架构约束。今天我们要推进 **Phase X 的 Task X.Y**，请先给出改动方案再开始实现。
