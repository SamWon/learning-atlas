import type { ConceptsStore, WatchlistCompany, WatchlistConfig } from '../types/schema';

export function buildDailyPrompt(
  watchlist: WatchlistConfig,
  conceptsStore: ConceptsStore,
  customTopic?: string,
): string {
  const today = new Date().toISOString().slice(0, 10);
  const watchlistText = watchlist.companies.map((c) => `${c.name}(${c.ticker})`).join('、');
  const masteredTerms = conceptsStore.concepts
    .filter((c) => c.mastery >= 2)
    .map((c) => c.term);
  const masteredText = masteredTerms.length
    ? masteredTerms.join('、')
    : '（暂无已掌握词条，请优先提炼最核心的 1~2 个基础金融/政经概念）';

  const topicInstruction = customTopic?.trim()
    ? `请重点围绕以下我指定的事件/新闻进行深度拆解（如开启联网搜索请交叉核验最新多方报道）：\n> ${customTopic.trim()}`
    : `请结合联网搜索，挑选过去 24 小时全球影响最深远、最适合学习底层政经或金融规律的 **1 条头号大事**（拒绝娱乐与纯情绪口水战）。`;

  return `你是我的私人政经与商业知识蒸馏助手。今天是 ${today}。

${topicInstruction}

## 我的行业龙头观察池（用于分析传导影响）
${watchlistText}

## 我已经掌握的概念（严格跳过，不要重复科普基础定义）
${masteredText}

## 输出要求
请严格输出 **纯 JSON**（不要输出多余解释文字），遵循以下结构：
- \`facts\` 严格 3 条客观去情绪事实，总计 <= 180 字
- \`perspectives\` 拆解 \`western\`（西方主流）、\`chinese\`（中文视角）、\`market\`（金融市场资金定价信号）
- \`newConcepts\` 提炼 1~2 个可迁移的新概念，避开已掌握词条
- \`watchlistImpacts\` 只列举真正有传导逻辑的 1~3 家观察池龙头

\`\`\`json
{
  "date": "${today}",
  "id": "${today}",
  "title": "客观克制的中文标题（<= 28 字）",
  "category": "宏观央行 | 地缘贸易 | 科技产业 | 金融市场 | 监管政策",
  "readingMinutes": 5,
  "facts": ["事实1", "事实2", "事实3"],
  "perspectives": {
    "western": {
      "stance": "一句话概括",
      "points": ["论点1", "论点2"],
      "underlyingInterest": "核心利益或担忧"
    },
    "chinese": {
      "stance": "一句话概括",
      "points": ["论点1", "论点2"],
      "underlyingInterest": "核心利益或应对逻辑"
    },
    "market": {
      "stance": "一句话概括资金定价信号",
      "points": ["关键资产波动", "机构共识与分歧"],
      "underlyingInterest": "市场交易的预期差"
    }
  },
  "newConcepts": [
    {
      "id": "english-kebab-id",
      "term": "中文概念名（English Term）",
      "category": "宏观金融 | 地缘贸易 | 财务分析 | 商业模式",
      "oneLiner": "一句话定义",
      "explanation": "120~180 字通俗解释，结合今日事件说明为什么重要",
      "analogy": "一句生活化类比"
    }
  ],
  "watchlistImpacts": [
    {
      "ticker": "观察池代码",
      "company": "公司名",
      "direction": "positive | negative | mixed | neutral",
      "magnitude": "high | medium | low",
      "transmission": "具体传导链"
    }
  ],
  "followUpQuestion": "留给我的 1 个 30 秒思考题",
  "sources": [{ "name": "来源媒体", "title": "报道标题", "url": "https://..." }]
}
\`\`\``;
}

