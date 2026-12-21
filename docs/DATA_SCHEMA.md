# 数据协议规范（DATA_SCHEMA）

所有自动脚本（GitHub Actions / CLI）与手动导入（Gemini Pro / GPT Plus 网页粘贴）必须严格遵守以下三套 JSON Schema。前端 TypeScript 类型定义位于 `web/src/types/schema.ts`。

---

## 1. 每日 5 分钟简报：`data/daily/YYYY-MM-DD.json`

```json
{
  "date": "2026-12-21",
  "id": "2026-12-21",
  "title": "事件标题（克制、客观、无标题党，<= 28 字）",
  "category": "宏观央行 | 地缘贸易 | 科技产业 | 金融市场 | 监管政策",
  "readingMinutes": 5,
  "facts": [
    "去情绪化客观事实 1（含关键时间、主体、数据）",
    "去情绪化客观事实 2",
    "去情绪化客观事实 3"
  ],
  "perspectives": {
    "western": {
      "stance": "西方主流媒体/政策圈核心叙事（1 句话概括）",
      "points": ["关键论点 1", "关键论点 2"],
      "underlyingInterest": "背后的核心利益或担忧"
    },
    "chinese": {
      "stance": "中文主流媒体/产业界核心叙事（1 句话概括）",
      "points": ["关键论点 1", "关键论点 2"],
      "underlyingInterest": "背后的核心利益或应对逻辑"
    },
    "market": {
      "stance": "金融市场/资金用脚投票的真实定价信号",
      "points": ["美债/汇率/大宗商品或相关板块的实际波动表现", "机构共识与分歧点"],
      "underlyingInterest": "资金真正在交易的预期差"
    }
  },
  "newConcepts": [
    {
      "id": "term-premium",
      "term": "美债期限溢价（Term Premium）",
      "category": "宏观金融",
      "oneLiner": "投资者因持有长期国债而非滚动持有短期国债所要求的额外风险补偿。",
      "explanation": "通俗拆解（120~180 字），必须结合今日事件说明为什么它重要。",
      "analogy": "用一句生活化类比讲透（可选）"
    }
  ],
  "watchlistImpacts": [
    {
      "ticker": "NVDA",
      "company": "NVIDIA",
      "direction": "negative",
      "magnitude": "medium",
      "transmission": "具体传导链：事件 -> 估值折现率/供应链/需求 -> 对该公司营收或估值的影响"
    }
  ],
  "followUpQuestion": "留给自己的 1 个 30 秒思考题（可追踪后续验证）",
  "sources": [
    { "name": "Reuters", "title": "原始报道标题", "url": "https://..." }
  ]
}
```

* `direction` 枚举：`"positive"` | `"negative"` | `"mixed"` | `"neutral"`
* `magnitude` 枚举：`"high"` | `"medium"` | `"low"`

---

## 2. 每周 20 分钟龙头财报/商业专题：`data/weekly/YYYY-Www-TICKER.json`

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
  },
  "reflectionQuestion": "留给自己思考并记录的一道核心商业问题"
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
        { "type": "daily", "id": "2026-12-21", "title": "关联的每日简报或财报标题" }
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
