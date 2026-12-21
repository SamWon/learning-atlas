# 系统架构与云端自动化指南

## 1. 整体架构：Git-as-a-Database + Serverless Cron

为了实现**零服务器费用、零运维负担、同时支持本地电脑和云端定时自动跑**，本项目采用轻量级静态优先架构：

```text
                       ┌──────────────────────────────────────────┐
                       │    GitHub Actions (免费云端定时调度)       │
                       │  每天 08:00 (UTC+8) 跑 fetch_daily...py  │
                       │  [可选] 调用 Gemini API 自动生成 JSON     │
                       └────────────────────┬─────────────────────┘
                                            │ git commit & push
                                            ▼
┌──────────────────────────────┐   ┌──────────────────────────────┐
│   本地电脑 / 手动高质量模式     │   │      Git 私有/公开仓库        │
│ - Antigravity / Gemini CLI   │──▶│  config/watchlist.json       │
│ - Gemini Pro / GPT Plus 网页  │   │  data/daily/*.json           │
│ - NotebookLM Plus (周末播客)  │   │  data/weekly/*.json          │
└──────────────────────────────┘   │  data/concepts.json          │
                                   └──────────────┬───────────────┘
                                                  │ 自动触发构建
                                                  ▼
                                   ┌──────────────────────────────┐
                                   │ Vercel / Cloudflare Pages    │
                                   │   前端驾驶舱 (手机/PC 随时看)  │
                                   └──────────────────────────────┘
```

### 为什么不买 VPS 或自建数据库？
1. **数据量极小**：一年只有 365 份每日 JSON（每份 ~4KB）+ 52 份每周财报 JSON（每份 ~8KB）+ 1 份概念词典（~200KB），总计不到 **3MB**，纯 JSON 文件 + Git 版本控制就是最可靠的数据库。
2. **随时随地访问**：通过 GitHub Pages（`https://samwon.github.io/macro-pulse/`）免费托管，办公室电脑、家里电脑、通勤手机都能打开看，不依赖本地电脑开机。
3. **无缝双模式兼容**：云端自动生成的 JSON 和你本地手动粘贴导入的 JSON 遵循完全相同的 Schema，统一存入 `data/` 目录。

### GitHub 云端部署与多模型热配置清单（免改代码、免 push 切换）
* **仓库**：`https://github.com/SamWon/macro-pulse`（Public 仓库以免费使用 GitHub Pages）
* **Pages 设置**：`Settings -> Pages -> Build and deployment -> Source` 选择 **`GitHub Actions`**
* **Secrets 配置**（`Settings -> Secrets and variables -> Actions -> Secrets`）：
  * `OPENAI_API_KEY`：OpenAI（或 OpenAI 兼容中转/DeepSeek/OpenRouter）的 API Key
  * `GEMINI_API_KEY`：Google AI Studio 的 Gemini API Key
* **Variables 配置**（`Settings -> Secrets and variables -> Actions -> Variables`，随时修改立即生效，**无需改代码和 push**）：
  * `AI_PROVIDER`：`openai` | `gemini` | `auto`（默认 `auto`：优先 OpenAI，若失败且同时配了 Gemini Key 则自动兜底）
  * `OPENAI_MODEL`：OpenAI 模型名（默认 `gpt-4o-mini`，可改为 `gpt-4.1-mini` / `gpt-5-mini` 等）
  * `OPENAI_BASE_URL`：可选，默认 `https://api.openai.com/v1`（填中转站或第三方兼容地址即可无缝切换）
  * `GEMINI_MODEL`：Gemini 模型名（默认 `gemini-3.5-flash-lite`）
* **手动运行临时覆写**：在 Actions 页面点 `MacroPulse Daily Pipeline -> Run workflow` 时，可直接通过下拉框临时选择 `provider` 与填写 `model` 进行测试。
* **自动串联机制**：
  1. `.github/workflows/daily-pipeline.yml` 每天北京时间 `08:00`（`UTC 00:00`）定时执行 `fetch_daily_candidates.py` 与 `generate_brief_ai.py`，并将新数据 commit 回 `main`。
  2. `.github/workflows/deploy-pages.yml` 同时监听 `push(main)` 与 `workflow_run("MacroPulse Daily Pipeline")` 完成事件，自动以 `VITE_BASE_PATH=/macro-pulse/` 构建并发布至 GitHub Pages。

