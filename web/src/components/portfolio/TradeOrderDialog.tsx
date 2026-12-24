import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookPlus,
  Check,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  ChevronDown,
  ChevronRight,
  X,
} from 'lucide-react';
import type { BriefConceptDraft, WatchlistConfig } from '../../types/schema';
import type {
  AssetType,
  CoachAlert,
  CurrencyCode,
  HkChannel,
  MarketCache,
  MarketCode,
  PortfolioLedger,
  PortfolioSummary,
  QuoteSnapshot,
  SearchCandidate,
  TradeTransaction,
} from '../../types/portfolio';
import {
  fetchLiveQuotes,
  getDefaultLotSize,
  getMarketSessionHint,
  marketToCurrency,
  POPULAR_ETFS,
  searchSecurities,
  tickerToTencentCode,
} from '../../lib/marketApi';
import { buildSellPreview, calculateTradeFees } from '../../lib/taxEngine';
import { evaluateTradeCoach } from '../../lib/tradeCoach';
import { todayISO } from '../../lib/portfolioEngine';

type InitialOrderDraft = {
  side: 'buy' | 'sell';
  ticker?: string;
  market?: MarketCode;
  name?: string;
  assetType?: AssetType;
  tencentCode?: string;
};

type Props = {
  open: boolean;
  initialDraft: InitialOrderDraft | null;
  watchlist: WatchlistConfig;
  ledger: PortfolioLedger;
  summary: PortfolioSummary;
  marketCache: MarketCache;
  liveQuotes: Record<string, QuoteSnapshot>;
  liveFxRates: Record<CurrencyCode, number> | null;
  onQuoteFetched: (q: QuoteSnapshot) => void;
  onClose: () => void;
  onSubmitTrade: (tx: TradeTransaction) => Promise<void>;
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
  '宽基 ETF 长期定投，分享经济与指数复利',
  '行业龙头护城河稳固，计划持有 3 年以上',
  '估值回调分批建仓，保留现金不梭哈',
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

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function CoachNotice({ alert, saved, onSave }: {
  alert: CoachAlert;
  saved: boolean;
  onSave: (concept: BriefConceptDraft) => Promise<void>;
}) {
  const blocked = alert.severity === 'block';
  const Icon = blocked ? ShieldAlert : AlertTriangle;
  const concept = alert.conceptDraft;
  return (
    <details open={blocked} className={`group rounded-xl p-3 text-[13px] leading-relaxed ${
      blocked ? 'bg-rose-50 text-rose-900' : 'bg-amber-50 text-amber-950'
    }`}>
      <summary className="flex cursor-pointer list-none items-start gap-2 font-semibold">
        <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span className="flex-1">{alert.title}</span>
        <ChevronDown className="mt-0.5 size-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <p className="mt-2">{alert.reason}</p>
      <p className="mt-1 font-medium">{alert.suggestion}</p>
      {concept && (
        <button type="button" onClick={() => onSave(concept)} disabled={saved}
          className="mt-2 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold">
          {saved ? <><Check className="size-4" />已收录词典</> : <><BookPlus className="size-4" />收录进词典</>}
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
  onAddConcept,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const [side, setSide] = useState<'buy' | 'sell'>('buy');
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
  const [hkChannel, setHkChannel] = useState<HkChannel>(ledger.config.defaultHkChannel);
  const [useCustomPriceDate, setUseCustomPriceDate] = useState(false);
  const [tradeDate, setTradeDate] = useState(() => todayISO());
  const [customPrice, setCustomPrice] = useState('');
  const [sharesText, setSharesText] = useState('100');
  const [thesis, setThesis] = useState('');
  const [ackWarnings, setAckWarnings] = useState(false);
  const [savedConceptIds, setSavedConceptIds] = useState<Set<string>>(() => new Set());
  const [picker, setPicker] = useState<'initial' | 'change' | null>('initial');
  const picking = picker !== null;
  const searchRef = useRef<HTMLInputElement>(null);
  const [pool, setPool] = useState<'etf' | 'watchlist'>('etf');
  const [reviewedOrder, setReviewedOrder] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [submitting, setSubmitting] = useState(false);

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
    setPicker(initialDraft?.ticker ? null : 'initial');
    setPool('etf');
    setReviewedOrder(null);
    setCustomPrice('');
    setSearchQuery('');
    setSearchResults([]);
    setSearching(false);
    setUseCustomPriceDate(false);
    setTradeDate(todayISO());
    setThesis('');
    setAckWarnings(false);

    const nextSide = initialDraft?.side ?? 'buy';
    setSide(nextSide);

    if (initialDraft?.ticker) {
      const cached = liveQuotes[initialDraft.ticker] ?? marketCache.quotes[initialDraft.ticker];
      const market = initialDraft.market ?? cached?.market ?? 'US';
      const assetType = initialDraft.assetType ?? cached?.assetType ?? 'stock';
      const cand: SearchCandidate = {
        ticker: initialDraft.ticker,
        tencentCode: initialDraft.tencentCode || cached?.tencentCode || tickerToTencentCode(initialDraft.ticker, market),
        name: initialDraft.name || cached?.name || initialDraft.ticker,
        market,
        assetType,
        currency: marketToCurrency(market),
      };
      setSelected(cand);
      const pos = summary.positions.find((p) => p.ticker === cand.ticker);
      if (pos?.hkChannel) setHkChannel(pos.hkChannel);
      else setHkChannel(ledger.config.defaultHkChannel);

      if (nextSide === 'sell' && pos) {
        setSharesText(String(pos.sellableSharesToday || pos.shares));
      } else {
        const lot = cached?.lotSize ?? getDefaultLotSize(cand.ticker, cand.market);
        setSharesText(String(lot));
      }
    } else {
      setHkChannel(ledger.config.defaultHkChannel);
      const defaultEtf = POPULAR_ETFS[0];
      setSelected(defaultEtf);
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

  // 只把报价用于对应标的。延迟返回的报价不能覆盖手动输入的成交价。
  useEffect(() => {
    if (!open || picking) return;
    let active = true;
    setLoadingQuote(true);
    fetchLiveQuotes([selected])
      .then((res) => {
        const q = res[selected.ticker];
        if (!active || !q) return;
        onQuoteFetched(q);
        if (side === 'buy' && q.market === 'HK') {
          const initialLot = marketCache.quotes[q.ticker]?.lotSize ?? getDefaultLotSize(q.ticker, q.market);
          setSharesText((prev) => prev === String(initialLot) ? String(q.lotSize) : prev);
        }
      })
      .finally(() => {
        if (active) setLoadingQuote(false);
      });
    return () => { active = false; };
  }, [open, picking, selected.ticker, side]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!open || !picking || !q) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      const list = await searchSecurities(q);
      if (active) {
        setSearchResults(list);
        setSearching(false);
      }
    }, 280);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, picking, searchQuery]);

  const watchSecurities = useMemo(() => watchlist.companies.flatMap<SearchCandidate>((company) => {
    const { ticker, market } = company;
    if (market === 'EU') return [];
    return [{
      ticker, market, name: company.name.split('（')[0], assetType: 'stock',
      tencentCode: tickerToTencentCode(ticker, market),
      currency: marketToCurrency(market),
    }];
  }), [watchlist]);

  const candidates = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return pool === 'etf' ? POPULAR_ETFS : watchSecurities;
    // 离线时保留本地 ETF 和观察池的搜索结果。
    const local = [...POPULAR_ETFS, ...watchSecurities].filter((c) =>
      [c.name, c.ticker, c.tencentCode, marketCache.quotes[c.ticker]?.name].some((s) => s?.toLowerCase().includes(query)),
    );
    const merged = [...local, ...searchResults.filter((c) => !local.some((l) => l.ticker === c.ticker))];
    const exact = (c: SearchCandidate) => [c.ticker, c.tencentCode, c.ticker.split('.')[0]]
      .some((key) => key.toLowerCase() === query);
    return merged.sort((a, b) => Number(exact(b)) - Number(exact(a)));
  }, [searchQuery, pool, searchResults, watchSecurities, marketCache]);

  const activeQuote: QuoteSnapshot | null =
    liveQuotes[selected.ticker] ?? marketCache.quotes[selected.ticker] ?? null;

  const existingPosition = useMemo(
    () => summary.positions.find((p) => p.ticker === selected.ticker) ?? null,
    [summary.positions, selected.ticker],
  );

  const lotSize = activeQuote?.lotSize ?? getDefaultLotSize(selected.ticker, selected.market);
  const currency = activeQuote?.currency ?? existingPosition?.currency ?? selected.currency;
  const fxRate = fxRates[currency] ?? 1;
  const price = useCustomPriceDate
    ? Number(customPrice) || 0
    : activeQuote?.price ?? 0;
  const shares = Number(sharesText) || 0;
  const grossNative = round2(shares * price);
  const grossCNY = round2(grossNative * fxRate);

  const sessionHint = useMemo(() => getMarketSessionHint(selected.market), [selected.market]);

  const effectiveHkChannel =
    selected.market === 'HK'
      ? side === 'sell' && existingPosition?.hkChannel
        ? existingPosition.hkChannel
        : hkChannel
      : undefined;

  const sellPreview = useMemo(() => {
    if (side !== 'sell' || !existingPosition || shares <= 0 || price <= 0) return null;
    return buildSellPreview({
      market: selected.market,
      assetType: activeQuote?.assetType ?? selected.assetType,
      currency,
      hkChannel: effectiveHkChannel,
      shares,
      sellPrice: price,
      currentFxRate: fxRate,
      avgCostNative: existingPosition.avgCostNative,
      avgCostCNY: existingPosition.avgCostCNY,
      avgBuyFxRate: existingPosition.avgFxRate,
      holdingDaysWeighted: existingPosition.holdingDaysAvg,
      ytdOverseasBeforeCNY: summary.ytdOverseasRealizedPnlCNY,
      config: ledger.config,
    });
  }, [
    side,
    existingPosition,
    shares,
    price,
    selected.market,
    selected.assetType,
    activeQuote?.assetType,
    currency,
    effectiveHkChannel,
    fxRate,
    summary.ytdOverseasRealizedPnlCNY,
    ledger.config,
  ]);

  const feeBreakdown = useMemo(() => {
    if (sellPreview) return sellPreview.fees;
    return calculateTradeFees({
      side,
      market: selected.market,
      assetType: activeQuote?.assetType ?? selected.assetType,
      currency,
      hkChannel: effectiveHkChannel,
      shares: Math.max(0, shares),
      price: Math.max(0, price),
      fxRateToCNY: fxRate,
      config: ledger.config,
    });
  }, [
    sellPreview,
    side,
    selected.market,
    selected.assetType,
    activeQuote?.assetType,
    currency,
    effectiveHkChannel,
    shares,
    price,
    fxRate,
    ledger.config,
  ]);

  const coachAlerts = useMemo(
    () =>
      evaluateTradeCoach({
        side,
        ticker: selected.ticker,
        name: activeQuote?.name ?? selected.name,
        market: selected.market,
        assetType: activeQuote?.assetType ?? selected.assetType,
        hkChannel: effectiveHkChannel,
        lotSize,
        shares,
        price,
        fxRateToCNY: fxRate,
        tradeDate,
        thesis,
        quote: activeQuote,
        fees: feeBreakdown,
        summary,
        ledger,
        existingPosition,
      }),
    [
      side,
      selected,
      activeQuote,
      effectiveHkChannel,
      lotSize,
      shares,
      price,
      fxRate,
      tradeDate,
      thesis,
      feeBreakdown,
      summary,
      ledger,
      existingPosition,
    ],
  );

  const blockingAlerts = coachAlerts.filter((a) => a.severity === 'block');
  const warningAlerts = coachAlerts.filter((a) => a.severity === 'warn');

  const buying = side === 'buy';
  const action = buying ? '买入' : '卖出';
  const symbol = CURRENCY_SYMBOL[currency];
  const cashAmount = round2(grossCNY + (buying ? 1 : -1) * feeBreakdown.totalFeeCNY);
  const invalidDate = !tradeDate || tradeDate > todayISO();
  const canPreview = !picking && !invalidDate && Number.isSafeInteger(shares) && shares > 0 &&
    Number.isFinite(price) && price > 0 && Number.isFinite(cashAmount);
  const validOrder = canPreview && !blockingAlerts.length;
  const orderKey = JSON.stringify([
    selected.ticker, side, shares, price, fxRate, tradeDate, effectiveHkChannel, cashAmount,
    ledger.updatedAt, coachAlerts.map((alert) => alert.id),
  ]);
  const reviewing = reviewedOrder === orderKey && canPreview;

  useEffect(() => {
    // 行情、汇率或持仓改变时回到填写步骤，避免按旧确认提交新价格。
    if (reviewedOrder && !reviewing) {
      setReviewedOrder(null);
      setAckWarnings(false);
    }
  }, [reviewedOrder, reviewing]);

  useEffect(() => {
    if (open && !submitting) {
      contentRef.current?.scrollTo(0, 0);
      if (picking) searchRef.current?.focus();
      else contentRef.current?.focus();
    }
  }, [open, picking, reviewing, side, submitting]);

  function handleSelectCandidate(cand: SearchCandidate, nextSide = side) {
    if ('price' in cand && typeof cand.price === 'number') onQuoteFetched(cand as QuoteSnapshot);
    setSide(nextSide);
    setSelected(cand);
    setPicker(null);
    setSearchQuery('');
    setSearchResults([]);
    setSearching(false);
    setCustomPrice('');
    setUseCustomPriceDate(false);
    setTradeDate(todayISO());
    if (cand.ticker !== selected.ticker || nextSide !== side) setThesis('');
    const cached = liveQuotes[cand.ticker] ?? marketCache.quotes[cand.ticker];
    const pos = summary.positions.find((p) => p.ticker === cand.ticker);
    setHkChannel(pos?.hkChannel ?? ledger.config.defaultHkChannel);
    const lot = cached?.lotSize ?? getDefaultLotSize(cand.ticker, cand.market);
    setSharesText(String(nextSide === 'sell' && pos ? pos.sellableSharesToday || pos.shares : lot));
  }

  function applyQuickBuyPct(pct: number) {
    if (price <= 0 || fxRate <= 0) return;
    const budgetCNY = Math.min(summary.cashCNY * 0.99, summary.totalAssetsCNY * pct);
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
    try {
      const tx: TradeTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        tradeDate,
        side,
        ticker: selected.ticker,
        tencentCode: activeQuote?.tencentCode ?? selected.tencentCode,
        name: activeQuote?.name ?? selected.name,
        market: selected.market,
        assetType: activeQuote?.assetType ?? selected.assetType,
        currency,
        hkChannel: effectiveHkChannel,
        lotSize,
        shares,
        price,
        fxRateToCNY: fxRate,
        grossAmountNative: grossNative,
        grossAmountCNY: grossCNY,
        fees: feeBreakdown,
        netCashImpactCNY: buying ? -cashAmount : cashAmount,
        realizedPnlNative: sellPreview?.realizedPnlNative,
        realizedPnlCNY: sellPreview?.realizedPnlCNY,
        fxPnlCNY: sellPreview?.fxPnlCNY,
        estimatedChinaTaxCNY: sellPreview?.incrementalOverseasTaxCNY,
        thesis: thesis.trim() || (side === 'buy' ? '长线观察建仓' : '调仓卖出'),
        coachWarningsAck: warningAlerts.map((w) => w.id),
      };

      await onSubmitTrade(tx);
      dialogRef.current?.close();
    } finally {
      setSubmitting(false);
    }
  }

  function notice(alert: CoachAlert) {
    return (
      <CoachNotice key={alert.id} alert={alert} onSave={handleSaveConcept}
        saved={!!alert.conceptDraft && savedConceptIds.has(alert.conceptDraft.id)} />
    );
  }

  const noQuote = !useCustomPriceDate && !activeQuote;
  const cannotConfirm = reviewing && warningAlerts.length > 0 && !ackWarnings;
  const securityName = activeQuote?.name ?? selected.name;
  const quoteTime = activeQuote?.quoteTime?.replace(
    /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/, '$1-$2-$3 $4:$5:$6',
  );
  const channelLabel = effectiveHkChannel === 'connect' ? '港股通' : '境外直投';

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: submitting ? 'none' : 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => { if (submitting) e.preventDefault(); }}
      className="w-[min(94vw,560px)]! max-w-none! max-h-[94dvh]! text-sm tabular-nums"
    >
      {submitting && (
        <div role="status" className="flex items-center justify-center gap-2 p-8">
          <Loader2 className="size-5 animate-spin text-blue-600" />正在保存模拟订单…
        </div>
      )}
      <form hidden={submitting} onSubmit={handleSubmit} className="flex max-h-[93dvh] flex-col sm:max-h-[88dvh]">
        <header className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            {picker === 'change' && (
              <button type="button" onClick={() => setPicker(null)} className="text-blue-700">返回</button>
            )}
            <h2 id={titleId} className="text-base font-bold">
              {reviewing ? '核对订单' : picking ? '选择标的' : '填写订单'}
              <span className="ml-2 text-xs font-normal text-slate-500">模拟交易</span>
            </h2>
          </div>
          <button type="button" aria-label="关闭下单弹窗" disabled={submitting}
            onClick={() => dialogRef.current?.close()}
            className="-mr-1 grid size-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100">
            <X className="size-5" />
          </button>
        </header>

        <div ref={contentRef} tabIndex={-1} className="min-h-0 space-y-4 overflow-y-auto overscroll-contain p-4 outline-none sm:px-6 sm:py-5">
          {!reviewing && (
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button type="button" aria-pressed={buying}
                onClick={() => { if (!buying) handleSelectCandidate(selected, 'buy'); }}
                className="rounded-lg py-2 font-semibold text-slate-500 aria-pressed:bg-white aria-pressed:text-blue-700 aria-pressed:shadow-sm">
                买入
              </button>
              <button type="button" aria-pressed={!buying} disabled={!summary.positions.length}
                onClick={() => {
                  const pos = existingPosition ?? summary.positions[0];
                  if (pos && buying) handleSelectCandidate(pos, 'sell');
                }}
                className="rounded-lg py-2 font-semibold text-slate-500 aria-pressed:bg-white aria-pressed:text-rose-700 aria-pressed:shadow-sm disabled:text-slate-400">
                {summary.positions.length ? '卖出' : '卖出（暂无持仓）'}
              </button>
            </div>
          )}

          {picking ? (
            <>
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 size-4 text-slate-500" aria-hidden="true" />
                <input
                  ref={searchRef}
                  type="search"
                  aria-label="搜索标的"
                  placeholder="搜索 A 股、港股、美股或 ETF"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchResults([]);
                    setSearching(!!e.target.value.trim());
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
                    e.preventDefault();
                    if (searchQuery.trim() && candidates[0]) handleSelectCandidate(candidates[0]);
                  }}
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pr-9 pl-9 text-base outline-blue-500"
                />
                {searching && <Loader2 className="absolute right-3 size-4 animate-spin text-blue-600" aria-label="正在搜索" />}
              </div>
              {!searchQuery.trim() && (
                <div className="flex gap-5">
                  {(['etf', 'watchlist'] as const).map((id) => (
                    <button key={id} type="button" onClick={() => setPool(id)} aria-pressed={pool === id}
                      className="border-b-2 border-transparent pb-2 font-semibold text-slate-500 aria-pressed:border-blue-600 aria-pressed:text-blue-700">
                      {id === 'etf' ? '常用 ETF' : '龙头观察池'}
                    </button>
                  ))}
                </div>
              )}
              <div className="divide-y divide-slate-100">
                {candidates.map((cand) => (
                  <button key={cand.ticker} type="button" onClick={() => handleSelectCandidate(cand)}
                    className="flex w-full items-center gap-3 py-3 text-left hover:bg-slate-50">
                    <span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-xs ${MARKET_BADGE[cand.market].cls}`}>
                      {MARKET_BADGE[cand.market].label}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{cand.name.split('（')[0]}</span>
                      <span className="text-xs text-slate-500">{cand.ticker}</span>
                    </span>
                    <ChevronRight className="size-4 text-slate-400" aria-hidden="true" />
                  </button>
                ))}
                {!searching && !candidates.length && (
                  <p role="status" className="py-6 text-center text-slate-500">未找到标的，请尝试完整证券代码或检查网络。</p>
                )}
              </div>
            </>
          ) : reviewing ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-bold">{action} {securityName}</h3>
                  <p className="mt-1 text-xs text-slate-500">{selected.ticker} · {tradeDate}{effectiveHkChannel && ` · ${channelLabel}`}</p>
                </div>
                <span className="shrink-0 font-semibold">{shares.toLocaleString()} 股 × {symbol}{price}</span>
              </div>
              <div className="space-y-2 rounded-xl bg-slate-50 p-3.5 text-[13px] text-slate-600">
                <div className="flex justify-between gap-3">
                  <span>成交金额</span><span>{fmtMoney(grossNative, symbol)}{currency !== 'CNY' && ` ≈ ${fmtMoney(grossCNY)}`}</span>
                </div>
                {currency !== 'CNY' && (
                  <div className="flex justify-between gap-3"><span>参考汇率</span><span>1 {currency} ≈ ¥{fxRate.toFixed(4)}</span></div>
                )}
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1 text-blue-700">交易费用<ChevronDown className="size-4 group-open:rotate-180" /></span>
                    <span>{fmtMoney(feeBreakdown.totalFeeCNY)}</span>
                  </summary>
                  <div className="mt-2 space-y-2 rounded-lg bg-white p-3 text-xs">
                    {feeBreakdown.items.map((item) => (
                      <div key={item.label} className="flex justify-between gap-2">
                        <span>{item.label} · {item.rateDesc}</span>
                        <span className="shrink-0">{fmtMoney(item.amountNative, symbol)}{currency !== 'CNY' && ` / ${fmtMoney(item.amountCNY)}`}</span>
                      </div>
                    ))}
                    <p>综合费率 {feeBreakdown.effectiveFeeRatePct.toFixed(3)}%</p>
                  </div>
                </details>
                <div className="flex justify-between gap-2 border-t border-slate-200 pt-2 font-semibold text-slate-900">
                  <span>成交后可用现金</span><span>{fmtMoney(summary.cashCNY + (buying ? -cashAmount : cashAmount))}</span>
                </div>
                {sellPreview && (
                  <>
                    <div className="flex justify-between gap-2"><span>预估境外个税</span><span>{fmtMoney(sellPreview.incrementalOverseasTaxCNY)}</span></div>
                    <div className="flex justify-between gap-2"><span>预估税后实得</span><span>{fmtMoney(sellPreview.netAfterChinaTaxCNY)}</span></div>
                    <div className="flex flex-wrap justify-between gap-2 font-semibold text-slate-900">
                      <span>预估税后盈亏</span>
                      <span>{fmtMoney(sellPreview.netAfterChinaTaxPnlCNY)}（{sellPreview.netReturnPct.toFixed(2)}%）</span>
                    </div>
                  </>
                )}
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-1 text-blue-700">
                    {sellPreview ? '收益拆解与税费说明' : '税费说明'}<ChevronDown className="size-4 group-open:rotate-180" />
                  </summary>
                  <div className="mt-2 space-y-2 text-xs leading-relaxed">
                    {sellPreview && (
                      <p>券商结算 {fmtMoney(sellPreview.brokerProceedsNative, symbol)}，股价损益 {fmtMoney(sellPreview.pricePnlCNY)}，汇率损益 {fmtMoney(sellPreview.fxPnlCNY)}。</p>
                    )}
                    <p>{feeBreakdown.overseasTaxNote}</p>
                    <p>{feeBreakdown.dividendTaxHint}</p>
                  </div>
                </details>
              </div>
              {thesis.trim() && <p className="text-[13px] leading-relaxed break-words text-slate-600"><b>交易理由　</b>{thesis}</p>}
              {blockingAlerts.length > 0 ? blockingAlerts.map(notice) : warningAlerts.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold">交易提醒 · {warningAlerts.length}</h3>
                  {warningAlerts.map(notice)}
                  <label className="flex cursor-pointer items-start gap-2 py-2 text-[13px] font-medium">
                    <input type="checkbox" checked={ackWarnings} onChange={(e) => setAckWarnings(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
                    我已了解以上提醒，继续模拟{action}
                  </label>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="space-y-2 rounded-xl bg-slate-50 p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!buying && summary.positions.length > 1 ? (
                        <select
                          aria-label="选择卖出持仓"
                          value={selected.ticker}
                          onChange={(e) => {
                            const pos = summary.positions.find((p) => p.ticker === e.target.value);
                            if (pos) handleSelectCandidate(pos);
                          }}
                          className="w-full min-w-0 truncate font-semibold text-blue-700"
                        >
                          {summary.positions.map((pos) => (
                            <option key={pos.ticker} value={pos.ticker}>{pos.name} · {pos.ticker}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="truncate font-semibold" title={securityName}>{securityName}</span>
                      )}
                      {buying && (
                        <button type="button" onClick={() => {
                          setSearchQuery('');
                          setSearchResults([]);
                          setSearching(false);
                          setPicker('change');
                        }} className="shrink-0 text-[13px] font-medium text-blue-700">更换</button>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{MARKET_BADGE[selected.market].label} · {selected.ticker}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="flex items-center justify-end gap-1 font-semibold">
                      {loadingQuote && <RefreshCw className="size-3 animate-spin text-blue-600" aria-label="刷新报价中" />}
                      {activeQuote ? `${symbol}${activeQuote.price}` : '暂无报价'}
                    </div>
                    {activeQuote && <p className="mt-1 text-xs text-slate-500">{activeQuote.changePct > 0 ? '+' : ''}{activeQuote.changePct.toFixed(2)}%</p>}
                  </div>
                </div>
                <details className="group text-xs text-slate-500">
                  <summary className="flex cursor-pointer list-none items-center gap-1">
                    {activeQuote ? `${activeQuote.isLive ? '行情' : '缓存行情'} ${quoteTime ?? ''}` : '交易时段'}
                    <ChevronDown className="size-3 group-open:rotate-180" />
                  </summary>
                  <div className="mt-2 space-y-1">
                    <p>{sessionHint.label}</p>
                    {currency !== 'CNY' && <p>参考汇率　1 {currency} ≈ ¥{fxRate.toFixed(4)}</p>}
                    {activeQuote?.limitDown && activeQuote.limitUp && <p>涨跌停区间　¥{activeQuote.limitDown} – ¥{activeQuote.limitUp}</p>}
                  </div>
                </details>
              </div>
              {selected.market === 'HK' && buying && (
                <label className="flex items-center justify-between gap-3">
                  交易通道
                  <select value={hkChannel} onChange={(e) => setHkChannel(e.target.value as HkChannel)} className="rounded-lg border border-slate-200 p-2">
                    <option value="connect">港股通</option>
                    <option value="overseas">境外券商直投</option>
                  </select>
                </label>
              )}

              <div>
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <label htmlFor="order-shares" className="font-medium">{action}股数 <span className="text-xs text-slate-500">每手 {lotSize} 股</span></label>
                  <span className="text-xs text-slate-500">{buying ? `可用 ${fmtMoney(summary.cashCNY)}` : `可卖 ${existingPosition?.sellableSharesToday ?? 0} 股`}</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button type="button" aria-label="减少一手" onClick={() => setSharesText(String(Math.max(0, shares - lotSize)))}
                    className="size-11 shrink-0 rounded-xl bg-slate-100 text-xl">−</button>
                  <input id="order-shares" inputMode="numeric" value={sharesText}
                    onChange={(e) => { if (/^\d*$/.test(e.target.value)) setSharesText(e.target.value); }}
                    className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 px-2 text-center text-lg font-semibold" />
                  <button type="button" aria-label="增加一手" onClick={() => setSharesText(String(shares + lotSize))}
                    className="size-11 shrink-0 rounded-xl bg-slate-100 text-xl">+</button>
                </div>
                <div className="mt-2 flex gap-2">
                  {(buying ? [0, 0.05, 0.1, 0.2] : [0.25, 0.5, 1]).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => {
                        if (!buying) applyQuickSellRatio(ratio);
                        else if (ratio === 0) setSharesText(String(lotSize));
                        else applyQuickBuyPct(ratio);
                      }}
                      className="flex-1 rounded-lg bg-blue-50 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100"
                    >
                      {ratio === 0 ? '1 手' : ratio === 1 ? '全部可卖' : `${ratio * 100}%${buying ? ' 仓' : ''}`}
                    </button>
                  ))}
                </div>
                {shares <= 0 && <p role="alert" className="mt-2 text-xs text-rose-700">请输入大于零的股数</p>}
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">成交价与日期</span>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[13px] text-blue-700">
                    <input type="checkbox" checked={useCustomPriceDate} onChange={(e) => {
                      setUseCustomPriceDate(e.target.checked);
                      setTradeDate(todayISO());
                      setCustomPrice(activeQuote ? String(activeQuote.price) : '');
                    }} />
                    手动补录
                  </label>
                </div>
                {useCustomPriceDate ? (
                  <div className="mt-2 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <label className="flex min-w-24 flex-1 items-center gap-1 rounded-xl border border-slate-200 px-2">
                        {symbol}
                        <input aria-label="自定义成交价" inputMode="decimal" value={customPrice}
                          onChange={(e) => setCustomPrice(e.target.value)}
                          className="h-11 w-0 flex-1 text-base" />
                      </label>
                      <input type="date" aria-label="交易日期" value={tradeDate} max={todayISO()}
                        onChange={(e) => setTradeDate(e.target.value)}
                        className="h-11 min-w-0 flex-1 basis-36 rounded-xl border border-slate-200 px-2" />
                    </div>
                    {invalidDate && <p role="alert" className="text-xs text-rose-700">请选择今天或之前的日期</p>}
                    {(!Number.isFinite(price) || price <= 0) && <p role="alert" className="text-xs text-rose-700">请输入有效的正数价格</p>}
                    <p className="text-xs text-slate-500">补录仍按当前汇率、持仓和行情规则估算。</p>
                  </div>
                ) : (
                  <p className={`mt-1 text-[13px] ${noQuote ? 'text-amber-800' : 'text-slate-600'}`}>
                    {noQuote ? (loadingQuote ? '正在获取报价…' : '暂无可用报价，请手动补录或重新选择标的。') : `${symbol}${price} · ${tradeDate}`}
                  </p>
                )}
              </div>

              {blockingAlerts.length > 0 && (
                <div className="space-y-2" aria-live="polite">
                  {blockingAlerts.map(notice)}
                  {canPreview && (
                    <button type="button" className="py-1 text-[13px] font-medium text-blue-700"
                      onClick={() => setReviewedOrder(orderKey)}>
                      仅预览费用{sellPreview && '与卖出实得'}
                    </button>
                  )}
                </div>
              )}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="order-thesis" className="font-medium">交易理由 <span className="text-xs text-slate-500">选填</span></label>
                  <select aria-label="选择常用理由" value="" onChange={(e) => setThesis(e.target.value)}
                    className="w-24 cursor-pointer text-[13px] text-blue-700">
                    <option disabled value="">常用理由</option>
                    {(buying ? THESIS_PRESETS_BUY : THESIS_PRESETS_SELL).map((preset) => <option key={preset}>{preset}</option>)}
                  </select>
                </div>
                <textarea id="order-thesis" rows={2} value={thesis} onChange={(e) => setThesis(e.target.value)}
                  placeholder={buying ? '为什么买入？计划持有多久？' : '为什么现在卖出？'}
                  className="mt-2 block w-full rounded-xl border border-slate-200 p-2.5 text-base placeholder:text-sm" />
              </div>
            </>
          )}
        </div>

        {!picking && (
          <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-white px-4 py-3 sm:px-6">
            <div>
              <p className="text-xs text-slate-500">{buying ? '预计扣款' : '预计到账'}（含交易费）</p>
              <p className="mt-0.5 text-base font-bold sm:text-lg">{price > 0 && shares > 0 && Number.isFinite(cashAmount) ? fmtMoney(cashAmount) : '—'}</p>
            </div>
            <div className="ml-auto flex items-center gap-1">
              {reviewing && (
                <button type="button" disabled={submitting} className="px-2 py-2 font-medium text-slate-600"
                  onClick={() => { setReviewedOrder(null); setAckWarnings(false); }}>
                  修改
                </button>
              )}
              <button type="submit" disabled={!validOrder || cannotConfirm || submitting}
                className={`rounded-xl px-3 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45 sm:px-5 ${
                  buying ? 'tech-btn-primary' : 'bg-rose-600 hover:bg-rose-700'
                }`}>
                {blockingAlerts.length ? '需修改订单' : reviewing ? `确认模拟${action}` : '核对订单'}
              </button>
            </div>
          </footer>
        )}
      </form>
    </dialog>
  );
}
