import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import type { ConceptsStore, MasteryLevel } from '../types/schema';
import { downloadJsonFile } from '../lib/storage';

type Props = {
  store: ConceptsStore;
  onUpdateMastery: (conceptId: string, level: MasteryLevel) => void;
  onUpdateNote: (conceptId: string, note: string) => void;
  onJumpToEvent: (type: 'daily' | 'weekly', id: string) => void;
};

const MASTERY_META: Record<MasteryLevel, { label: string; activeClass: string }> = {
  0: { label: '0 陌生', activeClass: 'bg-slate-700 text-white' },
  1: { label: '1 了解', activeClass: 'bg-blue-500 text-white' },
  2: { label: '2 已掌握', activeClass: 'bg-sky-600 text-white' },
  3: { label: '3 融会贯通', activeClass: 'bg-blue-800 text-white' },
};

export function ConceptDictionary({ store, onUpdateMastery, onUpdateNote, onJumpToEvent }: Props) {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'learning' | 'mastered'>('all');

  const masteredCount = store.concepts.filter((c) => c.mastery >= 2).length;

  const filtered = useMemo(() => {
    return store.concepts.filter((c) => {
      if (filterMode === 'learning' && c.mastery >= 2) return false;
      if (filterMode === 'mastered' && c.mastery < 2) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        c.term.toLowerCase().includes(q) ||
        c.oneLiner.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.personalNote || '').toLowerCase().includes(q)
      );
    });
  }, [store.concepts, query, filterMode]);

  return (
    <div className="space-y-5">
      {/* Stats + Controls */}
      <div className="tech-hero flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900">个人政经商概念词典</h2>
          <p className="text-muted mt-1 text-xs">
            累计沉淀 <strong className="text-slate-900">{store.concepts.length}</strong> 条概念，其中{' '}
            <strong className="text-blue-600">{masteredCount}</strong>{' '}
            条已掌握（后续生成每日/每周 Prompt 时将自动排除，不再重复科普）。
          </p>
        </div>
        <button
          type="button"
          onClick={() => downloadJsonFile('concepts.json', store)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:border-blue-400"
        >
          <Download className="h-3.5 w-3.5" />
          导出 concepts.json
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="card-surface flex min-w-[220px] flex-1 items-center gap-2 rounded-xl px-3 py-2">
          <Search className="h-4 w-4 text-blue-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索概念名、分类或你的笔记..."
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
        </div>
        <div className="flex gap-1.5">
          {[
            { id: 'all' as const, label: `全部 (${store.concepts.length})` },
            { id: 'learning' as const, label: `待巩固 (${store.concepts.length - masteredCount})` },
            { id: 'mastered' as const, label: `已掌握 (${masteredCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                filterMode === tab.id
                  ? 'tech-btn-primary'
                  : 'card-surface text-slate-700 hover:border-blue-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((c) => (
          <article key={c.id} className="card-surface flex flex-col rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                {c.category}
              </span>
              <span className="font-mono text-[11px] text-slate-400">首次：{c.firstSeenDate}</span>
            </div>
            <h3 className="mt-2 text-base font-bold text-slate-900">{c.term}</h3>
            <p className="mt-1.5 text-sm font-medium text-slate-800">{c.oneLiner}</p>
            <p className="text-muted mt-2 text-xs leading-relaxed">{c.explanation}</p>
            {c.analogy && (
              <p className="subtle-surface mt-2.5 rounded-xl px-3 py-2 text-xs text-slate-700">
                <span className="font-semibold text-blue-700">类比：</span>
                {c.analogy}
              </p>
            )}

            {c.linkedEvents.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.linkedEvents.map((ev) => (
                  <button
                    key={`${ev.type}-${ev.id}`}
                    type="button"
                    onClick={() => onJumpToEvent(ev.type, ev.id)}
                    className="rounded-md border border-blue-200 bg-blue-50/70 px-2 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100"
                  >
                    {ev.type === 'daily' ? '简报' : '财报'} {ev.id} · {ev.title.slice(0, 16)}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-3">
              <input
                type="text"
                value={c.personalNote ?? ''}
                onChange={(e) => onUpdateNote(c.id, e.target.value)}
                placeholder="写一句你自己的理解备注（自动保存）..."
                className="subtle-surface w-full rounded-lg px-2.5 py-1.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {([0, 1, 2, 3] as MasteryLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onUpdateMastery(c.id, lvl)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    c.mastery === lvl
                      ? MASTERY_META[lvl].activeClass
                      : 'subtle-surface text-slate-700 hover:border-blue-400'
                  }`}
                >
                  {MASTERY_META[lvl].label}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
