import type { BriefConceptDraft } from './schema';

export type MarketCode = 'CN' | 'HK' | 'US';
export type CurrencyCode = 'CNY' | 'HKD' | 'USD';
export type HkChannel = 'connect' | 'overseas';
export type AssetType = 'stock' | 'etf';

export type FeeItem = {
  label: string;
  amountNative: number;
  amountCNY: number;
  rateDesc: string;
  explanation: string;
};

export type FeeBreakdown = {
  currency: CurrencyCode;
  items: FeeItem[];
  totalFeeNative: number;
  totalFeeCNY: number;
  effectiveFeeRatePct: number;
  /** 仅针对卖出：中国大陆居民预估应补缴的境外资本利得税（20%，已考虑同年度盈亏互抵） */
  estimatedOverseasCgtCNY: number;
  /** 境外个税计算说明 */
  overseasTaxNote: string;
  /** A股/港股/美股股息红利税提示 */
  dividendTaxHint: string;
};

export type PortfolioConfig = {
  initialCashCNY: number;
  monthlyDepositCNY: number;
  defaultHkChannel: HkChannel;
  startDate: string;
  commissionRates: {
    cnRate: number;
    cnMinCNY: number;
    hkConnectRate: number;
    hkConnectMinHKD: number;
    hkOverseasPlatformHKD: number;
    usPerShareUSD: number;
    usMinUSD: number;
  };
  applyOverseasCgt: boolean;
  hasW8Ben: boolean;
  benchmarks: string[];
};

export type CashFlowEvent = {
  id: string;
  date: string;
  type: 'initial' | 'monthly_dca' | 'deposit' | 'withdraw' | 'dividend';
  amountCNY: number;
  note: string;
  ticker?: string;
};

export type TradeTransaction = {
  id: string;
  timestamp: string;
  tradeDate: string;
  side: 'buy' | 'sell';
  ticker: string;
  tencentCode: string;
  name: string;
  market: MarketCode;
  assetType: AssetType;
  currency: CurrencyCode;
  hkChannel?: HkChannel;
  lotSize: number;
  shares: number;
  price: number;
  fxRateToCNY: number;
  grossAmountNative: number;
  grossAmountCNY: number;
  fees: FeeBreakdown;
  /** 对统一人民币现金池的实际变动：买入为负数，卖出为正数（券商结算口径，未扣次年申报的境外个税） */
  netCashImpactCNY: number;
  realizedPnlNative?: number;
  realizedPnlCNY?: number;
  fxPnlCNY?: number;
  estimatedChinaTaxCNY?: number;
  thesis: string;
  linkedBriefId?: string;
  coachWarningsAck?: string[];
};

export type PortfolioLedger = {
  version: number;
  updatedAt: string;
  config: PortfolioConfig;
  cashFlows: CashFlowEvent[];
  transactions: TradeTransaction[];
};

export type QuoteSnapshot = {
  ticker: string;
  tencentCode: string;
  name: string;
  market: MarketCode;
  assetType: AssetType;
  currency: CurrencyCode;
  price: number;
  prevClose: number;
  changePct: number;
  lotSize: number;
  high52w?: number;
  low52w?: number;
  limitUp?: number;
  limitDown?: number;
  quoteTime?: string;
  isLive?: boolean;
};

export type BenchmarkSeriesPoint = {
  date: string;
  close: number;
};

export type MarketCache = {
  updatedAt: string;
  fxRates: Record<CurrencyCode, number>;
  quotes: Record<string, QuoteSnapshot>;
  benchmarkHistory: Record<string, BenchmarkSeriesPoint[]>;
};

export type PortfolioDailySnapshot = {
  date: string;
  totalAssetsCNY: number;
  cashCNY: number;
  holdingsValueCNY: number;
  netInvestedCNY: number;
  twrIndex: number;
  benchmarkReturnsPct?: Record<string, number>;
};

