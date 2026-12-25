import type { BriefConceptDraft } from './schema';

export type MarketCode = 'CN' | 'HK' | 'US';
export type CurrencyCode = 'CNY' | 'HKD' | 'USD';
export type HkChannel = 'connect' | 'overseas';
export type AssetType = 'stock' | 'etf' | 'fund';
export type ColorSchemeMode = 'cn' | 'intl';
export type OrderType = 'limit' | 'market';
export type TimeInForce = 'DAY' | 'GTC';
export type PendingOrderStatus = 'pending' | 'filled' | 'cancelled' | 'expired';
export type ExposureRegion = 'CN' | 'HK' | 'US' | 'GLOBAL';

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
  /** 非人民币交易模拟换汇点差成本（已含在 totalFeeCNY 内，供明细拆解） */
  fxSpreadCostCNY?: number;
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
  /** 跨币种交易单边模拟换汇点差（默认 0.002 即 0.2%，可设为 0 关闭） */
  fxSpreadRate?: number;
  /** 全站涨跌配色：cn=红涨绿跌（默认），intl=绿涨红跌 */
  colorScheme?: ColorSchemeMode;
  /** 目标资产配置比例（按真实底层风险暴露，合计 100%，用于每月定投增量再平衡建议） */
  targetAllocation?: Partial<Record<ExposureRegion | 'CASH', number>>;
  applyOverseasCgt: boolean;
  hasW8Ben: boolean;
  benchmarks: string[];
};

export type CashFlowEvent = {
  id: string;
  date: string;
  type: 'initial' | 'monthly_dca' | 'deposit' | 'withdraw' | 'dividend' | 'tax_payment';
  amountCNY: number;
  note: string;
  ticker?: string;
  taxYear?: string;
};

export type FifoLotConsumption = {
  buyDate: string;
  shares: number;
  holdingDays: number;
  costNativePerShare: number;
  costCNYPerShare: number;
  fxRateToCNY: number;
};

export type ReviewVerdict = 'pending' | 'thesis_held' | 'thesis_broken' | 'lucky';

export type TradeTransaction = {
  id: string;
  timestamp: string;
  tradeDate: string;
  side: 'buy' | 'sell';
  orderType?: OrderType;
  limitPrice?: number;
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
  fxSpreadCostCNY?: number;
  grossAmountNative: number;
  grossAmountCNY: number;
  fees: FeeBreakdown;
  /** 对统一人民币现金池的实际变动：买入为负数，卖出为正数（券商结算口径，未扣次年申报的境外个税） */
  netCashImpactCNY: number;
  realizedPnlNative?: number;
  realizedPnlCNY?: number;
  fxPnlCNY?: number;
  estimatedChinaTaxCNY?: number;
  lotBreakdown?: FifoLotConsumption[];
  thesis: string;
  exitCondition?: string;
  linkedBriefId?: string;
  linkedBriefType?: 'daily' | 'weekly' | 'watchlist';
  linkedBriefTitle?: string;
  coachWarningsAck?: string[];
  reviewNote?: string;
  reviewVerdict?: ReviewVerdict;
  fromPendingOrderId?: string;
};

export type PendingOrder = {
  id: string;
  createdAt: string;
  submittedDate: string;
  /** 最早允许撮合的市场本地交易日（避免休市委托被前一日静态收盘价误撮合） */
  eligibleFromDate?: string;
  side: 'buy' | 'sell';
  orderType: OrderType;
  timeInForce: TimeInForce;
  expiresDate?: string;
  ticker: string;
  tencentCode: string;
  name: string;
  market: MarketCode;
  assetType: AssetType;
  currency: CurrencyCode;
  hkChannel?: HkChannel;
  lotSize: number;
  shares: number;
  /** 场外基金申购时按人民币金额委托（待净值公布后折算份额） */
  orderAmountCNY?: number;
  limitPrice?: number;
  referencePrice: number;
  fxRateAtOrder: number;
  /** 买单冻结人民币现金（含预估费用及港股通参考汇率缓冲），卖单为 0 */
  reservedCashCNY: number;
  pendingReason: string;
  thesis: string;
  exitCondition?: string;
  linkedBriefId?: string;
  linkedBriefType?: 'daily' | 'weekly' | 'watchlist';
  linkedBriefTitle?: string;
  coachWarningsAck?: string[];
  status: PendingOrderStatus;
  resolvedAt?: string;
  resolvedReason?: string;
  filledTransactionId?: string;
};

