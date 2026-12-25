import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  Building2,
  HelpCircle,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import type {
  BriefConceptDraft,
  ConceptEntry,
  ConceptsStore,
  DailyBrief,
  MasteryLevel,
  WatchlistCompany,
  WeeklyDeepDive,
} from './types/schema';
import type {
  AnnualOverseasTaxSummary,
  CorporateActionEvent,
  CurrencyCode,
  OrderDraftPreset,
  PendingOrder,
  PortfolioConfig,
  PortfolioLedger,
  QuoteSnapshot,
  ReviewVerdict,
  TradeTransaction,
} from './types/portfolio';
import {
  loadInitialConcepts,
  loadInitialDailyBriefs,
  loadInitialPortfolioLedger,
  loadInitialWeeklyDeepDives,
  loadMarketCache,
  loadSnapshotsStore,
  loadWatchlist,
  mergeNewConceptsIntoStore,
  persistConceptsStore,
  persistDailyBrief,
  persistPortfolioLedger,
  persistWeeklyDeepDive,
  pullLatestPortfolioFromGitHub,
} from './lib/storage';
import {
  isGitHubSyncReady,
  loadGitHubSyncConfig,
  pushJsonToGitHub,
  type GitHubSyncConfig,
} from './lib/githubSync';
import {
  fetchLiveFxRates,
  fetchLiveQuotes,
  POPULAR_ETFS,
  POPULAR_OTC_FUNDS,
  tickerToTencentCode,
} from './lib/marketApi';
import {
  appendDividendToLedger,
  appendPendingOrderToLedger,
  appendTransactionToLedger,
  cancelPendingOrderInLedger,
  hasClaimedMonthlyDca,
  settleAnnualOverseasTaxInLedger,
  todayISO,
  updateTransactionReviewInLedger,
} from './lib/portfolioEngine';
import { matchPendingOrdersWithQuotes } from './lib/orderMatcher';
import { normalizePortfolioConfig } from './lib/taxEngine';
import { DailyBriefView } from './components/DailyBriefView';
import { WeeklyDeepDiveView } from './components/WeeklyDeepDiveView';
import { WatchlistView } from './components/WatchlistView';
import { ConceptDictionary } from './components/ConceptDictionary';
import { PromptImportDialog } from './components/PromptImportDialog';
import { UserGuideView } from './components/UserGuideView';
import { PaperTradingView } from './components/portfolio/PaperTradingView';

type NavTab = 'daily' | 'weekly' | 'portfolio' | 'watchlist' | 'concepts' | 'guide';

