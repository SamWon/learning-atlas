import { useMemo, useState } from 'react';
import { BarChart3, BookMarked, Building2, HelpCircle, Newspaper, Sparkles } from 'lucide-react';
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
      setActiveTab('daily');
    } else {
      setSelectedWeeklyId(id);
      setActiveTab('weekly');
    }
  }

  const navItems: Array<{ id: NavTab; label: string; Icon: typeof Newspaper; badge?: number }> = [
    { id: 'daily', label: '每日 5 分钟', Icon: Newspaper, badge: dailyBriefs.length },
    { id: 'weekly', label: '周末财报', Icon: BarChart3, badge: weeklyReports.length },
    { id: 'watchlist', label: '龙头观察池', Icon: Building2, badge: watchlist.companies.length },
    { id: 'concepts', label: '概念词典', Icon: BookMarked, badge: conceptsStore.concepts.length },
    { id: 'guide', label: '使用手册', Icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen pb-14">
      {/* Top Tech Accent Line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400" />

      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-white/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 font-mono text-sm font-bold text-white shadow-sm shadow-blue-500/30">
              M
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-slate-900">MacroPulse</span>
                <span className="rounded-full border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-blue-600">
                  {import.meta.env.DEV ? 'LOCAL SYNC' : 'CLOUD'}
                </span>
              </div>
              <div className="text-muted text-[11px]">政经与商业知识蒸馏台</div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1">
            {navItems.map(({ id, label, Icon, badge }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === id
                    ? 'tech-btn-primary'
                    : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
                {typeof badge === 'number' && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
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

          <button
            type="button"
            onClick={() => {
              setDialogCompany(null);
              setDialogTab('prompt');
              setDialogOpen(true);
            }}
            className="tech-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Prompt / 导入 JSON
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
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
            onNavigate={setActiveTab}
            onOpenWorkbench={(tab) => {
              setDialogCompany(null);
              setDialogTab(tab);
              setDialogOpen(true);
            }}
          />
        )}
      </main>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-30 rounded-xl border border-blue-500/30 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg shadow-blue-900/20"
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