export type CorporateActionEvent = {
  id: string;
  type: 'dividend' | 'split';
  exDate: string;
  ticker: string;
  name: string;
  market: MarketCode;
  currency: CurrencyCode;
  /** dividend: 每股税前分红（原币）；split: 拆股比例（如 10 表示 1 拆 10） */
  value: number;
  sharesEligible: number;
  fxRateToCNY: number;
  grossAmountNative?: number;
  grossAmountCNY?: number;
  withholdingTaxCNY?: number;
  /** 美股/境外港股待次年国内汇算补缴的股息税（CNY） */
  domesticDividendTaxDueCNY?: number;
  netCashCNY?: number;
  note: string;
};

export type TaxSettlementRecord = {
  id: string;
  taxYear: string;
  settledDate: string;
  overseasRealizedPnlCNY: number;
  overseasDividendGrossCNY: number;
  foreignDividendTaxCreditCNY: number;
  taxPaidCNY: number;
  note: string;
};

export type PortfolioLedger = {
  version: number;
  updatedAt: string;
  config: PortfolioConfig;
  cashFlows: CashFlowEvent[];
  transactions: TradeTransaction[];
  pendingOrders?: PendingOrder[];
  corporateActions?: CorporateActionEvent[];
  taxSettlements?: TaxSettlementRecord[];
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
  open?: number;
  high?: number;
  low?: number;
  bid1?: number;
  ask1?: number;
  changePct: number;
  lotSize: number;
  turnoverNative?: number;
  pe?: number;
  /** 总市值（单位：亿原币 10^8，如亿元 CNY / 亿港元 / 亿美元；保留历史字段名兼容缓存） */
  marketCapBillion?: number;
  securityKind?: string;
  high52w?: number;
  low52w?: number;
  limitUp?: number;
  limitDown?: number;
  /** A股场内 ETF / LOF 实时参考净值 IOPV */
  iopv?: number;
  /** A股场内 ETF / LOF 实时溢价率（%，正为溢价，负为折价） */
  premiumRatePct?: number;
  /** 是否为跨境 QDII（场内 QDII ETF/LOF 或场外 QDII 基金） */
  isQdii?: boolean;
  /** 场外基金份额类别（A类/C类） */
  fundShareClass?: 'A' | 'C';
  /** 场外基金最新已公布净值日期（YYYY-MM-DD） */
  navDate?: string;
  /** 下一期预计财报发布日期（YYYY-MM-DD，来自 yfinance 缓存，用于财报窗口期防坑预警） */
  nextEarningsDate?: string;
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
  fxHistory?: Partial<Record<'USD' | 'HKD', BenchmarkSeriesPoint[]>>;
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
  /** 含买入费的摊薄原币成本（用于真实成本基数核算） */
  costNativePerShare: number;
  /** 含买入费的摊薄人民币成本 */
  costCNYPerShare: number;
  /** 不含买入费的原始成交单价（用于收益归因精准拆分股价涨跌 vs 交易费用，避免双扣） */
  rawPriceNative?: number;
  fxRateToCNY: number;
  hkChannel?: HkChannel;
  thesis?: string;
  exitCondition?: string;
};

export type ComputedPosition = {
  ticker: string;
  tencentCode: string;
  name: string;
  market: MarketCode;
  /** 底层真实风险暴露地区（如 A 股纳指 ETF 底层暴露为 US，恒生科技 ETF 为 HK） */
  underlyingRegion: ExposureRegion;
  assetType: AssetType;
  currency: CurrencyCode;
  hkChannel?: HkChannel;
  lotSize: number;
  shares: number;
  /** 挂单卖出中冻结的股数 */
  frozenSellShares: number;
  /** 今日可卖股数（已扣减 A 股 T+1 今日买入及挂单冻结股数） */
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
  /** 该持仓最近或最早的买入理由与退出条件，卖出时自动回显 */
  buyTheses: Array<{ date: string; shares: number; thesis: string; exitCondition?: string }>;
  lots: PositionLot[];
};

