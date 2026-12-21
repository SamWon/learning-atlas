import { useMemo, useState } from 'react';
import { BarChart3, BookMarked, Building2, HelpCircle, Sparkles, TrendingUp } from 'lucide-react';
import type {
  ConceptEntry,
  ConceptsStore,
  DailyBrief,
  MasteryLevel,
  WatchlistCompany,
  WeeklyDeepDive,
} from './types/schema';
import {
  loadInitialConcepts,
  loadInitialDailyBriefs,
  loadInitialWeeklyDeepDives,
  loadWatchlist,
  mergeNewConceptsIntoStore,
  persistConceptsStore,
  persistDailyBrief,
  persistWeeklyDeepDive,
} from './lib/storage';
import { DailyBriefView } from './components/DailyBriefView';
import { WeeklyDeepDiveView } from './components/WeeklyDeepDiveView';
import { WatchlistView } from './components/WatchlistView';
import { ConceptDictionary } from './components/ConceptDictionary';
import { PromptImportDialog } from './components/PromptImportDialog';
import { UserGuideView } from './components/UserGuideView';

type NavTab = 'daily' | 'weekly' | 'watchlist' | 'concepts' | 'guide';

export default function App() {
  const watchlist = useMemo(() => loadWatchlist(), []);
  const [dailyBriefs, setDailyBriefs] = useState<DailyBrief[]>(() => loadInitialDailyBriefs());
  const [weeklyReports, setWeeklyReports] = useState<WeeklyDeepDive[]>(() =>
    loadInitialWeeklyDeepDives(),
  );
  const [conceptsStore, setConceptsStore] = useState<ConceptsStore>(() => loadInitialConcepts());

  const [activeTab, setActiveTab] = useState<NavTab>('daily');
  const [selectedDailyDate, setSelectedDailyDate] = useState<string>(
    () => dailyBriefs[0]?.date ?? '',
  );
  const [selectedWeeklyId, setSelectedWeeklyId] = useState<string>(
    () => weeklyReports[0]?.id ?? '',
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTab, setDialogTab] = useState<'prompt' | 'import'>('prompt');
  const [dialogCompany, setDialogCompany] = useState<WatchlistCompany | null>(null);
  const [toast, setToast] = useState('');

  const conceptsMap = useMemo(() => {
    const map = new Map<string, ConceptEntry>();
    for (const c of conceptsStore.concepts) map.set(c.id, c);
    return map;
  }, [conceptsStore]);

  const masteredCount = useMemo(
    () => conceptsStore.concepts.filter((c) => c.mastery >= 2).length,
    [conceptsStore],
  );

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  }

  function handleSwitchTab(tab: NavTab) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }

  async function handleUpdateMastery(conceptId: string, level: MasteryLevel) {
    const next: ConceptsStore = {
      updatedAt: new Date().toISOString().slice(0, 10),
      concepts: conceptsStore.concepts.map((c) =>
        c.id === conceptId ? { ...c, mastery: level } : c,
      ),
    };
    setConceptsStore(next);
    const dest = await persistConceptsStore(next);
    showToast(dest === 'disk' ? '掌握度已同步写回 data/concepts.json' : '掌握度已保存到浏览器本地');
  }

  async function handleUpdateNote(conceptId: string, note: string) {
    const next: ConceptsStore = {
      updatedAt: new Date().toISOString().slice(0, 10),
      concepts: conceptsStore.concepts.map((c) =>
        c.id === conceptId ? { ...c, personalNote: note } : c,
      ),
    };
    setConceptsStore(next);
    await persistConceptsStore(next);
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

  const navItems: Array<{
    id: NavTab;
    label: string;
    mobileLabel: string;
    Icon: typeof TrendingUp;
    badge?: number;
  }> = [
    { id: 'daily', label: '每日 5 大异动', mobileLabel: '异动', Icon: TrendingUp, badge: dailyBriefs.length },
    { id: 'weekly', label: '小白看财报', mobileLabel: '财报', Icon: BarChart3, badge: weeklyReports.length },
    { id: 'watchlist', label: '龙头观察池', mobileLabel: '观察池', Icon: Building2, badge: watchlist.companies.length },
    { id: 'concepts', label: '概念词典', mobileLabel: '词典', Icon: BookMarked, badge: conceptsStore.concepts.length },
    { id: 'guide', label: '使用手册', mobileLabel: '手册', Icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen pb-24 lg:pb-14">
      {/* Top Tech Accent Line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400" />

      {/* Top Bar: 移动端/小平板非固定超薄单行（零遮挡阅读），桌面端 (>=1024px) 粘性单行顶栏 */}
      <header className="border-b border-[var(--border-subtle)] bg-white/94 backdrop-blur-md lg:sticky lg:top-0 lg:z-20">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:py-3">
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 font-mono text-sm font-bold text-white shadow-sm shadow-blue-500/30">
              M
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="whitespace-nowrap text-[15px] font-bold tracking-tight text-slate-900">MacroPulse</span>
                <span className="hidden rounded-full border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-blue-600 xl:inline-flex">
                  {import.meta.env.DEV ? 'LOCAL' : 'CLOUD'}
                </span>
              </div>
              <div className="text-muted hidden whitespace-nowrap text-xs xl:block">股市异动 × 世界经济规律 × 小白财报台</div>
            </div>
          </div>

          {/* 桌面端内联导航 */}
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
                    className={`rounded-full px-1.5 py-0.2 font-mono text-[11px] ${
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

          {/* 精简工作台入口 */}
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
            <span className="xl:hidden">Prompt / 导入</span>
            <span className="hidden xl:inline">Prompt / 导入 JSON</span>
          </button>
        </div>
      </header>

      {/* Main Content：使用舒适阅读宽度 max-w-4xl 与充足留白 */}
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
          />
        )}

        {activeTab === 'weekly' && (
          <WeeklyDeepDiveView
            reports={weeklyReports}
            selectedId={selectedWeeklyId}
            onSelectId={setSelectedWeeklyId}
            conceptsMap={conceptsMap}
            onUpdateMastery={handleUpdateMastery}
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

      {/* Mobile Bottom Tab Bar（App 风格固定底栏，顶部 0 遮挡） */}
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

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-20 z-40 rounded-xl border border-blue-500/30 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg shadow-blue-900/20 lg:right-5 lg:bottom-5"
        >
          {toast}
        </div>
      )}

      {/* Native Modal Dialog */}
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
