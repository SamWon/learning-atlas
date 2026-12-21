# MacroPulse — 事件驱动的政经与商业知识蒸馏台

> **每天 5 分钟**拆解 1 条全球头号政经大事（多视角 + 提炼新概念 + 联动龙头公司），**每周 20 分钟**精读 1 家行业龙头财报与商业模式。

## 为什么做这个项目？

信息时代最容易陷入两个极端：要么每天刷几百条碎片热搜陷入焦虑，要么想学金融/商业却面对几千家上市公司无从下手。

**MacroPulse** 围绕 3 个硬约束设计：
1. **极度聚焦**：不追全市场，只盯 **13 家跨越不同商业模式的全球/行业龙头**（13 × 4 季报 = 52 份/年，刚好每周 1 份）；每天只精读 **1 条** 跨国/跨行业头号事件。
2. **极省 Token 与时间**：用本地/云端 Python 脚本先做 **0-Token 规则初筛**，把 500 条原始新闻压缩成 Top 5 候选；财报先用结构化库算好关键财务指标，绝不把 200 页 PDF 硬塞给大模型。
3. **知识复利闭环**：每次从新闻/财报中学到的金融、宏观、地缘或财务概念都会进入 `data/concepts.json`。你可以标记掌握度（0~3），下次生成简报时 AI 会**自动跳过已掌握概念**，只教你新知识或加深跨事件关联。

---

## 目录结构

```text
macro-pulse/
├── README.md                      # 项目总览与快速上手
├── docs/
│   ├── ARCHITECTURE.md            # 系统架构、双模式兼容、云端自动化与 Google AI Pro 权益利用
│   ├── DATA_SCHEMA.md             # 每日简报 / 每周财报 / 个人概念库 JSON 数据协议
│   ├── PROMPT_TEMPLATES.md        # Daily & Weekly 蒸馏 Prompt 模板
│   └── ROADMAP.md                 # Phase 1 -> Phase 3 迭代路线图
├── config/
│   └── watchlist.json             # 12 家行业龙头观察池（可随时增删替换）
├── data/
│   ├── concepts.json              # 个人政经商概念词典（前端可直接修改掌握度并回写）
│   ├── daily/                     # 每日 5 分钟多视角简报（YYYY-MM-DD.json）
│   ├── weekly/                    # 每周 20 分钟龙头财报/商业专题（YYYY-Www-TICKER.json）
│   └── raw/                       # 0-Token 抓取脚本生成的每日候选素材包与 Prompt
├── pipeline/
│   ├── requirements.txt           # Python 依赖（极简）
│   ├── fetch_daily_candidates.py  # 0-Token 多源新闻抓取 + 去重 + 关键词打分漏斗
│   ├── generate_brief_ai.py       # 自动蒸馏脚本（支持 Gemini API / Vertex AI）
│   └── import_json.py             # CLI 导入与校验工具（自动更新概念词典）
├── .github/workflows/
│   └── daily-pipeline.yml         # GitHub Actions 免费云端定时任务模板
└── web/                           # 前端驾驶舱（Vite + React + TS + Tailwind + ECharts）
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
* 架构与云端部署详情：[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
* JSON 数据协议规范：[docs/DATA_SCHEMA.md](./docs/DATA_SCHEMA.md)
* 蒸馏 Prompt 模板说明：[docs/PROMPT_TEMPLATES.md](./docs/PROMPT_TEMPLATES.md)
* 阶段迭代路线图：[docs/ROADMAP.md](./docs/ROADMAP.md)
