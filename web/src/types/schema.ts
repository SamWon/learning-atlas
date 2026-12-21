export type PerspectiveDetail = {
  stance: string;
  points: string[];
  underlyingInterest: string;
};

export type BriefConceptDraft = {
  id: string;
  term: string;
  category: string;
  oneLiner: string;
  explanation: string;
  analogy?: string;
};

export type WatchlistImpact = {
  ticker: string;
  company: string;
  direction: 'positive' | 'negative' | 'mixed' | 'neutral';
  magnitude: 'high' | 'medium' | 'low';
  transmission: string;
};

export type MarketIndexSnapshot = {
  symbol: string;
  name: string;
  region: string;
  close: string;
  changePct: number;
  changeDisplay: string;
  tradingDate?: string;
};

export type StockMoverQuote = {
  ticker: string;
  company: string;
  changePct: number;
  changeDisplay: string;
  price?: string;
  role: string;
};

export type TriggerNewsItem = {
  summary: string;
  sourceName: string;
  title?: string;
  url?: string;
};

export type SectorSwingCase = {
  id: string;
  sector: string;
  etfSymbol?: string;
  sectorChangePct: number;
  sectorChangeDisplay: string;
  direction: 'up' | 'down' | 'mixed';
  headline: string;
  movers: StockMoverQuote[];
  triggerNews: TriggerNewsItem[];
  causalChain: string[];
  economicRule: {
    title: string;
    principle: string;
    analogy?: string;
  };
  marketDivergence?: string;
  watchlistLink?: string;
};

export type DailyBrief = {
  schemaVersion?: 1 | 2;
  date: string;
  id: string;
  tradingDate?: string;
  title: string;
  summary?: string;
  category: string;
  readingMinutes?: number;
  // V2: 每日 5 大板块异动分析（真实行情 -> 原因新闻 -> 因果传导链 -> 世界经济规则）
  marketSnapshot?: MarketIndexSnapshot[];
  sectorCases?: SectorSwingCase[];
  // V1: 兼容旧版多视角简报字段
  facts?: string[];
  perspectives?: {
    western: PerspectiveDetail;
    chinese: PerspectiveDetail;
    market: PerspectiveDetail;
  };
  newConcepts: BriefConceptDraft[];
  watchlistImpacts?: WatchlistImpact[];
  followUpQuestion?: string;
  sources?: Array<{ name: string; title: string; url: string }>;
};

export type WeeklyKeyMetric = {
  label: string;
  value: string;
  yoy: string;
  trend: 'up' | 'down' | 'flat';
  note?: string;
  // 金融小白友好增强字段
  plainExplanation?: string;
  benchmark?: string;
  verdict?: 'great' | 'good' | 'watch' | 'warn';
};

export type Per100BreakdownItem = {
  label: string;
  amount: string;
  desc: string;
};

export type JargonItem = {
  term: string;
  plain: string;
  example?: string;
};

export type WeeklyDeepDive = {
  id: string;
  week: string;
  publishedDate: string;
  ticker: string;
  company: string;
  period: string;
  businessModelTag: string;
  readingMinutes?: number;
  dataSourceNote?: string;
  // 金融小白友好模块
  beginnerIntro?: {
    howItMakesMoney: string;
    oneLineVerdict: string;
    keyTakeaway: string;
  };
  executiveSummary: string;
  marketReaction?: {
    priceMove: string;
    whyMarketReacted: string;
    expectationGap: string;
  };
  keyMetrics: WeeklyKeyMetric[];
  quarterlyTrend?: {
    quarters: string[];
    revenue: number[];
    netIncome: number[];
    grossMarginPct: number[];
    unit: string;
  };
  revenueFlow?: {
    unit: string;
    nodes: Array<{ name: string }>;
    links: Array<{ source: string; target: string; value: number }>;
  };
  chartGuides?: {
    trendGuide?: {
      howToRead: string;
      takeaways: string[];
    };
    sankeyGuide?: {
      howToRead: string;
      per100Breakdown?: Per100BreakdownItem[];
      takeaways: string[];
    };
  };
  jargonBuster?: JargonItem[];
  managementSignals: Array<{
    signal: string;
    interpretation: string;
    sentiment: 'bullish' | 'bearish' | 'neutral';
  }>;
  moatAndRisks: {
    moatCheck: string[];
    riskWatch: string[];
  };
  financialLesson?: BriefConceptDraft;
  reflectionQuestion?: string;
};

export type MasteryLevel = 0 | 1 | 2 | 3;

export type ConceptEntry = BriefConceptDraft & {
  mastery: MasteryLevel;
  firstSeenDate: string;
  linkedEvents: Array<{ type: 'daily' | 'weekly'; id: string; title: string }>;
  personalNote?: string;
};

export type ConceptsStore = {
  updatedAt: string;
  concepts: ConceptEntry[];
};

export type WatchlistCompany = {
  ticker: string;
  name: string;
  market: 'US' | 'HK' | 'CN' | 'EU';
  dataSource: string;
  sector: string;
  businessModel: string;
  focusMetrics: string[];
  keywords: string[];
};

export type WatchlistConfig = {
  version: string;
  updatedAt: string;
  description: string;
  companies: WatchlistCompany[];
  macroKeywords: string[];
};
