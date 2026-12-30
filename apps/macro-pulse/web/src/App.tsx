import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookMarked,
  Building2,
  CloudUpload,
  Download,
  HelpCircle,
  Loader2,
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
  clearLegacyLocalCache,
  exportLegacyLocalBackup,
  getLegacyLocalSummary,
  type LegacyLocalDetails,
  loadAllMacroPulseCloudData,
  loadInitialConcepts,
  loadInitialDailyBriefs,
  loadInitialPortfolioLedger,
  loadInitialWeeklyDeepDives,
  loadMarketCache,
  loadSnapshotsStore,
  loadWatchlist,
  mergeNewConceptsIntoStore,
  migrateLegacyLocalDataToCloud,
  persistConceptsStore,
  persistDailyBrief,
  persistPortfolioLedger,
  persistWeeklyDeepDive,
} from './lib/storage';
import { subscribeCloudState } from '@atlas-shared/cloud-sync.mjs';
import { mountCloudAccountWidget, type CloudWidgetHandle } from '@atlas-shared/cloud-ui.mjs';
import { createNotesController, type NotesController } from '@atlas-shared/notes-engine.mjs';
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
  computePortfolioSummary,
  hasClaimedMonthlyDca,
  settleAnnualOverseasTaxInLedger,
  todayISO,
  updateTransactionReviewInLedger,
} from './lib/portfolioEngine';
import { matchPendingOrdersWithQuotes } from './lib/orderMatcher';
import { normalizePortfolioConfig } from './lib/taxEngine';
import { DailyBriefView } from './components/DailyBriefView';
import { WatchlistView } from './components/WatchlistView';
import { ConceptDictionary } from './components/ConceptDictionary';
const PromptImportDialog = import.meta.env.DEV
  ? lazy(() => import('./components/PromptImportDialog').then((m) => ({ default: m.PromptImportDialog })))
  : null;
import { UserGuideView } from './components/UserGuideView';