export function buildWeeklyEarningsPrompt(
  company: WatchlistCompany,
  conceptsStore: ConceptsStore,
): string {
  const today = new Date().toISOString().slice(0, 10);
  const weekNum = Math.ceil(
    ((Date.now() - new Date(new Date().getFullYear(), 0, 1).getTime()) / 86400000 + 1) / 7,
  );
  const weekStr = `${new Date().getFullYear()}-W${String(weekNum).padStart(2, '0')}`;
  const masteredTerms = conceptsStore.concepts
    .filter((c) => c.mastery >= 2)
    .map((c) => c.term)
    .join('、');

  return `你是我的机构级商业与财报解剖导师。今天是 ${today}（${weekStr}）。

请帮我精读 **${company.name}（${company.ticker}，所属领域：${company.sector}）** 最新一期公开季度/年度财报及业绩会核心信息（如果你开启了联网搜索，请核验最新一期官方财报数据；如果我下方粘贴了结构化财报数据，请严格以我提供的数字为准，严禁编造数字）。

## 我重点关注的指标
${company.focusMetrics.join('、')}

## 我已掌握的财务/商业概念（请避开这些基础词，教我 1 个更贴合本份财报的新财务知识点）
${masteredTerms || '（暂无）'}

## 输出要求
请严格输出 **纯 JSON**，同时提供最近 4 个季度的 \`quarterlyTrend\` 和 \`revenueFlow\` 桑基图数据以便前端可视化：

\`\`\`json
{
  "id": "${weekStr}-${company.ticker}",
  "week": "${weekStr}",
  "publishedDate": "${today}",
  "ticker": "${company.ticker}",
  "company": "${company.name}",
  "period": "例如 FY2026 Q3",
  "businessModelTag": "${company.businessModel}",
  "readingMinutes": 20,
  "executiveSummary": "用 3 句话讲透本季最关键的商业变化，不念流水账。",
  "keyMetrics": [
    { "label": "单季总营收", "value": "$xx.xB", "yoy": "+xx%", "trend": "up", "note": "核心驱动项" },
    { "label": "毛利率", "value": "xx.x%", "yoy": "+x.xpct", "trend": "flat", "note": "变化原因" },
    { "label": "净利润", "value": "$xx.xB", "yoy": "+xx%", "trend": "up", "note": "净利率表现" },
    { "label": "自由现金流", "value": "$xx.xB", "yoy": "+xx%", "trend": "up", "note": "现金含金量" }
  ],
  "quarterlyTrend": {
    "quarters": ["Q1", "Q2", "Q3", "Q4"],
    "revenue": [10, 12, 14, 16],
    "netIncome": [3, 4, 4.5, 5.2],
    "grossMarginPct": [50, 51, 52, 53],
    "unit": "十亿美元 ($B) 或 亿元人民币"
  },
  "revenueFlow": {
    "unit": "十亿美元 ($B)",
    "nodes": [
      { "name": "核心业务A" },
      { "name": "其他业务" },
      { "name": "总营收" },
      { "name": "营业成本" },
      { "name": "毛利润" },
      { "name": "研发与运营费用" },
      { "name": "净利润" }
    ],
    "links": [
      { "source": "核心业务A", "target": "总营收", "value": 12 },
      { "source": "其他业务", "target": "总营收", "value": 4 },
      { "source": "总营收", "target": "营业成本", "value": 7 },
      { "source": "总营收", "target": "毛利润", "value": 9 },
      { "source": "毛利润", "target": "研发与运营费用", "value": 3.8 },
      { "source": "毛利润", "target": "净利润", "value": 5.2 }
    ]
  },
  "managementSignals": [
    { "signal": "管理层关键表态/CapEx变化", "interpretation": "背后的真实商业含义", "sentiment": "bullish | bearish | neutral" }
  ],
  "moatAndRisks": {
    "moatCheck": ["本季印证的护城河 1", "护城河 2"],
    "riskWatch": ["需盯防的裂痕或风险 1", "风险 2"]
  },
  "financialLesson": {
    "id": "english-kebab-id",
    "term": "本份财报提炼的 1 个通用财务/商业概念",
    "category": "财务分析",
    "oneLiner": "一句话精准定义",
    "explanation": "结合本份财报拆解该指标怎么看、怎么避坑"
  },
  "reflectionQuestion": "留给我的 1 道深度商业思考题"
}
\`\`\``;
}
