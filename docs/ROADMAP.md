# 迭代路线图（ROADMAP）

## Phase 1：最小闭环 MVP（已完成骨架）
- [x] 建立 Monorepo 目录结构与三套核心 JSON Schema（`daily` / `weekly` / `concepts`）
- [x] 初始化 13 家行业龙头观察池 `config/watchlist.json`（含比亚迪、联想、埃克森美孚，13 × 4 = 52 份/年刚好每周 1 份）
- [x] Python 0-Token 每日多源新闻抓取、去重与加权漏斗脚本 `fetch_daily_candidates.py`
- [x] 前端驾驶舱 MVP（每日 5 分钟多视角卡片 + 周末 20 分钟财报趋势/桑基图 + 龙头观察池 + 概念词典）
- [x] 双模式兼容：支持一键复制自动去重 Prompt（适配 Gemini Pro / GPT Plus 网页）+ 一键粘贴 JSON 导入并本地直写落盘

## Phase 2：云端自动化与随时随地访问（第 1 周后半）
- [ ] 推送到个人 GitHub 仓库（建议私有仓库）
- [ ] 在 GitHub Secrets 配置 `GEMINI_API_KEY`（优先使用 Google AI Pro 附带的每月 \$10 开发者额度），开启 `.github/workflows/daily-pipeline.yml` 每天早 8 点全自动拉取与蒸馏
- [ ] 关联 Vercel / Cloudflare Pages 免费托管前端，手机与办公室浏览器随时打开即读
- [ ] 接入 `RSSHub` 或 `TrendRadar` 扩展更精准的财经/行业垂直信源

## Phase 3：周末财报数据自动化与记忆巩固（第 2~4 周）
- [ ] 编写 `pipeline/fetch_weekly_earnings.py`：
  - 美股标的使用 `edgartools` 自动提取最新 10-Q/10-K XBRL 财务三表
  - 港股/A 股标的使用 `akshare` 自动提取季度财报核心指标
  - 自动匹配当周发财报的观察池公司，输出结构化财报素材包
- [ ] 引入 `ts-fsrs`（TypeScript 间隔重复算法），在概念词典页增加「每日 1 分钟闪卡回顾」，防止学过的新词遗忘
- [ ] 增加「预测复盘本」字段：记录你读完简报/财报后对某事件或公司的判断，1~3 个月后由系统提醒回看对错

## Phase 4：跨市场长线模拟实战（Paper Trading，详见 `docs/PAPER_TRADING_SPEC.md`）
- [x] **V1 核心上线**：统一人民币资金池（初始 ¥300,000 + 每月 ¥1,500 定投）、A/港/美全市场模拟交易、两级新手防坑教练、中国居民卖出税费预演器、XIRR/TWR/收益归因与影子大盘对比曲线、GitHub PAT 多端云同步与每日 Actions 净值快照
- [ ] **V2 长期演进（实战磨合数版后补充）**：
  - 自动定投计划与到期打卡提醒
  - 真实除权除息（分红/拆股/差异化红利税）自动入账回放
  - 年度境外所得汇算清缴模拟汇总表（3~6 月个税申报演练）
  - 月度/季度交易行为体检报告 & 仓位再平衡建议器
