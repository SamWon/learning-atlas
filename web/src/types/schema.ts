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

export type DailyBrief = {
  date: string;
  id: string;
  title: string;
  category: string;
  readingMinutes?: number;
  facts: string[];
  perspectives: {
    western: PerspectiveDetail;
    chinese: PerspectiveDetail;
    market: PerspectiveDetail;
  };
  newConcepts: BriefConceptDraft[];
  watchlistImpacts: WatchlistImpact[];
  followUpQuestion?: string;
  sources?: Array<{ name: string; title: string; url: string }>;
};

export type WeeklyKeyMetric = {
  label: string;
  value: string;
  yoy: string;
  trend: 'up' | 'down' | 'flat';
  note?: string;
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
  executiveSummary: string;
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
