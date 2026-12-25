import type { ConceptsStore, WatchlistCompany, WatchlistConfig } from '../types/schema';
import { todayISO } from './portfolioEngine';

/** 严格计算 ISO-8601 周数（YYYY-Www），与 Python datetime.isocalendar() 100% 一致 */
export function getIsoWeekString(date = new Date()): string {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function buildDailyPrompt(
  watchlist: WatchlistConfig,
  conceptsStore: ConceptsStore,
  customTopic?: string,
): string {
  const today = todayISO();
  const watchlistText = watchlist.companies.map((c) => `${c.name}(${c.ticker})`).join('、');
  const masteredTerms = conceptsStore.concepts
    .filter((c) => c.mastery >= 2)
    .map((c) => c.term);
  const masteredText = masteredTerms.length
    ? masteredTerms.join('、')
    : '（暂无已掌握词条，请优先提炼 2~3 个入门金融/经济概念）';

  const topicInstruction = customTopic?.trim()
    ? `请结合联网搜索，重点覆盖我指定的主题并补足到 **至少 5 个昨日全球股市大幅波动板块案例**：\n> ${customTopic.trim()}`
    : `请联网核验最近一个完整交易日全球股市（美股、港股、A股、日欧）的行情数据与财经新闻，挑选 **至少 5 个昨日波动最显著的板块/领域案例**（拒绝空洞宏观套话，必须用真实股价涨跌+具体新闻原因讲透世界经济运转规则）。`;

  return `你是我的全球股市复盘与世界经济规律导师，专门面向**金融小白**，用**真实股市大涨大跌案例**讲明白世界经济运转的规则。今天是 ${today}。

${topicInstruction}

## 我的行业龙头观察池（用于分析传导联动）
${watchlistText}

## 我已经掌握的概念（严格跳过，不要重复科普）
${masteredText}

## 输出要求
1. \`sectorCases\` 必须包含 **至少 5 个** 不同板块/领域的昨日真实波动案例。
2. 每个案例必须包含：板块与头部公司真实涨跌幅（\`movers\`）、引起波动的新闻简报（\`triggerNews\`）、3~4 步清晰的因果传导链（\`causalChain\`）、以及 1 条可迁移的「世界经济运转规则」（\`economicRule\`，配生活类比）。
3. 严禁编造虚假涨跌幅；严格输出 **纯 JSON**（不要包裹多余文字）：

\`\`\`json
{
  "schemaVersion": 2,
  "date": "${today}",
  "id": "${today}",
  "tradingDate": "${today}",
  "title": "概括昨日全球股市主线的中文标题（<= 28 字）",
  "summary": "2~3 句大白话总结昨日全球资金在炒什么、在怕什么。",
  "category": "全球市场异动",
  "readingMinutes": 8,
  "marketSnapshot": [
    { "symbol": "^GSPC", "name": "标普500", "region": "US", "close": "5,920.0", "changePct": -1.12, "changeDisplay": "-1.12%" },
    { "symbol": "^NDX", "name": "纳斯达克100", "region": "US", "close": "21,100.0", "changePct": -1.65, "changeDisplay": "-1.65%" },
    { "symbol": "^TNX", "name": "10年美债收益率", "region": "MACRO", "close": "4.45%", "changePct": 1.8, "changeDisplay": "+8bp" }
  ],
  "sectorCases": [
    {
      "id": "sector-slug",
      "sector": "板块名称（如：AI 算力与半导体）",
      "etfSymbol": "SMH",
      "sectorChangePct": -3.12,
      "sectorChangeDisplay": "-3.12%",
      "direction": "down",
      "headline": "一句话点明涨跌与直接诱因（<= 32 字）",
      "movers": [
        { "ticker": "NVDA", "company": "英伟达", "changePct": -4.25, "changeDisplay": "-4.25%", "price": "$132.40", "role": "AI 算力芯片霸主" }
      ],
      "triggerNews": [
        { "summary": "具体新闻事实简报（60~100 字，说清人、事、数据）", "sourceName": "CNBC", "title": "原始标题", "url": "https://..." }
      ],
      "causalChain": [
        "【触发事件】发生了什么超出预期的事",
        "【商业/资金传导】这如何改变行业收入、成本或全球资金成本",
        "【股价结果】为什么资金集体买入或卖出这些龙头股"
      ],
      "economicRule": {
        "title": "规律标题（如：利率与科技股的跷跷板效应）",
        "principle": "100~150 字大白话解释底层世界经济运转规则",
        "analogy": "一句一看就懂的生活类比"
      },
      "marketDivergence": "一句话说明市场上看多与看空的分歧",
      "watchlistLink": "如果关联观察池公司，点明传导关系"
    }
  ],
  "newConcepts": [
    {
      "id": "english-kebab-id",
      "term": "中文概念名（English Term）",
      "category": "宏观金融 | 股市机制 | 产业周期 | 财务分析 | 地缘贸易",
      "oneLiner": "一句话大白话定义",
      "explanation": "100~160 字结合今日案例的通俗解释",
      "analogy": "一句生活化类比"
    }
  ],
  "watchlistImpacts": [
    { "ticker": "NVDA", "company": "英伟达", "direction": "negative", "magnitude": "high", "transmission": "具体传导链" }
  ],
  "sources": [{ "name": "来源媒体", "title": "报道标题", "url": "https://..." }]
}
\`\`\``;
}

export function buildWeeklyEarningsPrompt(
  company: WatchlistCompany,
  conceptsStore: ConceptsStore,
): string {
  const now = new Date();
  const today = todayISO();
  const weekStr = getIsoWeekString(now);
  const masteredTerms = conceptsStore.concepts
    .filter((c) => c.mastery >= 2)
    .map((c) => c.term)
    .join('、');

  return `你是专门面向**金融小白**的商业与财报解剖导师。今天是 ${today}（${weekStr}）。

请帮我把 **${company.name}（${company.ticker}，所属领域：${company.sector}）** 最新一期公开季报/年报翻译成**零基础小白也能完全看懂**的商业体检报告（请联网核验官方真实数据；若我下方粘贴了脚本拉取的真实财务表，请严格以提供数字为准，严禁编造）。

## 重点盯盘指标
${company.focusMetrics.join('、')}

## 我已掌握的财务概念（避开重复基础科普，挑 1 个新财务知识点）
${masteredTerms || '（暂无）'}

## 小白友好写作要求
1. 先用 \`beginnerIntro\` 用 2~3 句完全大白话讲透公司怎么赚钱 + 体检总评；
2. 每个 \`keyMetrics\` 必须包含 \`plainExplanation\`（大白话这是啥）、\`benchmark\`（行业参照尺：算好还是差）和 \`verdict\`；
3. 必须包含 \`marketReaction\`（财报发布后的股价真实反应与华尔街预期差）；
4. 必须包含 \`chartGuides\`（教小白怎么看季度趋势图，并用「每卖 100 元钱流去哪儿了」拆解桑基图）；
5. 必须包含 \`jargonBuster\`（把本份财报里出现的 5~7 个专业缩写/词条如 GAAP、毛利率、YoY、pct、CapEx 等用人话解释清楚）；
6. 严格输出 **纯 JSON**：

\`\`\`json
{
  "id": "${weekStr}-${company.ticker}",
  "week": "${weekStr}",
  "publishedDate": "${today}",
  "ticker": "${company.ticker}",
  "company": "${company.name}",
  "period": "例如 FY2026 Q3",
  "businessModelTag": "${company.businessModel}",
  "readingMinutes": 15,
  "dataSourceNote": "公开季报 / Yahoo Finance / SEC EDGAR",
  "beginnerIntro": {
    "howItMakesMoney": "2~3 句完全大白话讲透怎么赚钱",
    "oneLineVerdict": "一句话财报体检结论",
    "keyTakeaway": "小白读完最该记住的 1 件事"
  },
  "executiveSummary": "3 句话讲透本季核心商业变化。",
  "marketReaction": {
    "priceMove": "财报发布后的真实股价涨跌",
    "whyMarketReacted": "大白话解释为什么股价这样走",
    "expectationGap": "市场机构最在意的预期差"
  },
  "keyMetrics": [
    {
      "label": "单季总营收",
      "value": "$xx.xB",
      "yoy": "+xx%",
      "trend": "up",
      "note": "核心驱动项",
      "plainExplanation": "大白话：一个季度总共卖出去多少钱的货",
      "benchmark": "行业对照尺：这个增速在同行业算什么水平",
      "verdict": "great"
    }
  ],
  "quarterlyTrend": {
    "quarters": ["Q1", "Q2", "Q3", "Q4"],
    "revenue": [10, 12, 14, 16],
    "netIncome": [3, 4, 4.5, 5.2],
    "grossMarginPct": [50, 51, 52, 53],
    "unit": "十亿美元 ($B)"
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
  "chartGuides": {
    "trendGuide": {
      "howToRead": "教小白怎么看柱状图与折线",
      "takeaways": ["读图结论1", "读图结论2"]
    },
    "sankeyGuide": {
      "howToRead": "用每卖100元钱流向哪里的直白方式解读桑基图",
      "per100Breakdown": [
        { "label": "直接生产成本", "amount": "约 44 元", "desc": "原料与制造开销" },
        { "label": "研发与运营", "amount": "约 24 元", "desc": "研发、工资与税费" },
        { "label": "最终纯利润", "amount": "约 32 元", "desc": "落袋为安的净赚" }
      ],
      "takeaways": ["桑基图洞察1", "桑基图洞察2"]
    }
  },
  "jargonBuster": [
    { "term": "毛利率", "plain": "卖 100 块扣掉直接成本还剩多少，体现有没有定价权", "example": "普通制造业约 15%~25%" }
  ],
  "managementSignals": [
    { "signal": "管理层关键表态/CapEx变化", "interpretation": "大白话翻译背后的真实含义", "sentiment": "bullish" }
  ],
  "moatAndRisks": {
    "moatCheck": ["本季印证的护城河 1", "护城河 2"],
    "riskWatch": ["需盯防的风险 1", "风险 2"]
  },
  "financialLesson": {
    "id": "english-kebab-id",
    "term": "本份财报提炼的 1 个通用财务概念",
    "category": "财务分析",
    "oneLiner": "一句话大白话定义",
    "explanation": "结合本份财报拆解怎么看、怎么避坑",
    "analogy": "一句生活类比"
  }
}
\`\`\``;
}
