# MacroPulse — 全球市场异动雷达、财报精读与跨市场模拟实战台

> **每天 5 分钟**扫完五大核心板块全球头号异动（行情锚点 + 跨市场逻辑 + 提炼新概念 + 一键入场演练），**每周 20 分钟**精读 1 家行业龙头财报与商业模式，并在**跨市场模拟实战**中以真实规则（A 股 / 港股 / 美股 / 场外 QDII）沉淀长期投资纪律。

## 为什么做这个项目？

信息时代最容易陷入两个极端：要么每天刷几百条碎片热搜陷入焦虑，要么想学金融/商业却面对几千家上市公司无从下手。

**MacroPulse** 围绕 3 个硬约束设计：
1. **极度聚焦**：不追全市场，只盯 **13 家跨越不同商业模式的全球/行业龙头**（13 × 4 季报 = 52 份/年，刚好每周 1 份）；每天聚焦 **五大核心板块** 真实涨跌幅异动与全球宏观头条。
2. **极省 Token 与时间**：用本地/云端 Python 脚本先做 **0-Token 行情雷达与规则初筛**；财报先用 `yfinance` + SEC EDGAR 结构化提取核心财务数据，绝不把 200 页 PDF 硬塞给大模型。
3. **学练复利闭环**：每次从简报、财报或防坑教练中学到的金融、宏观、财务与交易规则概念都会进入 `data/concepts.json`。标记掌握度（0~3）后，下次生成简报时 AI 会**自动跳过已掌握概念**；同时支持直接带标的进入「模拟实战」演练并关联复盘。

---

## 目录结构

```text
macro-pulse/
├── README.md                      # 项目总览与快速上手
├── docs/
│   ├── PROJECT_BLUEPRINT.md       # 项目整体设计与跨 Session 交接总蓝图
│   ├── ARCHITECTURE.md            # 系统架构、双模式兼容与云端自动化
│   ├── DATA_SCHEMA.md             # 每日简报 / 每周财报 / 个人概念库 JSON 协议
│   ├── PAPER_TRADING_SPEC.md      # 跨市场模拟实战产品与防坑教练规范
│   ├── PROMPT_TEMPLATES.md        # Daily & Weekly 蒸馏 Prompt 模板
│   └── ROADMAP.md                 # Phase 1 -> Phase 5 迭代路线图
├── config/
│   └── watchlist.json             # 13 家行业龙头观察池与五大板块池（可随时增删替换）
├── data/
│   ├── concepts.json              # 个人政经商概念词典（前端可直接修改掌握度并回写）
│   ├── daily/                     # 每日 5 分钟异动简报（YYYY-MM-DD.json）
│   ├── weekly/                    # 每周 20 分钟龙头财报专题（YYYY-Www-TICKER.json）
│   ├── portfolio/                 # 跨市场模拟实战账本、行情缓存与净值快照
│   └── raw/                       # 0-Token 抓取生成的临时素材包与 Prompt（已 gitignore）
├── pipeline/
│   ├── requirements.txt           # Python 依赖（极简）
│   ├── fetch_daily_candidates.py  # 0-Token 五大板块行情异动雷达 + 多源 RSS 初筛
│   ├── generate_brief_ai.py       # 自动蒸馏脚本（支持 OpenAI / Gemini 免代码切换）
│   ├── fetch_weekly_earnings.py   # 0-Token 龙头财报抓取（yfinance + SEC EDGAR）
│   ├── update_portfolio_market.py # 0-Token 模拟盘行情/财报日更新、自动撮合与除权除息回放
│   └── import_json.py             # CLI 导入与校验工具（自动规范化并合并概念词典）
├── .github/workflows/
│   ├── daily-pipeline.yml         # 工作日早 08:00 定时跑每日异动 + 模拟盘行情撮合
│   ├── weekly-pipeline.yml        # 周末自动拉取并蒸馏观察池龙头财报
│   └── deploy-pages.yml           # 构建前端并部署至 GitHub Pages
└── web/                           # 前端驾驶舱（Vite + React + TS + Tailwind + ECharts 按需分包）
```

---

## 快速启动（本地开发）

### 1. 启动前端驾驶舱

```powershell
cd D:\work\study\macro-pulse\web
pnpm install
pnpm dev
```

打开浏览器访问控制台显示的本地地址（默认 `http://localhost:5173`）。
* 本地开发模式下，你在页面中**导入新简报 JSON** 或 **修改概念掌握度**，会直接通过内置 Vite Dev API 实时写回 `data/` 目录下的真实 JSON 文件！
* 构建部署到 Vercel / Cloudflare Pages 等静态平台时，会自动降级为浏览器 `localStorage` 持久化 + 一键导出 JSON 文件。

### 2. 运行每日 0-Token 新闻初筛（Python）

```powershell
cd D:\work\study\macro-pulse\pipeline
pip install -r requirements.txt
python fetch_daily_candidates.py
```

运行完成后会在 `data/raw/` 生成：
* `YYYY-MM-DD-candidates.json`：按龙头观察池 & 宏观关键词打分后的 Top 5 候选事件
* `YYYY-MM-DD-prompt.md`：已自动拼装好「候选事件 + 输出 JSON 规范 + 需跳过的已掌握概念」的完整 Prompt

### 3. 双模式驱动 AI 蒸馏（任选其一，完全兼容）

* **模式 A（手动榨干 Gemini Pro / GPT Plus 网页会员，0 额外 API 费）**：
  1. 在前端点右上角 **「导入 / 生成 Prompt」**（或直接打开 `data/raw/YYYY-MM-DD-prompt.md`），一键复制 Prompt。
  2. 粘贴给 Gemini Pro 或 ChatGPT Plus（可开启联网搜索交叉核验多方信源）。
  3. 复制返回的 JSON，贴回前端「导入 JSON」弹窗即可自动校验入库并渲染。
* **模式 B（全自动 CLI / 云端 GitHub Actions，支持 OpenAI 与 Gemini 免代码随时切换）**：
  * 配置环境变量 `OPENAI_API_KEY`（推荐，默认 `gpt-4o-mini`，支持通过 `OPENAI_MODEL` / `OPENAI_BASE_URL` 自定义）或 `GEMINI_API_KEY`（默认 `gemini-3.5-flash-lite`），以及可选 `AI_PROVIDER=openai|gemini|auto`，运行：
    ```powershell
    python generate_brief_ai.py
    ```
  * 云端部署时直接在 GitHub 仓库的 `Settings -> Secrets and variables -> Actions` 中修改 Secrets/Variables 即可热切换厂商和模型，**无需改代码和重新 push**。
  * 或直接把 `data/raw/YYYY-MM-DD-prompt.md` 交给 Antigravity / Gemini CLI，让 Agent 直接按 Schema 写入 `data/daily/YYYY-MM-DD.json`。

---

## 文档导航

* **【推荐先读】项目整体设计与未来演进蓝图（跨 Session 交接总文档）**：[docs/PROJECT_BLUEPRINT.md](./docs/PROJECT_BLUEPRINT.md)
* 跨市场模拟实战与防坑教练规范：[docs/PAPER_TRADING_SPEC.md](./docs/PAPER_TRADING_SPEC.md)
* 架构与云端部署详情：[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
* JSON 数据协议规范：[docs/DATA_SCHEMA.md](./docs/DATA_SCHEMA.md)
* 蒸馏 Prompt 模板说明：[docs/PROMPT_TEMPLATES.md](./docs/PROMPT_TEMPLATES.md)
* 阶段迭代路线图：[docs/ROADMAP.md](./docs/ROADMAP.md)
