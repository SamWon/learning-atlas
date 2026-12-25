import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ChartPie,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  Plus,
  RefreshCw,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Thermometer,
  Undo2,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import type { BriefConceptDraft, WatchlistConfig } from '../../types/schema';
import type {
  AnnualOverseasTaxSummary,
  CorporateActionEvent,
  CurrencyCode,
  ExposureRegion,
  MarketCache,
  MarketCode,
  OrderDraftPreset,
  PendingOrder,
  PortfolioConfig,
  PortfolioDailySnapshot,
  PortfolioLedger,
  QuoteSnapshot,
  ReviewVerdict,
  TradeTransaction,
} from '../../types/portfolio';
import {
  buildEffectiveSnapshots,
  computeDisciplineStats,
  computeMarketTemperatures,
  computePortfolioSummary,
  computeRebalanceSuggestions,
  daysBetween,
  hasClaimedMonthlyDca,
  todayISO,
} from '../../lib/portfolioEngine';
import { isGitHubSyncReady, type GitHubSyncConfig } from '../../lib/githubSync';
import { POPULAR_ETFS, POPULAR_OTC_FUNDS } from '../../lib/marketApi';
import { normalizePortfolioConfig } from '../../lib/taxEngine';
import { COACH_ALERT_SHORT_LABELS } from '../../lib/tradeCoach';
import { getColorSchemeLabel, getSignedMoveTone } from '../../lib/colorScheme';
import { ConfirmDialog } from './ConfirmDialog';
import { FundsDialog } from './FundsDialog';
import { PortfolioCharts } from './PortfolioCharts';
import { TradeOrderDialog } from './TradeOrderDialog';
import { PortfolioSyncDialog } from './PortfolioSyncDialog';

type SubTab = 'holdings' | 'analytics' | 'journal' | 'rules';

type Props = {
  ledger: PortfolioLedger;
  marketCache: MarketCache;
  snapshots: PortfolioDailySnapshot[];
  liveQuotes: Record<string, QuoteSnapshot>;
  liveFxRates: Record<CurrencyCode, number> | null;
  refreshingQuotes: boolean;
  watchlist: WatchlistConfig;
  syncConfig: GitHubSyncConfig;
  externalOrderDraft: OrderDraftPreset | null;
  onConsumeExternalDraft: () => void;
  onRefreshQuotes: () => Promise<void>;
  onQuoteFetched: (q: QuoteSnapshot) => void;
  onSubmitTrade: (tx: TradeTransaction) => Promise<void>;
  onSubmitPendingOrder: (order: PendingOrder) => Promise<void>;
  onCancelPendingOrder: (orderId: string) => Promise<void>;
  onUpdateTradeReview: (txId: string, reviewNote: string, reviewVerdict: ReviewVerdict) => Promise<void>;
  onSettleOverseasTax: (taxSummary: AnnualOverseasTaxSummary) => Promise<void>;
  onAddDividend: (action: CorporateActionEvent) => Promise<void>;
  onClaimMonthlyDca: () => Promise<void>;
  onCustomDeposit: (amountCNY: number, note: string) => Promise<void>;
  onUndoLastTrade: () => Promise<void>;
  onUpdateConfig: (nextConfig: PortfolioConfig) => Promise<void>;
  onPullFromGitHub: (cfg?: GitHubSyncConfig) => Promise<void>;
  onPushToGitHub: (cfg?: GitHubSyncConfig) => Promise<void>;
  onImportLedgerJson: (ledger: PortfolioLedger) => Promise<void>;
  onSyncConfigChange: (cfg: GitHubSyncConfig) => void;
  onAddConcept: (concept: BriefConceptDraft) => Promise<void>;
  onJumpToEvent: (type: 'daily' | 'weekly' | 'portfolio', id: string) => void;
};

