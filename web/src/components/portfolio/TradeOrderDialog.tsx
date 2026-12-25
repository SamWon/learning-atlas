import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  BookPlus,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { BriefConceptDraft, WatchlistConfig } from '../../types/schema';
import type {
  CoachAlert,
  CurrencyCode,
  HkChannel,
  MarketCache,
  MarketCode,
  OrderDraftPreset,
  OrderType,
  PendingOrder,
  PortfolioLedger,
  PortfolioSummary,
  QuoteSnapshot,
  SearchCandidate,
  TimeInForce,
  TradeTransaction,
} from '../../types/portfolio';
import {
  detectFundShareClass,
  fetchLiveQuotes,
  getDefaultLotSize,
  getMarketSessionHint,
  getOtcFundCutoffInfo,
  getUnderlyingExposure,
  isQdiiSecurity,
  marketToCurrency,
  POPULAR_ETFS,
  POPULAR_OTC_FUNDS,
  searchSecurities,
  tickerToTencentCode,
} from '../../lib/marketApi';
import { buildSellPreview, calculateTradeFees, normalizePortfolioConfig } from '../../lib/taxEngine';
import { evaluateTradeCoach } from '../../lib/tradeCoach';
import { evaluateOrderRouting } from '../../lib/orderMatcher';
import { daysBetween, todayISO } from '../../lib/portfolioEngine';
import { getSignedMoveTone } from '../../lib/colorScheme';

type Props = {
  open: boolean;
  initialDraft: OrderDraftPreset | null;
  watchlist: WatchlistConfig;
  ledger: PortfolioLedger;
  summary: PortfolioSummary;
  marketCache: MarketCache;
  liveQuotes: Record<string, QuoteSnapshot>;
  liveFxRates: Record<CurrencyCode, number> | null;
  onQuoteFetched: (q: QuoteSnapshot) => void;
  onClose: () => void;
  onSubmitTrade: (tx: TradeTransaction) => Promise<void>;
  onSubmitPendingOrder: (order: PendingOrder) => Promise<void>;
  onAddConcept: (concept: BriefConceptDraft) => Promise<void>;
};