export type SnapshotsStore = {
  updatedAt: string;
  snapshots: PortfolioDailySnapshot[];
};

export type PositionLot = {
  tradeDate: string;
  shares: number;
  costNativePerShare: number;
  costCNYPerShare: number;
  fxRateToCNY: number;
  hkChannel?: HkChannel;
};

export type ComputedPosition = {
  ticker: string;
  tencentCode: string;
  name: string;
  market: MarketCode;
  assetType: AssetType;
  currency: CurrencyCode;
  hkChannel?: HkChannel;
  lotSize: number;
  shares: number;
  /** 今日可卖股数（A股受 T+1 限制，当日新买非 T+0 ETF 不可当日卖） */
  sellableSharesToday: number;
  avgCostNative: number;
  avgCostCNY: number;
  avgFxRate: number;
  currentPrice: number;
  currentFxRate: number;
  marketValueNative: number;
  marketValueCNY: number;
  costBasisNative: number;
  costBasisCNY: number;
  unrealizedPnlNative: number;
  unrealizedPnlCNY: number;
  unrealizedPnlPct: number;
  /** 股价变动带来的盈亏（按买入汇率折算） */
  pricePnlCNY: number;
  /** 汇率波动带来的盈亏 */
  fxPnlCNY: number;
  weightPct: number;
  holdingDaysAvg: number;
  earliestBuyDate: string;
  lots: PositionLot[];
};

export type PortfolioSummary = {
  totalAssetsCNY: number;
  cashCNY: number;
  holdingsValueCNY: number;
  cashRatioPct: number;
  netInvestedCNY: number;
  totalReturnCNY: number;
  totalReturnPct: number;
  unrealizedPnlCNY: number;
  realizedPnlCNY: number;
  pricePnlTotalCNY: number;
  fxPnlTotalCNY: number;
  totalDividendsCNY: number;
  totalFeesPaidCNY: number;
  /** 本自然年境外（美股 + 境外直投港股）已实现净盈亏（用于 20% 利得税年内互抵） */
  ytdOverseasRealizedPnlCNY: number;
  /** 本自然年预估应向中国税务申报缴纳的境外资本利得税 */
  ytdEstimatedOverseasTaxCNY: number;
  /** 扣减本年预估境外个税后的真实净资产参考 */
  afterTaxTotalAssetsCNY: number;
  xirrPct: number | null;
  twrPct: number | null;
  maxDrawdownPct: number;
  positions: ComputedPosition[];
  marketAllocation: Record<MarketCode | 'CASH', number>;
  shadowBenchmarks: Array<{
    ticker: string;
    name: string;
    valueCNY: number;
    returnCNY: number;
    returnPct: number;
    alphaPct: number;
  }>;
  holdingDaysSinceStart: number;
};

export type CoachAlertSeverity = 'block' | 'warn';

export type CoachAlert = {
  id: string;
  severity: CoachAlertSeverity;
  title: string;
  reason: string;
  suggestion: string;
  conceptDraft?: BriefConceptDraft;
};

export type SellPreviewResult = {
  grossNative: number;
  grossCNY: number;
  fees: FeeBreakdown;
  brokerProceedsNative: number;
  brokerProceedsCNY: number;
  costBasisNative: number;
  costBasisCNY: number;
  realizedPnlNative: number;
  realizedPnlCNY: number;
  pricePnlCNY: number;
  fxPnlCNY: number;
  /** 扣除交易费 & 预估中国居民境外个税后的真实落袋金额（CNY） */
  netAfterChinaTaxCNY: number;
  netAfterChinaTaxPnlCNY: number;
  netReturnPct: number;
  ytdOverseasBeforeCNY: number;
  ytdOverseasAfterCNY: number;
  incrementalOverseasTaxCNY: number;
  holdingDaysWeighted: number;
};

export type SearchCandidate = {
  ticker: string;
  tencentCode: string;
  name: string;
  market: MarketCode;
  assetType: AssetType;
  currency: CurrencyCode;
};
