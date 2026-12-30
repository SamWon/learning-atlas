import { useMemo, useState } from 'react';
import { Download, Search, X } from 'lucide-react';
import type { ConceptsStore, MasteryLevel } from '../types/schema';
import { downloadJsonFile } from '../lib/storage';

type Props = {
  store: ConceptsStore;
  noteSaveStatus?: 'idle' | 'saving' | 'saved' | 'error';
  onUpdateMastery: (conceptId: string, level: MasteryLevel) => void;
  onUpdateNote: (conceptId: string, note: string) => void;
  onRestoreConcepts: (merged: ConceptsStore) => Promise<void>;
  onJumpToEvent: (type: 'daily' | 'weekly' | 'portfolio', id: string) => void;
};

const MASTERY_META: Record<MasteryLevel, { label: string; activeClass: string }> = {
  0: { label: '0 陌生', activeClass: 'bg-slate-700 text-white' },
  1: { label: '1 了解', activeClass: 'bg-blue-500 text-white' },
  2: { label: '2 已掌握', activeClass: 'bg-sky-600 text-white' },
  3: { label: '3 融会贯通', activeClass: 'bg-blue-800 text-white' },
};

export function ConceptDictionary({ store, noteSaveStatus = 'idle', onUpdateMastery, onUpdateNote, onRestoreConcepts, onJumpToEvent }: Props) {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'learning' | 'mastered'>('all');
  const [notice, setNotice] = useState('');

  async function restore(file: File) {
    try {
      if (file.size > 5_000_000) throw Error();
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed?.concepts)) throw Error();
      const concepts = parsed.concepts.map((item: ConceptsStore['concepts'][number]) => {
        if (!item || !['id','term','category','oneLiner','explanation','firstSeenDate','personalNote']
          .every((key) => typeof item[key as keyof typeof item] === 'string') ||
          ![0,1,2,3].includes(item.mastery) || !Array.isArray(item.linkedEvents) ||
          (item.analogy != null && typeof item.analogy !== 'string') ||
          !item.linkedEvents.every(e => e && ['daily','weekly','portfolio'].includes(e.type)
            && typeof e.id === 'string' && typeof e.title === 'string')) throw Error();
        return item;
      });
      if (!concepts.length || !confirm('用备份中的笔记和掌握度覆盖同名词条并同步至云端？其他词条会保留。')) return;
      const merged = new Map(store.concepts.map(c => [c.id, c]));
      for (const c of concepts) merged.set(c.id, c);
      await onRestoreConcepts({ ...store, concepts: [...merged.values()] });
      setNotice('');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : '恢复失败，请检查词典备份格式或云端登录状态。');
    }
  }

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
        c.explanation.toLowerCase().includes(q) ||
        (c.analogy || '').toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.personalNote || '').toLowerCase().includes(q)
      );
    });
  }, [store.concepts, query, filterMode]);

  return (
    <div className="space-y-7">
      {/* Stats + Controls */}
      <div className="tech-hero flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 sm:p-7">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">个人政经商概念词典</h1>
          <p className="text-muted mt-2 text-sm leading-7 sm:text-[15px]">
            累计沉淀 <strong className="text-slate-900">{store.concepts.length}</strong> 条概念，其中{' '}
            <strong className="text-blue-600">{masteredCount}</strong>{' '}
            条已掌握。笔记和掌握度同步保存在你的 Firebase 云端，换设备自动互通。
          </p>
        </div>
        <button
          type="button"
          onClick={() => downloadJsonFile('concepts.json', store)}
          className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 hover:border-blue-400"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          导出 concepts.json
        </button>
        <label className="cursor-pointer rounded-xl bg-white p-3 text-sm font-semibold text-blue-700 focus-within:ring">
          恢复词典备份
          <input type="file" accept=".json" className="sr-only" onChange={e => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void restore(file);
          }} />
        </label>
        {notice && <span role="alert">{notice}</span>}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <search className="card-surface flex min-w-[240px] flex-1 items-center gap-2.5 rounded-xl px-4 py-2.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
          <Search className="h-4.5 w-4.5 shrink-0 text-blue-500" aria-hidden="true" />
          <input
            type="search"
            aria-label="搜索概念词典"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索概念名、分类或你的笔记..."
            className="w-full bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="清空概念搜索词"
              onClick={() => setQuery('')}
              className="grid size-6 shrink-0 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </search>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all' as const, label: `全部 (${store.concepts.length})` },
            { id: 'learning' as const, label: `待巩固 (${store.concepts.length - masteredCount})` },
            { id: 'mastered' as const, label: `已掌握 (${masteredCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={filterMode === tab.id}
              onClick={() => setFilterMode(tab.id)}
              className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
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

      {/* Cards（单栏舒展阅读，零拥挤感） */}
      {filtered.length === 0 ? (
        <div className="card-surface rounded-2xl p-10 text-center">
          <p className="text-sm font-medium text-slate-600">
            {store.concepts.length === 0
              ? '还没有沉淀任何概念条目，导入日报/财报或在模拟盘防坑教练中点击「收录进词典」即可积累。'
              : '当前筛选条件下没有匹配的概念条目。'}
          </p>
          {store.concepts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilterMode('all');
              }}
              className="mt-3 rounded-xl bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              重置筛选条件
            </button>
          )}
        </div>
      ) : (
      <div className="grid gap-5 xl:grid-cols-2">
        {filtered.map((c) => (
          <article key={c.id} className="card-surface flex flex-col rounded-2xl p-5 sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                {c.category}
              </span>
              <span className="font-mono text-xs text-slate-500">首次：{c.firstSeenDate}</span>
            </div>
            <h2 className="mt-3 text-lg font-bold text-slate-900 sm:text-xl">{c.term}</h2>
            <p className="mt-2 text-[15px] font-semibold leading-7 text-slate-800 sm:text-base">
              {c.oneLiner}
            </p>
            <p className="text-muted mt-2.5 text-[15px] leading-7 sm:text-base sm:leading-relaxed">
              {c.explanation}
            </p>
            {c.analogy && (
              <p className="subtle-surface mt-4 rounded-xl px-4 py-3 text-sm leading-7 text-slate-700 sm:text-[15px]">
                <span className="font-semibold text-blue-700">类比：</span>
                {c.analogy}
              </p>
            )}

            {c.linkedEvents.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {c.linkedEvents.map((ev) => {
                  const titleText = ev.title || '';
                  const shortTitle = titleText.length > 18 ? `${titleText.slice(0, 18)}…` : titleText;
                  const tag = ev.type === 'daily' ? '异动' : ev.type === 'weekly' ? '财报' : '模拟实战';
                  return (
                    <button
                      key={`${ev.type}-${ev.id}`}
                      type="button"
                      title={titleText}
                      onClick={() => onJumpToEvent(ev.type, ev.id)}
                      className="rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100"
                    >
                      {tag} {ev.type === 'portfolio' ? '' : `${ev.id} · `}{shortTitle}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-4">
              <input
                type="text"
                aria-label={`${c.term} 个人理解备注`}
                value={c.personalNote ?? ''}
                onChange={(e) => onUpdateNote(c.id, e.target.value)}
                placeholder="写一句你自己的理解备注（停顿后自动保存）..."
                className="subtle-surface w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500"
              />
              {noteSaveStatus !== 'idle' && (
                <p role="status" className="mt-1 text-right text-[11px] text-slate-400">
                  {noteSaveStatus === 'saving'
                    ? '备注保存中…'
                    : noteSaveStatus === 'saved'
                      ? '备注已自动保存'
                      : '保存失败，请先导出备份'}
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {([0, 1, 2, 3] as MasteryLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  aria-pressed={c.mastery === lvl}
                  onClick={() => onUpdateMastery(c.id, lvl)}
                  className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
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
      )}
    </div>
  );
}
