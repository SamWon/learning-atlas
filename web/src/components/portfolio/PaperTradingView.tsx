import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChartPie,
  ChevronDown,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Undo2,
  Wallet,
} from 'lucide-react';
import type { BriefConceptDraft, WatchlistConfig } from '../../types/schema';
import type {
  CurrencyCode,
  MarketCache,
  MarketCode,
  PortfolioConfig,
  PortfolioDailySnapshot,
  PortfolioLedger,
  QuoteSnapshot,
  TradeTransaction,
} from '../../types/portfolio';
import {
  buildEffectiveSnapshots,
  computePortfolioSummary,
  hasClaimedMonthlyDca,
  todayISO,
} from '../../lib/portfolioEngine';
import { isGitHubSyncReady, type GitHubSyncConfig } from '../../lib/githubSync';
import { POPULAR_ETFS } from '../../lib/marketApi';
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
  onRefreshQuotes: () => Promise<void>;
  onQuoteFetched: (q: QuoteSnapshot) => void;
  onSubmitTrade: (tx: TradeTransaction) => Promise<void>;
  onClaimMonthlyDca: () => Promise<void>;
  onCustomDeposit: (amountCNY: number, note: string) => Promise<void>;
  onUndoLastTrade: () => Promise<void>;
  onUpdateConfig: (nextConfig: PortfolioConfig) => Promise<void>;
  onPullFromGitHub: () => Promise<void>;
  onPushToGitHub: () => Promise<void>;
  onImportLedgerJson: (ledger: PortfolioLedger) => Promise<void>;
  onSyncConfigChange: (cfg: GitHubSyncConfig) => void;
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

function pnlColor(amount: number) {
  return amount > 0 ? 'text-rose-600' : amount < 0 ? 'text-emerald-700' : 'text-slate-700';
}