export type AnnualOverseasTaxSummary = {
  year: string;
  realizedGainsCNY: number;
  realizedLossesCNY: number;
  netRealizedPnlCNY: number;
  cgtDueCNY: number;
  dividendGrossCNY: number;
  foreignDividendTaxWithheldCNY: number;
  domesticDividendTaxDueCNY: number;
  totalEstimatedTaxCNY: number;
  settledTaxCNY: number;
  remainingTaxDueCNY: number;
  isCurrentYear: boolean;
  txCount: number;
};

export type PortfolioSummary = {
  totalAssetsCNY: number;
  /** 账户名义总现金（含挂单冻结和未交收资金） */
  cashCNY: number;
  /** 当前挂单买单冻结的人民币现金 */
  frozenCashCNY: number;
  /** 场外基金赎回在途未到账资金（境内 T+3 / QDII T+5，到账前既不可取现也不可立即买股） */
  fundInTransitCashCNY: number;
  /** 当前可用于新买入的现金（cashCNY - frozenCashCNY - fundInTransitCashCNY） */
  availableCashCNY: number;
  /** 股票/ETF 卖出后尚未完成交收（可买股、不可出金）的在途资金（A股/美股 T+1，港股 T+2） */
  unsettledCashCNY: number;
  /** 当前可申请出金的现金（max(0, availableCashCNY - unsettledCashCNY)） */
  withdrawableCashCNY: number;
  holdingsValueCNY: number;
  cashRatioPct: number;
  netInvestedCNY: number;
  totalReturnCNY: number;
  totalReturnPct: number;
  unrealizedPnlCNY: number;
  realizedPnlCNY: number;
  /** 扣费后的股价涨跌归因（旧字段兼容） */
  pricePnlTotalCNY: number;
  /** 扣费前的纯粹股价/净值涨跌贡献（用于归因图与 totalFeesPaidCNY 无重算恒等拆解） */
  grossPricePnlTotalCNY: number;
  fxPnlTotalCNY: number;
  totalDividendsCNY: number;
  totalFeesPaidCNY: number;
  totalTaxPaidCNY: number;
  /** 本自然年境外（美股 + 境外直投港股）已实现净盈亏（用于 20% 利得税年内互抵） */
  ytdOverseasRealizedPnlCNY: number;
  /** 本自然年预估应向中国税务申报缴纳的境外个税（含资本利得税 + 境外股息补税） */
  ytdEstimatedOverseasTaxCNY: number;
  /** 往年尚未模拟完成汇算清缴的境外应缴个税总额 */
  priorYearsUnsettledTaxCNY: number;
  /** 全部未缴清的境外预估个税（本年 + 往年未结） */
  totalUnpaidOverseasTaxCNY: number;
  /** 各自然年度境外所得税务汇总表 */
  annualOverseasTaxes: AnnualOverseasTaxSummary[];
  /** 扣减全部未缴预估境外个税后的真实净资产参考 */
  afterTaxTotalAssetsCNY: number;
  xirrPct: number | null;
  twrPct: number | null;
  maxDrawdownPct: number;
  positions: ComputedPosition[];
  activePendingOrders: PendingOrder[];
  /** 按上市市场划分的配置 */
  marketAllocation: Record<MarketCode | 'CASH', number>;
  /** 按底层真实风险暴露划分的配置（跨境 ETF 穿透至底层市场） */
  exposureAllocation: Record<ExposureRegion | 'CASH', number>;
  shadowBenchmarks: Array<{
    ticker: string;
    name: string;
    valueCNY: number;
    returnCNY: number;
    returnPct: number;
    alphaPct: number;
    fxAdjusted: boolean;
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
  lotBreakdown: FifoLotConsumption[];
};

export type SearchCandidate = {
  ticker: string;
  tencentCode: string;
  name: string;
  market: MarketCode;
  assetType: AssetType;
  currency: CurrencyCode;
  tag?: string;
  isQdii?: boolean;
};

export type OrderDraftPreset = {
  side: 'buy' | 'sell';
  ticker?: string;
  market?: MarketCode;
  name?: string;
  assetType?: AssetType;
  tencentCode?: string;
  linkedBriefId?: string;
  linkedBriefType?: 'daily' | 'weekly' | 'watchlist';
  linkedBriefTitle?: string;
  prefillThesis?: string;
};
