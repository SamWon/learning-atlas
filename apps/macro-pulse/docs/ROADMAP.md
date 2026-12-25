> 本文保留迁移前的金融项目设计记录。部署、同步与安全约定以 [Learning Atlas 设计](../../../docs/LEARNING_ATLAS_DESIGN.md) 为准。已停用浏览器令牌写回，公开站不再提供 AI 输入或导入工作台。

# 迭代路线图（ROADMAP）

## Phase 1：最小闭环 MVP（已完成骨架）
- [x] 建立 Monorepo 目录结构与三套核心 JSON Schema（`daily` / `weekly` / `concepts`）
- [x] 初始化 13 家行业龙头观察池 `config/watchlist.json`（含比亚迪、联想、埃克森美孚，13 × 4 = 52 份/年刚好每周 1 份）
- [x] Python 0-Token 每日多源新闻抓取、去重与加权漏斗脚本 `fetch_daily_candidates.py`
- [x] 前端驾驶舱 MVP（每日 5 分钟多视角卡片 + 周末 20 分钟财报趋势/桑基图 + 龙头观察池 + 概念词典）
- [x] 双模式兼容：支持一键复制自动去重 Prompt（适配 Gemini Pro / GPT Plus 网页）+ 一键粘贴 JSON 导入并本地直写落盘

## Phase 2：云端自动化与随时随地访问（已完成）
- [x] 推送到 GitHub 仓库并开启 GitHub Pages 自动构建发布（`.github/workflows/deploy-pages.yml`）
- [x] 支持 OpenAI / Gemini 免代码热切换，配置 `.github/workflows/daily-pipeline.yml` 工作日早 8 点全自动拉取五大板块异动雷达、蒸馏简报并执行 0-Token 模拟盘撮合
- [x] 前端直连 GitHub API 回写 `data/portfolio/ledger.json` 与 `data/concepts.json`（含串行队列与冲突保护），实现多端无缝同步

## Phase 3：周末财报数据自动化与记忆巩固（进行中）
- [x] 编写 `pipeline/fetch_weekly_earnings.py` 与 `.github/workflows/weekly-pipeline.yml`：统一通过 `yfinance` + SEC EDGAR（10-Q/10-K/20-F/6-K）自动提取观察池 13 家龙头结构化财报数据并校准多币种与同比/环比
- [ ] 引入 `ts-fsrs`（TypeScript 间隔重复算法），在概念词典页增加「每日 1 分钟闪卡回顾」，防止学过的新词遗忘
- [ ] 增加「预测复盘本」字段：记录你读完简报/财报后对某事件或公司的判断，1~3 个月后由系统提醒回看对错

## Phase 4：跨市场长线模拟实战（Paper Trading，详见 `docs/PAPER_TRADING_SPEC.md`）
- [x] **V1 核心上线**：统一人民币资金池（初始 ¥300,000 + 每月 ¥1,500 定投）、A/港/美全市场模拟交易、两级新手防坑教练、中国居民卖出税费预演器、XIRR/TWR/收益归因与影子大盘对比曲线、GitHub PAT 多端云同步与每日 Actions 净值快照
- [x] **V2 核心升级（已完成）**：
  - 真实除权除息（分红/拆股/差异化红利税/ADR 税率与复权还原）自动入账回放
  - 年度境外所得汇算清缴模拟汇总表（3~6 月个税申报演练与 CSV 导出）
  - 场外公募/QDII 基金支持（今晚净值提醒、赎回在途资金独立核算、不满 7 天 1.50% 惩罚费）
  - 核心大盘温度计、目标配置与增量再平衡建议器、交易纪律与反事实复盘体检、长线冷静模式、财报窗口期防赌财报预警与最坏情景压力测试
- [ ] **后续迭代**：自动定投日历与微笑曲线打卡提醒