function formatPrice(price: number) {
  return price.toFixed(price < 10 ? 3 : 2);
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
  onRefreshQuotes,
  onQuoteFetched,
  onSubmitTrade,
  onClaimMonthlyDca,
  onCustomDeposit,
  onUndoLastTrade,
  onUpdateConfig,
  onPullFromGitHub,
  onPushToGitHub,
  onImportLedgerJson,
  onSyncConfigChange,
  onAddConcept,
}: Props) {
  const [subTab, setSubTab] = useState<SubTab>('holdings');
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderDraft, setOrderDraft] = useState<{
    side: 'buy' | 'sell';
    ticker?: string;
    market?: MarketCode;
    name?: string;
    assetType?: 'stock' | 'etf';
    tencentCode?: string;
  } | null>(null);
  const [syncOpen, setSyncOpen] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [journalFilter, setJournalFilter] = useState<'ALL' | MarketCode>('ALL');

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
  const cloudReady = isGitHubSyncReady(syncConfig);
  const fxRates = liveFxRates ?? marketCache.fxRates;

  const filteredTxs = useMemo(() => {
    const list = [...ledger.transactions].reverse();
    if (journalFilter === 'ALL') return list;
    return list.filter((t) => t.market === journalFilter);
  }, [ledger.transactions, journalFilter]);

  function openBuyModal(preset?: {
    ticker: string;
    market: MarketCode;
    name: string;
    assetType: 'stock' | 'etf';
    tencentCode: string;
  }) {
    setOrderDraft(preset ? { side: 'buy', ...preset } : { side: 'buy' });
    setOrderOpen(true);
  }

  function openSellModal(ticker: string, market: MarketCode, name: string, assetType: 'stock' | 'etf', tencentCode: string) {
    setOrderDraft({ side: 'sell', ticker, market, name, assetType, tencentCode });
    setOrderOpen(true);
  }

  const [fundsOpen, setFundsOpen] = useState(false);
  const [expandedTicker, setExpandedTicker] = useState<string | null>(null);
  const storageLabel = import.meta.env.DEV ? '本地文件' : cloudReady ? '已配置 GitHub 同步' : '仅本机浏览器';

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
              disabled={refreshingQuotes}
              onClick={onRefreshQuotes}
              aria-label={refreshingQuotes ? '刷新中' : '刷新行情'}
              className="flex h-10 items-center gap-1.5 rounded-lg px-2 text-xs hover:bg-blue-100 disabled:opacity-60"
            >
              <RefreshCw aria-hidden="true" className={`size-4 ${refreshingQuotes ? 'animate-spin' : ''}`} />
              <span className="hidden min-[360px]:inline">{refreshingQuotes ? '刷新中' : '刷新行情'}</span>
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
            <div className="mt-2 flex flex-wrap items-center gap-x-2 text-[13px] text-slate-600">
              累计盈亏
              <span className={`font-semibold ${pnlColor(summary.totalReturnCNY)}`}>
                {fmtCNY(summary.totalReturnCNY, true)}（{fmtPct(summary.totalReturnPct)}）
              </span>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:border-l sm:border-blue-100 sm:pl-6">
            <div>
              <dt className="text-[13px] text-slate-600">可用现金</dt>
              <dd className="mt-1 text-base font-semibold sm:text-lg">{fmtCNY(summary.cashCNY)}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-slate-600">持仓市值</dt>
              <dd className="mt-1 text-base font-semibold sm:text-lg">{fmtCNY(summary.holdingsValueCNY)}</dd>
            </div>
          </dl>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-blue-100 py-3 sm:py-4">
          <button
            type="button"
            className="flex h-10 items-center gap-1 text-[13px] font-medium text-slate-600 hover:text-blue-700"
            aria-expanded={showAccount}
            aria-controls="account-details"
            onClick={() => setShowAccount(!showAccount)}
          >
            账户明细 <ChevronDown className={`size-4 transition-transform ${showAccount ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2 max-[360px]:gap-1 max-[360px]:text-[13px]">
            <button
              type="button"
              onClick={() => setFundsOpen(true)}
              className="flex h-10 items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-2 font-semibold text-blue-700 hover:bg-blue-50 min-[360px]:px-3 sm:px-5"
            >
              <ArrowLeftRight className="hidden size-4 sm:block" aria-hidden="true" />
              资金管理
              {!claimedThisMonth && ledger.config.monthlyDepositCNY > 0 && (
                <span className="size-1.5 rounded-full bg-blue-600"><span className="sr-only">本月定投可领取</span></span>
              )}
            </button>
            <button type="button" onClick={() => openBuyModal()} className="tech-btn-primary flex h-10 items-center gap-1 rounded-xl px-2 font-semibold min-[360px]:px-3 sm:px-5">
              <Plus className="hidden size-4 min-[360px]:block" aria-hidden="true" />模拟交易
            </button>
          </div>
        </div>
        <div id="account-details" hidden={!showAccount} className="border-t border-blue-100 py-4">
          <dl className="grid grid-cols-2 gap-4 text-slate-600 sm:grid-cols-4">
            <div><dt>累计净投入</dt><dd className="font-semibold text-slate-900">{fmtCNY(summary.netInvestedCNY)}</dd></div>
            <div><dt>现金占比</dt><dd className="font-semibold text-slate-900">{summary.cashRatioPct.toFixed(1)}%</dd></div>
            <div><dt>累计交易费</dt><dd className="font-semibold text-slate-900">{fmtCNY(summary.totalFeesPaidCNY)}</dd></div>
            <div><dt>本年预估境外个税</dt><dd className="font-semibold text-slate-900">{fmtCNY(summary.ytdEstimatedOverseasTaxCNY)}</dd></div>
          </dl>
          {summary.ytdEstimatedOverseasTaxCNY > 0 && (
            <p className="mt-3">扣除本年预估境外个税后，资产约为 {fmtCNY(summary.afterTaxTotalAssetsCNY)}</p>
          )}
          <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-slate-600">
            <span>{storageLabel} · 运行 {summary.holdingDaysSinceStart} 天 · 成交 {ledger.transactions.length} 笔</span>
            <span>
              <a className="underline underline-offset-2" href="https://www.exchangerate-api.com/" target="_blank" rel="noreferrer">ExchangeRate-API</a>
              {' '}日汇率　USD {fxRates.USD.toFixed(4)}　HKD {fxRates.HKD.toFixed(4)}
            </span>
          </div>
        </div>
      </section>

      <nav aria-label="模拟盘分区" className="grid grid-cols-4 border-b border-slate-200 sm:flex sm:gap-8">
        {([
          ['holdings', '我的持仓'],
          ['analytics', '收益分析'],
          ['journal', '交易记录'],
          ['rules', '交易规则'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-current={subTab === id ? 'page' : undefined}
            onClick={() => setSubTab(id)}
            className={`-mb-px border-b-2 py-3 text-[13px] font-semibold sm:px-1 sm:text-[15px] ${
              subTab === id ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600 hover:text-blue-700'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {subTab === 'holdings' && (
        <section aria-label="我的持仓" className="card-surface overflow-hidden rounded-2xl">
          {summary.positions.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-8 text-center sm:py-12">
              <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
                <ChartPie className="size-7" strokeWidth={1.6} aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold">还没有持仓</h2>
              <p className="mt-1 text-[13px] text-slate-500">选择一只股票或 ETF，核对费用后再模拟买入。</p>
              <button
                type="button"
                onClick={() => openBuyModal()}
                className="mt-5 flex w-full max-w-sm items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-500 hover:border-blue-400 hover:bg-white"
              >
                <Search className="size-4" aria-hidden="true" />搜索名称、代码或拼音
              </button>
              <div className="mt-2 flex flex-wrap justify-center gap-x-4 text-[13px] text-blue-700">
                {POPULAR_ETFS.filter((e) => ['510300.SS', '2800.HK', 'SPY'].includes(e.ticker)).map((etf) => (
                  <button key={etf.ticker} type="button" onClick={() => openBuyModal(etf)} className="py-2 hover:underline">
                    {etf.market === 'US' ? etf.ticker : etf.name.split('（')[0]}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              <div className="hidden grid-cols-[1.4fr_1fr_1fr_1fr_9rem] gap-3 bg-slate-50 px-5 py-3 text-right text-xs text-slate-500 md:grid">
                <span className="text-left">标的 · {summary.positions.length} 只</span>
                <span>市值 / 仓位</span><span>现价 / 成本</span><span>持仓盈亏</span><span>操作</span>
              </div>
              {summary.positions.map((pos) => {
                const expanded = expandedTicker === pos.ticker;
                const sym = CURRENCY_SYMBOL[pos.currency];
                const quote = liveQuotes[pos.ticker] ?? marketCache.quotes[pos.ticker];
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
                          <ChevronDown className={`size-4 shrink-0 text-slate-500 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                        </span>
                        <span className="text-xs text-slate-500">{pos.ticker} · {pos.shares.toLocaleString()} 股</span>
                      </button>
                      <div className="text-left md:text-right">
                        <div className="text-xs text-slate-500 md:hidden">持仓市值</div>
                        <div className="font-semibold">{fmtCNY(pos.marketValueCNY)}</div>
                        <span className="text-xs text-slate-500">占比 {pos.weightPct.toFixed(1)}%</span>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-slate-500 md:hidden">现价 / 成本</div>
                        <div>{sym}{formatPrice(pos.currentPrice)}</div>
                        <span className="text-xs text-slate-500">{sym}{formatPrice(pos.avgCostNative)}</span>
                      </div>
                      <div className={`row-start-1 col-start-2 text-right md:col-auto md:row-auto ${pnlColor(pos.unrealizedPnlCNY)}`}>
                        <div className="font-semibold">{fmtCNY(pos.unrealizedPnlCNY, true)}</div>
                        <span className="text-xs">{fmtPct(pos.unrealizedPnlPct)}</span>
                      </div>
                      <div className="col-span-2 flex items-center justify-end gap-2 md:col-span-1">
                        <button type="button" onClick={() => openBuyModal(pos)} className="flex-1 rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-700 hover:bg-blue-100 md:flex-none">加仓</button>
                        <button type="button" onClick={() => openSellModal(pos.ticker, pos.market, pos.name, pos.assetType, pos.tencentCode)} className="flex-1 rounded-lg border border-slate-200 px-3 py-2 font-semibold hover:bg-slate-50 md:flex-none">卖出</button>
                      </div>
                    </div>
                    {expanded && (
                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 rounded-xl bg-slate-50 p-3 text-[13px] text-slate-600">
                        <span>{MARKET_BADGE[pos.market].label} {pos.market === 'HK' && (pos.hkChannel === 'overseas' ? '境外直投' : '港股通')}</span>
                        <span>今日可卖 {pos.sellableSharesToday.toLocaleString()} 股</span>
                        <span>平均持有 {Math.round(pos.holdingDaysAvg)} 天</span>
                        {pos.market === 'CN' && pos.assetType === 'stock' && (
                          <span>红利税参考 {pos.holdingDaysAvg > 365 ? '免税' : pos.holdingDaysAvg > 30 ? '10%' : '20%'}</span>
                        )}
                        {pos.currency !== 'CNY' && (
                          <><span>股价损益 {fmtCNY(pos.pricePnlCNY, true)}</span><span>汇率损益 {fmtCNY(pos.fxPnlCNY, true)}</span></>
                        )}
                        <span>{quote ? `${quote.isLive ? '行情' : '缓存行情'} ${quote.quoteTime ?? ''}` : '缺少行情，按成本估算'}</span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {subTab === 'analytics' && (
        <section className="space-y-4">
          <div className="card-surface rounded-2xl p-4 sm:p-5">
            <dl className="grid grid-cols-3 gap-2 text-xs text-slate-600 sm:text-sm">
              <div>
                <dt>年化 XIRR</dt>
                <dd className="mt-1 font-semibold text-slate-900 sm:text-lg">{summary.xirrPct === null && summary.holdingDaysSinceStart < 7 ? '满 7 天计算' : fmtPct(summary.xirrPct)}</dd>
              </div>
              <div>
                <dt>时间加权 TWR</dt>
                <dd className="mt-1 font-semibold text-slate-900 sm:text-lg">{fmtPct(summary.twrPct)}</dd>
              </div>
              <div>
                <dt>最大回撤</dt>
                <dd className="mt-1 font-semibold text-slate-900 sm:text-lg">{summary.maxDrawdownPct.toFixed(2)}%</dd>
              </div>
            </dl>
            <details className="mt-4 text-[13px] text-slate-600">
              <summary className="cursor-pointer text-blue-700">如何理解这些指标？</summary>
              <p className="mt-2">XIRR 考虑每笔资金进出的日期和金额，估算资金的年化回报。持有时间短时，年化结果可能波动很大。</p>
              <p>TWR 按净值快照分段计算，减少出入金的影响。最大回撤表示净值从之前的高点最多下跌了多少。</p>
            </details>
          </div>
          <PortfolioCharts summary={summary} snapshots={effectiveSnapshots} marketCache={marketCache} />
          <div className="card-surface rounded-2xl p-4 sm:p-5">
            <h3 className="font-semibold">同额投入基准对比</h3>
            <p className="mt-1 text-xs text-slate-500">按每笔资金进出的日期估算。海外基准暂未计入历史汇率变动。</p>
            <div className="mt-3 divide-y divide-slate-100">
              {summary.shadowBenchmarks.map((b) => (
                <div key={b.ticker} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <div className="font-medium">{b.name}</div>
                    <div className="mt-1 text-xs text-slate-500">账户超额 {fmtPct(b.alphaPct)}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{fmtCNY(b.valueCNY)}</div>
                    <div className={`mt-1 text-xs ${pnlColor(b.returnCNY)}`}>{fmtCNY(b.returnCNY, true)}（{fmtPct(b.returnPct)}）</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <details className="card-surface rounded-2xl p-4 sm:p-5">
            <summary className="cursor-pointer font-semibold">{today.slice(0, 4)} 年境外个税估算</summary>
            <p className="mt-3">境外已实现盈亏 {fmtCNY(summary.ytdOverseasRealizedPnlCNY, true)}，预估个税 {fmtCNY(summary.ytdEstimatedOverseasTaxCNY)}。</p>
            <p className="mt-1 text-xs text-slate-500">{ledger.config.applyOverseasCgt ? '模拟按同年度美股和境外直投港股净盈利的 20% 估算，仅供练习。' : '已关闭境外个税估算。'}</p>
          </details>
        </section>
      )}

      {/* 子视图 3：交易复盘本 */}
      {subTab === 'journal' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'CN', 'HK', 'US'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setJournalFilter(m)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    journalFilter === m ? 'tech-btn-primary' : 'subtle-surface text-slate-700'
                  }`}
                >
                  {m === 'ALL' ? '全部市场' : MARKET_BADGE[m].label}
                </button>
              ))}
            </div>

            {ledger.transactions.length > 0 && (
              <button
                type="button"
                onClick={async () => {
                  if (window.confirm('确定撤销最近一笔模拟交易吗？（仅用于修正刚录入的误操作）')) {
                    await onUndoLastTrade();
                  }
                }}
                className="subtle-surface inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-rose-700 hover:border-rose-300"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                撤销最近一笔
              </button>
            )}
          </div>

          {filteredTxs.length === 0 ? (
            <div className="card-surface rounded-2xl p-8 text-center text-xs text-slate-500">
              {journalFilter === 'ALL' ? '还没有交易记录。成交后可在这里回顾交易理由。' : '该市场暂无交易。'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredTxs.map((tx) => (
                <article key={tx.id} className="card-surface rounded-2xl p-4 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md px-2 py-0.5 font-bold text-white ${
                          tx.side === 'buy' ? 'bg-blue-600' : 'bg-rose-600'
                        }`}
                      >
                        {tx.side === 'buy' ? '买入' : '卖出'}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${MARKET_BADGE[tx.market].cls}`}
                      >
                        {MARKET_BADGE[tx.market].label}
                      </span>
                      <span className="text-sm font-bold text-slate-900">{tx.name}</span>
                      <span className="font-mono text-slate-500">{tx.ticker}</span>
                      <span className="font-mono text-slate-400">{tx.tradeDate}</span>
                    </div>

                    <div className="text-right font-mono">
                      <div className="font-bold text-slate-900">
                        {tx.shares.toLocaleString()} 股 × {CURRENCY_SYMBOL[tx.currency]}
                        {tx.price.toFixed(tx.price < 10 ? 3 : 2)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        现金变动 {fmtCNY(tx.netCashImpactCNY, true)}（费 {fmtCNY(tx.fees.totalFeeCNY)}）
                      </div>
                    </div>
                  </div>

                  {tx.side === 'sell' && typeof tx.realizedPnlCNY === 'number' && (
                    <div className="mt-2 flex flex-wrap gap-3 rounded-xl bg-slate-50 px-3 py-1.5 font-mono text-[11px]">
                      <span>
                        已实现盈亏：
                        <b className={tx.realizedPnlCNY >= 0 ? 'text-rose-600' : 'text-emerald-600'}>
                          {fmtCNY(tx.realizedPnlCNY, true)}
                        </b>
                      </span>
                      {typeof tx.fxPnlCNY === 'number' && tx.currency !== 'CNY' && (
                        <span>汇率贡献：{fmtCNY(tx.fxPnlCNY, true)}</span>
                      )}
                      {typeof tx.estimatedChinaTaxCNY === 'number' && tx.estimatedChinaTaxCNY > 0 && (
                        <span className="font-bold text-amber-700">
                          预估中国个税：{fmtCNY(tx.estimatedChinaTaxCNY)}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-2 rounded-xl border border-blue-100 bg-blue-50/40 px-3 py-2 text-slate-700">
                    <span className="font-bold text-blue-800">投资理由：</span>
                    {tx.thesis}
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* 资金定投流水 */}
          <div className="card-surface rounded-2xl p-4">
            <h3 className="mb-2 text-xs font-bold text-slate-900">资金流水</h3>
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
                  <span className="font-mono font-bold text-blue-700">{fmtCNY(cf.amountCNY, true)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 子视图 4：A/港/美交易规则与税费速查卡 */}
      {subTab === 'rules' && (
        <section className="card-surface overflow-hidden rounded-2xl">
          <div className="border-b border-[var(--border-subtle)] bg-blue-50/50 px-5 py-4">
            <h3 className="text-sm font-bold text-slate-900">
              A 股、港股与美股的交易规则和税费
            </h3>
            <p className="text-muted mt-0.5 text-xs">
              下表为模拟盘的简化口径，税费仅供练习。
            </p>
          </div>
          <div tabIndex={0} role="region" aria-label="跨市场交易规则与税费对照表" className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-xs">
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
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">最小买入单位</th>
                  <td className="px-3 py-3">100股(1手)整数倍；科创板200股起</td>
                  <td className="px-3 py-3">按公司每手股数（100/500/2000股不等）</td>
                  <td className="px-3 py-3">按公司每手股数（不足1手为碎股）</td>
                  <td className="px-3 py-3">1股起买（门槛极低）</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">T+0 / 涨跌停</th>
                  <td className="px-3 py-3">T+1（跨境ETF为T+0）；主板±10% / 创科±20%</td>
                  <td className="px-3 py-3">T+0 回转；无涨跌停限制</td>
                  <td className="px-3 py-3">T+0 回转；无涨跌停限制</td>
                  <td className="px-3 py-3">T+0（&lt;$25k受PDT限制）；无涨跌停</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">印花税</th>
                  <td className="px-3 py-3">仅卖出 0.05%（ETF 免征）</td>
                  <td className="px-3 py-3">买卖双向 0.1%（ETF 免征）</td>
                  <td className="px-3 py-3">买卖双向 0.1%（ETF 免征）</td>
                  <td className="px-3 py-3">无印花税（卖出有极小 SEC/TAF 规费）</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">资本利得税（差价）</th>
                  <td className="px-3 py-3 font-semibold text-emerald-700">暂免（0%）</td>
                  <td className="px-3 py-3 font-semibold text-emerald-700">暂免（政策至 2027-12-31）</td>
                  <td className="px-3 py-3 font-semibold text-amber-700">按年内净收益的 20% 模拟</td>
                  <td className="px-3 py-3 font-semibold text-amber-700">按年内净收益的 20% 模拟</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">股息红利税</th>
                  <td className="px-3 py-3">≤1月 20% / 1月~1年 10% / &gt;1年免税</td>
                  <td className="px-3 py-3">统一代扣 20%（红筹股可能更高）</td>
                  <td className="px-3 py-3">非H股国内报20%；H股港扣10%+补10%</td>
                  <td className="px-3 py-3">W-8BEN 美扣 10% + 国内汇算补齐至 20%</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-bold text-slate-900">现实准入门槛</th>
                  <td className="px-3 py-3">主板无门槛；创业板10万+2年；科创板50万+2年</td>
                  <td className="px-3 py-3">前20日日均资产 ≥ 50 万人民币</td>
                  <td className="px-3 py-3">个人便利化购汇额度不可用于境外证券投资</td>
                  <td className="px-3 py-3">个人便利化购汇额度不可用于境外证券投资</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {fundsOpen && (
        <FundsDialog
          available={summary.cashCNY}
          monthly={ledger.config.monthlyDepositCNY}
          claimed={claimedThisMonth}
          onClaim={onClaimMonthlyDca}
          onTransfer={onCustomDeposit}
          onClose={() => setFundsOpen(false)}
        />
      )}

      {/* 模拟下单 & 税费预演弹窗 */}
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
        onAddConcept={onAddConcept}
      />

      {/* 云端同步 & 参数设置弹窗 */}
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
    </div>
  );
}