---

## 2. 0-Token 漏斗设计（解决 Token 与时间瓶颈）

原始互联网资讯噪音高达 95%+，如果直接喂给大模型，不仅费 Token，而且输出质量极差。流水线分为三层：

1. **Layer 1 — 多源采集（0 Token）**：
   * 通过 `pipeline/fetch_daily_candidates.py` 拉取精选 RSS 源（覆盖英文主流财经/科技媒体、中文主流财经源、宏观央行/科技动态，后续可接入 `RSSHub` 或 `TrendRadar`）。
2. **Layer 2 — 规则去噪与加权打分（0 Token）**：
   * 过滤娱乐/花边/短讯，按标题相似度去重。
   * 对每条候选新闻进行关键词加权：
     * 命中 `config/watchlist.json` 中的 12 家龙头公司名称/代码/核心赛道词 → 高权重加分
     * 命中宏观与地缘核心词（美联储/利率/CPI/关税/芯片管制/并购/财报/原油等） → 中权重加分
     * 跨多个独立信源共同报道 → 共现加分
   * 最终只保留 **Top 5 候选事件** 输出到 `data/raw/YYYY-MM-DD-candidates.json`。
3. **Layer 3 — 精准蒸馏 + 概念去重（极少 Token）**：
   * 把 Top 5 候选 + `data/concepts.json` 中所有 `mastery >= 2` 的“已掌握词条列表”注入 Prompt。
   * AI 从中挑选最值得深度拆解的 **1 条头号事件**，严格按固定字数与 JSON 结构输出，并强制跳过你已经懂的老概念。

---

## 3. Google AI Pro / Google Labs / GPT Plus 权益分工

| 已有会员权益 | 最适合在本项目中承担的角色 | 避坑提醒 |
| :--- | :--- | :--- |
| **Google AI Pro 附带的每月 \$10 开发者/Cloud 额度** | 绑定到 Google Cloud / Vertex AI 或 AI Studio，供 GitHub Actions 每天定时调用 Gemini Flash/Pro API 全自动生成 1 条简报（月耗通常 < \$1） | 注意在 Google Developer Program 页面领取并核对信用额度适用范围 |
| **Gemini Pro 网页端（超长上下文）** | 周末啃长篇财报原文、业绩会逐字稿、或一次喂 5 篇外媒长文做深度对照 | 不要把每天琐碎的初筛交给手动网页操作，只处理高价值长文 |
| **Google Labs — NotebookLM Plus** | 周末把当周龙头公司的 10-K/季报 PDF + 电话会纪要上传，一键生成 10 分钟双人音频播客，午休/通勤听完再看 ECharts 数据 | 极其省眼，完美补充 20 分钟精读 |
| **Google Colab（200 算力点/月）** | 偶尔需要批量跑全行业历史财务对比、Python 量化回测时使用 | **不要**拿 Colab 当 24 小时定时服务器，它会自动休眠回收 |
| **ChatGPT Plus（Deep Research）** | 遇到重大地缘政治事件或复杂商业争议时，用 Deep Research 全网交叉核验多方一手信源，再把结果整理成标准 JSON 导入 | 每天限量额度留给最复杂的深度专题 |

---

## 4. 本地开发回写机制

在 `web/vite.config.ts` 中内置了轻量级本地文件写入中间件（仅在 `pnpm dev` 本地开发模式下启用）：
* `POST /api/save-daily`：将前端导入的每日简报 JSON 校验后直接写入 `data/daily/{date}.json`。
* `POST /api/save-weekly`：将每周财报专题 JSON 直接写入 `data/weekly/{week}-{ticker}.json`。
* `POST /api/save-concepts`：当你在前端点击修改某个概念的掌握度（0~3）或新增概念时，直接同步更新 `data/concepts.json`。

在生产静态部署环境（如 Vercel）下，前端会自动捕获非 dev 环境状态，无缝切换为浏览器 `localStorage` 缓存，并在顶部提供「导出最新 JSON」按钮，方便你随时同步回 Git 仓库。