const MARKET_BADGE: Record<MarketCode, { label: string; cls: string }> = {
  CN: { label: 'A股', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  HK: { label: '港股', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  US: { label: '美股', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
};

const CURRENCY_SYMBOL: Record<CurrencyCode, string> = {
  CNY: '¥',
  HKD: 'HK$',
  USD: '$',
};

const THESIS_PRESETS_BUY = [
  '宽基 ETF / 指数联接基金长期定投，分享经济与指数复利',
  '行业龙头护城河稳固，计划持有 3 年以上',
  '估值回调分批建仓，保留现金不梭哈',
];

const EXIT_PRESETS_BUY = [
  '核心业务营收增速连续两季明显放缓，或毛利率趋势性下滑',
  '行业竞争格局恶化，公司护城河被颠覆',
  '估值明显透支未来数年增长，分批止盈再平衡',
];

const THESIS_PRESETS_SELL = [
  '公司基本面或竞争格局发生变化，理性止盈/止损',
  '达到长期目标估值区间，分批兑现利润',
  '优化组合仓位结构，降低单一标的集中度',
];

function fmtMoney(n: number, sym = '¥'): string {
  const sign = n < 0 ? '-' : '';
  return `${sign}${sym}${Math.abs(n).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtMarketCap(billion: number, curSym: string): string {
  if (billion >= 10000) return `${curSym}${(billion / 10000).toFixed(2)}万亿`;
  if (billion >= 100) return `${curSym}${billion.toFixed(0)}亿`;
  return `${curSym}${billion.toFixed(1)}亿`;
}

function fmtTurnover(nativeAmt: number, curSym: string): string {
  if (nativeAmt >= 1e8) return `${curSym}${(nativeAmt / 1e8).toFixed(2)}亿`;
  if (nativeAmt >= 1e4) return `${curSym}${(nativeAmt / 1e4).toFixed(0)}万`;
  return `${curSym}${nativeAmt.toFixed(0)}`;
}

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function formatPriceStr(price: number, isFund = false) {
  if (isFund) return price.toFixed(4);
  return price.toFixed(price < 10 ? 3 : 2);
}

function CoachNotice({
  alert,
  saved,
  onSave,
}: {
  alert: CoachAlert;
  saved: boolean;
  onSave: (concept: BriefConceptDraft) => Promise<void>;
}) {
  const blocked = alert.severity === 'block';
  const Icon = blocked ? ShieldAlert : AlertTriangle;
  const concept = alert.conceptDraft;
  return (
    <details
      open={blocked}
      className={`group rounded-xl p-3 text-[13px] leading-relaxed ${
        blocked ? 'bg-rose-50 text-rose-900' : 'bg-amber-50 text-amber-950'
      }`}
    >
      <summary className="flex cursor-pointer list-none items-start gap-2 font-semibold">
        <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span className="flex-1">{alert.title}</span>
        <ChevronDown className="mt-0.5 size-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <p className="mt-2">{alert.reason}</p>
      <p className="mt-1 font-medium">{alert.suggestion}</p>
      {concept && (
        <button
          type="button"
          onClick={() => onSave(concept)}
          disabled={saved}
          className="mt-2 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-xs"
        >
          {saved ? (
            <>
              <Check className="size-4 text-emerald-600" />
              已收录词典
            </>
          ) : (
            <>
              <BookPlus className="size-4 text-blue-600" />
              收录进词典
            </>
          )}
        </button>
      )}
    </details>
  );
}

export function TradeOrderDialog({
  open,
  initialDraft,
  watchlist,
  ledger,
  summary,
  marketCache,
  liveQuotes,
  liveFxRates,
  onQuoteFetched,
  onClose,
  onSubmitTrade,
  onSubmitPendingOrder,
  onAddConcept,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const config = useMemo(() => normalizePortfolioConfig(ledger.config), [ledger.config]);
  const colorScheme = config.colorScheme ?? 'cn';

  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<OrderType>('limit');
  const [timeInForce, setTimeInForce] = useState<TimeInForce>('DAY');
  const [limitPriceText, setLimitPriceText] = useState('');
  const [limitPriceTouched, setLimitPriceTouched] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchCandidate[]>([]);

  const [selected, setSelected] = useState<SearchCandidate>({
    ticker: '510300.SS',
    tencentCode: 'sh510300',
    name: '沪深300ETF',
    market: 'CN',
    assetType: 'etf',
    currency: 'CNY',
  });
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [hkChannel, setHkChannel] = useState<HkChannel>(config.defaultHkChannel);
  const [useCustomPriceDate, setUseCustomPriceDate] = useState(false);
  const [tradeDate, setTradeDate] = useState(() => todayISO());
  const [customPrice, setCustomPrice] = useState('');
  const [customPriceTouched, setCustomPriceTouched] = useState(false);
  const [customFxText, setCustomFxText] = useState('');
  const [sharesText, setSharesText] = useState('100');
  const [fundAmountText, setFundAmountText] = useState('1500');
  const [thesis, setThesis] = useState('');
  const [exitCondition, setExitCondition] = useState('');
  const [linkedRef, setLinkedRef] = useState<{
    id?: string;
    type?: 'daily' | 'weekly' | 'watchlist';
    title?: string;
  }>({});
  const [ackWarnings, setAckWarnings] = useState(false);
  const [savedConceptIds, setSavedConceptIds] = useState<Set<string>>(() => new Set());
  const [picker, setPicker] = useState<'initial' | 'change' | null>('initial');
  const [hasEnteredForm, setHasEnteredForm] = useState(false);
  const [openedWithPreset, setOpenedWithPreset] = useState(false);
  const [pickedFromList, setPickedFromList] = useState(false);
  const [activeCandidateIdx, setActiveCandidateIdx] = useState(0);
  const [quoteRefreshNonce, setQuoteRefreshNonce] = useState(0);
  const picking = picker !== null;
  const searchRef = useRef<HTMLInputElement>(null);
  const lastSearchedQueryRef = useRef('');
  const selectSearchOnFocusRef = useRef(false);
  const [pool, setPool] = useState<'etf' | 'fund' | 'watchlist'>('etf');
  const [reviewedOrder, setReviewedOrder] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fxRates: Record<CurrencyCode, number> = useMemo(
    () => ({
      CNY: 1,
      USD: liveFxRates?.USD ?? marketCache.fxRates?.USD ?? 7.0,
      HKD: liveFxRates?.HKD ?? marketCache.fxRates?.HKD ?? 0.9,
    }),
    [liveFxRates, marketCache],
  );

  // 打开弹窗时初始化选中标的与方向
  useEffect(() => {
    if (!open) return;
    const hasPreset = Boolean(initialDraft?.ticker);
    setPicker(hasPreset ? null : 'initial');
    setHasEnteredForm(hasPreset);
    setOpenedWithPreset(hasPreset);
    setPickedFromList(false);
    setActiveCandidateIdx(0);
    setPool('etf');
    setReviewedOrder(null);
    setOrderType('limit');
    setTimeInForce('DAY');
    setCustomPrice('');
    setCustomPriceTouched(false);
    setCustomFxText('');
    setSearchQuery('');
    setSearchResults([]);
    lastSearchedQueryRef.current = '';
    selectSearchOnFocusRef.current = false;
    setSearching(false);
    setUseCustomPriceDate(false);
    setTradeDate(todayISO());
    setFundAmountText(String(config.monthlyDepositCNY || 1500));
    setThesis(initialDraft?.prefillThesis ?? '');
    setExitCondition('');
    setLinkedRef({
      id: initialDraft?.linkedBriefId,
      type: initialDraft?.linkedBriefType,
      title: initialDraft?.linkedBriefTitle,
    });
    setAckWarnings(false);
    setLimitPriceTouched(false);
    setSubmitError(null);

    const nextSide = initialDraft?.side ?? 'buy';
    setSide(nextSide);

    if (initialDraft?.ticker) {
      const cached = liveQuotes[initialDraft.ticker] ?? marketCache.quotes[initialDraft.ticker];
      const market = initialDraft.market ?? cached?.market ?? 'US';
      const assetType =
        initialDraft.assetType ??
        cached?.assetType ??
        (initialDraft.ticker.toUpperCase().endsWith('.OF') ? 'fund' : 'stock');
      const cand: SearchCandidate = {
        ticker: initialDraft.ticker,
        tencentCode:
          initialDraft.tencentCode ||
          cached?.tencentCode ||
          tickerToTencentCode(initialDraft.ticker, market, assetType),
        name: initialDraft.name || cached?.name || initialDraft.ticker,
        market,
        assetType,
        currency: cached?.currency ?? marketToCurrency(market),
      };
      setSelected(cand);
      setLimitPriceText(cached ? String(cached.price) : '');
      const pos = summary.positions.find((p) => p.ticker === cand.ticker);
      if (pos?.hkChannel) setHkChannel(pos.hkChannel);
      else setHkChannel(config.defaultHkChannel);

      if (nextSide === 'sell' && pos) {
        setSharesText(String(pos.sellableSharesToday || pos.shares));
      } else {
        const lot = cached?.lotSize ?? getDefaultLotSize(cand.ticker, cand.market, cand.assetType);
        setSharesText(String(lot));
      }
    } else {
      setHkChannel(config.defaultHkChannel);
      const defaultEtf = POPULAR_ETFS[0];
      const cached = liveQuotes[defaultEtf.ticker] ?? marketCache.quotes[defaultEtf.ticker];
      setSelected(defaultEtf);
      setLimitPriceText(cached ? String(cached.price) : '');
      setSharesText(String(defaultEtf.lotSize));
    }
  }, [open, initialDraft]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  // Safari fallback for closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let downOutside = false;
    const onDown = (e: PointerEvent) => {
      downOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (downOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  // 拉取最新行情/基金净值并同步默认限价
  useEffect(() => {
    if (!open || picking) return;
    let active = true;
    setLoadingQuote(true);
    fetchLiveQuotes([selected])
      .then((res) => {
        const q = res[selected.ticker];
        if (!active || !q) return;
        onQuoteFetched(q);
        setLimitPriceText((prev) => (limitPriceTouched && prev ? prev : String(q.price)));
        if (side === 'buy' && q.market === 'HK') {
          const initialLot =
            marketCache.quotes[q.ticker]?.lotSize ?? getDefaultLotSize(q.ticker, q.market, q.assetType);
          setSharesText((prev) => (prev === String(initialLot) ? String(q.lotSize) : prev));
        }
      })
      .finally(() => {
        if (active) setLoadingQuote(false);
      });
    return () => {
      active = false;
    };
  }, [open, picking, selected.ticker, side, quoteRefreshNonce]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!open || !picking || side !== 'buy' || !q) {
      setSearching(false);
      return;
    }
    if (lastSearchedQueryRef.current === q) {
      setSearching(false);
      return;
    }
    let active = true;
    const timer = window.setTimeout(async () => {
      const list = await searchSecurities(q);
      if (active) {
        lastSearchedQueryRef.current = q;
        setSearchResults(list);
        setSearching(false);
      }
    }, 280);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, picking, side, searchQuery]);

  const watchSecurities = useMemo(
    () =>
      watchlist.companies.flatMap<SearchCandidate>((company) => {
        const { ticker, market } = company;
        if (market === 'EU') return [];
        return [
          {
            ticker,
            market,
            name: company.name.split('（')[0],
            assetType: 'stock',
            tencentCode: tickerToTencentCode(ticker, market, 'stock'),
            currency: marketToCurrency(market),
            tag: company.sector,
          },
        ];
      }),
    [watchlist],
  );

  const candidates = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      if (pool === 'etf') return POPULAR_ETFS;
      if (pool === 'fund') return POPULAR_OTC_FUNDS;
      return watchSecurities;
    }
    const localPool: SearchCandidate[] = [...POPULAR_ETFS, ...POPULAR_OTC_FUNDS, ...watchSecurities];
    const local = localPool.filter((c) =>
      [c.name, c.ticker, c.tencentCode, c.tag, marketCache.quotes[c.ticker]?.name].some((s) =>
        s?.toLowerCase().includes(query),
      ),
    );
    const merged = [
      ...local,
      ...searchResults.filter((c) => !local.some((l) => l.ticker === c.ticker)),
    ];
    const exact = (c: SearchCandidate) =>
      [c.ticker, c.tencentCode, c.ticker.split('.')[0]].some((key) => key.toLowerCase() === query);
    return merged.sort((a, b) => Number(exact(b)) - Number(exact(a)));
  }, [searchQuery, pool, searchResults, watchSecurities, marketCache]);

  const heldTickers = useMemo(
    () => new Set(summary.positions.map((p) => p.ticker)),
    [summary.positions],
  );

  const sellPositions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return summary.positions;
    return summary.positions.filter((pos) =>
      [pos.name, pos.ticker, pos.tencentCode].some((s) => s.toLowerCase().includes(query)),
    );
  }, [summary.positions, searchQuery]);

  const pickerCount = side === 'buy' ? candidates.length : sellPositions.length;

  useEffect(() => {
    setActiveCandidateIdx((idx) => (pickerCount === 0 ? 0 : Math.min(idx, pickerCount - 1)));
  }, [pickerCount]);

  const activeQuote: QuoteSnapshot | null =
    liveQuotes[selected.ticker] ?? marketCache.quotes[selected.ticker] ?? null;

  const existingPosition = useMemo(
    () => summary.positions.find((p) => p.ticker === selected.ticker) ?? null,
    [summary.positions, selected.ticker],
  );

  const watchlistCompany = useMemo(
    () => watchlist.companies.find((c) => c.ticker === selected.ticker) ?? null,
    [watchlist.companies, selected.ticker],
  );

  const effectiveAssetType = activeQuote?.assetType ?? selected.assetType;
  const isFund = effectiveAssetType === 'fund';
  const securityName = activeQuote?.name ?? selected.name;
  const fundShareClass = isFund
    ? activeQuote?.fundShareClass ?? detectFundShareClass(securityName)
    : undefined;
  const isQdii = activeQuote?.isQdii ?? isQdiiSecurity(selected.ticker, securityName, effectiveAssetType);

  const effectiveHkChannel =
    selected.market === 'HK'
      ? side === 'sell' && existingPosition?.hkChannel
        ? existingPosition.hkChannel
        : hkChannel
      : undefined;

  const sessionHint = useMemo(
    () => getMarketSessionHint(selected.market, new Date(), effectiveHkChannel),
    [selected.market, effectiveHkChannel, open],
  );
  const fundCutoffHint = useMemo(() => getOtcFundCutoffInfo(isQdii, new Date()), [isQdii, open]);

  const effectiveTif: TimeInForce = selected.market === 'US' ? timeInForce : 'DAY';
  const lotSize = activeQuote?.lotSize ?? getDefaultLotSize(selected.ticker, selected.market, effectiveAssetType);
  const currency = activeQuote?.currency ?? existingPosition?.currency ?? selected.currency;
  const liveFx = fxRates[currency] ?? 1;
  const fxRate =
    useCustomPriceDate && currency !== 'CNY' && Number(customFxText) > 0
      ? Number(customFxText)
      : liveFx;

  const parsedLimitPrice = Number(limitPriceText) || 0;
  const inputPrice = useCustomPriceDate
    ? Number(customPrice) || 0
    : isFund
      ? activeQuote?.price ?? 0
      : orderType === 'limit'
        ? parsedLimitPrice
        : activeQuote?.price ?? 0;

  // 实时委托路由决策（场外基金固定按 15:00 截止进入待净值确认队列；场内按盘口/交易时段路由）
  const routingDecision = useMemo(() => {
    if (useCustomPriceDate) return null;
    return evaluateOrderRouting({
      side,
      orderType: isFund ? 'market' : orderType,
      timeInForce: effectiveTif,
      limitPrice: parsedLimitPrice,
      market: selected.market,
      assetType: effectiveAssetType,
      ticker: selected.ticker,
      name: securityName,
      hkChannel: effectiveHkChannel,
      quote: activeQuote,
    });
  }, [
    useCustomPriceDate,
    side,
    isFund,
    orderType,
    effectiveTif,
    parsedLimitPrice,
    selected.market,
    effectiveAssetType,
    selected.ticker,
    securityName,
    effectiveHkChannel,
    activeQuote,
  ]);

  const price =
    !useCustomPriceDate && routingDecision?.mode === 'immediate'
      ? routingDecision.executionPrice
      : inputPrice;

  const buying = side === 'buy';
  const fundSubAmountCNY = isFund && buying ? Number(fundAmountText) || 0 : 0;
  const fundSubRate = fundShareClass === 'C' ? 0 : 0.0012;

  // 场外基金申购按人民币金额外扣法折算估算份额；场外基金赎回与场内股票/ETF 按份额/股数计算
  const shares =
    isFund && buying
      ? price > 0 && fundSubAmountCNY > 0
        ? round2(fundSubAmountCNY / (1 + fundSubRate) / price)
        : 0
      : Number(sharesText) || 0;

  const grossNative =
    isFund && buying ? round2(fundSubAmountCNY / (1 + fundSubRate)) : round2(shares * price);
  const grossCNY = round2(grossNative * fxRate);
  const effectiveTradeDate = useCustomPriceDate
    ? tradeDate
    : isFund
      ? fundCutoffHint.targetNavDate
      : sessionHint.localDate;

  const tradeYear = effectiveTradeDate.slice(0, 4);
  const yearTaxBefore =
    summary.annualOverseasTaxes.find((t) => t.year === tradeYear)?.netRealizedPnlCNY ?? 0;

  const sellPreview = useMemo(() => {
    if (side !== 'sell' || !existingPosition || shares <= 0 || price <= 0) return null;
    return buildSellPreview({
      market: selected.market,
      assetType: effectiveAssetType,
      currency,
      hkChannel: effectiveHkChannel,
      fundShareClass,
      shares,
      sellPrice: price,
      currentFxRate: fxRate,
      tradeDate: effectiveTradeDate,
      lots: existingPosition.lots,
      ytdOverseasBeforeCNY: yearTaxBefore,
      config,
    });
  }, [
    side,
    existingPosition,
    shares,
    price,
    selected.market,
    effectiveAssetType,
    currency,
    effectiveHkChannel,
    fundShareClass,
    fxRate,
    effectiveTradeDate,
    yearTaxBefore,
    config,
  ]);

  const feeBreakdown = useMemo(() => {
    if (sellPreview) return sellPreview.fees;
    const base = calculateTradeFees({
      side,
      market: selected.market,
      assetType: effectiveAssetType,
      currency,
      hkChannel: effectiveHkChannel,
      fundShareClass,
      shares: Math.max(0, shares),
      price: Math.max(0, price),
      fxRateToCNY: fxRate,
      config,
    });
    if (isFund && buying && fundSubAmountCNY > 0) {
      const exactSubFee = round2(fundSubAmountCNY - grossCNY);
      return {
        ...base,
        totalFeeNative: exactSubFee,
        totalFeeCNY: exactSubFee,
        effectiveFeeRatePct: round2((exactSubFee / fundSubAmountCNY) * 100),
        items: base.items.map((it, idx) =>
          idx === 0 ? { ...it, amountNative: exactSubFee, amountCNY: exactSubFee } : it,
        ),
      };
    }
    return base;
  }, [
    sellPreview,
    side,
    selected.market,
    effectiveAssetType,
    currency,
    effectiveHkChannel,
    fundShareClass,
    shares,
    price,
    fxRate,
    config,
    isFund,
    buying,
    fundSubAmountCNY,
    grossCNY,
  ]);

  const fifoSellMinHoldingDays =
    sellPreview && sellPreview.lotBreakdown.length > 0
      ? Math.min(...sellPreview.lotBreakdown.map((l) => l.holdingDays))
      : undefined;

  const coachAlerts = useMemo(
    () =>
      evaluateTradeCoach({
        side,
        orderType: useCustomPriceDate ? 'limit' : isFund ? 'market' : orderType,
        isBackfill: useCustomPriceDate,
        ticker: selected.ticker,
        name: securityName,
        market: selected.market,
        assetType: effectiveAssetType,
        hkChannel: effectiveHkChannel,
        lotSize,
        shares,
        price: inputPrice,
        executionPrice: price,
        fxRateToCNY: fxRate,
        tradeDate: effectiveTradeDate,
        thesis,
        exitCondition,
        quote: activeQuote,
        cachedQuote: marketCache.quotes[selected.ticker] ?? null,
        fees: feeBreakdown,
        summary,
        ledger,
        watchlist,
        existingPosition,
        fifoSellHoldingDays: sellPreview?.holdingDaysWeighted,
        fifoSellMinHoldingDays,
      }),
    [
      side,
      orderType,
      useCustomPriceDate,
      isFund,
      selected,
      securityName,
      effectiveAssetType,
      effectiveHkChannel,
      lotSize,
      shares,
      inputPrice,
      price,
      fxRate,
      effectiveTradeDate,
      thesis,
      exitCondition,
      activeQuote,
      marketCache,
      feeBreakdown,
      summary,
      ledger,
      watchlist,
      existingPosition,
      sellPreview?.holdingDaysWeighted,
      fifoSellMinHoldingDays,
    ],
  );

  const blockingAlerts = coachAlerts.filter((a) => a.severity === 'block');
  const warningAlerts = coachAlerts.filter((a) => a.severity === 'warn');

  const action = isFund ? (buying ? '申购' : '赎回') : buying ? '买入' : '卖出';
  const symbol = CURRENCY_SYMBOL[currency];
  const cashAmount =
    isFund && buying
      ? round2(fundSubAmountCNY)
      : round2(grossCNY + (buying ? 1 : -1) * feeBreakdown.totalFeeCNY);
  const willPend = !useCustomPriceDate && routingDecision?.mode === 'pending';
  const effectiveReserveCNY =
    willPend && buying
      ? isFund
        ? round2(fundSubAmountCNY)
        : orderType === 'market'
          ? round2(Math.min(summary.availableCashCNY, cashAmount * 1.02))
          : cashAmount
      : cashAmount;
  const hasMarketBuffer =
    willPend &&
    buying &&
    !isFund &&
    orderType === 'market' &&
    effectiveReserveCNY > cashAmount + 0.005;
  const canPartialSell =
    isFund ||
    selected.market === 'US' ||
    (existingPosition != null && existingPosition.sellableSharesToday >= lotSize * 2);
  const nextEarningsDate =
    activeQuote?.nextEarningsDate ?? marketCache.quotes[selected.ticker]?.nextEarningsDate;
  const daysToEarnings =
    nextEarningsDate && /^\d{4}-\d{2}-\d{2}$/.test(nextEarningsDate)
      ? daysBetween(todayISO(), nextEarningsDate)
      : null;
  const showUpcomingEarnings =
    effectiveAssetType === 'stock' &&
    daysToEarnings !== null &&
    daysToEarnings >= 0 &&
    daysToEarnings <= 14;
  const stressDropPct = effectiveAssetType === 'stock' ? 30 : 20;
  const stressLossCNY = round2(grossCNY * (stressDropPct / 100));
  const stressDcaMonths =
    config.monthlyDepositCNY > 0 ? stressLossCNY / config.monthlyDepositCNY : null;
  const invalidDate = useCustomPriceDate && (!tradeDate || tradeDate > todayISO());
  const validQuantity = isFund
    ? Number.isFinite(shares) && shares > 0 && (!buying || fundSubAmountCNY > 0)
    : Number.isSafeInteger(shares) && shares > 0;
  const canPreview =
    !picking &&
    !invalidDate &&
    validQuantity &&
    Number.isFinite(price) &&
    price > 0 &&
    Number.isFinite(cashAmount);
  const validOrder = canPreview && !blockingAlerts.length;
  const orderKey = JSON.stringify([
    selected.ticker,
    side,
    orderType,
    effectiveTif,
    useCustomPriceDate,
    shares,
    fundSubAmountCNY,
    price,
    fxRate,
    effectiveTradeDate,
    effectiveHkChannel,
    cashAmount,
    willPend,
    ledger.updatedAt,
    coachAlerts.map((alert) => alert.id),
  ]);
  const reviewing = reviewedOrder === orderKey && canPreview;

  useEffect(() => {
    if (reviewedOrder && !reviewing) {
      setReviewedOrder(null);
      setAckWarnings(false);
    }
  }, [reviewedOrder, reviewing]);

  useEffect(() => {
    if (open && !submitting) {
      contentRef.current?.scrollTo(0, 0);
      if (picking) {
        searchRef.current?.focus();
        if (selectSearchOnFocusRef.current) {
          searchRef.current?.select();
          selectSearchOnFocusRef.current = false;
        }
      } else {
        contentRef.current?.focus();
      }
    }
  }, [open, picking, reviewing, side, submitting]);

  function goBackToPicker(selectInput = false) {
    selectSearchOnFocusRef.current = selectInput;
    setReviewedOrder(null);
    setAckWarnings(false);
    setSubmitError(null);
    setPicker('change');
  }

  function goBackToForm() {
    setReviewedOrder(null);
    setAckWarnings(false);
    setSubmitError(null);
  }

  function handleHeaderBack() {
    if (reviewing) {
      goBackToForm();
    } else if (!picking) {
      goBackToPicker(false);
    }
  }

  function handleClearSearch() {
    setSearchQuery('');
    setSearchResults([]);
    lastSearchedQueryRef.current = '';
    setSearching(false);
    setActiveCandidateIdx(0);
    searchRef.current?.focus();
  }

  function handleSelectCandidate(cand: SearchCandidate, nextSide = side, fromPicker = false) {
    if ('price' in cand && typeof cand.price === 'number') onQuoteFetched(cand as QuoteSnapshot);
    const preserveDraft =
      hasEnteredForm && cand.ticker === selected.ticker && nextSide === side;
    if (fromPicker) setPickedFromList(true);
    setSide(nextSide);
    setSelected(cand);
    setPicker(null);
    setHasEnteredForm(true);
    if (preserveDraft) return;

    setCustomPrice('');
    setCustomPriceTouched(false);
    setCustomFxText('');
    setUseCustomPriceDate(false);
    setTradeDate(todayISO());
    setLimitPriceTouched(false);
    setTimeInForce('DAY');
    if (cand.ticker !== selected.ticker || nextSide !== side) {
      setThesis('');
      setExitCondition('');
      setLinkedRef({});
    }
    const cached = liveQuotes[cand.ticker] ?? marketCache.quotes[cand.ticker];
    setLimitPriceText(cached ? String(cached.price) : '');
    const pos = summary.positions.find((p) => p.ticker === cand.ticker);
    setHkChannel(pos?.hkChannel ?? config.defaultHkChannel);
    if (cand.assetType === 'fund') {
      setFundAmountText(String(config.monthlyDepositCNY || 1500));
      setSharesText(nextSide === 'sell' && pos ? String(pos.sellableSharesToday || pos.shares) : '100');
    } else {
      const lot = cached?.lotSize ?? getDefaultLotSize(cand.ticker, cand.market, cand.assetType);
      setSharesText(String(nextSide === 'sell' && pos ? pos.sellableSharesToday || pos.shares : lot));
    }
  }

  function applyQuickBuyPct(pct: number) {
    if (isFund) {
      const amt = round2(Math.min(summary.availableCashCNY, summary.totalAssetsCNY * pct));
      setFundAmountText(String(Math.max(10, Math.floor(amt))));
      return;
    }
    if (price <= 0 || fxRate <= 0) return;
    const budgetCNY = Math.min(summary.availableCashCNY * 0.99, summary.totalAssetsCNY * pct);
    const rawShares = budgetCNY / (price * fxRate);
    const lots = Math.max(0, Math.floor(rawShares / lotSize));
    setSharesText(String(lots * lotSize));
  }

  function applyQuickSellRatio(ratio: number) {
    if (!existingPosition) return;
    if (ratio >= 0.999) {
      setSharesText(String(existingPosition.sellableSharesToday || existingPosition.shares));
      return;
    }
    if (isFund) {
      setSharesText(String(round2(existingPosition.sellableSharesToday * ratio)));
      return;
    }
    const target = existingPosition.sellableSharesToday * ratio;
    const step = selected.market === 'US' ? 1 : lotSize;
    const rounded = Math.max(step, Math.floor(target / step) * step);
    setSharesText(String(Math.min(existingPosition.sellableSharesToday, rounded)));
  }

  async function handleSaveConcept(concept: BriefConceptDraft) {
    await onAddConcept(concept);
    setSavedConceptIds((prev) => new Set(prev).add(concept.id));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || !validOrder) return;
    if (!reviewing) {
      setAckWarnings(false);
      setReviewedOrder(orderKey);
      return;
    }
    if (warningAlerts.length > 0 && !ackWarnings) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const normalizedThesis =
        thesis.trim() || (side === 'buy' ? (isFund ? '场外基金长线定投' : '长线观察建仓') : '调仓卖出');
      const normalizedExit = exitCondition.trim() || undefined;

      if (willPend && routingDecision?.mode === 'pending') {
        const reserveCNY = buying ? effectiveReserveCNY : 0;
        const pendingOrder: PendingOrder = {
          id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          createdAt: new Date().toISOString(),
          submittedDate: isFund ? fundCutoffHint.localDate : sessionHint.localDate,
          eligibleFromDate: routingDecision.eligibleFromDate,
          side,
          orderType: isFund ? 'market' : orderType,
          timeInForce: isFund ? 'GTC' : effectiveTif,
          expiresDate: routingDecision.expiresDate,
          ticker: selected.ticker,
          tencentCode: activeQuote?.tencentCode ?? selected.tencentCode,
          name: securityName,
          market: selected.market,
          assetType: effectiveAssetType,
          currency,
          hkChannel: effectiveHkChannel,
          lotSize: isFund ? 1 : lotSize,
          shares,
          orderAmountCNY: isFund && buying ? round2(fundSubAmountCNY) : undefined,
          limitPrice: !isFund && orderType === 'limit' ? parsedLimitPrice : undefined,
          referencePrice: activeQuote?.price ?? price,
          fxRateAtOrder: fxRate,
          reservedCashCNY: reserveCNY,
          pendingReason: routingDecision.pendingReason,
          thesis: normalizedThesis,
          exitCondition: normalizedExit,
          linkedBriefId: linkedRef.id,
          linkedBriefType: linkedRef.type,
          linkedBriefTitle: linkedRef.title,
          coachWarningsAck: warningAlerts.map((w) => w.id),
          status: 'pending',
        };
        await onSubmitPendingOrder(pendingOrder);
        dialogRef.current?.close();
        return;
      }

      const tx: TradeTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        tradeDate: effectiveTradeDate,
        side,
        orderType: isFund ? 'market' : useCustomPriceDate ? 'limit' : orderType,
        limitPrice: !isFund && !useCustomPriceDate && orderType === 'limit' ? parsedLimitPrice : undefined,
        ticker: selected.ticker,
        tencentCode: activeQuote?.tencentCode ?? selected.tencentCode,
        name: securityName,
        market: selected.market,
        assetType: effectiveAssetType,
        currency,
        hkChannel: effectiveHkChannel,
        lotSize: isFund ? 1 : lotSize,
        shares,
        price,
        fxRateToCNY: fxRate,
        fxSpreadCostCNY: feeBreakdown.fxSpreadCostCNY,
        grossAmountNative: grossNative,
        grossAmountCNY: grossCNY,
        fees: feeBreakdown,
        netCashImpactCNY: buying ? -cashAmount : cashAmount,
        realizedPnlNative: sellPreview?.realizedPnlNative,
        realizedPnlCNY: sellPreview?.realizedPnlCNY,
        fxPnlCNY: sellPreview?.fxPnlCNY,
        estimatedChinaTaxCNY: sellPreview?.incrementalOverseasTaxCNY,
        lotBreakdown: sellPreview?.lotBreakdown,
        thesis: normalizedThesis,
        exitCondition: normalizedExit,
        linkedBriefId: linkedRef.id,
        linkedBriefType: linkedRef.type,
        linkedBriefTitle: linkedRef.title,
        coachWarningsAck: warningAlerts.map((w) => w.id),
      };

      await onSubmitTrade(tx);
      dialogRef.current?.close();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : '提交模拟委托失败，请重试。');
    } finally {
      setSubmitting(false);
    }
  }

  function notice(alert: CoachAlert) {
    return (
      <CoachNotice
        key={alert.id}
        alert={alert}
        onSave={handleSaveConcept}
        saved={!!alert.conceptDraft && savedConceptIds.has(alert.conceptDraft.id)}
      />
    );
  }

  const noQuote = !useCustomPriceDate && !activeQuote;
  const cannotConfirm = reviewing && warningAlerts.length > 0 && !ackWarnings;
  const quoteTime = activeQuote?.quoteTime?.replace(
    /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/,
    '$1-$2-$3 $4:$5:$6',
  );
  const channelLabel = effectiveHkChannel === 'connect' ? '港股通' : '境外直投';
  const quoteChangeTone = activeQuote
    ? getSignedMoveTone(activeQuote.changePct, colorScheme, 0.005)
    : null;
  const exposureInfo = getUnderlyingExposure(
    selected.ticker,
    selected.market,
    securityName,
    effectiveAssetType,
  );
  const pos52wPct =
    activeQuote?.high52w &&
    activeQuote?.low52w &&
    activeQuote.high52w > activeQuote.low52w
      ? Math.min(
          100,
          Math.max(
            0,
            ((activeQuote.price - activeQuote.low52w) /
              (activeQuote.high52w - activeQuote.low52w)) *
              100,
          ),
        )
      : null;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: submitting ? 'none' : 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        if (submitting) e.preventDefault();
      }}
      className="w-[min(94vw,580px)]! max-w-none! max-h-[94dvh]! text-sm tabular-nums"
    >
      {submitting && (
        <div role="status" className="flex items-center justify-center gap-2 p-8">
          <Loader2 className="size-5 animate-spin text-blue-600" />
          正在提交模拟委托…
        </div>
      )}
      <form
        hidden={submitting}
        onSubmit={handleSubmit}
        className="flex max-h-[93dvh] flex-col sm:max-h-[88dvh]"
      >
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            {!picking && (
              <button
                type="button"
                onClick={handleHeaderBack}
                aria-label={reviewing ? '返回修改委托单' : buying ? '返回选择标的' : '返回选择持仓'}
                title={reviewing ? '返回修改委托单' : buying ? '返回选择标的' : '返回选择持仓'}
                className="-ml-1.5 inline-flex h-9 shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>
                  {reviewing
                    ? '返回'
                    : openedWithPreset && !pickedFromList
                      ? buying
                        ? '选标的'
                        : '换持仓'
                      : '返回'}
                </span>
              </button>
            )}
            <h1 id={titleId} className="truncate text-base font-bold">
              {reviewing
                ? willPend
                  ? isFund
                    ? '核对场外基金申赎单'
                    : '核对挂单委托'
                  : '核对模拟订单'
                : picking
                  ? buying
                    ? '选择标的（股票 / ETF / 场外 QDII）'
                    : '选择卖出持仓'
                  : isFund
                    ? '填写场外基金申赎单'
                    : '填写委托单'}
              <span className="ml-2 hidden text-xs font-normal text-slate-500 min-[400px]:inline">
                模拟实战
              </span>
            </h1>
          </div>
          <button
            type="button"
            aria-label="关闭下单弹窗"
            disabled={submitting}
            onClick={() => dialogRef.current?.close()}
            className="-mr-1 grid size-9 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <X className="size-5" />
          </button>
        </header>

        <nav
          aria-label="模拟委托步骤"
          className="shrink-0 border-b border-slate-100 bg-slate-50/75 px-4 py-2 sm:px-6"
        >
          <ol className="flex items-center gap-1.5 text-xs">
            <li>
              {picking ? (
                <span
                  aria-current="step"
                  className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-0.5 font-semibold text-white"
                >
                  <span>1</span>
                  <span>{buying ? '选标的' : '选持仓'}</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => goBackToPicker(false)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold text-blue-700 hover:bg-blue-100/80"
                >
                  <span>1</span>
                  <span>{buying ? '选标的' : '选持仓'}</span>
                </button>
              )}
            </li>
            <li aria-hidden="true" className="text-slate-300">
              <ChevronRight className="size-3.5" />
            </li>
            <li>
              {!picking && !reviewing ? (
                <span
                  aria-current="step"
                  className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-0.5 font-semibold text-white"
                >
                  <span>2</span>
                  <span>填委托</span>
                </span>
              ) : reviewing ? (
                <button
                  type="button"
                  onClick={goBackToForm}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold text-blue-700 hover:bg-blue-100/80"
                >
                  <span>2</span>
                  <span>填委托</span>
                </button>
              ) : hasEnteredForm && (buying || existingPosition) ? (
                <button
                  type="button"
                  onClick={() => setPicker(null)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold text-slate-600 hover:bg-slate-200/70 hover:text-blue-700"
                >
                  <span>2</span>
                  <span>填委托</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 font-medium text-slate-400">
                  <span>2</span>
                  <span>填委托</span>
                </span>
              )}
            </li>
            <li aria-hidden="true" className="text-slate-300">
              <ChevronRight className="size-3.5" />
            </li>
            <li>
              {reviewing ? (
                <span
                  aria-current="step"
                  className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-0.5 font-semibold text-white"
                >
                  <span>3</span>
                  <span>核对提交</span>
                </span>
              ) : !picking && canPreview ? (
                <button
                  type="button"
                  onClick={() => {
                    setAckWarnings(false);
                    setReviewedOrder(orderKey);
                  }}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold text-slate-600 hover:bg-slate-200/70 hover:text-blue-700"
                >
                  <span>3</span>
                  <span>核对提交</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 font-medium text-slate-400">
                  <span>3</span>
                  <span>核对提交</span>
                </span>
              )}
            </li>
          </ol>
        </nav>

        <div
          ref={contentRef}
          tabIndex={-1}
          className="min-h-0 space-y-4 overflow-y-auto overscroll-contain p-4 outline-none sm:px-6 sm:py-5"
        >
          {!reviewing && (
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                aria-pressed={buying}
                onClick={() => {
                  if (buying) return;
                  if (picking) {
                    setSide('buy');
                    setActiveCandidateIdx(0);
                  } else {
                    handleSelectCandidate(selected, 'buy');
                  }
                }}
                className="rounded-lg py-2 font-semibold text-slate-500 aria-pressed:bg-white aria-pressed:text-blue-700 aria-pressed:shadow-sm"
              >
                {!picking && isFund ? '申购（买）' : '买入'}
              </button>
              <button
                type="button"
                aria-pressed={!buying}
                disabled={!summary.positions.length}
                onClick={() => {
                  if (!buying || !summary.positions.length) return;
                  if (picking) {
                    if (summary.positions.length === 1) {
                      handleSelectCandidate(summary.positions[0], 'sell', true);
                    } else {
                      setSide('sell');
                      setActiveCandidateIdx(0);
                    }
                    return;
                  }
                  if (existingPosition) {
                    handleSelectCandidate(existingPosition, 'sell');
                  } else if (summary.positions.length === 1) {
                    handleSelectCandidate(summary.positions[0], 'sell');
                  } else {
                    setSide('sell');
                    setPicker('change');
                    setActiveCandidateIdx(0);
                  }
                }}
                className="rounded-lg py-2 font-semibold text-slate-500 aria-pressed:bg-white aria-pressed:text-rose-700 aria-pressed:shadow-sm disabled:text-slate-400"
              >
                {summary.positions.length ? (!picking && isFund ? '赎回（卖）' : '卖出') : '卖出（暂无持仓）'}
              </button>
            </div>
          )}

          {picking ? (
            <>
              {picker === 'change' && hasEnteredForm && (buying || existingPosition) && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-blue-200/80 bg-blue-50/60 px-3 py-2 text-xs">
                  <span className="min-w-0 truncate text-slate-700">
                    当前已选：<b className="text-slate-900">{securityName}</b>{' '}
                    <span className="font-mono text-slate-500">{selected.ticker}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setPicker(null)}
                    className="inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-white px-2.5 py-1 font-semibold text-blue-700 shadow-xs hover:bg-blue-100"
                  >
                    继续填写
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              <search className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3 size-4 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  ref={searchRef}
                  type="search"
                  enterKeyHint="search"
                  aria-label={buying ? '搜索标的' : '筛选我的持仓'}
                  placeholder={
                    buying
                      ? '搜索 A/港/美股、ETF、QDII 或 6 位基金代码（如 050025）'
                      : '输入持仓名称或代码筛选…'
                  }
                  value={searchQuery}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setSearchQuery(nextVal);
                    setActiveCandidateIdx(0);
                    if (buying) {
                      if (!nextVal.trim()) {
                        lastSearchedQueryRef.current = '';
                        setSearchResults([]);
                        setSearching(false);
                      } else if (lastSearchedQueryRef.current !== nextVal.trim()) {
                        setSearchResults([]);
                        setSearching(true);
                      }
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.nativeEvent.isComposing) return;
                    if (e.key === 'ArrowDown' && pickerCount > 0) {
                      e.preventDefault();
                      setActiveCandidateIdx((idx) => (idx + 1) % pickerCount);
                      return;
                    }
                    if (e.key === 'ArrowUp' && pickerCount > 0) {
                      e.preventDefault();
                      setActiveCandidateIdx((idx) => (idx - 1 + pickerCount) % pickerCount);
                      return;
                    }
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (buying) {
                        const target = candidates[activeCandidateIdx] ?? candidates[0];
                        if (target) handleSelectCandidate(target, 'buy', true);
                      } else {
                        const target = sellPositions[activeCandidateIdx] ?? sellPositions[0];
                        if (target) handleSelectCandidate(target, 'sell', true);
                      }
                    }
                  }}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pr-10 pl-9 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 [&::-webkit-search-cancel-button]:hidden"
                />
                {searching ? (
                  <Loader2
                    className="absolute right-3 size-4 animate-spin text-blue-600"
                    aria-label="正在搜索"
                  />
                ) : (
                  searchQuery && (
                    <button
                      type="button"
                      aria-label="清空搜索词"
                      onClick={handleClearSearch}
                      className="absolute right-2 grid size-7 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  )
                )}
              </search>

              {buying ? (
                <>
                  {!searchQuery.trim() && (
                    <div className="flex gap-4 overflow-x-auto">
                      {(
                        [
                          ['etf', '常用 ETF / 场内QDII'],
                          ['fund', '场外 QDII / 联接基金'],
                          ['watchlist', '龙头观察池'],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setPool(id);
                            setActiveCandidateIdx(0);
                          }}
                          aria-pressed={pool === id}
                          className="shrink-0 border-b-2 border-transparent pb-2 font-semibold text-slate-500 aria-pressed:border-blue-600 aria-pressed:text-blue-700"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="divide-y divide-slate-100">
                    {candidates.map((cand, idx) => {
                      const isCurrent = hasEnteredForm && cand.ticker === selected.ticker;
                      const isHeld = heldTickers.has(cand.ticker);
                      const isHighlighted = idx === activeCandidateIdx;
                      const cachedQuote = liveQuotes[cand.ticker] ?? marketCache.quotes[cand.ticker];
                      const candSym = CURRENCY_SYMBOL[cachedQuote?.currency ?? cand.currency];
                      return (
                        <button
                          key={cand.ticker}
                          type="button"
                          onMouseEnter={() => setActiveCandidateIdx(idx)}
                          onClick={() => handleSelectCandidate(cand, 'buy', true)}
                          className={`flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition ${
                            isHighlighted ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <span
                            className={`shrink-0 rounded-md border px-1.5 py-0.5 text-xs ${
                              cand.assetType === 'fund'
                                ? 'border-cyan-200 bg-cyan-50 text-cyan-800'
                                : MARKET_BADGE[cand.market].cls
                            }`}
                          >
                            {cand.assetType === 'fund' ? '场外' : MARKET_BADGE[cand.market].label}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5">
                              <span className="truncate font-medium text-slate-900">
                                {cand.name.split('（')[0]}
                              </span>
                              {isCurrent && (
                                <span className="shrink-0 rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                  当前
                                </span>
                              )}
                              {isHeld && (
                                <span className="shrink-0 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                  已持仓
                                </span>
                              )}
                            </span>
                            <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                              <span className="font-mono">{cand.ticker}</span>
                              {cand.tag && (
                                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">
                                  {cand.tag}
                                </span>
                              )}
                            </span>
                          </span>
                          {cachedQuote && (
                            <span className="shrink-0 text-right font-mono text-xs">
                              <span className="block font-semibold text-slate-800">
                                {candSym}
                                {formatPriceStr(cachedQuote.price, cand.assetType === 'fund')}
                              </span>
                              <span
                                className={`text-[11px] font-semibold ${
                                  getSignedMoveTone(cachedQuote.changePct, colorScheme, 0.005).text
                                }`}
                              >
                                {cachedQuote.changePct > 0 ? '+' : ''}
                                {cachedQuote.changePct.toFixed(2)}%
                              </span>
                            </span>
                          )}
                          <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                        </button>
                      );
                    })}
                    {!searching && !candidates.length && (
                      <div role="status" className="py-6 text-center text-slate-500">
                        <p>未找到标的，请尝试完整证券/基金代码（如 513500、050025、270042）或检查网络。</p>
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={handleClearSearch}
                            className="mt-2 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            清空搜索词
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="divide-y divide-slate-100">
                  {sellPositions.map((pos, idx) => {
                    const isCurrent = hasEnteredForm && pos.ticker === selected.ticker;
                    const isHighlighted = idx === activeCandidateIdx;
                    const isPosFund = pos.assetType === 'fund';
                    return (
                      <button
                        key={pos.ticker}
                        type="button"
                        onMouseEnter={() => setActiveCandidateIdx(idx)}
                        onClick={() => handleSelectCandidate(pos, 'sell', true)}
                        className={`flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition ${
                          isHighlighted ? 'bg-rose-50/60' : 'hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`shrink-0 rounded-md border px-1.5 py-0.5 text-xs ${
                            isPosFund
                              ? 'border-cyan-200 bg-cyan-50 text-cyan-800'
                              : MARKET_BADGE[pos.market].cls
                          }`}
                        >
                          {isPosFund ? '场外' : MARKET_BADGE[pos.market].label}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate font-medium text-slate-900">{pos.name}</span>
                            {isCurrent && (
                              <span className="shrink-0 rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                当前
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-xs text-slate-500">
                            <span className="font-mono">{pos.ticker}</span> · 可
                            {isPosFund ? '赎回' : '卖'}{' '}
                            {isPosFund
                              ? `${pos.sellableSharesToday.toFixed(2)} 份`
                              : `${pos.sellableSharesToday.toLocaleString()} 股`}
                          </span>
                        </span>
                        <span className="shrink-0 text-right text-xs">
                          <span className="block font-semibold text-slate-900">
                            {fmtMoney(pos.marketValueCNY)}
                          </span>
                          <span
                            className={`font-semibold ${getSignedMoveTone(pos.unrealizedPnlCNY, colorScheme).text}`}
                          >
                            {pos.unrealizedPnlPct > 0 ? '+' : ''}
                            {pos.unrealizedPnlPct.toFixed(2)}%
                          </span>
                        </span>
                        <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                      </button>
                    );
                  })}
                  {!sellPositions.length && (
                    <div role="status" className="py-6 text-center text-slate-500">
                      <p>未找到匹配的持仓标的。</p>
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={handleClearSearch}
                          className="mt-2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                        >
                          清空筛选
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          ) : reviewing ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-base font-bold">
                    {action} {securityName}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {selected.ticker} ·{' '}
                    {useCustomPriceDate
                      ? '历史补录'
                      : isFund
                        ? `场外未知净值申赎 (${fundShareClass}类)`
                        : orderType === 'limit'
                          ? `限价单 (${effectiveTif})`
                          : `市价单 (${effectiveTif})`}
                    {effectiveHkChannel && ` · ${channelLabel}`} · {effectiveTradeDate}
                  </p>
                </div>
                <span className="shrink-0 font-semibold">
                  {isFund && buying
                    ? `${fmtMoney(fundSubAmountCNY)}（约 ${shares.toFixed(2)} 份）`
                    : `${isFund ? shares.toFixed(2) : shares.toLocaleString()} ${isFund ? '份' : '股'} × ${symbol}${formatPriceStr(price, isFund)}`}
                </span>
              </div>

              {willPend && routingDecision?.mode === 'pending' ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                  <div className="flex items-center gap-1.5 font-bold">
                    <Clock className="size-4 shrink-0 text-amber-700" aria-hidden="true" />
                    {isFund
                      ? '场外基金申赎已进入「待净值确认队列」（未知价成交，确认前可撤单）'
                      : '本单将进入「委托挂单队列」（暂不成交，随时可撤单）'}
                  </div>
                  <p className="mt-1">{routingDecision.pendingReason}</p>
                  <p className="mt-1 text-amber-800">
                    {isFund
                      ? `目标净值日：${routingDecision.eligibleFromDate}（待官方净值公布后自动按真实净值折算份额/到账）`
                      : `最早撮合日：${routingDecision.eligibleFromDate} · 有效期至：${routingDecision.expiresDate}（${effectiveTif === 'GTC' ? 'GTC 30天有效' : 'DAY 当日有效'}）`}
                  </p>
                </div>
              ) : (
                routingDecision?.mode === 'immediate' &&
                routingDecision.priceImprovementNote && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
                    {routingDecision.priceImprovementNote}
                  </div>
                )
              )}

              <div className="space-y-2 rounded-xl bg-slate-50 p-3.5 text-[13px] text-slate-600">
                <div className="flex justify-between gap-3">
                  <span>{isFund ? (buying ? '净申购金额（预估）' : '预计赎回总额') : willPend ? '委托金额（预估）' : '成交金额'}</span>
                  <span>
                    {fmtMoney(grossNative, symbol)}
                    {currency !== 'CNY' && ` ≈ ${fmtMoney(grossCNY)}`}
                  </span>
                </div>
                {currency !== 'CNY' && (
                  <div className="flex justify-between gap-3">
                    <span>参考中间汇率</span>
                    <span>
                      1 {currency} ≈ ¥{fxRate.toFixed(4)}
                    </span>
                  </div>
                )}
                <details className="group" open={isFund && feeBreakdown.effectiveFeeRatePct >= 1}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1 text-blue-700">
                      {isFund ? '申赎费用明细' : '交易费用与汇兑点差'}
                      <ChevronDown className="size-4 group-open:rotate-180" />
                    </span>
                    <span>{fmtMoney(feeBreakdown.totalFeeCNY)}</span>
                  </summary>
                  <div className="mt-2 space-y-2 rounded-lg bg-white p-3 text-xs">
                    {feeBreakdown.items.map((item) => (
                      <div key={item.label} className="flex justify-between gap-2">
                        <span>
                          {item.label} · {item.rateDesc}
                        </span>
                        <span className="shrink-0">
                          {fmtMoney(item.amountNative, symbol)}
                          {currency !== 'CNY' && ` / ${fmtMoney(item.amountCNY)}`}
                        </span>
                      </div>
                    ))}
                    <p>综合费率 {feeBreakdown.effectiveFeeRatePct.toFixed(3)}%</p>
                  </div>
                </details>
                <div className="flex justify-between gap-2 border-t border-slate-200 pt-2 font-semibold text-slate-900">
                  <span>
                    {willPend
                      ? buying
                        ? '挂单后剩余可用现金'
                        : isFund
                          ? '申请后剩余可赎回份额'
                          : '挂单后剩余可卖股数'
                      : '成交后可用现金'}
                  </span>
                  <span>
                    {willPend && !buying
                      ? `${isFund ? Math.max(0, (existingPosition?.sellableSharesToday ?? 0) - shares).toFixed(2) : Math.max(0, (existingPosition?.sellableSharesToday ?? 0) - shares)} ${isFund ? '份' : '股'}`
                      : fmtMoney(
                          summary.availableCashCNY +
                            (buying ? -effectiveReserveCNY : cashAmount),
                        )}
                  </span>
                </div>
                {hasMarketBuffer && (
                  <p className="text-[11px] text-amber-800">
                    含 2% 市场跳空预冻结缓冲（本次共冻结 {fmtMoney(effectiveReserveCNY)}），实际开盘成交后多退少补。
                  </p>
                )}
                {sellPreview && (
                  <>
                    <div className="flex justify-between gap-2">
                      <span>FIFO 卖出成本（含买入费）</span>
                      <span>{fmtMoney(sellPreview.costBasisCNY)}</span>
                    </div>
                    {!isFund && (
                      <div className="flex justify-between gap-2">
                        <span>预估境外个税（增量）</span>
                        <span>{fmtMoney(sellPreview.incrementalOverseasTaxCNY)}</span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <span>预估税后实得</span>
                      <span>{fmtMoney(sellPreview.netAfterChinaTaxCNY)}</span>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 font-semibold text-slate-900">
                      <span>预估税后盈亏</span>
                      <span className={getSignedMoveTone(sellPreview.netAfterChinaTaxPnlCNY, colorScheme).text}>
                        {sellPreview.netAfterChinaTaxPnlCNY > 0 ? '+' : ''}
                        {fmtMoney(sellPreview.netAfterChinaTaxPnlCNY)}（{sellPreview.netReturnPct > 0 ? '+' : ''}
                        {sellPreview.netReturnPct.toFixed(2)}%）
                      </span>
                    </div>
                  </>
                )}
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-1 text-blue-700">
                    {sellPreview ? 'FIFO 批次拆解与税费说明' : '税费说明'}
                    <ChevronDown className="size-4 group-open:rotate-180" />
                  </summary>
                  <div className="mt-2 space-y-2 text-xs leading-relaxed">
                    {sellPreview && (
                      <>
                        <p>
                          预计实得 {fmtMoney(sellPreview.brokerProceedsNative, symbol)}
                          {currency !== 'CNY' &&
                            `，股价损益 ${fmtMoney(sellPreview.pricePnlCNY)}，汇率损益 ${fmtMoney(sellPreview.fxPnlCNY)}`}
                          。
                        </p>
                        {sellPreview.lotBreakdown.length > 0 && (
                          <div className="rounded-lg bg-white p-2.5 text-[11px]">
                            <div className="font-semibold text-slate-700">先进先出（FIFO）扣减批次：</div>
                            {sellPreview.lotBreakdown.map((lot, idx) => (
                              <div key={idx} className="mt-1 flex justify-between gap-2">
                                <span>
                                  {lot.buyDate} 买入 {isFund ? lot.shares.toFixed(2) : lot.shares}{' '}
                                  {isFund ? '份' : '股'}（已持 {lot.holdingDays} 天）
                                </span>
                                <span>成本 {fmtMoney(lot.costCNYPerShare)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                    <p>{feeBreakdown.overseasTaxNote}</p>
                    <p>{feeBreakdown.dividendTaxHint}</p>
                  </div>
                </details>
              </div>

              {thesis.trim() && (
                <div className="space-y-1 rounded-xl bg-blue-50/60 p-3 text-[13px] leading-relaxed text-slate-700">
                  <p className="break-words">
                    <b className="text-blue-900">交易理由：</b>
                    {thesis}
                  </p>
                  {exitCondition.trim() && (
                    <p className="break-words">
                      <b className="text-blue-900">证伪/退出条件：</b>
                      {exitCondition}
                    </p>
                  )}
                </div>
              )}

              {buying && stressLossCNY > 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs leading-relaxed text-slate-700">
                  <div className="font-semibold text-slate-900">
                    最坏情景压力测试（如果买入后遭遇 -{stressDropPct}% 回撤）
                  </div>
                  <p className="mt-1">
                    这笔 {fmtMoney(cashAmount)} 仓位将产生约{' '}
                    <b className="text-slate-900">{fmtMoney(-stressLossCNY)}</b> 浮亏
                    {stressDcaMonths !== null && (
                      <>
                        ，约相当于你{' '}
                        <b className="text-slate-900">{stressDcaMonths.toFixed(1)} 个月</b>
                        的定投发薪（每月 {fmtMoney(config.monthlyDepositCNY)}）
                      </>
                    )}
                    。下单前问自己：账面浮亏这笔钱时，你能睡得着并坚持不恐慌割肉吗？
                  </p>
                </div>
              )}

              {submitError && (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  {submitError}
                </p>
              )}

              {blockingAlerts.length > 0 ? (
                blockingAlerts.map(notice)
              ) : (
                warningAlerts.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">防坑教练提醒 · {warningAlerts.length}</h3>
                    {warningAlerts.map(notice)}
                    <label className="flex cursor-pointer items-start gap-2 py-2 text-[13px] font-medium">
                      <input
                        type="checkbox"
                        checked={ackWarnings}
                        onChange={(e) => setAckWarnings(e.target.checked)}
                        className="mt-0.5 size-4 shrink-0"
                      />
                      我已阅读并理解以上实盘风险提醒，继续提交模拟{willPend ? (isFund ? '申赎委托' : '挂单') : action}
                    </label>
                  </div>
                )
              )}
            </>
          ) : (
            <>
              {/* 顶部实时交易时段 / 场外 15:00 截止状态条 */}
              {!useCustomPriceDate && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
                    isFund
                      ? 'border-cyan-200 bg-cyan-50 text-cyan-900'
                      : sessionHint.isOpen
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  <span
                    className={`size-2 shrink-0 rounded-full ${
                      isFund ? 'bg-cyan-500' : sessionHint.isOpen ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  <span className="flex-1">{isFund ? fundCutoffHint.label : sessionHint.label}</span>
                </div>
              )}

              {/* 场外基金 QDII「今晚未知净值」与赎回在途时间差强提示 */}
              {!useCustomPriceDate && isFund && isQdii && buying && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs leading-relaxed text-amber-950">
                  <b>QDII「今晚净值」提醒：</b>今日 15:00 前申购按<b>今晚</b>海外市场收盘后的未知净值成交（不是昨晚已涨完的行情）；15:00 后提交则顺延至下一交易日收盘净值，确认需 T+2。
                </div>
              )}
              {!useCustomPriceDate && isFund && !buying && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs leading-relaxed text-amber-950">
                  <b>场外赎回在途提醒：</b>按目标日未知净值确认赎回，资金需{' '}
                  <b>{isQdii ? 'T+5（QDII）' : 'T+3（国内）'}</b> 个交易日才到账；在途期间既不可取现，也暂不可用于买股或申购其他基金。
                </div>
              )}

              {/* 卖出/赎回时置顶回显当初的买入理由与退出条件 */}
              {!buying && existingPosition && existingPosition.buyTheses.length > 0 && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs leading-relaxed text-slate-700">
                  <div className="font-bold text-blue-900">你当初买入时的理由（卖出前请先对照）</div>
                  <div className="mt-1.5 space-y-1.5">
                    {existingPosition.buyTheses.slice(-2).map((bt, idx) => (
                      <div key={idx} className="rounded-lg bg-white/90 px-2.5 py-2">
                        <div className="text-[11px] text-slate-500">
                          {bt.date} · 买入 {isFund ? bt.shares.toFixed(2) : bt.shares.toLocaleString()}{' '}
                          {isFund ? '份' : '股'}
                        </div>
                        <p className="mt-0.5 font-medium text-slate-800">理由：{bt.thesis}</p>
                        {bt.exitCondition && (
                          <p className="mt-0.5 text-blue-800">预设退出条件：{bt.exitCondition}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 标的行情 + 场内 ETF 实时折溢价率 / 场外基金净值 / 个股估值体检条 */}
              <div className="space-y-2.5 rounded-xl bg-slate-50 p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-semibold text-slate-900" title={securityName}>
                        {securityName}
                      </span>
                      {(buying || summary.positions.length > 1) && (
                        <button
                          type="button"
                          onClick={() => goBackToPicker(buying)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-blue-200 bg-white px-2 py-0.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
                        >
                          <ArrowLeftRight className="size-3" aria-hidden="true" />
                          {buying ? '更换' : '换持仓'}
                        </button>
                      )}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span>
                        {isFund ? `场外公募 · ${fundShareClass}类` : MARKET_BADGE[selected.market].label} ·{' '}
                        {selected.ticker}
                      </span>
                      {exposureInfo.isCrossBorder && (
                        <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700">
                          底层：{exposureInfo.theme}
                        </span>
                      )}
                      {isFund && (
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          按净值 0 溢价
                        </span>
                      )}
                      {showUpcomingEarnings && nextEarningsDate && daysToEarnings !== null && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                            daysToEarnings <= 4
                              ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                              : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                          }`}
                        >
                          {daysToEarnings <= 4 ? '财报窗口期' : '近期财报'} · {nextEarningsDate.slice(5)}（
                          {daysToEarnings === 0 ? '今日' : `${daysToEarnings}天后`}）
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="flex items-center justify-end gap-1.5 font-semibold">
                      <button
                        type="button"
                        disabled={loadingQuote}
                        aria-label="刷新实时行情"
                        title="刷新实时行情"
                        onClick={() => setQuoteRefreshNonce((n) => n + 1)}
                        className="grid size-6 place-items-center rounded-md text-slate-500 hover:bg-white hover:text-blue-700 disabled:opacity-60"
                      >
                        <RefreshCw
                          className={`size-3.5 ${loadingQuote ? 'animate-spin text-blue-600' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                      {activeQuote ? `${symbol}${formatPriceStr(activeQuote.price, isFund)}` : '暂无报价'}
                    </div>
                    {activeQuote && (
                      <p className={`mt-0.5 text-xs font-semibold ${quoteChangeTone?.text ?? 'text-slate-500'}`}>
                        {isFund ? '最新日涨跌 ' : ''}
                        {activeQuote.changePct > 0 ? '+' : ''}
                        {activeQuote.changePct.toFixed(2)}%
                      </p>
                    )}
                  </div>
                </div>

                {/* A股场内 ETF / LOF 实时折溢价率（IOPV）醒目预警条 */}
                {!isFund &&
                  activeQuote?.assetType === 'etf' &&
                  typeof activeQuote.premiumRatePct === 'number' && (
                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                        activeQuote.premiumRatePct >= 5
                          ? 'border-rose-200 bg-rose-50 text-rose-900'
                          : activeQuote.premiumRatePct >= 2
                            ? 'border-amber-200 bg-amber-50 text-amber-900'
                            : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      <span>
                        参考净值 IOPV：<b>¥{(activeQuote.iopv ?? 0).toFixed(4)}</b>
                      </span>
                      <span className="font-bold">
                        实时场内折溢价：{activeQuote.premiumRatePct > 0 ? '+' : ''}
                        {activeQuote.premiumRatePct.toFixed(2)}%
                        {activeQuote.premiumRatePct >= 5
                          ? '（严重高溢价！）'
                          : activeQuote.premiumRatePct >= 2
                            ? '（偏贵）'
                            : '（正常）'}
                      </span>
                    </div>
                  )}

                {/* 场外基金净值日期与申赎规则条 vs 场内估值/市值/盘口条 */}
                {isFund ? (
                  <div className="grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-2.5 text-xs text-slate-600 sm:grid-cols-3">
                    <div>
                      <span className="block text-[11px] text-slate-400">已公布净值日</span>
                      <span className="font-semibold text-slate-800">{activeQuote?.navDate ?? '—'}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-400">申购费参考</span>
                      <span className="font-semibold text-slate-800">
                        {fundShareClass === 'C' ? '0%（C类）' : '0.12%（A类1折）'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-400">确认 / 赎回到账</span>
                      <span className="font-semibold text-slate-800">
                        {isQdii ? 'T+2 确认 / T+5 到账' : 'T+1 确认 / T+3 到账'}
                      </span>
                    </div>
                  </div>
                ) : (
                  activeQuote && (
                    <div className="grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-2.5 text-xs text-slate-600 sm:grid-cols-4">
                      <div>
                        <span className="block text-[11px] text-slate-400">总市值</span>
                        <span className="font-semibold text-slate-800">
                          {activeQuote.marketCapBillion
                            ? fmtMarketCap(activeQuote.marketCapBillion, symbol)
                            : '—'}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-400">市盈率 PE</span>
                        <span
                          className={`font-semibold ${
                            activeQuote.pe !== undefined && (activeQuote.pe < 0 || activeQuote.pe >= 80)
                              ? 'text-amber-700'
                              : 'text-slate-800'
                          }`}
                        >
                          {activeQuote.pe !== undefined
                            ? `${activeQuote.pe.toFixed(1)}x`
                            : activeQuote.assetType === 'etf'
                              ? 'ETF'
                              : '—'}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-400">日成交额</span>
                        <span className="font-semibold text-slate-800">
                          {activeQuote.turnoverNative
                            ? fmtTurnover(activeQuote.turnoverNative, symbol)
                            : '—'}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-400">买一 / 卖一</span>
                        <span className="font-semibold text-slate-800">
                          {activeQuote.bid1 && activeQuote.ask1
                            ? `${formatPriceStr(activeQuote.bid1)} / ${formatPriceStr(activeQuote.ask1)}`
                            : '—'}
                        </span>
                      </div>
                    </div>
                  )
                )}

                {!isFund && pos52wPct !== null && activeQuote?.low52w && activeQuote?.high52w && (
                  <div className="pt-1 text-[11px] text-slate-500">
                    <div className="flex justify-between">
                      <span>
                        52周低 {symbol}
                        {formatPriceStr(activeQuote.low52w)}
                      </span>
                      <span>当前位于近一年 {pos52wPct.toFixed(0)}% 分位</span>
                      <span>
                        52周高 {symbol}
                        {formatPriceStr(activeQuote.high52w)}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-500"
                        style={{ width: `${Math.max(4, pos52wPct)}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap justify-between gap-2 text-[11px] text-slate-500">
                  <span>
                    {activeQuote
                      ? `${activeQuote.isLive ? (isFund ? '最新净值' : '实时行情') : '缓存行情'} ${quoteTime ?? ''}`
                      : '暂无实时报价'}
                  </span>
                  {currency !== 'CNY' && (
                    <span>
                      参考汇率 1 {currency} ≈ ¥{fxRate.toFixed(4)}
                    </span>
                  )}
                  {!isFund && activeQuote?.limitDown && activeQuote.limitUp && (
                    <span>
                      涨跌停 ¥{activeQuote.limitDown} – ¥{activeQuote.limitUp}
                    </span>
                  )}
                </div>
              </div>

              {watchlistCompany && buying && (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-indigo-900">
                    <Building2 className="size-3.5 text-indigo-600" aria-hidden="true" />
                    观察池龙头速览 · {watchlistCompany.sector}
                  </div>
                  <p className="mt-1 text-slate-700">{watchlistCompany.businessModel}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {watchlistCompany.focusMetrics.map((m) => (
                      <span
                        key={m}
                        className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-indigo-700 ring-1 ring-indigo-100"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {linkedRef.title && (
                <div className="rounded-lg bg-sky-50 px-3 py-1.5 text-xs text-sky-800">
                  关联学习记录：<b>{linkedRef.title}</b>
                </div>
              )}

              {selected.market === 'HK' && buying && (
                <label className="flex items-center justify-between gap-3">
                  <span>
                    交易通道
                    <span className="ml-1 text-xs text-slate-500">
                      ({hkChannel === 'connect' ? '2027年底前免利得税' : '20%境外利得税'})
                    </span>
                  </span>
                  <select
                    value={hkChannel}
                    onChange={(e) => setHkChannel(e.target.value as HkChannel)}
                    className="rounded-lg border border-slate-200 p-2"
                  >
                    <option value="connect">港股通</option>
                    <option value="overseas">境外券商直投</option>
                  </select>
                </label>
              )}

              {/* 委托方式与价格（场外基金直接走未知净值，仍支持手动补录历史净值） */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{isFund ? '净值确认方式' : '委托方式与价格'}</span>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[13px] text-blue-700">
                    <input
                      type="checkbox"
                      checked={useCustomPriceDate}
                      onChange={(e) => {
                        const next = e.target.checked;
                        setUseCustomPriceDate(next);
                        setTradeDate(todayISO());
                        setCustomPrice(activeQuote ? String(activeQuote.price) : '');
                        setCustomPriceTouched(false);
                        setCustomFxText(currency !== 'CNY' ? String(liveFx) : '');
                      }}
                    />
                    手动补录历史单
                  </label>
                </div>

                {useCustomPriceDate ? (
                  <div className="space-y-2 rounded-xl border border-slate-200 p-3">
                    <div className="flex flex-wrap gap-2">
                      <label className="flex min-w-28 flex-1 items-center gap-1 rounded-xl border border-slate-200 px-2.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
                        <span className="text-slate-500">{symbol}</span>
                        <input
                          aria-label={isFund ? '历史确认净值' : '历史成交价'}
                          inputMode="decimal"
                          placeholder={isFund ? '历史净值' : '成交价'}
                          value={customPrice}
                          onChange={(e) => {
                            setCustomPriceTouched(true);
                            setCustomPrice(e.target.value);
                          }}
                          onBlur={() => setCustomPriceTouched(true)}
                          className="h-10 w-0 flex-1 text-base outline-none"
                        />
                      </label>
                      <input
                        type="date"
                        aria-label="历史交易日期"
                        value={tradeDate}
                        max={todayISO()}
                        onChange={(e) => setTradeDate(e.target.value)}
                        className="h-10 min-w-0 flex-1 basis-36 rounded-xl border border-slate-200 px-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    {currency !== 'CNY' && (
                      <label className="flex items-center justify-between gap-2 text-xs text-slate-600">
                        <span>历史参考汇率（1 {currency} = ? CNY）</span>
                        <input
                          aria-label="历史参考汇率"
                          inputMode="decimal"
                          value={customFxText}
                          onChange={(e) => setCustomFxText(e.target.value)}
                          className="h-9 w-28 rounded-lg border border-slate-200 px-2 text-right font-mono text-sm text-slate-900 outline-none focus:border-blue-500"
                        />
                      </label>
                    )}
                    {invalidDate && (
                      <p role="alert" className="text-xs text-rose-700">
                        请选择今天或之前的日期
                      </p>
                    )}
                    {customPriceTouched && (!Number.isFinite(inputPrice) || inputPrice <= 0) && (
                      <p role="alert" className="text-xs text-rose-700">
                        请输入有效的正数{isFund ? '净值' : '成交价'}
                      </p>
                    )}
                    <p className="text-xs text-slate-500">
                      历史补录直接入账（不进挂单/待确认队列）。
                    </p>
                  </div>
                ) : isFund ? (
                  <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                    场外基金采用「未知价法」：不支持自定限价，提交后进入待确认队列，待目标日{' '}
                    <b>{fundCutoffHint.targetNavDate}</b> 官方单位净值公布后自动确认份额。
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-pressed={orderType === 'limit'}
                        onClick={() => setOrderType('limit')}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-left text-xs transition aria-pressed:border-blue-500 aria-pressed:bg-blue-50/70"
                      >
                        <div className="font-bold text-slate-900">限价单（推荐）</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          指定{buying ? '最高买价' : '最低卖价'}，防滑点
                        </div>
                      </button>
                      <button
                        type="button"
                        aria-pressed={orderType === 'market'}
                        onClick={() => setOrderType('market')}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-left text-xs transition aria-pressed:border-amber-500 aria-pressed:bg-amber-50/70"
                      >
                        <div className="font-bold text-slate-900">市价单</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          按开盘/对手盘价成交，有跳空风险
                        </div>
                      </button>
                    </div>

                    {orderType === 'limit' ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <label className="flex h-11 flex-1 items-center gap-1.5 rounded-xl border border-slate-200 px-3 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
                            <span className="text-slate-500">{symbol}</span>
                            <input
                              aria-label="委托限价"
                              inputMode="decimal"
                              placeholder={loadingQuote ? '获取参考价中…' : '输入委托价'}
                              value={limitPriceText}
                              onChange={(e) => {
                                setLimitPriceTouched(true);
                                setLimitPriceText(e.target.value);
                              }}
                              onBlur={() => setLimitPriceTouched(true)}
                              className="w-0 flex-1 text-base font-semibold outline-none"
                            />
                          </label>
                          {activeQuote && (
                            <div className="flex shrink-0 gap-1 text-xs">
                              {activeQuote.bid1 && activeQuote.bid1 > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLimitPriceTouched(true);
                                    setLimitPriceText(String(activeQuote.bid1));
                                  }}
                                  className="rounded-lg bg-slate-100 px-2 py-2 font-medium text-slate-700 hover:bg-slate-200"
                                >
                                  买一
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setLimitPriceTouched(true);
                                  setLimitPriceText(String(activeQuote.price));
                                }}
                                className="rounded-lg bg-blue-50 px-2 py-2 font-medium text-blue-700 hover:bg-blue-100"
                              >
                                现价
                              </button>
                              {activeQuote.ask1 && activeQuote.ask1 > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLimitPriceTouched(true);
                                    setLimitPriceText(String(activeQuote.ask1));
                                  }}
                                  className="rounded-lg bg-slate-100 px-2 py-2 font-medium text-slate-700 hover:bg-slate-200"
                                >
                                  卖一
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                        {loadingQuote && !limitPriceText ? (
                          <p className="text-xs text-slate-500">正在同步最新行情参考价…</p>
                        ) : (
                          (limitPriceTouched || !activeQuote) &&
                          (!Number.isFinite(parsedLimitPrice) || parsedLimitPrice <= 0) && (
                            <p role="alert" className="text-xs text-rose-700">
                              请输入有效的正数限价
                            </p>
                          )
                        )}
                      </div>
                    ) : (
                      <p className={`text-xs ${noQuote ? 'text-amber-800' : 'text-slate-600'}`}>
                        {noQuote
                          ? loadingQuote
                            ? '正在获取报价…'
                            : '暂无报价，请切换手动补录或重新选择标的。'
                          : sessionHint.isOpen
                            ? `按对手盘参考价 ${symbol}${formatPriceStr(price)} 撮合（真实盘口可能存在滑点）`
                            : `休市市价单将在下次开盘按开盘价成交（当前参考价 ${symbol}${formatPriceStr(price)}）`}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                      <span>委托有效期</span>
                      {selected.market === 'US' ? (
                        <div className="flex gap-1.5">
                          {(
                            [
                              ['DAY', '当日有效 (DAY)'],
                              ['GTC', '长期有效 (GTC · 30天)'],
                            ] as const
                          ).map(([id, label]) => (
                            <button
                              key={id}
                              type="button"
                              aria-pressed={effectiveTif === id}
                              onClick={() => setTimeInForce(id)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 font-medium aria-pressed:border-blue-500 aria-pressed:bg-blue-50 aria-pressed:text-blue-700"
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <span className="font-medium text-slate-700">
                          当日有效（DAY · 收盘未成交自动撤单）
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* 场外基金申购金额 / 场外基金赎回份额 / 场内股数 */}
              {isFund && buying ? (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <label htmlFor="order-fund-amount" className="font-medium">
                      申购金额（人民币元）{' '}
                      <span className="text-xs text-slate-500">10 元起投 · 支持小数份额</span>
                    </label>
                    <span className="text-xs text-slate-500">可用 {fmtMoney(summary.availableCashCNY)}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <label className="flex h-11 flex-1 items-center gap-1.5 rounded-xl border border-slate-200 px-3 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
                      <span className="text-slate-500">¥</span>
                      <input
                        id="order-fund-amount"
                        inputMode="decimal"
                        value={fundAmountText}
                        onChange={(e) => {
                          if (/^\d*(\.\d{0,2})?$/.test(e.target.value)) setFundAmountText(e.target.value);
                        }}
                        className="w-0 flex-1 text-lg font-semibold outline-none"
                      />
                    </label>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[100, 500, 1500, 5000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setFundAmountText(String(amt))}
                        className="flex-1 rounded-lg bg-blue-50 px-2 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100"
                      >
                        ¥{amt.toLocaleString()}
                        {amt === 1500 ? ' 定投' : ''}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => applyQuickBuyPct(0.1)}
                      className="flex-1 rounded-lg bg-blue-50 px-2 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100"
                    >
                      10% 仓
                    </button>
                  </div>
                  {price > 0 && fundSubAmountCNY > 0 && (
                    <p className="mt-1.5 text-xs text-slate-500">
                      按参考净值 ¥{price.toFixed(4)} 估算可获约 <b>{shares.toFixed(2)} 份</b>（实际以确认日净值为准）
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <label htmlFor="order-shares" className="font-medium">
                      {isFund ? '赎回份额（支持两位小数）' : `${action}股数`}{' '}
                      {!isFund && <span className="text-xs text-slate-500">每手 {lotSize} 股</span>}
                    </label>
                    <span className="text-xs text-slate-500">
                      {buying
                        ? `可用 ${fmtMoney(summary.availableCashCNY)}${summary.frozenCashCNY > 0 ? `（挂单冻结 ${fmtMoney(summary.frozenCashCNY)}）` : ''}`
                        : `可${isFund ? '赎回' : '卖'} ${isFund ? (existingPosition?.sellableSharesToday ?? 0).toFixed(2) : (existingPosition?.sellableSharesToday ?? 0)} ${isFund ? '份' : '股'}`}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    {!isFund && (
                      <button
                        type="button"
                        disabled={shares <= 0}
                        aria-label="减少一手"
                        onClick={() => setSharesText(String(Math.max(0, shares - lotSize)))}
                        className="size-11 shrink-0 rounded-xl bg-slate-100 text-xl hover:bg-slate-200 disabled:opacity-40"
                      >
                        −
                      </button>
                    )}
                    <input
                      id="order-shares"
                      inputMode={isFund ? 'decimal' : 'numeric'}
                      value={sharesText}
                      onChange={(e) => {
                        const pattern = isFund ? /^\d*(\.\d{0,2})?$/ : /^\d*$/;
                        if (pattern.test(e.target.value)) setSharesText(e.target.value);
                      }}
                      className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-center text-lg font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    />
                    {!isFund && (
                      <button
                        type="button"
                        aria-label="增加一手"
                        onClick={() => setSharesText(String(shares + lotSize))}
                        className="size-11 shrink-0 rounded-xl bg-slate-100 text-xl hover:bg-slate-200"
                      >
                        +
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex gap-2">
                    {(buying ? [0, 0.05, 0.1, 0.2] : [0.25, 0.5, 1]).map((ratio) => {
                      const disabledPartial = !buying && ratio < 1 && !canPartialSell;
                      return (
                        <button
                          key={ratio}
                          type="button"
                          disabled={disabledPartial}
                          title={disabledPartial ? '当前仅可卖 1 手，无法部分拆卖' : undefined}
                          onClick={() => {
                            if (!buying) applyQuickSellRatio(ratio);
                            else if (ratio === 0) setSharesText(String(lotSize));
                            else applyQuickBuyPct(ratio);
                          }}
                          className="flex-1 rounded-lg bg-blue-50 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {ratio === 0
                            ? '1 手'
                            : ratio === 1
                              ? isFund
                                ? '全部可赎回'
                                : '全部可卖'
                              : `${ratio * 100}%${buying ? ' 仓' : ''}`}
                        </button>
                      );
                    })}
                  </div>
                  {shares <= 0 && (
                    <p role="alert" className="mt-2 text-xs text-rose-700">
                      请输入大于零的{isFund ? '份额' : '股数'}
                    </p>
                  )}
                </div>
              )}

              {/* 预期执行状态预告条 */}
              {!useCustomPriceDate && routingDecision && price > 0 && shares > 0 && (
                <div
                  className={`rounded-xl px-3 py-2 text-xs ${
                    routingDecision.mode === 'pending'
                      ? 'bg-amber-50 text-amber-900'
                      : 'bg-blue-50 text-blue-900'
                  }`}
                >
                  {routingDecision.mode === 'pending' ? (
                    <>
                      <b>预期结果：{isFund ? '进入待净值确认队列' : '进入委托挂单队列'}</b>（
                      {routingDecision.pendingReason}）
                    </>
                  ) : (
                    <>
                      <b>预期结果：盘中立即模拟成交</b>（预计成交价 {symbol}
                      {formatPriceStr(routingDecision.executionPrice)}）
                    </>
                  )}
                </div>
              )}

              {blockingAlerts.length > 0 && (
                <div className="space-y-2" aria-live="polite">
                  {blockingAlerts.map(notice)}
                  {canPreview && (
                    <button
                      type="button"
                      className="py-1 text-[13px] font-medium text-blue-700"
                      onClick={() => setReviewedOrder(orderKey)}
                    >
                      仅预览费用{sellPreview && '与实得'}
                    </button>
                  )}
                </div>
              )}

              {/* 结构化交易理由 + 证伪/退出条件 */}
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="order-thesis" className="font-medium">
                      {buying ? `${action}理由` : `${action}理由`}{' '}
                      <span className="text-xs text-slate-500">强烈建议填写</span>
                    </label>
                    <select
                      aria-label="选择常用理由"
                      value=""
                      onChange={(e) => setThesis(e.target.value)}
                      className="w-24 cursor-pointer text-[13px] text-blue-700"
                    >
                      <option disabled value="">
                        常用模板
                      </option>
                      {(buying ? THESIS_PRESETS_BUY : THESIS_PRESETS_SELL).map((preset) => (
                        <option key={preset}>{preset}</option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    id="order-thesis"
                    rows={2}
                    value={thesis}
                    onChange={(e) => setThesis(e.target.value)}
                    placeholder={
                      buying ? '为什么买入？看中什么核心逻辑、计划持有多久？' : '为什么现在卖出？当初买入逻辑是否已改变？'
                    }
                    className="mt-1.5 block w-full rounded-xl border border-slate-200 p-2.5 text-base placeholder:text-sm"
                  />
                </div>

                {buying && (
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="order-exit" className="font-medium">
                        证伪 / 退出条件{' '}
                        <span className="text-xs text-slate-500">
                          {effectiveAssetType === 'stock' ? '买个股推荐写清' : '选填'}
                        </span>
                      </label>
                      <select
                        aria-label="选择退出条件模板"
                        value=""
                        onChange={(e) => setExitCondition(e.target.value)}
                        className="w-24 cursor-pointer text-[13px] text-blue-700"
                      >
                        <option disabled value="">
                          退出模板
                        </option>
                        {EXIT_PRESETS_BUY.map((preset) => (
                          <option key={preset}>{preset}</option>
                        ))}
                      </select>
                    </div>
                    <input
                      id="order-exit"
                      type="text"
                      value={exitCondition}
                      onChange={(e) => setExitCondition(e.target.value)}
                      placeholder="什么基本面变化会让你承认看错并卖出？（卖出时自动提醒）"
                      className="mt-1.5 block w-full rounded-xl border border-slate-200 px-3 py-2 text-sm placeholder:text-slate-400"
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {!picking && (
          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-white px-4 py-3 sm:px-6">
            <div>
              <p className="text-xs text-slate-500">
                {willPend
                  ? buying
                    ? isFund
                      ? '申购冻结金额（含申购费）'
                      : hasMarketBuffer
                        ? '预计挂单冻结（含 2% 跳空缓冲）'
                        : '预计挂单冻结'
                    : isFund
                      ? '预计赎回到账（以确认净值为准）'
                      : '预计委托卖出'
                  : buying
                    ? '预计扣款'
                    : '预计到账'}
                {!isFund && !hasMarketBuffer && '（含费用/点差）'}
              </p>
              <p className="mt-0.5 text-base font-bold sm:text-lg">
                {price > 0 && shares > 0 && Number.isFinite(cashAmount)
                  ? fmtMoney(buying && willPend ? effectiveReserveCNY : cashAmount)
                  : '—'}
              </p>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              {reviewing && (
                <button
                  type="button"
                  disabled={submitting}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  onClick={goBackToForm}
                >
                  返回修改
                </button>
              )}
              <button
                type="submit"
                disabled={!validOrder || cannotConfirm || submitting}
                className={`rounded-xl px-3 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45 sm:px-5 ${
                  buying ? 'tech-btn-primary' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {blockingAlerts.length
                  ? '需修改订单'
                  : reviewing
                    ? willPend
                      ? isFund
                        ? `确认提交${action}申请`
                        : `确认提交${action}挂单`
                      : `确认模拟${action}`
                    : '核对委托'}
              </button>
            </div>
          </footer>
        )}
      </form>
    </dialog>
  );
}