export default function App() {
  const watchlist = useMemo(() => loadWatchlist(), []);
  const marketCache = useMemo(() => loadMarketCache(), []);
  const snapshotsStore = useMemo(() => loadSnapshotsStore(), []);

  const [dailyBriefs, setDailyBriefs] = useState<DailyBrief[]>(() => loadInitialDailyBriefs());
  const [weeklyReports, setWeeklyReports] = useState<WeeklyDeepDive[]>(() =>
    loadInitialWeeklyDeepDives(),
  );
  const [conceptsStore, setConceptsStore] = useState<ConceptsStore>(() => loadInitialConcepts());
  const [portfolioLedger, setPortfolioLedger] = useState<PortfolioLedger>(() =>
    loadInitialPortfolioLedger(),
  );
  const ledgerRef = useRef(portfolioLedger);
  ledgerRef.current = portfolioLedger;

  const [syncConfig, setSyncConfig] = useState<GitHubSyncConfig>(() => loadGitHubSyncConfig());
  const [liveQuotes, setLiveQuotes] = useState<Record<string, QuoteSnapshot>>({});
  const [liveFxRates, setLiveFxRates] = useState<Record<CurrencyCode, number> | null>(null);
  const [refreshingQuotes, setRefreshingQuotes] = useState(false);

  const [activeTab, setActiveTab] = useState<NavTab>('daily');
  const [selectedDailyDate, setSelectedDailyDate] = useState<string>(
    () => dailyBriefs[0]?.date ?? '',
  );
  const [selectedWeeklyId, setSelectedWeeklyId] = useState<string>(
    () => weeklyReports[0]?.id ?? '',
  );
  const [externalOrderDraft, setExternalOrderDraft] = useState<OrderDraftPreset | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTab, setDialogTab] = useState<'prompt' | 'import'>('prompt');
  const [dialogCompany, setDialogCompany] = useState<WatchlistCompany | null>(null);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef<number | null>(null);
  const notePersistTimerRef = useRef<number | null>(null);
  const pendingConceptsRef = useRef<ConceptsStore | null>(null);

  const colorScheme = useMemo(
    () => normalizePortfolioConfig(portfolioLedger.config).colorScheme ?? 'cn',
    [portfolioLedger.config],
  );

  const conceptsMap = useMemo(() => {
    const map = new Map<string, ConceptEntry>();
    for (const c of conceptsStore.concepts) map.set(c.id, c);
    return map;
  }, [conceptsStore]);

  const masteredCount = useMemo(
    () => conceptsStore.concepts.filter((c) => c.mastery >= 2).length,
    [conceptsStore],
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (notePersistTimerRef.current !== null) {
        window.clearTimeout(notePersistTimerRef.current);
        if (pendingConceptsRef.current) {
          void persistConceptsStore(pendingConceptsRef.current);
        }
      }
    };
  }, []);

  const saveLedgerWithToast = useCallback(
    async (next: PortfolioLedger, note: string, successLabel: string) => {
      setPortfolioLedger(next);
      ledgerRef.current = next;
      const { dest, error } = await persistPortfolioLedger(next, note);
      if (dest === 'disk') {
        showToast(`${successLabel}（已写入 data/portfolio/ledger.json）`);
      } else if (dest === 'github') {
        showToast(`${successLabel}（已同步至 GitHub 云端）`);
      } else if (error) {
        showToast(`${successLabel}（已存本机，云端同步失败：${error.slice(0, 40)}）`);
      } else {
        showToast(`${successLabel}（已保存至本机浏览器）`);
      }
    },
    [showToast],
  );

  // 启动时若配置了 GitHub 云端同步，自动静默拉取最新模拟盘账本
  useEffect(() => {
    if (import.meta.env.DEV || !isGitHubSyncReady(syncConfig)) return;
    pullLatestPortfolioFromGitHub()
      .then((remote) => {
        if (remote && (!ledgerRef.current.updatedAt || remote.updatedAt >= ledgerRef.current.updatedAt)) {
          setPortfolioLedger(remote);
          ledgerRef.current = remote;
        }
      })
      .catch(() => {
        // 静默使用本地缓存
      });
  }, []);

  const handleRefreshPortfolioQuotes = useCallback(async () => {
    setRefreshingQuotes(true);
    try {
      const currentLedger = ledgerRef.current;
      const targets = new Map<
        string,
        {
          ticker: string;
          tencentCode: string;
          market: 'CN' | 'HK' | 'US';
          assetType?: 'stock' | 'etf' | 'fund';
          name?: string;
        }
      >();
      for (const etf of [...POPULAR_ETFS, ...POPULAR_OTC_FUNDS]) {
        targets.set(etf.ticker, etf);
      }
      for (const tx of currentLedger.transactions) {
        targets.set(tx.ticker, {
          ticker: tx.ticker,
          tencentCode: tx.tencentCode || tickerToTencentCode(tx.ticker, tx.market, tx.assetType),
          market: tx.market,
          assetType: tx.assetType,
          name: tx.name,
        });
      }
      for (const ord of currentLedger.pendingOrders ?? []) {
        if (ord.status === 'pending') {
          targets.set(ord.ticker, {
            ticker: ord.ticker,
            tencentCode: ord.tencentCode || tickerToTencentCode(ord.ticker, ord.market, ord.assetType),
            market: ord.market,
            assetType: ord.assetType,
            name: ord.name,
          });
        }
      }
      const [quotes, fx] = await Promise.all([
        fetchLiveQuotes(Array.from(targets.values())),
        fetchLiveFxRates(),
      ]);
      if (Object.keys(quotes).length > 0) {
        setLiveQuotes((prev) => ({ ...prev, ...quotes }));
      }
      if (fx) setLiveFxRates(fx);

      // 使用刚拉回的实时行情自动扫描并撮合 pending 委托单
      const mergedLiveQuotes = { ...quotes };
      const matchRes = matchPendingOrdersWithQuotes(
        ledgerRef.current,
        marketCache,
        mergedLiveQuotes,
        fx,
      );
      if (matchRes.changed) {
        const parts: string[] = [];
        if (matchRes.filledOrders.length > 0) {
          const names = matchRes.filledOrders
            .map((f) => `${f.tx.side === 'buy' ? '买入' : '卖出'}${f.tx.name}`)
            .join('、');
          parts.push(`挂单已成交 ${matchRes.filledOrders.length} 笔（${names}）`);
        }
        if (matchRes.expiredOrders.length > 0) {
          parts.push(`${matchRes.expiredOrders.length} 笔过期自动撤单`);
        }
        if (matchRes.cancelledOrders.length > 0) {
          parts.push(`${matchRes.cancelledOrders.length} 笔资金/持仓不足撤单`);
        }
        await saveLedgerWithToast(
          matchRes.ledger,
          `auto-match ${matchRes.filledOrders.length} filled, ${matchRes.expiredOrders.length} expired`,
          parts.join('，') || '委托队列状态已更新',
        );
      }
    } finally {
      setRefreshingQuotes(false);
    }
  }, [marketCache, saveLedgerWithToast]);

  // 切换到模拟实战页时自动刷新一次实时行情、汇率并撮合挂单
  useEffect(() => {
    if (activeTab === 'portfolio' && Object.keys(liveQuotes).length === 0) {
      void handleRefreshPortfolioQuotes();
    }
  }, [activeTab, liveQuotes, handleRefreshPortfolioQuotes]);

  function handleSwitchTab(tab: NavTab) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handlePracticeTradeFromModule(preset: OrderDraftPreset) {
    setExternalOrderDraft(preset);
    handleSwitchTab('portfolio');
  }

  async function handleSubmitTrade(tx: TradeTransaction) {
    const next = appendTransactionToLedger(ledgerRef.current, tx);
    const action = tx.side === 'buy' ? '买入' : '卖出';
    await saveLedgerWithToast(
      next,
      `${tx.side} ${tx.ticker} x${tx.shares} @${tx.price}`,
      `已模拟${action} ${tx.name} ${tx.shares} 股`,
    );
  }

  async function handleSubmitPendingOrder(order: PendingOrder) {
    const next = appendPendingOrderToLedger(ledgerRef.current, order);
    const action = order.side === 'buy' ? '买入' : '卖出';
    await saveLedgerWithToast(
      next,
      `pending ${order.side} ${order.ticker} x${order.shares}`,
      `已提交${action}挂单 ${order.name} ${order.shares} 股（等待撮合）`,
    );
  }

  async function handleCancelPendingOrder(orderId: string) {
    const target = (ledgerRef.current.pendingOrders ?? []).find((o) => o.id === orderId);
    const next = cancelPendingOrderInLedger(ledgerRef.current, orderId);
    await saveLedgerWithToast(
      next,
      `cancel order ${target?.ticker ?? orderId}`,
      `已撤销 ${target?.name ?? ''} 挂单并释放冻结资金/股数`,
    );
  }

  async function handleUpdateTradeReview(
    txId: string,
    reviewNote: string,
    reviewVerdict: ReviewVerdict,
  ) {
    const next = updateTransactionReviewInLedger(ledgerRef.current, txId, reviewNote, reviewVerdict);
    await saveLedgerWithToast(next, `update trade review ${txId}`, '已保存交易复盘结论');
  }

  async function handleSettleOverseasTax(taxSummary: AnnualOverseasTaxSummary) {
    const next = settleAnnualOverseasTaxInLedger(ledgerRef.current, taxSummary);
    await saveLedgerWithToast(
      next,
      `settle ${taxSummary.year} overseas tax ${taxSummary.remainingTaxDueCNY}`,
      `已完成 ${taxSummary.year} 年度境外个税模拟汇算清缴（扣款 ¥${taxSummary.remainingTaxDueCNY.toFixed(2)}）`,
    );
  }

  async function handleAddDividend(action: CorporateActionEvent) {
    const next = appendDividendToLedger(ledgerRef.current, action);
    await saveLedgerWithToast(
      next,
      `dividend ${action.ticker} +${action.netCashCNY ?? 0} CNY`,
      `已记入 ${action.name} 税后分红 +¥${(action.netCashCNY ?? 0).toFixed(2)}`,
    );
  }

  async function handleClaimMonthlyDca() {
    const today = todayISO();
    const ym = today.slice(0, 7);
    if (hasClaimedMonthlyDca(ledgerRef.current, ym)) {
      showToast('本月定投额度已领取');
      return;
    }
    const amt = ledgerRef.current.config.monthlyDepositCNY;
    const next: PortfolioLedger = {
      ...ledgerRef.current,
      updatedAt: new Date().toISOString(),
      cashFlows: [
        ...ledgerRef.current.cashFlows,
        {
          id: `cf-dca-${ym}-${Date.now()}`,
          date: today,
          type: 'monthly_dca',
          amountCNY: amt,
          note: `${ym} 每月模拟定投发薪入金`,
        },
      ],
    };
    await saveLedgerWithToast(
      next,
      `monthly DCA +${amt} CNY (${ym})`,
      `已领取本月定投 +¥${amt.toLocaleString()}`,
    );
  }

  async function handleCustomDeposit(amountCNY: number, note: string) {
    const today = todayISO();
    const next: PortfolioLedger = {
      ...ledgerRef.current,
      updatedAt: new Date().toISOString(),
      cashFlows: [
        ...ledgerRef.current.cashFlows,
        {
          id: `cf-custom-${Date.now()}`,
          date: today,
          type: amountCNY >= 0 ? 'deposit' : 'withdraw',
          amountCNY,
          note,
        },
      ],
    };
    await saveLedgerWithToast(
      next,
      `cash flow ${amountCNY >= 0 ? '+' : ''}${amountCNY} CNY`,
      amountCNY >= 0
        ? `已追加模拟入金 ¥${amountCNY.toLocaleString()}`
        : `已记录出金 ¥${Math.abs(amountCNY).toLocaleString()}`,
    );
  }

  async function handleUndoLastTrade() {
    if (ledgerRef.current.transactions.length === 0) return;
    const removed = ledgerRef.current.transactions[ledgerRef.current.transactions.length - 1];
    const next: PortfolioLedger = {
      ...ledgerRef.current,
      updatedAt: new Date().toISOString(),
      transactions: ledgerRef.current.transactions.slice(0, -1),
    };
    await saveLedgerWithToast(
      next,
      `undo last trade ${removed.ticker}`,
      `已撤销最近一笔 ${removed.name} 交易`,
    );
  }

  async function handleUpdatePortfolioConfig(nextConfig: PortfolioConfig) {
    const next: PortfolioLedger = {
      ...ledgerRef.current,
      updatedAt: new Date().toISOString(),
      config: nextConfig,
    };
    await saveLedgerWithToast(next, 'update portfolio config', '已更新模拟盘参数与配色设置');
  }

  async function handlePullPortfolioFromGitHub() {
    const remote = await pullLatestPortfolioFromGitHub();
    if (!remote) {
      throw new Error('仓库中尚未找到 data/portfolio/ledger.json');
    }
    setPortfolioLedger(remote);
    ledgerRef.current = remote;
    showToast('已从 GitHub 拉取最新模拟盘账本');
  }

  async function handlePushPortfolioToGitHub() {
    await pushJsonToGitHub(
      'data/portfolio/ledger.json',
      ledgerRef.current,
      `chore(portfolio): manual sync (${todayISO()})`,
    );
    showToast('已将当前模拟盘账本推送到 GitHub');
  }

  async function handleImportLedgerJson(imported: PortfolioLedger) {
    const next: PortfolioLedger = {
      ...imported,
      updatedAt: new Date().toISOString(),
    };
    await saveLedgerWithToast(next, 'restore ledger from JSON backup', '已恢复模拟盘账本备份');
  }

  async function handleAddCoachConcept(concept: BriefConceptDraft) {
    if (notePersistTimerRef.current !== null) {
      window.clearTimeout(notePersistTimerRef.current);
      notePersistTimerRef.current = null;
      pendingConceptsRef.current = null;
    }
    const merged = mergeNewConceptsIntoStore(conceptsStore, [concept], {
      type: 'daily',
      id: dailyBriefs[0]?.date ?? todayISO(),
      title: '模拟实战 · 新手防坑教练收录',
    });
    setConceptsStore(merged);
    const dest = await persistConceptsStore(merged);
    showToast(
      dest === 'disk'
        ? `已将「${concept.term}」收录进概念词典并写回磁盘`
        : dest === 'github'
          ? `已将「${concept.term}」收录进概念词典并同步至 GitHub`
          : `已将「${concept.term}」收录进概念词典`,
    );
  }

  async function handleUpdateMastery(conceptId: string, level: MasteryLevel) {
    if (notePersistTimerRef.current !== null) {
      window.clearTimeout(notePersistTimerRef.current);
      notePersistTimerRef.current = null;
      pendingConceptsRef.current = null;
    }
    const next: ConceptsStore = {
      updatedAt: new Date().toISOString().slice(0, 10),
      concepts: conceptsStore.concepts.map((c) =>
        c.id === conceptId ? { ...c, mastery: level } : c,
      ),
    };
    setConceptsStore(next);
    const dest = await persistConceptsStore(next);
    showToast(
      dest === 'disk'
        ? '掌握度已同步写回 data/concepts.json'
        : dest === 'github'
          ? '掌握度已同步至 GitHub 云端'
          : '掌握度已保存到浏览器本地',
    );
  }

  function handleUpdateNote(conceptId: string, note: string) {
    const next: ConceptsStore = {
      updatedAt: new Date().toISOString().slice(0, 10),
      concepts: conceptsStore.concepts.map((c) =>
        c.id === conceptId ? { ...c, personalNote: note } : c,
      ),
    };
    setConceptsStore(next);
    pendingConceptsRef.current = next;
    if (notePersistTimerRef.current !== null) {
      window.clearTimeout(notePersistTimerRef.current);
    }
    notePersistTimerRef.current = window.setTimeout(() => {
      const latest = pendingConceptsRef.current;
      notePersistTimerRef.current = null;
      pendingConceptsRef.current = null;
      if (latest) {
        void persistConceptsStore(latest);
      }
    }, 700);
  }

  async function handleImportDaily(brief: DailyBrief) {
    const nextBriefs = [brief, ...dailyBriefs.filter((b) => b.date !== brief.date)].sort((a, b) =>
      b.date.localeCompare(a.date),
    );
    setDailyBriefs(nextBriefs);
    setSelectedDailyDate(brief.date);
    setActiveTab('daily');

    const dest = await persistDailyBrief(brief);
    if (brief.newConcepts?.length) {
      const merged = mergeNewConceptsIntoStore(conceptsStore, brief.newConcepts, {
        type: 'daily',
        id: brief.date,
        title: brief.title,
      });
      setConceptsStore(merged);
      await persistConceptsStore(merged);
    }
    showToast(dest === 'disk' ? `已写入 data/daily/${brief.date}.json` : '已导入并缓存在本地浏览器');
  }

  async function handleImportWeekly(report: WeeklyDeepDive) {
    const id = report.id || `${report.week}-${report.ticker}`;
    const normalized = { ...report, id };
    const nextReports = [normalized, ...weeklyReports.filter((r) => r.id !== id)].sort((a, b) =>
      b.publishedDate.localeCompare(a.publishedDate),
    );
    setWeeklyReports(nextReports);
    setSelectedWeeklyId(id);
    setActiveTab('weekly');

    const dest = await persistWeeklyDeepDive(normalized);
    if (normalized.financialLesson) {
      const merged = mergeNewConceptsIntoStore(conceptsStore, [normalized.financialLesson], {
        type: 'weekly',
        id,
        title: `${normalized.company} ${normalized.period}`,
      });
      setConceptsStore(merged);
      await persistConceptsStore(merged);
    }
    showToast(dest === 'disk' ? `已写入 data/weekly/${id}.json` : '已导入并缓存在本地浏览器');
  }

  function handleJumpToEvent(type: 'daily' | 'weekly', id: string) {
    if (type === 'daily') {
      setSelectedDailyDate(id);
      handleSwitchTab('daily');
    } else {
      setSelectedWeeklyId(id);
      handleSwitchTab('weekly');
    }
  }

  const pendingOrderCount = (portfolioLedger.pendingOrders ?? []).filter(
    (o) => o.status === 'pending',
  ).length;

  const navItems: Array<{
    id: NavTab;
    label: string;
    mobileLabel: string;
    Icon: typeof TrendingUp;
    badge?: number;
  }> = [
    { id: 'daily', label: '每日 5 大异动', mobileLabel: '异动', Icon: TrendingUp, badge: dailyBriefs.length },
    { id: 'weekly', label: '小白看财报', mobileLabel: '财报', Icon: BarChart3, badge: weeklyReports.length },
    {
      id: 'portfolio',
      label: '模拟实战',
      mobileLabel: '模拟',
      Icon: Wallet,
      badge: pendingOrderCount || portfolioLedger.transactions.length || undefined,
    },
    { id: 'watchlist', label: '龙头观察池', mobileLabel: '观察池', Icon: Building2, badge: watchlist.companies.length },
    { id: 'concepts', label: '概念词典', mobileLabel: '词典', Icon: BookMarked, badge: conceptsStore.concepts.length },
  ];

  return (
    <div className="min-h-screen pb-24 lg:pb-14">
      <div className="h-0.5 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400" />

      <header className="border-b border-[var(--border-subtle)] bg-white/94 backdrop-blur-md lg:sticky lg:top-0 lg:z-20">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:py-3 xl:max-w-7xl">
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 font-mono text-sm font-bold text-white shadow-sm shadow-blue-500/30">
              M
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="whitespace-nowrap text-[15px] font-bold tracking-tight text-slate-900">
                  MacroPulse
                </span>
                <span className="hidden rounded-full border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-blue-600 xl:inline-flex">
                  {import.meta.env.DEV ? 'LOCAL' : 'CLOUD'}
                </span>
              </div>
              <div className="text-muted hidden whitespace-nowrap text-xs xl:block">
                股市异动 × 世界经济规律 × 长线模拟盘
              </div>
            </div>
          </div>

          <nav aria-label="主导航" className="hidden items-center gap-1 lg:flex">
            {navItems.map(({ id, label, Icon, badge }) => (
              <button
                key={id}
                type="button"
                aria-current={activeTab === id ? 'page' : undefined}
                onClick={() => handleSwitchTab(id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2 text-[13px] font-semibold transition xl:px-3 ${
                  activeTab === id
                    ? 'tech-btn-primary'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {label}
                {typeof badge === 'number' && (
                  <span
                    className={`hidden rounded-full px-1.5 py-0.2 font-mono text-[11px] xl:inline ${
                      activeTab === id
                        ? 'bg-white/25 text-white'
                        : 'border border-blue-200/80 bg-blue-50 text-blue-700'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-label="使用手册"
              aria-current={activeTab === 'guide' ? 'page' : undefined}
              onClick={() => handleSwitchTab('guide')}
              title="使用手册"
              className={`inline-flex items-center justify-center rounded-xl p-2 transition ${
                activeTab === 'guide'
                  ? 'tech-btn-primary'
                  : 'subtle-surface text-slate-600 hover:border-blue-400 hover:text-blue-700'
              }`}
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setDialogCompany(null);
                setDialogTab('prompt');
                setDialogOpen(true);
              }}
              className="tech-btn-primary inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="min-[360px]:hidden">导入</span>
              <span className="hidden min-[360px]:inline xl:hidden">Prompt / 导入</span>
              <span className="hidden xl:inline">Prompt / 导入 JSON</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6 sm:px-8 md:pt-8">
        {activeTab === 'daily' && (
          <DailyBriefView
            briefs={dailyBriefs}
            selectedDate={selectedDailyDate}
            onSelectDate={setSelectedDailyDate}
            conceptsMap={conceptsMap}
            onUpdateMastery={handleUpdateMastery}
            onOpenImport={() => {
              setDialogCompany(null);
              setDialogTab('prompt');
              setDialogOpen(true);
            }}
            colorScheme={colorScheme}
            onPracticeTrade={handlePracticeTradeFromModule}
          />
        )}

        {activeTab === 'weekly' && (
          <WeeklyDeepDiveView
            reports={weeklyReports}
            selectedId={selectedWeeklyId}
            onSelectId={setSelectedWeeklyId}
            conceptsMap={conceptsMap}
            onUpdateMastery={handleUpdateMastery}
            onPracticeTrade={handlePracticeTradeFromModule}
          />
        )}

        {activeTab === 'portfolio' && (
          <PaperTradingView
            ledger={portfolioLedger}
            marketCache={marketCache}
            snapshots={snapshotsStore.snapshots}
            liveQuotes={liveQuotes}
            liveFxRates={liveFxRates}
            refreshingQuotes={refreshingQuotes}
            watchlist={watchlist}
            syncConfig={syncConfig}
            externalOrderDraft={externalOrderDraft}
            onConsumeExternalDraft={() => setExternalOrderDraft(null)}
            onRefreshQuotes={handleRefreshPortfolioQuotes}
            onQuoteFetched={(q) => setLiveQuotes((prev) => ({ ...prev, [q.ticker]: q }))}
            onSubmitTrade={handleSubmitTrade}
            onSubmitPendingOrder={handleSubmitPendingOrder}
            onCancelPendingOrder={handleCancelPendingOrder}
            onUpdateTradeReview={handleUpdateTradeReview}
            onSettleOverseasTax={handleSettleOverseasTax}
            onAddDividend={handleAddDividend}
            onClaimMonthlyDca={handleClaimMonthlyDca}
            onCustomDeposit={handleCustomDeposit}
            onUndoLastTrade={handleUndoLastTrade}
            onUpdateConfig={handleUpdatePortfolioConfig}
            onPullFromGitHub={handlePullPortfolioFromGitHub}
            onPushToGitHub={handlePushPortfolioToGitHub}
            onImportLedgerJson={handleImportLedgerJson}
            onSyncConfigChange={setSyncConfig}
            onAddConcept={handleAddCoachConcept}
            onJumpToEvent={handleJumpToEvent}
          />
        )}

        {activeTab === 'watchlist' && (
          <WatchlistView
            watchlist={watchlist}
            onGenerateCompanyPrompt={(company) => {
              setDialogCompany(company);
              setDialogTab('prompt');
              setDialogOpen(true);
            }}
            onPracticeTrade={handlePracticeTradeFromModule}
          />
        )}

        {activeTab === 'concepts' && (
          <ConceptDictionary
            store={conceptsStore}
            onUpdateMastery={handleUpdateMastery}
            onUpdateNote={handleUpdateNote}
            onJumpToEvent={handleJumpToEvent}
          />
        )}

        {activeTab === 'guide' && (
          <UserGuideView
            companyCount={watchlist.companies.length}
            conceptCount={conceptsStore.concepts.length}
            masteredCount={masteredCount}
            onNavigate={handleSwitchTab}
            onOpenWorkbench={(tab) => {
              setDialogCompany(null);
              setDialogTab(tab);
              setDialogOpen(true);
            }}
          />
        )}
      </main>

      <nav
        aria-label="移动端底部导航"
        className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-white/96 shadow-[0_-6px_24px_-8px_rgba(30,64,175,0.14)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 px-1 pt-1.5">
          {navItems.map(({ id, mobileLabel, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSwitchTab(id)}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-xs transition ${
                  isActive
                    ? 'font-bold text-blue-700'
                    : 'font-medium text-slate-500 active:bg-blue-50'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1.5 h-0.5 w-8 rounded-full bg-blue-600"
                  />
                )}
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                    isActive ? 'bg-blue-100 text-blue-700' : 'text-slate-500'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>{mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 z-40 flex max-w-[min(90vw,420px)] items-center gap-2 rounded-xl border border-blue-500/30 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg shadow-blue-900/20 lg:right-5 lg:bottom-5"
        >
          <span className="min-w-0 flex-1">{toast}</span>
          <button
            type="button"
            aria-label="关闭提示"
            onClick={() => {
              if (toastTimerRef.current !== null) {
                window.clearTimeout(toastTimerRef.current);
                toastTimerRef.current = null;
              }
              setToast('');
            }}
            className="-mr-1 grid size-6 shrink-0 place-items-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <PromptImportDialog
        open={dialogOpen}
        initialTab={dialogTab}
        initialCompany={dialogCompany}
        watchlist={watchlist}
        conceptsStore={conceptsStore}
        onClose={() => setDialogOpen(false)}
        onImportDaily={handleImportDaily}
        onImportWeekly={handleImportWeekly}
      />
    </div>
  );
}
