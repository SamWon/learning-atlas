> 本文保留迁移前的金融项目设计记录。部署、同步与安全约定以 [Learning Atlas 设计](../../../docs/LEARNING_ATLAS_DESIGN.md) 为准。已停用浏览器令牌写回，公开站不再提供 AI 输入或导入工作台。

# 数据协议规范（DATA_SCHEMA）

所有自动脚本（GitHub Actions / CLI）与手动导入（Gemini Pro / GPT Plus 网页粘贴）必须严格遵守以下三套 JSON Schema。前端 TypeScript 类型定义位于 `web/src/types/schema.ts`。

---

## 1. 每日 5 分钟简报：`data/daily/YYYY-MM-DD.json`

支持 **V2 全球板块异动雷达（当前主格式，`schemaVersion: 2`）** 并向后兼容 V1 单事件多视角格式。V2 核心结构如下（完整 TypeScript 类型定义见 `web/src/types/schema.ts`）：

```json
{
  "schemaVersion": 2,
  "date": "2026-12-25",
  "id": "2026-12-25",
  "tradingDate": "2026-12-24",
  "title": "一句话概括当日全球市场最核心主线",
  "summary": "2~3 句精炼复盘当日跨市场资金动向",
  "category": "全球市场异动",
  "readingMinutes": 8,
  "marketSnapshot": [
    {
      "symbol": "^GSPC",
      "name": "标普500",
      "region": "US",
      "close": "7,430.9",
      "changePct": 0.71,
      "changeDisplay": "+0.71%",
      "tradingDate": "2026-12-24"
    }
  ],
  "sectorCases": [
    {
      "sectorId": "ai_semis",
      "sectorName": "AI 与半导体算力",
      "direction": "up",
      "sectorChangePct": 1.42,
      "summary": "板块整体情绪与核心驱动",
      "movers": [
        { "ticker": "NVDA", "name": "英伟达", "changePct": 1.85, "close": "$139.67", "role": "领涨龙头" }
      ],
      "triggerNews": ["核心催化事件 1"],
      "causalChain": ["传导链路：催化 -> 业绩/估值预期 -> 板块定价"]
    }
  ],
  "macroHeadlines": [
    { "title": "宏观/地缘头条", "summary": "核心影响", "source": "Reuters" }
  ],
  "watchlistImpacts": [
    {
      "ticker": "NVDA",
      "company": "NVIDIA",
      "direction": "positive",
      "magnitude": "medium",
      "transmission": "具体传导链：事件 -> 估值折现率/供应链/需求 -> 对该公司营收或估值的影响"
    }
  ],
  "newConcepts": [
    {
      "id": "term-premium",
      "term": "美债期限溢价（Term Premium）",
      "category": "宏观金融",
      "oneLiner": "投资者因持有长期国债而非滚动持有短期国债所要求的额外风险补偿。",
      "explanation": "通俗拆解（120~180 字），结合今日行情说明为什么重要。",
      "analogy": "生活化类比（可选）"
    }
  ],
  "sources": [
    { "name": "Reuters", "title": "原始报道标题", "url": "https://..." }
  ]
}
```

> 注：V1 历史简报（含 `facts` / `perspectives`）仍被前端完整支持；`marketSnapshot` 与 `tradingDate` 由流水线在生成后用 `radar` 真实行情强锚定回填，避免 AI 幻觉；`direction` 与 `magnitude` 会在导入层自动规范化校验。

---

## 2. 每周 20 分钟龙头财报/商业专题：`data/weekly/YYYY-Www-TICKER.json`

> 当前已升级至 **V2 小白友好财报视图（`schemaVersion: 2`）**，在兼容 V1 字段（`keyMetrics` / `quarterlyTrend` / `revenueFlow` / `moatAndRisks` / `financialLesson`）的基础上新增 `snapshot`（四维度体检卡）、`per100Breakdown`（每赚 100 元去哪了）、`businessHighlights`、`historicalTrend`（跨季度多维趋势）与 `risksAndCatalysts`。完整类型定义见 `web/src/types/schema.ts`。

```json
{
  "id": "2026-W51-NVDA",
  "week": "2026-W51",
  "publishedDate": "2026-12-20",
  "ticker": "NVDA",
  "company": "NVIDIA",
  "period": "FY2027 Q3",
  "businessModelTag": "AI 算力霸权 · 软硬一体卖铲子",
  "readingMinutes": 20,
  "executiveSummary": "用 3 句话总结本季财报最关键的商业变化，不念流水账。",
  "keyMetrics": [
    { "label": "营业收入", "value": "$35.1B", "yoy": "+94%", "trend": "up", "note": "数据中心占比超 87%" }
  ],
  "quarterlyTrend": {
    "quarters": ["2025 Q4", "2026 Q1", "2026 Q2", "2026 Q3"],
    "revenue": [22.1, 26.0, 30.0, 35.1],
    "netIncome": [12.3, 14.9, 16.6, 19.3],
    "grossMarginPct": [76.0, 78.4, 75.1, 74.6],
    "unit": "十亿美元 ($B)"
  },
  "revenueFlow": {
    "unit": "十亿美元 ($B)",
    "nodes": [
      { "name": "数据中心" },
      { "name": "游戏业务" },
      { "name": "其他业务" },
      { "name": "总营收" },
      { "name": "营业成本" },
      { "name": "毛利润" },
      { "name": "研发费用" },
      { "name": "销售管理与税费" },
      { "name": "净利润" }
    ],
    "links": [
      { "source": "数据中心", "target": "总营收", "value": 30.8 }
    ]
  },
  "managementSignals": [
    {
      "signal": "管理层措辞或资本开支信号",
      "interpretation": "背后隐含的真实商业趋势或风险点",
      "sentiment": "bullish"
    }
  ],
  "moatAndRisks": {
    "moatCheck": ["本季印证的护城河"],
    "riskWatch": ["需要持续盯防的潜在裂痕"]
  },
  "financialLesson": {
    "id": "gross-margin-inflection",
    "term": "新品爬坡期毛利率承压（Ramp-up Margin Dilution）",
    "category": "财务分析",
    "oneLiner": "制造业/芯片巨头推出新一代复杂产品初期，良率尚未爬满导致短期毛利率微降的现象。",
    "explanation": "结合本份财报拆解：如何区分“良率爬坡的良性毛利下滑”与“失去定价权的恶性毛利下滑”。"
  }
}
```

---

## 3. 个人政经商概念词典：`data/concepts.json`

```json
{
  "updatedAt": "2026-12-21",
  "concepts": [
    {
      "id": "term-premium",
      "term": "美债期限溢价（Term Premium）",
      "category": "宏观金融",
      "oneLiner": "持有长债相比滚动持有短债额外要求的补偿。",
      "explanation": "详细解释...",
      "analogy": "生活化类比...",
      "mastery": 1,
      "firstSeenDate": "2026-12-21",
      "linkedEvents": [
        { "type": "daily | weekly | portfolio", "id": "2026-12-21", "title": "关联的每日简报、财报或模拟盘防坑场景" }
      ],
      "personalNote": "你自己的补充理解（可选）"
    }
  ]
}
```

### 掌握度（`mastery`）分级语义
* `0`（陌生）：刚遇到，下次出现需要继续重点高亮与回顾。
* `1`（了解）：看过一次，知道大概意思，还需要通过 1~2 个真实案例巩固。
* `2`（掌握）：已内化，**下次生成简报 Prompt 时自动加入排除列表，AI 不再重复解释基础定义**。
* `3`（融会贯通）：能用它独立分析新事件。