const MARKET_BADGE: Record<MarketCode, { label: string; cls: string }> = {
  CN: { label: 'A股', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  HK: { label: '港股', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  US: { label: '美股', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
};

const REGION_LABEL: Record<ExposureRegion, string> = {
  CN: 'A股',
  HK: '港股/中概',
  US: '美股',
  GLOBAL: '全球/商品',
};

const CURRENCY_SYMBOL: Record<CurrencyCode, string> = {
  CNY: '¥',
  HKD: 'HK$',
  USD: '$',
};

const VERDICT_META: Record<ReviewVerdict, { label: string; cls: string }> = {
  pending: { label: '逻辑验证中', cls: 'bg-slate-100 text-slate-700' },
  thesis_held: { label: '逻辑兑现', cls: 'bg-blue-100 text-blue-800' },
  thesis_broken: { label: '逻辑证伪/教训', cls: 'bg-amber-100 text-amber-900' },
  lucky: { label: '靠运气赚到', cls: 'bg-purple-100 text-purple-800' },
};

function fmtCNY(n: number, withSign = false): string {
  const prefix = n < 0 ? '-' : withSign && n > 0 ? '+' : '';
  return `${prefix}¥${Math.abs(n).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtPct(n: number | null): string {
  if (n === null) return '积累中';
  return `${n > 0 ? '+' : ''}${n.toFixed(2)}%`;
}

function formatPrice(price: number, isFund = false) {
  if (isFund) return price.toFixed(4);
  return price.toFixed(price < 10 ? 3 : 2);
}

function formatQty(shares: number, assetType: 'stock' | 'etf' | 'fund') {
  return assetType === 'fund' ? `${shares.toFixed(2)} 份` : `${shares.toLocaleString()} 股`;
}

function exportAnnualTaxCsv(yearTax: AnnualOverseasTaxSummary, transactions: TradeTransaction[]) {
  const yearTxs = transactions.filter(
    (t) =>
      t.side === 'sell' &&
      t.tradeDate.startsWith(yearTax.year) &&
      (t.market === 'US' || (t.market === 'HK' && t.hkChannel === 'overseas')),
  );
  const header = ['交易日期', '市场', '代码', '名称', '卖出股数', '卖出价', '汇率', '成交额(CNY)', '交易费用(CNY)', '已实现盈亏(CNY)'];
  const rows = yearTxs.map((t) => [
    t.tradeDate,
    t.market,
    t.ticker,
    t.name,
    String(t.shares),
    String(t.price),
    String(t.fxRateToCNY),
    t.grossAmountCNY.toFixed(2),
    t.fees.totalFeeCNY.toFixed(2),
    (t.realizedPnlCNY ?? 0).toFixed(2),
  ]);
  const summaryRows = [
    [],
    ['年度汇总', `${yearTax.year}年`],
    ['年度境外盈利合计(CNY)', yearTax.realizedGainsCNY.toFixed(2)],
    ['年度境外亏损合计(CNY)', yearTax.realizedLossesCNY.toFixed(2)],
    ['同年度盈亏互抵净额(CNY)', yearTax.netRealizedPnlCNY.toFixed(2)],
    ['境外财产转让20%预估个税(CNY)', yearTax.cgtDueCNY.toFixed(2)],
    ['境外股息税前总额(CNY)', yearTax.dividendGrossCNY.toFixed(2)],
    ['境外已预扣股息税可抵免额(CNY)', yearTax.foreignDividendTaxWithheldCNY.toFixed(2)],
    ['境外股息国内补税额(CNY)', yearTax.domesticDividendTaxDueCNY.toFixed(2)],
    ['年度合计应缴(CNY)', yearTax.totalEstimatedTaxCNY.toFixed(2)],
    ['已模拟缴纳(CNY)', yearTax.settledTaxCNY.toFixed(2)],
    ['剩余待缴(CNY)', yearTax.remainingTaxDueCNY.toFixed(2)],
  ];
  const csvBody = [header, ...rows, ...summaryRows]
    .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `macropulse-overseas-tax-${yearTax.year}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function PaperTradingView({
  ledger,
  marketCache,
  snapshots,
  liveQuotes,
  liveFxRates,
  refreshingQuotes,
  watchlist,
  syncConfig,
  externalOrderDraft,
  onConsumeExternalDraft,
  onRefreshQuotes,
  onQuoteFetched,
  onSubmitTrade,
  onSubmitPendingOrder,
  onCancelPendingOrder,
  onUpdateTradeReview,
  onSettleOverseasTax,
  onAddDividend,
  onClaimMonthlyDca,
  onCustomDeposit,
  onUndoLastTrade,
  onUpdateConfig,
  onPullFromGitHub,
  onPushToGitHub,
  onImportLedgerJson,
  onSyncConfigChange,
  onAddConcept,
  onJumpToEvent,
}: Props) {
  const [subTab, setSubTab] = useState<SubTab>('holdings');
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderDraft, setOrderDraft] = useState<OrderDraftPreset | null>(null);
  const [syncOpen, setSyncOpen] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [journalFilter, setJournalFilter] = useState<'ALL' | MarketCode>('ALL');
  const [journalQuery, setJournalQuery] = useState('');
  const [journalOnlyUnreviewed, setJournalOnlyUnreviewed] = useState(false);
  const [fundsOpen, setFundsOpen] = useState(false);
  const [calmMode, setCalmMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('macropulse:calm-mode') === '1';
    } catch {
      return false;
    }
  });
  const [expandedTicker, setExpandedTicker] = useState<string | null>(null);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [reviewDraftNote, setReviewDraftNote] = useState('');
  const [reviewDraftVerdict, setReviewDraftVerdict] = useState<ReviewVerdict>('pending');
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    tone: 'danger' | 'warning' | 'primary';
    action: () => Promise<void>;
  } | null>(null);

  const config = useMemo(() => normalizePortfolioConfig(ledger.config), [ledger.config]);
  const colorScheme = config.colorScheme ?? 'cn';
  const pnlColor = (amount: number) => getSignedMoveTone(amount, colorScheme).text;

  // 跨模块一键跳转带入标的下单
  useEffect(() => {
    if (!externalOrderDraft) return;
    setOrderDraft(externalOrderDraft);
    setOrderOpen(true);
    onConsumeExternalDraft();
  }, [externalOrderDraft, onConsumeExternalDraft]);

  const today = todayISO();
  const summary = useMemo(
    () => computePortfolioSummary(ledger, marketCache, liveQuotes, liveFxRates, snapshots, today),
    [ledger, marketCache, liveQuotes, liveFxRates, snapshots, today],
  );

  const effectiveSnapshots = useMemo(
    () =>
      buildEffectiveSnapshots(snapshots, {
        date: today,
        totalAssetsCNY: summary.totalAssetsCNY,
        cashCNY: summary.cashCNY,
        holdingsValueCNY: summary.holdingsValueCNY,
        netInvestedCNY: summary.netInvestedCNY,
      }),
    [snapshots, today, summary],
  );

  const claimedThisMonth = useMemo(() => hasClaimedMonthlyDca(ledger, today.slice(0, 7)), [ledger, today]);
  const marketTemperatures = useMemo(
    () => computeMarketTemperatures(marketCache, liveQuotes),
    [marketCache, liveQuotes],
  );
  const rebalanceSuggestions = useMemo(
    () => computeRebalanceSuggestions(summary, config),
    [summary, config],
  );
  const disciplineStats = useMemo(
    () => computeDisciplineStats(ledger, summary, marketCache, liveQuotes),
    [ledger, summary, marketCache, liveQuotes],
  );
  const cloudReady = isGitHubSyncReady(syncConfig);
  const fxRates = liveFxRates ?? marketCache.fxRates;

  function toggleCalmMode() {
    setCalmMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('macropulse:calm-mode', next ? '1' : '0');
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }

  const filteredTxs = useMemo(() => {
    const q = journalQuery.trim().toLowerCase();
    return [...ledger.transactions].reverse().filter((t) => {
      if (journalFilter !== 'ALL' && t.market !== journalFilter) return false;
      if (journalOnlyUnreviewed && t.reviewNote?.trim()) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.ticker.toLowerCase().includes(q) ||
        t.thesis.toLowerCase().includes(q) ||
        (t.reviewNote ?? '').toLowerCase().includes(q)
      );
    });
  }, [ledger.transactions, journalFilter, journalQuery, journalOnlyUnreviewed]);

  const recentResolvedOrders = useMemo(
    () =>
      [...(ledger.pendingOrders ?? [])]
        .filter((o) => o.status !== 'pending')
        .reverse()
        .slice(0, 8),
    [ledger.pendingOrders],
  );

  function openBuyModal(preset?: {
    ticker: string;
    market: MarketCode;
    name: string;
    assetType: 'stock' | 'etf' | 'fund';
    tencentCode: string;
  }) {
    setOrderDraft(preset ? { side: 'buy', ...preset } : { side: 'buy' });
    setOrderOpen(true);
  }

  function openSellModal(
    ticker: string,
    market: MarketCode,
    name: string,
    assetType: 'stock' | 'etf' | 'fund',
    tencentCode: string,
  ) {
    setOrderDraft({ side: 'sell', ticker, market, name, assetType, tencentCode });
    setOrderOpen(true);
  }

  const storageLabel = import.meta.env.DEV
    ? '本地文件'
    : cloudReady
      ? '已配置 GitHub 同步'
      : '仅本机浏览器';

  return (
    <div className="space-y-5 text-sm tabular-nums">
      <section aria-label="模拟账户" className="tech-hero rounded-2xl px-4 sm:px-7">
        <div className="flex items-center justify-between gap-2 pt-3 sm:pt-4">
          <h1 className="flex items-center gap-2 font-semibold whitespace-nowrap text-slate-600">
            <Wallet className="size-4 text-blue-600" aria-hidden="true" />
            模拟总资产 <span className="text-xs font-normal">CNY</span>
          </h1>
          <div className="-mr-2 flex items-center gap-1 text-slate-600">
            <button
              type="button"
              aria-pressed={calmMode}
              onClick={toggleCalmMode}
              title={calmMode ? '已开启长线冷静模式（隐藏短期浮盈噪点）' : '切换长线冷静模式（减少短期涨跌焦虑）'}
              className={`flex h-10 items-center gap-1 rounded-lg px-2 text-xs transition ${
                calmMode ? 'bg-blue-100 font-semibold text-blue-800' : 'hover:bg-blue-100'
              }`}
            >
              {calmMode ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{calmMode ? '冷静模式' : '冷静视角'}</span>
            </button>
            <button
              type="button"
              disabled={refreshingQuotes}
              onClick={onRefreshQuotes}
              aria-label={refreshingQuotes ? '刷新中' : '刷新行情并撮合挂单'}
              className="flex h-10 items-center gap-1.5 rounded-lg px-2 text-xs hover:bg-blue-100 disabled:opacity-60"
            >
              <RefreshCw aria-hidden="true" className={`size-4 ${refreshingQuotes ? 'animate-spin' : ''}`} />
              <span className="hidden min-[360px]:inline">
                {refreshingQuotes ? '刷新撮合中' : '刷新行情'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSyncOpen(true)}
              aria-label="同步与账户设置"
              title={`同步与账户设置 · ${storageLabel}`}
              className="grid size-10 place-items-center rounded-lg hover:bg-blue-100"
            >
              <Settings className="size-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid items-center gap-5 pb-5 sm:grid-cols-[1.2fr_1fr] sm:pb-6">
          <div>
            <div className="text-[32px] leading-tight font-bold tracking-tight sm:text-[38px]">
              {fmtCNY(summary.totalAssetsCNY)}
            </div>
            {calmMode ? (
              <div className="mt-2 flex flex-wrap items-center gap-x-2 text-[13px] text-slate-600">
                <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold text-blue-700">
                  长线冷静模式
                </span>
                <span>
                  累计净投入 {fmtCNY(summary.netInvestedCNY)} · 现金占比 {summary.cashRatioPct.toFixed(1)}%（已隐藏短期浮盈波动）
                </span>
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap items-center gap-x-2 text-[13px] text-slate-600">
                累计盈亏
                <span className={`font-semibold ${pnlColor(summary.totalReturnCNY)}`}>
                  {fmtCNY(summary.totalReturnCNY, true)}（{fmtPct(summary.totalReturnPct)}）
                </span>
                {summary.totalUnpaidOverseasTaxCNY > 0 && (
                  <span className="text-xs text-amber-700">
                    · 税后约 {fmtCNY(summary.afterTaxTotalAssetsCNY)}
                  </span>
                )}
              </div>
            )}
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:border-l sm:border-blue-100 sm:pl-6">
            <div>
              <dt className="text-[13px] text-slate-600">可用买股现金</dt>
              <dd className="mt-1 text-base font-semibold sm:text-lg">{fmtCNY(summary.availableCashCNY)}</dd>
              {(summary.frozenCashCNY > 0 ||
                summary.fundInTransitCashCNY > 0 ||
                summary.unsettledCashCNY > 0) && (
                <div className="mt-0.5 text-[11px] text-slate-500">
                  {[
                    summary.frozenCashCNY > 0 ? `冻结 ${fmtCNY(summary.frozenCashCNY)}` : null,
                    summary.fundInTransitCashCNY > 0
                      ? `基金赎回在途 ${fmtCNY(summary.fundInTransitCashCNY)}`
                      : null,
                    summary.unsettledCashCNY > 0 ? `卖股未交收 ${fmtCNY(summary.unsettledCashCNY)}` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              )}
            </div>
            <div>
              <dt className="text-[13px] text-slate-600">持仓市值</dt>
              <dd className="mt-1 text-base font-semibold sm:text-lg">{fmtCNY(summary.holdingsValueCNY)}</dd>
              {summary.activePendingOrders.length > 0 && (
                <div className="mt-0.5 text-[11px] font-medium text-amber-700">
                  {summary.activePendingOrders.length} 笔挂单等待撮合
                </div>
              )}
            </div>
          </dl>
        </div>

        {/* 跨年待汇算清缴境外个税醒目提示 */}
        {summary.priorYearsUnsettledTaxCNY > 0 && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
            <span>
              你有往年尚未模拟申报缴纳的境外所得个税{' '}
              <b>{fmtCNY(summary.priorYearsUnsettledTaxCNY)}</b>（现实中需次年 3–6 月通过个税 APP 汇算清缴）。
            </span>
            <button
              type="button"
              onClick={() => setSubTab('analytics')}
              className="font-bold text-amber-800 underline underline-offset-2"
            >
              前往税务汇总表
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-blue-100 py-3 sm:py-4">
          <button
            type="button"
            className="flex h-10 items-center gap-1 text-[13px] font-medium text-slate-600 hover:text-blue-700"
            aria-expanded={showAccount}
            aria-controls="account-details"
            onClick={() => setShowAccount(!showAccount)}
          >
            账户明细{' '}
            <ChevronDown
              className={`size-4 transition-transform ${showAccount ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
          <div className="flex items-center gap-2 max-[360px]:gap-1 max-[360px]:text-[13px]">
            <button
              type="button"
              onClick={() => setFundsOpen(true)}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-2 font-semibold text-blue-700 hover:bg-blue-50 min-[360px]:px-3 sm:px-5"
            >
              <ArrowLeftRight className="hidden size-4 sm:block" aria-hidden="true" />
              资金/分红
              {!claimedThisMonth && config.monthlyDepositCNY > 0 && (
                <span className="size-1.5 rounded-full bg-blue-600">
                  <span className="sr-only">本月定投可领取</span>
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => openBuyModal()}
              className="tech-btn-primary flex h-10 items-center gap-1 rounded-xl px-2 font-semibold min-[360px]:px-3 sm:px-5"
            >
              <Plus className="hidden size-4 min-[360px]:block" aria-hidden="true" />
              模拟委托
            </button>
          </div>
        </div>

        <div id="account-details" hidden={!showAccount} className="border-t border-blue-100 py-4">
          <dl className="grid grid-cols-2 gap-4 text-slate-600 sm:grid-cols-4">
            <div>
              <dt>累计净投入</dt>
              <dd className="font-semibold text-slate-900">{fmtCNY(summary.netInvestedCNY)}</dd>
            </div>
            <div>
              <dt>当前可取现</dt>
              <dd className="font-semibold text-slate-900">
                {fmtCNY(summary.withdrawableCashCNY)}
                {summary.fundInTransitCashCNY > 0 && (
                  <span className="block text-[11px] font-normal text-amber-700">
                    基金赎回在途 {fmtCNY(summary.fundInTransitCashCNY)}（暂不可买股/取现）
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt>累计费用与点差</dt>
              <dd className="font-semibold text-slate-900">{fmtCNY(summary.totalFeesPaidCNY)}</dd>
            </div>
            <div>
              <dt>累计税后分红</dt>
              <dd className="font-semibold text-slate-900">{fmtCNY(summary.totalDividendsCNY)}</dd>
            </div>
            <div>
              <dt>现金占比</dt>
              <dd className="font-semibold text-slate-900">{summary.cashRatioPct.toFixed(1)}%</dd>
            </div>
            <div>
              <dt>本年待缴境外税</dt>
              <dd className="font-semibold text-slate-900">{fmtCNY(summary.ytdEstimatedOverseasTaxCNY)}</dd>
            </div>
            <div>
              <dt>已缴境外个税</dt>
              <dd className="font-semibold text-slate-900">{fmtCNY(summary.totalTaxPaidCNY)}</dd>
            </div>
            <div>
              <dt>单边换汇点差</dt>
              <dd className="font-semibold text-slate-900">
                {((config.fxSpreadRate ?? 0.002) * 100).toFixed(2)}%
              </dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-slate-600">
            <span>
              {storageLabel} · 运行 {summary.holdingDaysSinceStart} 天 · 成交 {ledger.transactions.length} 笔 ·{' '}
              {getColorSchemeLabel(colorScheme)}
            </span>
            <span>
              <a
                className="underline underline-offset-2"
                href="https://www.exchangerate-api.com/"
                target="_blank"
                rel="noreferrer"
              >
                ExchangeRate-API
              </a>{' '}
              日汇率　USD {fxRates.USD.toFixed(4)}　HKD {fxRates.HKD.toFixed(4)}
            </span>
          </div>
        </div>
      </section>

      <nav aria-label="模拟盘分区" className="grid grid-cols-4 border-b border-slate-200 sm:flex sm:gap-8">
        {(
          [
            ['holdings', `我的持仓${summary.activePendingOrders.length ? ` (${summary.activePendingOrders.length}挂单)` : ''}`],
            ['analytics', '收益与税务'],
            ['journal', '交易复盘'],
            ['rules', '交易规则'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-current={subTab === id ? 'page' : undefined}
            onClick={() => setSubTab(id)}
            className={`-mb-px border-b-2 py-3 text-[13px] font-semibold sm:px-1 sm:text-[15px] ${
              subTab === id
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-blue-700'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* 子视图 1：委托挂单队列 + 我的持仓 */}
      {subTab === 'holdings' && (
        <div className="space-y-4">
          {summary.activePendingOrders.length > 0 && (
            <section
              aria-label="当前委托挂单"
              className="card-surface overflow-hidden rounded-2xl border-amber-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-100 bg-amber-50/70 px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2 font-bold text-amber-950">
                  <Clock className="size-4 text-amber-700" aria-hidden="true" />
                  委托挂单队列（{summary.activePendingOrders.length} 笔等待撮合）
                </div>
                <button
                  type="button"
                  disabled={refreshingQuotes}
                  onClick={onRefreshQuotes}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-amber-900 shadow-xs hover:bg-amber-100 disabled:opacity-60"
                >
                  <RefreshCw className={`size-3.5 ${refreshingQuotes ? 'animate-spin' : ''}`} />
                  刷新行情并撮合
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {summary.activePendingOrders.map((ord) => {
                  const sym = CURRENCY_SYMBOL[ord.currency];
                  const q = liveQuotes[ord.ticker] ?? marketCache.quotes[ord.ticker];
                  const isFundOrd = ord.assetType === 'fund';
                  return (
                    <article key={ord.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-bold text-white ${
                              ord.side === 'buy' ? 'bg-blue-600' : 'bg-rose-600'
                            }`}
                          >
                            {isFundOrd
                              ? ord.side === 'buy'
                                ? '场外申购'
                                : '场外赎回'
                              : ord.side === 'buy'
                                ? '买入委托'
                                : '卖出委托'}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                            {isFundOrd
                              ? ord.side === 'buy'
                                ? `金额 ${fmtCNY(ord.orderAmountCNY ?? ord.reservedCashCNY)} · 待净值确认`
                                : `赎回 ${ord.shares.toFixed(2)} 份 · 待净值确认`
                              : `${ord.orderType === 'limit' ? `限价 ${sym}${formatPrice(ord.limitPrice ?? ord.referencePrice)}` : '市价单'} · ${ord.timeInForce}`}
                          </span>
                          <span className="font-semibold text-slate-900">{ord.name}</span>
                          <span className="font-mono text-xs text-slate-500">{ord.ticker}</span>
                        </div>
                        <p className="text-xs text-amber-900">{ord.pendingReason}</p>
                        <p className="text-[11px] text-slate-500">
                          {isFundOrd
                            ? `目标净值日 ${ord.eligibleFromDate ?? ord.submittedDate}`
                            : `数量 ${ord.shares.toLocaleString()} 股`}
                          {q && ` · ${isFundOrd ? `最新净值 ${sym}${formatPrice(q.price, true)}` : `最新价 ${sym}${formatPrice(q.price)}`}`}
                          {ord.side === 'buy' && ` · 冻结 ${fmtCNY(ord.reservedCashCNY)}`}
                          {!isFundOrd && ord.expiresDate && ` · 有效至 ${ord.expiresDate}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`撤销 ${ord.name} 挂单`}
                        onClick={() => {
                          setConfirmState({
                            title: '确认撤销挂单',
                            description: `确定撤销「${ord.name}」的${ord.side === 'buy' ? '买入' : '卖出'}挂单并释放冻结资金/股数吗？`,
                            confirmLabel: '确认撤单',
                            tone: 'danger',
                            action: () => onCancelPendingOrder(ord.id),
                          });
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle className="size-3.5" aria-hidden="true" />
                        撤单
                      </button>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          <section aria-label="我的持仓" className="card-surface overflow-hidden rounded-2xl">
            {summary.positions.length === 0 ? (
              <div className="flex flex-col items-center px-4 py-8 text-center sm:py-12">
                <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
                  <ChartPie className="size-7" strokeWidth={1.6} aria-hidden="true" />
                </div>
                <h2 className="text-lg font-semibold">还没有持仓</h2>
                <p className="mt-1 text-[13px] text-slate-500">
                  选择一只股票或 ETF，查看市值/PE 估值与交易费用后再模拟委托。
                </p>
                <button
                  type="button"
                  onClick={() => openBuyModal()}
                  className="mt-5 flex w-full max-w-sm items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-500 hover:border-blue-400 hover:bg-white"
                >
                  <Search className="size-4" aria-hidden="true" />
                  搜索名称、代码或拼音
                </button>
                <div className="mt-2 flex flex-wrap justify-center gap-x-4 text-[13px] text-blue-700">
                  {[
                    ...POPULAR_ETFS.filter((e) => ['510300.SS', '513500.SS', '2800.HK', 'SPY'].includes(e.ticker)),
                    ...POPULAR_OTC_FUNDS.filter((f) => ['050025.OF', '270042.OF'].includes(f.ticker)),
                  ].map((item) => (
                    <button
                      key={item.ticker}
                      type="button"
                      onClick={() => openBuyModal(item)}
                      className="py-2 hover:underline"
                    >
                      {item.market === 'US' ? item.ticker : item.name.split('（')[0]}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                <div className="hidden grid-cols-[1.4fr_1fr_1fr_1fr_9rem] gap-3 bg-slate-50 px-5 py-3 text-right text-xs text-slate-500 md:grid">
                  <span className="text-left">标的 · {summary.positions.length} 只</span>
                  <span>市值 / 仓位</span>
                  <span>现价 / 成本</span>
                  <span>{calmMode ? '持有周期 / 仓位' : '持仓盈亏'}</span>
                  <span>操作</span>
                </div>
                {summary.positions.map((pos) => {
                  const expanded = expandedTicker === pos.ticker;
                  const sym = CURRENCY_SYMBOL[pos.currency];
                  const quote = liveQuotes[pos.ticker] ?? marketCache.quotes[pos.ticker];
                  const nextEarningsDate =
                    quote?.nextEarningsDate ?? marketCache.quotes[pos.ticker]?.nextEarningsDate;
                  const daysToEarnings =
                    pos.assetType === 'stock' &&
                    nextEarningsDate &&
                    /^\d{4}-\d{2}-\d{2}$/.test(nextEarningsDate)
                      ? daysBetween(today, nextEarningsDate)
                      : null;
                  const showEarnings =
                    daysToEarnings !== null && daysToEarnings >= 0 && daysToEarnings <= 14;
                  return (
                    <article key={pos.ticker} className="px-4 py-4 sm:px-5">
                      <div className="grid grid-cols-2 items-center gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr_9rem]">
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => setExpandedTicker(expanded ? null : pos.ticker)}
                          className="min-w-0 text-left hover:text-blue-700"
                        >
                          <span className="flex items-center gap-1 font-semibold">
                            <span className="truncate">{pos.name}</span>
                            <ChevronDown
                              className={`size-4 shrink-0 text-slate-500 ${expanded ? 'rotate-180' : ''}`}
                              aria-hidden="true"
                            />
                          </span>
                          <span className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                            <span>
                              {pos.ticker} · {formatQty(pos.shares, pos.assetType)}
                            </span>
                            {pos.assetType === 'fund' && (
                              <span className="rounded bg-cyan-50 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-800">
                                场外基金
                              </span>
                            )}
                            {pos.underlyingRegion !== pos.market && (
                              <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                                底层:{REGION_LABEL[pos.underlyingRegion]}
                              </span>
                            )}
                            {pos.frozenSellShares > 0 && (
                              <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                挂卖{formatQty(pos.frozenSellShares, pos.assetType)}
                              </span>
                            )}
                            {showEarnings && nextEarningsDate && daysToEarnings !== null && (
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                  daysToEarnings <= 4
                                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                                    : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                                }`}
                              >
                                财报 {nextEarningsDate.slice(5)}（
                                {daysToEarnings === 0 ? '今日' : `${daysToEarnings}天后`}）
                              </span>
                            )}
                          </span>
                        </button>
                        <div className="text-left md:text-right">
                          <div className="text-xs text-slate-500 md:hidden">持仓市值</div>
                          <div className="font-semibold">{fmtCNY(pos.marketValueCNY)}</div>
                          <span className="text-xs text-slate-500">占比 {pos.weightPct.toFixed(1)}%</span>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-slate-500 md:hidden">现价 / 成本</div>
                          <div>
                            {sym}
                            {formatPrice(pos.currentPrice, pos.assetType === 'fund')}
                          </div>
                          <span className="text-xs text-slate-500">
                            {sym}
                            {formatPrice(pos.avgCostNative, pos.assetType === 'fund')}
                          </span>
                        </div>
                        {calmMode ? (
                          <div className="row-start-1 col-start-2 text-right text-slate-700 md:col-auto md:row-auto">
                            <div className="font-semibold">持有 {Math.round(pos.holdingDaysAvg)} 天</div>
                            <span className="text-xs text-slate-500">
                              占比 {pos.weightPct.toFixed(1)}% · 冷静隐藏浮盈
                            </span>
                          </div>
                        ) : (
                          <div
                            className={`row-start-1 col-start-2 text-right md:col-auto md:row-auto ${pnlColor(pos.unrealizedPnlCNY)}`}
                          >
                            <div className="font-semibold">{fmtCNY(pos.unrealizedPnlCNY, true)}</div>
                            <span className="text-xs">{fmtPct(pos.unrealizedPnlPct)}</span>
                          </div>
                        )}
                        <div className="col-span-2 flex items-center justify-end gap-2 md:col-span-1">
                          <button
                            type="button"
                            aria-label={`${pos.assetType === 'fund' ? '定投' : '加仓'} ${pos.name}`}
                            onClick={() => openBuyModal(pos)}
                            className="flex-1 rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-700 hover:bg-blue-100 md:flex-none"
                          >
                            {pos.assetType === 'fund' ? '定投' : '加仓'}
                          </button>
                          <button
                            type="button"
                            aria-label={`${pos.assetType === 'fund' ? '赎回' : '卖出'} ${pos.name}`}
                            onClick={() =>
                              openSellModal(pos.ticker, pos.market, pos.name, pos.assetType, pos.tencentCode)
                            }
                            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 font-semibold hover:bg-slate-50 md:flex-none"
                          >
                            {pos.assetType === 'fund' ? '赎回' : '卖出'}
                          </button>
                        </div>
                      </div>
                      {expanded && (
                        <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 text-[13px] text-slate-600">
                          <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                            <span>
                              {pos.assetType === 'fund' ? '场外公募基金' : MARKET_BADGE[pos.market].label}{' '}
                              {pos.market === 'HK' && (pos.hkChannel === 'overseas' ? '境外直投' : '港股通')}
                            </span>
                            <span>
                              今日可{pos.assetType === 'fund' ? '赎回' : '卖'}{' '}
                              {formatQty(pos.sellableSharesToday, pos.assetType)}
                            </span>
                            <span>平均持有 {Math.round(pos.holdingDaysAvg)} 天</span>
                            <span>FIFO 批次 {pos.lots.length} 笔</span>
                            {pos.market === 'CN' && pos.assetType === 'stock' && (
                              <span>
                                红利税参考 {pos.holdingDaysAvg > 365 ? '免税' : pos.holdingDaysAvg > 30 ? '10%' : '20%'}
                              </span>
                            )}
                            {pos.currency !== 'CNY' && (
                              <>
                                <span>股价损益 {fmtCNY(pos.pricePnlCNY, true)}</span>
                                <span>汇率损益 {fmtCNY(pos.fxPnlCNY, true)}</span>
                              </>
                            )}
                            <span>
                              {quote ? `${quote.isLive ? '行情' : '缓存行情'} ${quote.quoteTime ?? ''}` : '缺少行情，按成本估算'}
                            </span>
                          </div>
                          {pos.buyTheses.length > 0 && (
                            <div className="rounded-lg bg-white px-3 py-2 text-xs text-slate-700">
                              <span className="font-semibold text-blue-800">最近买入理由：</span>
                              {pos.buyTheses[pos.buyTheses.length - 1].thesis}
                              {pos.buyTheses[pos.buyTheses.length - 1].exitCondition && (
                                <span className="ml-2 text-slate-500">
                                  （退出条件：{pos.buyTheses[pos.buyTheses.length - 1].exitCondition}）
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {recentResolvedOrders.length > 0 && (
            <details className="card-surface rounded-2xl p-4 text-xs text-slate-600">
              <summary className="cursor-pointer font-semibold text-slate-800">
                近期已处理委托记录（{recentResolvedOrders.length} 条）
              </summary>
              <div className="mt-3 divide-y divide-slate-100">
                {recentResolvedOrders.map((ord) => (
                  <div key={ord.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <div>
                      <span className="font-semibold text-slate-800">
                        {ord.assetType === 'fund'
                          ? ord.side === 'buy'
                            ? `申购 ${ord.name} (${ord.ticker}) · ${fmtCNY(ord.orderAmountCNY ?? ord.reservedCashCNY)}`
                            : `赎回 ${ord.name} (${ord.ticker}) × ${ord.shares.toFixed(2)}份`
                          : `${ord.side === 'buy' ? '买' : '卖'} ${ord.name} (${ord.ticker}) × ${ord.shares.toLocaleString()}股`}
                      </span>
                      <span className="ml-2 text-slate-500">{ord.resolvedReason}</span>
                    </div>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                        ord.status === 'filled'
                          ? 'bg-emerald-50 text-emerald-700'
                          : ord.status === 'expired'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {ord.status === 'filled' ? '已成交' : ord.status === 'expired' ? '已过期' : '已撤单'}
                    </span>
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      )}

      {/* 子视图 2：收益分析 + 跨年境外个税汇算台账 + 分红拆股记录 */}
      {subTab === 'analytics' && (
        <section className="space-y-4">
          <div className="card-surface rounded-2xl p-4 sm:p-5">
            <dl className="grid grid-cols-3 gap-2 text-xs text-slate-600 sm:text-sm">
              <div>
                <dt>年化 XIRR</dt>
                <dd className="mt-1 font-semibold text-slate-900 sm:text-lg">
                  {summary.xirrPct === null && summary.holdingDaysSinceStart < 7
                    ? '满 7 天计算'
                    : fmtPct(summary.xirrPct)}
                </dd>
              </div>
              <div>
                <dt>时间加权 TWR</dt>
                <dd className="mt-1 font-semibold text-slate-900 sm:text-lg">{fmtPct(summary.twrPct)}</dd>
              </div>
              <div>
                <dt>最大回撤</dt>
                <dd className="mt-1 font-semibold text-slate-900 sm:text-lg">
                  {summary.maxDrawdownPct.toFixed(2)}%
                </dd>
              </div>
            </dl>
            <details className="mt-4 text-[13px] text-slate-600">
              <summary className="cursor-pointer text-blue-700">如何理解这些指标？</summary>
              <p className="mt-2">
                XIRR 考虑每笔资金进出的日期和金额，估算资金的年化回报。持有时间短时，年化结果可能波动很大。
              </p>
              <p>TWR 按净值快照分段计算，减少出入金的影响。最大回撤表示净值从之前的高点最多下跌了多少。</p>
            </details>
          </div>

          <PortfolioCharts
            summary={summary}
            snapshots={effectiveSnapshots}
            marketCache={marketCache}
            colorScheme={colorScheme}
          />

          {/* 核心大盘温度计（近 2 年收盘价分位） */}
          {marketTemperatures.length > 0 && (
            <div className="card-surface rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <Thermometer className="size-4 text-blue-600" aria-hidden="true" />
                  核心大盘温度计（近 2 年历史分位）
                </h3>
                <span className="text-[11px] text-slate-500">0° 最低位 · 100° 最高位 · 辅助克服追涨杀跌</span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {marketTemperatures.map((item) => {
                  const toneCls =
                    item.zone === 'cold'
                      ? { badge: 'bg-sky-50 text-sky-800 ring-sky-200', bar: 'bg-sky-500', num: 'text-sky-700' }
                      : item.zone === 'cool'
                        ? { badge: 'bg-emerald-50 text-emerald-800 ring-emerald-200', bar: 'bg-emerald-500', num: 'text-emerald-700' }
                        : item.zone === 'warm'
                          ? { badge: 'bg-amber-50 text-amber-800 ring-amber-200', bar: 'bg-amber-500', num: 'text-amber-700' }
                          : { badge: 'bg-rose-50 text-rose-800 ring-rose-200', bar: 'bg-rose-500', num: 'text-rose-700' };
                  return (
                    <div key={item.ticker} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">{item.name}</span>
                        <span className={`font-mono text-lg font-extrabold ${toneCls.num}`}>
                          {item.temperature}°
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full ${toneCls.bar}`}
                          style={{ width: `${Math.max(4, item.temperature)}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-1 text-[11px]">
                        <span className={`rounded px-1.5 py-0.5 font-semibold ring-1 ${toneCls.badge}`}>
                          {item.zoneLabel}
                        </span>
                        <span className="font-mono text-slate-500">
                          {CURRENCY_SYMBOL[item.currency]}
                          {formatPrice(item.price)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">{item.hint}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 目标配置与增量再平衡建议 */}
          <div className="card-surface rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <Scale className="size-4 text-blue-600" aria-hidden="true" />
                  目标资产配置与定投增量再平衡建议
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  按底层真实暴露对比目标权重，优先用每月定投（{fmtCNY(config.monthlyDepositCNY)}）补齐最欠配大类，少卖省税费。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSyncOpen(true)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
              >
                调整目标比例
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {rebalanceSuggestions.map((row) => (
                <div key={row.region} className="rounded-xl bg-slate-50/80 px-3 py-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{row.label}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          row.diffPct > 5
                            ? 'bg-amber-100 text-amber-900'
                            : row.diffPct < -5
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-200/80 text-slate-700'
                        }`}
                      >
                        {row.diffPct > 5
                          ? `超配 +${row.diffPct.toFixed(1)}%`
                          : row.diffPct < -5
                            ? `欠配 ${row.diffPct.toFixed(1)}%`
                            : '贴近目标'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                      <span className="text-slate-600">
                        当前 <b className="text-slate-900">{row.currentPct.toFixed(1)}%</b> / 目标{' '}
                        {row.targetPct.toFixed(0)}%
                      </span>
                      {config.monthlyDepositCNY > 0 && row.suggestedDcaCNY > 0 && (
                        <span className="rounded bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                          下期定投建议 +{fmtCNY(row.suggestedDcaCNY)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${Math.min(100, Math.max(0, row.currentPct))}%` }}
                    />
                    <div
                      aria-hidden="true"
                      title={`目标 ${row.targetPct.toFixed(0)}%`}
                      className="absolute inset-y-0 w-0.5 bg-slate-900/70"
                      style={{ left: `${Math.min(99, Math.max(1, row.targetPct))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface rounded-2xl p-4 sm:p-5">
            <h3 className="font-semibold">同额投入基准对比</h3>
            <p className="mt-1 text-xs text-slate-500">
              把你每笔真实入金在同一天无脑买大盘指数，检验长期是否跑赢指数。
            </p>
            <div className="mt-3 divide-y divide-slate-100">
              {summary.shadowBenchmarks.map((b) => (
                <div key={b.ticker} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <div className="flex items-center gap-2 font-medium">
                      <span>{b.name}</span>
                      {b.ticker !== '510300.SS' && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                          {b.fxAdjusted ? '已含历史汇率折算' : '未含汇率折算'}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">账户超额 {fmtPct(b.alphaPct)}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{fmtCNY(b.valueCNY)}</div>
                    <div className={`mt-1 text-xs ${pnlColor(b.returnCNY)}`}>
                      {fmtCNY(b.returnCNY, true)}（{fmtPct(b.returnPct)}）
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 中国大陆居民年度境外所得税务汇总表（跨年不蒸发，支持模拟汇算清缴与 CSV 导出） */}
          <div className="card-surface rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-slate-900">
                  中国居民年度境外所得税务汇总表（次年 3–6 月汇算清缴模拟）
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  按自然年度统计美股与境外直投港股盈亏互抵（不可跨年）及美股股息补税；跨年后自动保留待申报账单。
                </p>
              </div>
              {!config.applyOverseasCgt && (
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                  当前已在设置中关闭境外个税估算
                </span>
              )}
            </div>

            <div className="mt-4 space-y-3">
              {summary.annualOverseasTaxes.map((yt) => (
                <div
                  key={yt.year}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{yt.year} 年度</span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          yt.remainingTaxDueCNY > 0
                            ? yt.isCurrentYear
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {yt.remainingTaxDueCNY > 0
                          ? yt.isCurrentYear
                            ? '年内累积中'
                            : '待模拟汇算清缴'
                          : yt.settledTaxCNY > 0
                            ? '已结清'
                            : '无需补税'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => exportAnnualTaxCsv(yt, ledger.transactions)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700"
                      >
                        <Download className="size-3.5" aria-hidden="true" />
                        导出个税 CSV
                      </button>
                      {yt.remainingTaxDueCNY > 0 && (() => {
                        const canSettle = summary.availableCashCNY + 0.005 >= yt.remainingTaxDueCNY;
                        return (
                          <button
                            type="button"
                            disabled={!canSettle}
                            title={
                              canSettle
                                ? undefined
                                : `可用现金 ${fmtCNY(summary.availableCashCNY)} 不足，请先留足现金后再模拟缴税`
                            }
                            onClick={() => {
                              setConfirmState({
                                title: `模拟缴纳 ${yt.year} 年度境外个税`,
                                description: `将从可用现金池扣除 ${fmtCNY(yt.remainingTaxDueCNY)} 模拟完成 ${yt.year} 年度境外所得汇算清缴，并记入缴税流水。`,
                                confirmLabel: `确认缴税 ${fmtCNY(yt.remainingTaxDueCNY)}`,
                                tone: 'warning',
                                action: () => onSettleOverseasTax(yt),
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                          >
                            <CheckCircle2 className="size-3.5" aria-hidden="true" />
                            {canSettle
                              ? `模拟缴税 ${fmtCNY(yt.remainingTaxDueCNY)}`
                              : `可用现金不足（需 ${fmtCNY(yt.remainingTaxDueCNY)}）`}
                          </button>
                        );
                      })()}
                    </div>
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-2.5 text-slate-600 sm:grid-cols-4">
                    <div>
                      <dt className="text-[11px]">境外盈利 / 亏损</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">
                        +{yt.realizedGainsCNY.toFixed(0)} / {yt.realizedLossesCNY.toFixed(0)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px]">年内互抵净额</dt>
                      <dd className={`mt-0.5 font-semibold ${pnlColor(yt.netRealizedPnlCNY)}`}>
                        {fmtCNY(yt.netRealizedPnlCNY, true)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px]">20% 利得税 / 股息补税</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">
                        {fmtCNY(yt.cgtDueCNY)} / {fmtCNY(yt.domesticDividendTaxDueCNY)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px]">已缴 / 剩余待缴</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">
                        {fmtCNY(yt.settledTaxCNY)} /{' '}
                        <span className={yt.remainingTaxDueCNY > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                          {fmtCNY(yt.remainingTaxDueCNY)}
                        </span>
                      </dd>
                    </div>
                  </dl>
                  {yt.dividendGrossCNY > 0 && (
                    <p className="mt-2 text-[11px] text-slate-500">
                      本年境外股息税前合计 {fmtCNY(yt.dividendGrossCNY)}，境外已预扣可抵免税额{' '}
                      {fmtCNY(yt.foreignDividendTaxWithheldCNY)}。
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 除权除息与拆股记录 */}
          {(ledger.corporateActions ?? []).length > 0 && (
            <div className="card-surface rounded-2xl p-4 sm:p-5">
              <h3 className="font-semibold text-slate-900">除权除息与拆股回放记录</h3>
              <div className="mt-3 divide-y divide-slate-100 text-xs">
                {[...(ledger.corporateActions ?? [])].reverse().map((act) => (
                  <div key={act.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div>
                      <span className="font-mono text-slate-500">{act.exDate}</span>
                      <span className="ml-2 rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold text-blue-700">
                        {act.type === 'dividend' ? '现金分红' : `拆股 ${act.value}:1`}
                      </span>
                      <span className="ml-2 font-semibold text-slate-900">{act.name}</span>
                      <p className="mt-1 text-slate-500">{act.note}</p>
                    </div>
                    {act.type === 'dividend' && typeof act.netCashCNY === 'number' && (
                      <div className="text-right font-mono">
                        <div className="font-bold text-blue-700">+{fmtCNY(act.netCashCNY)}</div>
                        {(act.withholdingTaxCNY ?? 0) > 0 && (
                          <div className="text-[11px] text-slate-500">
                            预扣税 -{fmtCNY(act.withholdingTaxCNY ?? 0)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 子视图 3：交易复盘本（展示忽略的教练黄牌、关联简报跳转、退出条件与事后复盘笔记） */}
      {subTab === 'journal' && (
        <section className="space-y-4">
          {ledger.transactions.length > 0 && (
            <div className="card-surface rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <ShieldCheck className="size-4 text-blue-600" aria-hidden="true" />
                  交易纪律与行为体检
                </h3>
                <span className="text-[11px] text-slate-500">
                  对比遵守教练 vs 忽略黄牌买入至今的表现，验证纪律是否帮你避坑
                </span>
              </div>
              <dl className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                <div className="rounded-xl bg-emerald-50/70 p-3">
                  <dt className="text-slate-600">遵守纪律买入（无黄牌）</dt>
                  <dd className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="text-base font-bold text-slate-900">
                      {disciplineStats.disciplinedBuyCount} 笔
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        disciplineStats.disciplinedAvgReturnPct !== null
                          ? pnlColor(disciplineStats.disciplinedAvgReturnPct)
                          : 'text-slate-500'
                      }`}
                    >
                      平均至今 {fmtPct(disciplineStats.disciplinedAvgReturnPct)}
                    </span>
                  </dd>
                </div>
                <div className="rounded-xl bg-amber-50/70 p-3">
                  <dt className="text-slate-600">忽略黄牌买入（跳过提醒）</dt>
                  <dd className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="text-base font-bold text-slate-900">
                      {disciplineStats.ignoredWarningBuyCount} 笔
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        disciplineStats.ignoredAvgReturnPct !== null
                          ? pnlColor(disciplineStats.ignoredAvgReturnPct)
                          : 'text-slate-500'
                      }`}
                    >
                      平均至今 {fmtPct(disciplineStats.ignoredAvgReturnPct)}
                    </span>
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <dt className="text-slate-600">估算年化换手率</dt>
                  <dd className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="text-base font-bold text-slate-900">
                      {disciplineStats.annualizedTurnoverPct === null
                        ? '满 7 天评估'
                        : `${disciplineStats.annualizedTurnoverPct.toFixed(0)}%`}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {disciplineStats.annualizedTurnoverPct === null
                        ? '持续积累中'
                        : disciplineStats.annualizedTurnoverPct > 150
                          ? '偏高频，警惕磨损'
                          : disciplineStats.annualizedTurnoverPct > 60
                            ? '节奏适中'
                            : '长线克制'}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['ALL', 'CN', 'HK', 'US'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={journalFilter === m}
                    onClick={() => setJournalFilter(m)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      journalFilter === m ? 'tech-btn-primary' : 'subtle-surface text-slate-700'
                    }`}
                  >
                    {m === 'ALL' ? '全部市场' : MARKET_BADGE[m].label}
                  </button>
                ))}
                {ledger.transactions.length > 0 && (
                  <button
                    type="button"
                    aria-pressed={journalOnlyUnreviewed}
                    onClick={() => setJournalOnlyUnreviewed((v) => !v)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      journalOnlyUnreviewed
                        ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300'
                        : 'subtle-surface text-slate-600'
                    }`}
                  >
                    仅看待复盘
                  </button>
                )}
              </div>

              {ledger.transactions.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const latest = ledger.transactions[ledger.transactions.length - 1];
                    setConfirmState({
                      title: '撤销最近一笔成交记录',
                      description: `确定撤销最近一笔「${latest.side === 'buy' ? '买入' : '卖出'} ${latest.name} (${latest.ticker})」记录并还原资金与持仓吗？此操作无法恢复。`,
                      confirmLabel: '确认撤销',
                      tone: 'danger',
                      action: onUndoLastTrade,
                    });
                  }}
                  className="subtle-surface inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-rose-700 hover:border-rose-300"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  撤销最近一笔
                </button>
              )}
            </div>

            {ledger.transactions.length > 0 && (
              <search className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 size-3.5 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  aria-label="搜索交易记录"
                  value={journalQuery}
                  onChange={(e) => setJournalQuery(e.target.value)}
                  placeholder="按标的、代码、交易理由或复盘笔记搜索…"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-8 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 [&::-webkit-search-cancel-button]:hidden"
                />
                {journalQuery && (
                  <button
                    type="button"
                    aria-label="清空交易搜索词"
                    onClick={() => setJournalQuery('')}
                    className="absolute right-2 grid size-6 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                )}
              </search>
            )}
          </div>

          {filteredTxs.length === 0 ? (
            <div className="card-surface rounded-2xl p-8 text-center text-xs text-slate-500">
              {ledger.transactions.length === 0 ? (
                '还没有成交记录。成交后可在这里复盘交易理由与教练提醒。'
              ) : (
                <div className="space-y-2">
                  <p>当前筛选条件下没有匹配的交易记录。</p>
                  <button
                    type="button"
                    onClick={() => {
                      setJournalFilter('ALL');
                      setJournalQuery('');
                      setJournalOnlyUnreviewed(false);
                    }}
                    className="rounded-lg bg-blue-50 px-3 py-1.5 font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    重置筛选条件
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredTxs.map((tx) => {
                const ignoredWarnings = tx.coachWarningsAck ?? [];
                const isEditingReview = editingReviewId === tx.id;
                const verdict = tx.reviewVerdict ?? 'pending';
                return (
                  <article key={tx.id} className="card-surface rounded-2xl p-4 text-xs">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-md px-2 py-0.5 font-bold text-white ${
                            tx.side === 'buy' ? 'bg-blue-600' : 'bg-rose-600'
                          }`}
                        >
                          {tx.assetType === 'fund' ? (tx.side === 'buy' ? '申购' : '赎回') : tx.side === 'buy' ? '买入' : '卖出'}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                            tx.assetType === 'fund'
                              ? 'border-cyan-200 bg-cyan-50 text-cyan-800'
                              : MARKET_BADGE[tx.market].cls
                          }`}
                        >
                          {tx.assetType === 'fund' ? '场外基金' : MARKET_BADGE[tx.market].label}
                        </span>
                        {tx.orderType && tx.assetType !== 'fund' && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                            {tx.orderType === 'market' ? '市价' : '限价'}
                            {tx.fromPendingOrderId ? ' · 挂单成交' : ''}
                          </span>
                        )}
                        <span className="text-sm font-bold text-slate-900">{tx.name}</span>
                        <span className="font-mono text-slate-500">{tx.ticker}</span>
                        <span className="font-mono text-slate-400">{tx.tradeDate}</span>
                      </div>

                      <div className="text-right font-mono">
                        <div className="font-bold text-slate-900">
                          {formatQty(tx.shares, tx.assetType)} × {CURRENCY_SYMBOL[tx.currency]}
                          {formatPrice(tx.price, tx.assetType === 'fund')}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          现金变动 {fmtCNY(tx.netCashImpactCNY, true)}（费 {fmtCNY(tx.fees.totalFeeCNY)}）
                        </div>
                      </div>
                    </div>

                    {tx.side === 'sell' && (typeof tx.realizedPnlCNY === 'number' || disciplineStats.postSellOutcomes[tx.id]) && (
                      <div className="mt-2 flex flex-wrap gap-3 rounded-xl bg-slate-50 px-3 py-1.5 font-mono text-[11px]">
                        {typeof tx.realizedPnlCNY === 'number' && (
                          <span>
                            已实现盈亏：
                            <b className={pnlColor(tx.realizedPnlCNY)}>{fmtCNY(tx.realizedPnlCNY, true)}</b>
                          </span>
                        )}
                        {typeof tx.fxPnlCNY === 'number' && tx.currency !== 'CNY' && (
                          <span>汇率贡献：{fmtCNY(tx.fxPnlCNY, true)}</span>
                        )}
                        {typeof tx.estimatedChinaTaxCNY === 'number' && tx.estimatedChinaTaxCNY > 0 && (
                          <span className="font-bold text-amber-700">
                            预估中国个税：{fmtCNY(tx.estimatedChinaTaxCNY)}
                          </span>
                        )}
                        {disciplineStats.postSellOutcomes[tx.id] && (
                          <span title="以卖出成交价对比最新市价，复盘是否过早卖飞或成功避险">
                            卖出后至今：
                            <b className={pnlColor(disciplineStats.postSellOutcomes[tx.id].moveSinceSellPct)}>
                              {disciplineStats.postSellOutcomes[tx.id].moveSinceSellPct > 0 ? '+' : ''}
                              {disciplineStats.postSellOutcomes[tx.id].moveSinceSellPct.toFixed(2)}%
                            </b>
                          </span>
                        )}
                      </div>
                    )}

                    {/* 交易理由、退出条件与关联学习卡片 */}
                    <div className="mt-2 space-y-1 rounded-xl border border-blue-100 bg-blue-50/40 px-3 py-2 text-slate-700">
                      <div>
                        <span className="font-bold text-blue-800">投资理由：</span>
                        {tx.thesis}
                      </div>
                      {tx.exitCondition && (
                        <div>
                          <span className="font-bold text-blue-800">证伪/退出条件：</span>
                          {tx.exitCondition}
                        </div>
                      )}
                      {tx.linkedBriefId && (tx.linkedBriefType === 'daily' || tx.linkedBriefType === 'weekly') && (
                        <button
                          type="button"
                          onClick={() => onJumpToEvent(tx.linkedBriefType as 'daily' | 'weekly', tx.linkedBriefId!)}
                          className="mt-1 inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                        >
                          <FileText className="size-3.5" aria-hidden="true" />
                          查看关联学习记录：{tx.linkedBriefTitle ?? tx.linkedBriefId}
                        </button>
                      )}
                    </div>

                    {/* 当时忽略的防坑教练黄牌标记 */}
                    {ignoredWarnings.length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-xl bg-amber-50/80 px-3 py-2">
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-900">
                          <AlertTriangle className="size-3.5 text-amber-700" aria-hidden="true" />
                          下单时忽略了 {ignoredWarnings.length} 条提醒：
                        </span>
                        {ignoredWarnings.map((id) => (
                          <span
                            key={id}
                            className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-amber-900 ring-1 ring-amber-200"
                          >
                            {COACH_ALERT_SHORT_LABELS[id] ?? id}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* 事后复盘结论 */}
                    <div className="mt-2 border-t border-slate-100 pt-2">
                      {!isEditingReview ? (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-slate-600">
                            <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${VERDICT_META[verdict].cls}`}>
                              {VERDICT_META[verdict].label}
                            </span>
                            {tx.reviewNote ? (
                              <span>复盘：{tx.reviewNote}</span>
                            ) : (
                              <span className="text-slate-400">过几个月回头写一句复盘，验证当初判断是否靠谱</span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingReviewId(tx.id);
                              setReviewDraftNote(tx.reviewNote ?? '');
                              setReviewDraftVerdict(tx.reviewVerdict ?? 'pending');
                            }}
                            className="font-semibold text-blue-700 hover:underline"
                          >
                            {tx.reviewNote ? '编辑复盘' : '写复盘'}
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2 rounded-xl bg-slate-50 p-2.5">
                          <div className="flex flex-wrap gap-1.5">
                            {(Object.keys(VERDICT_META) as ReviewVerdict[]).map((v) => (
                              <button
                                key={v}
                                type="button"
                                aria-pressed={reviewDraftVerdict === v}
                                onClick={() => setReviewDraftVerdict(v)}
                                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                                  reviewDraftVerdict === v
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white text-slate-600 ring-1 ring-slate-200'
                                }`}
                              >
                                {VERDICT_META[v].label}
                              </button>
                            ))}
                          </div>
                          <textarea
                            rows={2}
                            value={reviewDraftNote}
                            onChange={(e) => setReviewDraftNote(e.target.value)}
                            placeholder="事后回头看：当初逻辑对了吗？如果忽略了教练提醒，结果如何？"
                            className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-900 outline-none focus:border-blue-500"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingReviewId(null)}
                              className="rounded-lg px-2.5 py-1 text-slate-600 hover:bg-slate-200"
                            >
                              取消
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await onUpdateTradeReview(tx.id, reviewDraftNote.trim(), reviewDraftVerdict);
                                setEditingReviewId(null);
                              }}
                              className="rounded-lg bg-blue-600 px-3 py-1 font-semibold text-white hover:bg-blue-700"
                            >
                              保存复盘
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* 资金定投与缴税流水 */}
          <div className="card-surface rounded-2xl p-4">
            <h3 className="mb-2 text-xs font-bold text-slate-900">资金与分红/缴税流水</h3>
            <div className="space-y-1.5 text-xs">
              {[...ledger.cashFlows].reverse().map((cf) => (
                <div
                  key={cf.id}
                  className="flex items-center justify-between border-b border-slate-100 pb-1.5 last:border-none last:pb-0"
                >
                  <div>
                    <span className="font-mono text-slate-500">{cf.date}</span>
                    <span className="ml-2 font-medium text-slate-800">{cf.note}</span>
                  </div>
                  <span
                    className={`font-mono font-bold ${
                      cf.amountCNY >= 0 ? 'text-blue-700' : 'text-amber-700'
                    }`}
                  >
                    {fmtCNY(cf.amountCNY, true)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 子视图 4：A/港/美交易规则、交收、委托与税费速查卡 */}
      {subTab === 'rules' && (
        <section className="card-surface overflow-hidden rounded-2xl">
          <div className="border-b border-[var(--border-subtle)] bg-blue-50/50 px-5 py-4">
            <h3 className="text-sm font-bold text-slate-900">
              A 股、港股与美股的真实交易规则、交收与税费速查
            </h3>
            <p className="text-muted mt-0.5 text-xs">
              理解不同市场的底层制度，避免把模拟习惯错用到实盘。
            </p>
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-label="跨市场交易规则与税费对照表"
            className="overflow-x-auto"
          >
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-slate-50 text-[11px] font-bold text-slate-600">
                  <th className="px-4 py-3">维度</th>
                  <th className="px-3 py-3">A 股（CNY）</th>
                  <th className="px-3 py-3">港股 · 港股通</th>
                  <th className="px-3 py-3">港股 · 境外直投</th>
                  <th className="px-3 py-3">美股 · 境外券商</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 leading-relaxed text-slate-700">
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">
                    最小买入单位
                  </th>
                  <td className="px-3 py-3">主板/创业板 100 股整数倍；科创板 200 股起、北交所 100 股起（超出可 1 股递增）</td>
                  <td className="px-3 py-3">按公司每手股数（100/500/2000 股不等），港股通只能整手买</td>
                  <td className="px-3 py-3">按公司每手股数（不足 1 手为碎股，折价难成交）</td>
                  <td className="px-3 py-3">1 股起买（门槛极低）</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">
                    回转与涨跌停
                  </th>
                  <td className="px-3 py-3">T+1（跨境ETF为T+0）；主板±10% / 创科±20% / 北交所±30% / ST±5%</td>
                  <td className="px-3 py-3">T+0 回转；无涨跌停；内地或香港任一休市即暂停</td>
                  <td className="px-3 py-3">T+0 回转；无涨跌停（注意回避低于 1 港元的仙股）</td>
                  <td className="px-3 py-3">T+0（&lt;2.5万美元受PDT限制）；无涨跌停</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">
                    委托与资金交收
                  </th>
                  <td className="px-3 py-3">当日有效（DAY）；卖股资金 T+0 可买股、T+1 可取现</td>
                  <td className="px-3 py-3">当日有效；买入按上浮~3%参考汇率冻结；卖出资金 T+2 可取</td>
                  <td className="px-3 py-3">当日有效；资金 T+2 交收；跨币种存在换汇点差</td>
                  <td className="px-3 py-3">支持 DAY/GTC；资金 T+1 交收，现金账户防 GFV 违规</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">
                    印花税与规费
                  </th>
                  <td className="px-3 py-3">仅卖出 0.05%（ETF 免征）</td>
                  <td className="px-3 py-3">买卖双向 0.1%（ETF 免征）</td>
                  <td className="px-3 py-3">买卖双向 0.1%（ETF 免征）</td>
                  <td className="px-3 py-3">无印花税（SEC 规费自 2025-05 起为 $0，仅卖出收极小 FINRA TAF）</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">
                    资本利得税（差价）
                  </th>
                  <td className="px-3 py-3 font-semibold text-emerald-700">暂免（0%）</td>
                  <td className="px-3 py-3 font-semibold text-emerald-700">暂免（政策至 2027-12-31）</td>
                  <td className="px-3 py-3 font-semibold text-amber-700">按自然年度净盈利 20% 汇算模拟</td>
                  <td className="px-3 py-3 font-semibold text-amber-700">按自然年度净盈利 20% 汇算模拟</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">
                    股息红利税
                  </th>
                  <td className="px-3 py-3">FIFO 核算：≤1月 20% / 1月~1年 10% / &gt;1年免税</td>
                  <td className="px-3 py-3">H股代扣 20%；部分红筹股涉企业所得税预扣最高可达 28%</td>
                  <td className="px-3 py-3">非H股国内报20%；H股港扣10%+补10%</td>
                  <td className="px-3 py-3">美国本土股 W-8BEN 扣 10% + 补至 20%；非美 ADR（如 TSM）按注册地预扣（约 21%，限额内抵免）</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">
                    场内 QDII ETF vs 场外 QDII 基金
                  </th>
                  <td className="px-3 py-3" colSpan={4}>
                    <b>场内 QDII ETF（如 513100/513500）</b>：实时买卖 T+0、无 7 天惩罚费、免国内 20% 利得税，但外汇额度紧张时场内可能出现 <b>10%~20% 高溢价</b>（千万别高溢价硬追），且受 1 手与最低 5 元佣金限制。<br />
                    <b>场外 QDII 联接基金（如 050025/270042）</b>：按 1.0 倍净值 <b>0 溢价申购</b>、10 元起投无最低 5 元佣金、免国内利得税，极适合 1,500 元小额月定投；但采用 15:00 未知价（<b>今日 15:00 前申购按今晚海外收盘未知净值成交，而非昨晚行情</b>；T+2 确认份额、赎回 T+5 到账，<b>在途期间既不可取现也不可用于买股</b>），且<b>持有不满 7 天赎回扣 1.50% 惩罚费</b>，热门产品常有限购。
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">
                    小额定投实盘建议
                  </th>
                  <td className="px-3 py-3" colSpan={4}>
                    每月 1,500 元定投时：买 A 股场内 ETF 易被最低 5 元佣金拉高费率，可攒 3~4 个月再买或改买场外指数联接基金（10 元起投、无最低 5 元佣金）；买港美股建议攒够较大金额再一次性限价买入，降低平台费与换汇磨损。
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {fundsOpen && (
        <FundsDialog
          available={summary.availableCashCNY}
          frozenCash={summary.frozenCashCNY}
          fundInTransitCash={summary.fundInTransitCashCNY}
          withdrawable={summary.withdrawableCashCNY}
          unsettledCash={summary.unsettledCashCNY}
          monthly={config.monthlyDepositCNY}
          claimed={claimedThisMonth}
          positions={summary.positions}
          ledger={ledger}
          fxRates={fxRates}
          config={config}
          onClaim={onClaimMonthlyDca}
          onTransfer={onCustomDeposit}
          onAddDividend={onAddDividend}
          onClose={() => setFundsOpen(false)}
        />
      )}

      <TradeOrderDialog
        open={orderOpen}
        initialDraft={orderDraft}
        watchlist={watchlist}
        ledger={ledger}
        summary={summary}
        marketCache={marketCache}
        liveQuotes={liveQuotes}
        liveFxRates={liveFxRates}
        onQuoteFetched={onQuoteFetched}
        onClose={() => setOrderOpen(false)}
        onSubmitTrade={onSubmitTrade}
        onSubmitPendingOrder={onSubmitPendingOrder}
        onAddConcept={onAddConcept}
      />

      <PortfolioSyncDialog
        open={syncOpen}
        ledger={ledger}
        onClose={() => setSyncOpen(false)}
        onUpdateConfig={onUpdateConfig}
        onPullFromGitHub={onPullFromGitHub}
        onPushToGitHub={onPushToGitHub}
        onImportLedgerJson={onImportLedgerJson}
        onSyncConfigChange={onSyncConfigChange}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        tone={confirmState?.tone}
        onConfirm={async () => {
          if (confirmState) await confirmState.action();
        }}
        onClose={() => setConfirmState(null)}
      />
    </div>
  );
}