const WeeklyDeepDiveView = lazy(() =>
  import('./components/WeeklyDeepDiveView').then((m) => ({ default: m.WeeklyDeepDiveView })),
);
const PaperTradingView = lazy(() =>
  import('./components/portfolio/PaperTradingView').then((m) => ({ default: m.PaperTradingView })),
);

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
  const conceptsRef = useRef(conceptsStore);
  conceptsRef.current = conceptsStore;
  const [noteSaveStatus, setNoteSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const [portfolioLedger, setPortfolioLedger] = useState<PortfolioLedger>(() =>
    loadInitialPortfolioLedger(),
  );
  const ledgerRef = useRef(portfolioLedger);
  ledgerRef.current = portfolioLedger;
  const [liveQuotes, setLiveQuotes] = useState<Record<string, QuoteSnapshot>>({});
  const [liveFxRates, setLiveFxRates] = useState<Record<CurrencyCode, number> | null>(null);
  const [refreshingQuotes, setRefreshingQuotes] = useState(false);

  const [activeTab, setActiveTab] = useState<NavTab>('daily');
  const [selectedDailyDate, setSelectedDailyDate] = useState<string>(
    () => {
      const requested = new URLSearchParams(location.search).get('date');
      return dailyBriefs.find((brief) => brief.date === requested)?.date ?? dailyBriefs[0]?.date ?? '';
    },
  );
  const [selectedWeeklyId, setSelectedWeeklyId] = useState<string>(
    () => weeklyReports[0]?.id ?? '',
  );
  const [externalOrderDraft, setExternalOrderDraft] = useState<OrderDraftPreset | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTab, setDialogTab] = useState<'prompt' | 'import'>('prompt');
  const [dialogCompany, setDialogCompany] = useState<WatchlistCompany | null>(null);
  const [toast, setToast] = useState('');
  const toastPopoverRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastPausedRef = useRef(false);
  const notePersistTimerRef = useRef<number | null>(null);
  const pendingConceptsRef = useRef<ConceptsStore | null>(null);
  const cloudBtnRef = useRef<HTMLButtonElement>(null);
  const cloudWidgetRef = useRef<CloudWidgetHandle | null>(null);
  const mainContentRef = useRef<HTMLElement>(null);
  const notesCtrlRef = useRef<NotesController | null>(null);
  const [legacySummary, setLegacySummary] = useState<LegacyLocalDetails>(() =>
    getLegacyLocalSummary(),
  );
  const [cloudUserUid, setCloudUserUid] = useState<string | null>(null);
  const [cloudPortfolioMeta, setCloudPortfolioMeta] = useState<{
    hasPortfolio: boolean;
    txCount: number;
  } | null>(null);
  const [migratingLegacy, setMigratingLegacy] = useState(false);
  const [confirmOverwriteCloud, setConfirmOverwriteCloud] = useState(false);

  const activeNoteDocId = useMemo(() => {
    if (activeTab === 'daily') return selectedDailyDate ? `daily:${selectedDailyDate}` : null;
    if (activeTab === 'weekly') return selectedWeeklyId ? `weekly:${selectedWeeklyId}` : null;
    return activeTab;
  }, [activeTab, selectedDailyDate, selectedWeeklyId]);
  const activeNoteDocIdRef = useRef<string | null>(activeNoteDocId);
  activeNoteDocIdRef.current = activeNoteDocId;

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

  const scheduleToastDismiss = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      if (toastPausedRef.current) return;
      setToast('');
      toastTimerRef.current = null;
    }, 3800);
  }, []);

  const showToast = useCallback(
    (msg: string) => {
      setToast(msg);
      scheduleToastDismiss();
    },
    [scheduleToastDismiss],
  );

  // 使用原生 popover="manual" 将 Toast 提升至 Top Layer（兼容老浏览器降级 fixed）
  useEffect(() => {
    const el = toastPopoverRef.current as (HTMLDivElement & { showPopover?: () => void; hidePopover?: () => void }) | null;
    if (!el || typeof el.showPopover !== 'function') return;
    try {
      if (toast) {
        if (!el.matches(':popover-open')) el.showPopover();
      } else if (el.matches(':popover-open')) {
        el.hidePopover?.();
      }
    } catch {
      // ignore fallback
    }
  }, [toast]);

  const refreshLegacySummary = useCallback(() => {
    setLegacySummary(getLegacyLocalSummary());
    cloudWidgetRef.current?.refresh();
  }, []);

  const handleExportLegacyBackup = useCallback(() => {
    const msg = exportLegacyLocalBackup();
    showToast(msg ?? '未检测到可导出的本机旧数据');
  }, [showToast]);

  const hydrateFromCloud = useCallback(async () => {
    try {
      const remote = await loadAllMacroPulseCloudData();
      setDailyBriefs(remote.dailyBriefs);
      setWeeklyReports(remote.weeklyReports);
      setConceptsStore(remote.concepts);
      conceptsRef.current = remote.concepts;
      setPortfolioLedger(remote.portfolio);
      ledgerRef.current = remote.portfolio;
      setCloudPortfolioMeta({
        hasPortfolio: remote.cloudPresence.hasPortfolio,
        txCount: remote.cloudPresence.portfolioTxCount,
      });
      setSelectedDailyDate((prev) =>
        remote.dailyBriefs.some((b) => b.date === prev) ? prev : remote.dailyBriefs[0]?.date ?? '',
      );
      setSelectedWeeklyId((prev) =>
        remote.weeklyReports.some((r) => r.id === prev) ? prev : remote.weeklyReports[0]?.id ?? '',
      );
      refreshLegacySummary();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '拉取云端数据失败，请检查代理后重试');
    }
  }, [refreshLegacySummary, showToast]);

  const handleBannerMigrate = useCallback(async () => {
    if (!cloudUserUid) {
      cloudWidgetRef.current?.open();
      return;
    }
    if (
      cloudPortfolioMeta?.hasPortfolio &&
      cloudPortfolioMeta.txCount > 0 &&
      legacySummary.hasPortfolio &&
      !confirmOverwriteCloud
    ) {
      setConfirmOverwriteCloud(true);
      return;
    }
    setMigratingLegacy(true);
    try {
      const msg = await migrateLegacyLocalDataToCloud();
      await hydrateFromCloud();
      setConfirmOverwriteCloud(false);
      refreshLegacySummary();
      showToast(msg);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '迁移失败，本机旧数据已保留未删');
    } finally {
      setMigratingLegacy(false);
    }
  }, [
    cloudPortfolioMeta,
    cloudUserUid,
    confirmOverwriteCloud,
    hydrateFromCloud,
    legacySummary.hasPortfolio,
    refreshLegacySummary,
    showToast,
  ]);

  const handleDiscardLegacyCache = useCallback(() => {
    if (
      !window.confirm(
        '确认清理本机旧版浏览器缓存并保留当前云端数据？建议先点「导出旧数据 JSON 备份」留底。',
      )
    ) {
      return;
    }
    clearLegacyLocalCache();
    setConfirmOverwriteCloud(false);
    refreshLegacySummary();
    showToast('已清理本机旧缓存，当前继续使用云端数据');
  }, [refreshLegacySummary, showToast]);

  // 挂载共享 Firebase 云账号组件，登录/登出时自动拉取或重置云端数据
  useEffect(() => {
    const widget = mountCloudAccountWidget({
      buttonEl: cloudBtnRef.current,
      appLabel: 'MacroPulse 金融与商业学习台',
      onRefresh: async () => {
        await hydrateFromCloud();
        await notesCtrlRef.current?.refresh(true);
      },
      getLegacySummary: getLegacyLocalSummary,
      onExportLegacy: handleExportLegacyBackup,
      onMigrateLegacy: async () => {
        const msg = await migrateLegacyLocalDataToCloud();
        await hydrateFromCloud();
        setConfirmOverwriteCloud(false);
        refreshLegacySummary();
        showToast(msg);
        return msg;
      },
    });
    cloudWidgetRef.current = widget;

    let lastUid: string | null = null;
    const unsub = subscribeCloudState((st) => {
      const uid = st.user?.uid ?? null;
      setCloudUserUid(uid);
      if (uid && uid !== lastUid) {
        lastUid = uid;
        void hydrateFromCloud();
      } else if (!uid && lastUid) {
        lastUid = null;
        setCloudPortfolioMeta(null);
        setConfirmOverwriteCloud(false);
        const baseDaily = loadInitialDailyBriefs();
        const baseWeekly = loadInitialWeeklyDeepDives();
        const baseConcepts = loadInitialConcepts();
        const baseLedger = loadInitialPortfolioLedger();
        setDailyBriefs(baseDaily);
        setWeeklyReports(baseWeekly);
        setConceptsStore(baseConcepts);
        conceptsRef.current = baseConcepts;
        setPortfolioLedger(baseLedger);
        ledgerRef.current = baseLedger;
        refreshLegacySummary();
      }
    });

    return () => {
      unsub();
      widget.destroy();
      cloudWidgetRef.current = null;
    };
  }, [handleExportLegacyBackup, hydrateFromCloud, refreshLegacySummary, showToast]);

  // 挂载共享零侵入划线高亮笔记引擎
  useEffect(() => {
    const ctrl = createNotesController({
      appId: 'macro-pulse',
      getDocId: () => activeNoteDocIdRef.current,
      getContainers: () =>
        mainContentRef.current ? [{ id: 'main', el: mainContentRef.current }] : [],
      onRequestCloudSetup: () => cloudWidgetRef.current?.open(),
    });
    notesCtrlRef.current = ctrl;
    return () => {
      ctrl.destroy();
      notesCtrlRef.current = null;
    };
  }, []);

  useEffect(() => {
    void notesCtrlRef.current?.refresh();
  }, [activeNoteDocId]);

  // 页面关闭/切换前冲刷尚未防抖保存的概念备注至云端
  useEffect(() => {
    const flushPendingNote = () => {
      if (pendingConceptsRef.current) {
        const latest = pendingConceptsRef.current;
        pendingConceptsRef.current = null;
        void persistConceptsStore(latest);
      }
    };
    window.addEventListener('pagehide', flushPendingNote);
    return () => {
      window.removeEventListener('pagehide', flushPendingNote);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (notePersistTimerRef.current !== null) {
        window.clearTimeout(notePersistTimerRef.current);
        if (pendingConceptsRef.current) {
          void persistConceptsStore(pendingConceptsRef.current);
        }
      }
    };
  }, []);

  useEffect(() => {
    if (/^#case-[a-zA-Z0-9_.-]{1,100}$/.test(location.hash)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }, []);

  const saveLedgerWithToast = useCallback(
    async (next: PortfolioLedger, successLabel: string) => {
      const { dest, error } = await persistPortfolioLedger(next);
      if (error) {
        showToast(error);
        throw new Error(error);
      }
      setPortfolioLedger(next);
      ledgerRef.current = next;
      showToast(successLabel + (dest === 'disk' ? '（已写入本地文件）' : '（已同步至 Firebase 云端）'));
    },
    [showToast],
  );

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
    const isFund = tx.assetType === 'fund';
    const action = isFund ? (tx.side === 'buy' ? '申购' : '赎回') : tx.side === 'buy' ? '买入' : '卖出';
    const qtyLabel = isFund ? `${tx.shares.toFixed(2)} 份` : `${tx.shares} 股`;
    await saveLedgerWithToast(
      next,
      `已模拟${action} ${tx.name} ${qtyLabel}`,
    );
  }

  async function handleSubmitPendingOrder(order: PendingOrder) {
    const next = appendPendingOrderToLedger(ledgerRef.current, order);
    const isFund = order.assetType === 'fund';
    const action = isFund ? (order.side === 'buy' ? '申购' : '赎回') : order.side === 'buy' ? '买入' : '卖出';
    const qtyLabel = isFund
      ? order.side === 'buy'
        ? `¥${(order.orderAmountCNY ?? order.reservedCashCNY).toFixed(2)}`
        : `${order.shares.toFixed(2)} 份`
      : `${order.shares} 股`;
    await saveLedgerWithToast(
      next,
      `已提交${action}${isFund ? '申请' : '挂单'} ${order.name} ${qtyLabel}（等待${isFund ? '净值确认' : '撮合'}）`,
    );
  }

  async function handleCancelPendingOrder(orderId: string) {
    const target = (ledgerRef.current.pendingOrders ?? []).find((o) => o.id === orderId);
    const next = cancelPendingOrderInLedger(ledgerRef.current, orderId);
    await saveLedgerWithToast(
      next,
      `已撤销 ${target?.name ?? ''} 挂单并释放冻结资金/股数`,
    );
  }

  async function handleUpdateTradeReview(
    txId: string,
    reviewNote: string,
    reviewVerdict: ReviewVerdict,
  ) {
    const next = updateTransactionReviewInLedger(ledgerRef.current, txId, reviewNote, reviewVerdict);
    await saveLedgerWithToast(next, '已保存交易复盘结论');
  }

  async function handleSettleOverseasTax(taxSummary: AnnualOverseasTaxSummary) {
    const currentSummary = computePortfolioSummary(
      ledgerRef.current,
      marketCache,
      liveQuotes,
      liveFxRates,
      snapshotsStore.snapshots,
    );
    if (taxSummary.remainingTaxDueCNY > currentSummary.availableCashCNY + 0.01) {
      showToast(
        `可用现金（¥${currentSummary.availableCashCNY.toFixed(2)}）不足以缴纳税款 ¥${taxSummary.remainingTaxDueCNY.toFixed(2)}，请先释放挂单或入金。`,
      );
      return;
    }
    const next = settleAnnualOverseasTaxInLedger(ledgerRef.current, taxSummary);
    await saveLedgerWithToast(
      next,
      `已完成 ${taxSummary.year} 年度境外个税模拟汇算清缴（扣款 ¥${taxSummary.remainingTaxDueCNY.toFixed(2)}）`,
    );
  }

  async function handleAddDividend(action: CorporateActionEvent) {
    const next = appendDividendToLedger(ledgerRef.current, action);
    await saveLedgerWithToast(
      next,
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
      amountCNY >= 0
        ? `已追加模拟入金 ¥${amountCNY.toLocaleString()}`
        : `已记录出金 ¥${Math.abs(amountCNY).toLocaleString()}`,
    );
  }

  async function handleUndoLastTrade() {
    if (ledgerRef.current.transactions.length === 0) return;
    const removed = ledgerRef.current.transactions[ledgerRef.current.transactions.length - 1];
    const remainingTxs = ledgerRef.current.transactions.slice(0, -1);

    // 若撤销的是买入记录，检查剩余持仓是否仍能支撑待撮合的卖单或更晚的卖出流水
    if (removed.side === 'buy') {
      const hasLaterSell = remainingTxs.some(
        (t) => t.ticker === removed.ticker && t.side === 'sell' && t.tradeDate >= removed.tradeDate,
      );
      const hasPendingSell = (ledgerRef.current.pendingOrders ?? []).some(
        (o) => o.status === 'pending' && o.side === 'sell' && o.ticker === removed.ticker,
      );
      if (hasLaterSell || hasPendingSell) {
        showToast(`该笔买入后仍存在 ${removed.name} 的卖出记录或卖出挂单，请先撤销相关卖单后再撤此买入。`);
        return;
      }
    }

    const updatedPendingOrders = removed.fromPendingOrderId
      ? (ledgerRef.current.pendingOrders ?? []).map((o) =>
          o.id === removed.fromPendingOrderId
            ? { ...o, status: 'cancelled' as const, resolvedReason: '对应成交已被用户手动撤销', filledTransactionId: undefined }
            : o,
        )
      : ledgerRef.current.pendingOrders;

    const next: PortfolioLedger = {
      ...ledgerRef.current,
      updatedAt: new Date().toISOString(),
      transactions: remainingTxs,
      pendingOrders: updatedPendingOrders,
    };
    await saveLedgerWithToast(
      next,
      `已撤销最近一笔 ${removed.name} 交易`,
    );
  }

  async function handleUpdatePortfolioConfig(nextConfig: PortfolioConfig) {
    const next: PortfolioLedger = {
      ...ledgerRef.current,
      updatedAt: new Date().toISOString(),
      config: nextConfig,
    };
    await saveLedgerWithToast(next, '已更新模拟盘参数与配色设置');
  }

  async function handleImportLedgerJson(imported: PortfolioLedger) {
    const next: PortfolioLedger = {
      ...imported,
      updatedAt: new Date().toISOString(),
    };
    await saveLedgerWithToast(next, '已恢复模拟盘账本备份');
  }

  async function handleAddCoachConcept(concept: BriefConceptDraft) {
    if (notePersistTimerRef.current !== null) {
      window.clearTimeout(notePersistTimerRef.current);
      notePersistTimerRef.current = null;
      pendingConceptsRef.current = null;
    }
    const merged = mergeNewConceptsIntoStore(conceptsRef.current, [concept], {
      type: 'portfolio',
      id: concept.id,
      title: '模拟实战 · 防坑教练收录',
    });
    setConceptsStore(merged);
    conceptsRef.current = merged;
    const { error } = await persistConceptsStore(merged);
    showToast(error ?? `已将「${concept.term}」收录进概念词典`);
  }

  async function handleUpdateMastery(
    conceptId: string,
    level: MasteryLevel,
    draft?: BriefConceptDraft,
  ) {
    if (notePersistTimerRef.current !== null) {
      window.clearTimeout(notePersistTimerRef.current);
      notePersistTimerRef.current = null;
      pendingConceptsRef.current = null;
    }
    const today = todayISO();
    const exists = conceptsRef.current.concepts.some((c) => c.id === conceptId);
    let nextConcepts: ConceptEntry[];
    if (exists) {
      nextConcepts = conceptsRef.current.concepts.map((c) =>
        c.id === conceptId ? { ...c, mastery: level } : c,
      );
    } else if (draft) {
      nextConcepts = [
        {
          ...draft,
          mastery: level,
          firstSeenDate: today,
          linkedEvents: [],
          personalNote: '',
        },
        ...conceptsRef.current.concepts,
      ];
    } else {
      return;
    }
    const next: ConceptsStore = {
      updatedAt: today,
      concepts: nextConcepts,
    };
    setConceptsStore(next);
    conceptsRef.current = next;
    const { error } = await persistConceptsStore(next);
    showToast(error ?? `掌握度已保存`);
  }

  async function handleRestoreConcepts(merged: ConceptsStore) {
    setConceptsStore(merged);
    conceptsRef.current = merged;
    const res = await persistConceptsStore(merged);
    if (res.error) {
      showToast(res.error);
      throw new Error(res.error);
    }
    showToast('词典备份已恢复并同步至云端');
  }

  function handleUpdateNote(conceptId: string, note: string) {
    const today = todayISO();
    const next: ConceptsStore = {
      updatedAt: today,
      concepts: conceptsRef.current.concepts.map((c) =>
        c.id === conceptId ? { ...c, personalNote: note } : c,
      ),
    };
    setConceptsStore(next);
    conceptsRef.current = next;
    pendingConceptsRef.current = next;
    setNoteSaveStatus('saving');
    if (notePersistTimerRef.current !== null) {
      window.clearTimeout(notePersistTimerRef.current);
    }
    notePersistTimerRef.current = window.setTimeout(async () => {
      const latest = pendingConceptsRef.current;
      notePersistTimerRef.current = null;
      pendingConceptsRef.current = null;
      if (latest) {
        const res = await persistConceptsStore(latest);
        setNoteSaveStatus(res.error ? 'error' : 'saved');
        if (res.error) showToast(res.error);
      }
    }, 1000);
  }

  async function handleImportDaily(brief: DailyBrief) {
    if (notePersistTimerRef.current !== null) {
      window.clearTimeout(notePersistTimerRef.current);
      notePersistTimerRef.current = null;
      pendingConceptsRef.current = null;
    }
    const nextBriefs = [brief, ...dailyBriefs.filter((b) => b.date !== brief.date)].sort((a, b) =>
      b.date.localeCompare(a.date),
    );
    setDailyBriefs(nextBriefs);
    setSelectedDailyDate(brief.date);
    setActiveTab('daily');

    const res = await persistDailyBrief(brief);
    if (brief.newConcepts?.length) {
      const merged = mergeNewConceptsIntoStore(conceptsRef.current, brief.newConcepts, {
        type: 'daily',
        id: brief.date,
        title: brief.title,
      });
      setConceptsStore(merged);
      conceptsRef.current = merged;
      await persistConceptsStore(merged);
    }
    showToast(
      res.error ??
        (res.dest === 'disk' ? `已写入 data/daily/${brief.date}.json` : '已导入并同步至 Firebase 云端'),
    );
  }

  async function handleImportWeekly(report: WeeklyDeepDive) {
    if (notePersistTimerRef.current !== null) {
      window.clearTimeout(notePersistTimerRef.current);
      notePersistTimerRef.current = null;
      pendingConceptsRef.current = null;
    }
    const id = report.id || `${report.week}-${report.ticker}`;
    const normalized = { ...report, id };
    const nextReports = [normalized, ...weeklyReports.filter((r) => r.id !== id)].sort((a, b) =>
      b.publishedDate.localeCompare(a.publishedDate),
    );
    setWeeklyReports(nextReports);
    setSelectedWeeklyId(id);
    setActiveTab('weekly');

    const res = await persistWeeklyDeepDive(normalized);
    if (normalized.financialLesson) {
      const merged = mergeNewConceptsIntoStore(conceptsRef.current, [normalized.financialLesson], {
        type: 'weekly',
        id,
        title: `${normalized.company} ${normalized.period}`,
      });
      setConceptsStore(merged);
      conceptsRef.current = merged;
      await persistConceptsStore(merged);
    }
    showToast(
      res.error ??
        (res.dest === 'disk' ? `已写入 data/weekly/${id}.json` : '已导入并同步至 Firebase 云端'),
    );
  }

  function handleJumpToEvent(type: 'daily' | 'weekly' | 'portfolio', id: string) {
    if (type === 'portfolio') {
      handleSwitchTab('portfolio');
      return;
    }
    if (type === 'daily') {
      if (!dailyBriefs.some((b) => b.date === id)) {
        showToast(`未找到 ${id} 的本地日报（可能由其他设备导入），已展示最新一期。`);
      } else {
        setSelectedDailyDate(id);
      }
      handleSwitchTab('daily');
    } else {
      if (!weeklyReports.some((r) => r.id === id)) {
        showToast(`未找到 ${id} 的本地财报专题，已展示最新一期。`);
      } else {
        setSelectedWeeklyId(id);
      }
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
                  {import.meta.env.MODE === 'manage' ? '管理模式' : '云端同步'}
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
                    className={`hidden rounded-full px-1.5 py-0.5 font-mono text-[11px] xl:inline ${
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
            {import.meta.env.VITE_ATLAS === '1' && (
              <a href="../" className="subtle-surface rounded-xl px-2 py-2 text-xs font-semibold text-blue-700">知识地图</a>
            )}
            <button
              ref={cloudBtnRef}
              type="button"
              title="Firebase 云端同步与多端互通"
              className="atlas-cloud-btn"
            >
              ☁ 登录同步
            </button>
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

            {import.meta.env.DEV && (<button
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
            </button>)}
          </div>
        </div>
      </header>

      <main ref={mainContentRef} className="mx-auto max-w-4xl px-4 pt-6 sm:px-8 md:pt-8">
        {legacySummary.hasData && (
          <section
            aria-label="本机旧数据云端迁移提示"
            className="mb-5 rounded-2xl border border-amber-300 bg-amber-50/95 px-4 py-3.5 text-amber-950 shadow-xs"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5 text-sm font-bold text-amber-950">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>
                    {cloudUserUid
                      ? '检测到本机旧数据尚未迁移到 Firebase 云端'
                      : '检测到本机旧数据（未丢失，已为你临时展示）'}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-amber-900/90">
                  本机浏览器缓存包含：<strong>{legacySummary.itemsSummary}</strong>。
                  {!cloudUserUid
                    ? ' 新版已切换为 Firebase 云同步，登录 Google 后即可一键上传，换设备也能自动互通。'
                    : cloudPortfolioMeta?.hasPortfolio
                      ? ` 你的云端模拟盘当前已有 ${cloudPortfolioMeta.txCount} 笔成交，本机旧缓存有 ${legacySummary.portfolioTxCount} 笔成交；建议先导出备份再决定覆盖上传或清理旧缓存。`
                      : ' 云端当前尚未保存账本，点击右侧按钮即可一键上传至你的云端账号并清理本机缓存。'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={migratingLegacy}
                  onClick={() => void handleBannerMigrate()}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold shadow-xs transition disabled:opacity-50 ${
                    confirmOverwriteCloud
                      ? 'bg-rose-600 text-white hover:bg-rose-700'
                      : 'bg-amber-600 text-white hover:bg-amber-700'
                  }`}
                >
                  <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                  {migratingLegacy
                    ? '迁移上传中…'
                    : !cloudUserUid
                      ? '登录并迁移至云端'
                      : confirmOverwriteCloud
                        ? '确认用本机旧数据覆盖云端'
                        : '一键上传至云端'}
                </button>
                {confirmOverwriteCloud && (
                  <button
                    type="button"
                    onClick={() => setConfirmOverwriteCloud(false)}
                    className="rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100/60"
                  >
                    取消
                  </button>
                )}
                {(legacySummary.hasPortfolio || legacySummary.hasConcepts) && (
                  <button
                    type="button"
                    onClick={handleExportLegacyBackup}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100/60"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    导出 JSON 备份
                  </button>
                )}
                {cloudUserUid && cloudPortfolioMeta?.hasPortfolio && (
                  <button
                    type="button"
                    onClick={handleDiscardLegacyCache}
                    className="rounded-xl px-2.5 py-2 text-xs font-medium text-amber-800 underline decoration-amber-400 underline-offset-2 hover:text-amber-950"
                  >
                    保留云端并清理旧缓存
                  </button>
                )}
              </div>
            </div>
          </section>
        )}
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
          <Suspense
            fallback={
              <div className="card-surface flex items-center justify-center gap-2 rounded-2xl p-12 text-sm text-slate-500">
                <Loader2 className="size-4 animate-spin text-blue-600" />
                正在加载财报视图与图表模块…
              </div>
            }
          >
            <WeeklyDeepDiveView
              reports={weeklyReports}
              selectedId={selectedWeeklyId}
              onSelectId={setSelectedWeeklyId}
              conceptsMap={conceptsMap}
              onUpdateMastery={handleUpdateMastery}
              colorScheme={colorScheme}
              onOpenImport={() => {
                setDialogCompany(null);
                setDialogTab('prompt');
                setDialogOpen(true);
              }}
              onPracticeTrade={handlePracticeTradeFromModule}
            />
          </Suspense>
        )}

        {activeTab === 'portfolio' && (
          <Suspense
            fallback={
              <div className="card-surface flex items-center justify-center gap-2 rounded-2xl p-12 text-sm text-slate-500">
                <Loader2 className="size-4 animate-spin text-blue-600" />
                正在加载模拟实战工作台…
              </div>
            }
          >
            <PaperTradingView
              ledger={portfolioLedger}
              marketCache={marketCache}
              snapshots={snapshotsStore.snapshots}
              liveQuotes={liveQuotes}
              liveFxRates={liveFxRates}
              refreshingQuotes={refreshingQuotes}
              watchlist={watchlist}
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
              onImportLedgerJson={handleImportLedgerJson}
              onAddConcept={handleAddCoachConcept}
              onJumpToEvent={handleJumpToEvent}
            />
          </Suspense>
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
            noteSaveStatus={noteSaveStatus}
            onUpdateMastery={handleUpdateMastery}
            onUpdateNote={handleUpdateNote}
            onRestoreConcepts={handleRestoreConcepts}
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

      <div
        ref={toastPopoverRef}
        {...({ popover: 'manual' } as Record<string, string>)}
        role="region"
        aria-label="系统操作提示"
        className="toast-popover"
        onMouseEnter={() => {
          toastPausedRef.current = true;
          if (toastTimerRef.current !== null) {
            window.clearTimeout(toastTimerRef.current);
            toastTimerRef.current = null;
          }
        }}
        onMouseLeave={() => {
          toastPausedRef.current = false;
          if (toast) scheduleToastDismiss();
        }}
        onFocus={() => {
          toastPausedRef.current = true;
          if (toastTimerRef.current !== null) {
            window.clearTimeout(toastTimerRef.current);
            toastTimerRef.current = null;
          }
        }}
        onBlur={() => {
          toastPausedRef.current = false;
          if (toast) scheduleToastDismiss();
        }}
      >
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 rounded-xl border border-blue-500/30 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg shadow-blue-900/20"
          >
            <span className="min-w-0 flex-1">{toast}</span>
            <button
              type="button"
              aria-label="关闭提示"
              onClick={() => {
                toastPausedRef.current = false;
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
      </div>

      {PromptImportDialog && dialogOpen && <Suspense fallback={null}><PromptImportDialog
        open={dialogOpen}
        initialTab={dialogTab}
        initialCompany={dialogCompany}
        watchlist={watchlist}
        conceptsStore={conceptsStore}
        onClose={() => setDialogOpen(false)}
        onImportDaily={handleImportDaily}
        onImportWeekly={handleImportWeekly}
      /></Suspense>}
    </div>
  );
}
