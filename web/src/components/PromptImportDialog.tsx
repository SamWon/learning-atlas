import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileUp, Upload, X } from 'lucide-react';
import type { ConceptsStore, DailyBrief, WatchlistCompany, WatchlistConfig, WeeklyDeepDive } from '../types/schema';
import { buildDailyPrompt, buildWeeklyEarningsPrompt } from '../lib/promptBuilder';

type Props = {
  open: boolean;
  initialTab: 'prompt' | 'import';
  initialCompany?: WatchlistCompany | null;
  watchlist: WatchlistConfig;
  conceptsStore: ConceptsStore;
  onClose: () => void;
  onImportDaily: (brief: DailyBrief) => Promise<void>;
  onImportWeekly: (report: WeeklyDeepDive) => Promise<void>;
};

import { todayISO } from '../lib/portfolioEngine';

function parseJsonFlexible(raw: string): unknown {
  const trimmed = raw.trim();
  if (!trimmed) throw new Error('内容为空');
  if (trimmed.startsWith('{')) {
    try {
      return JSON.parse(trimmed);
    } catch {
      // fall through
    }
  }
  const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/gi;
  let m: RegExpExecArray | null;
  while ((m = fenceRegex.exec(trimmed)) !== null) {
    const candidate = m[1].trim();
    if (candidate.startsWith('{')) {
      try {
        return JSON.parse(candidate);
      } catch {
        continue;
      }
    }
  }
  const first = trimmed.indexOf('{');
  const last = trimmed.lastIndexOf('}');
  if (first !== -1 && last > first) {
    return JSON.parse(trimmed.slice(first, last + 1));
  }
  return JSON.parse(trimmed);
}

export function PromptImportDialog({
  open,
  initialTab,
  initialCompany,
  watchlist,
  conceptsStore,
  onClose,
  onImportDaily,
  onImportWeekly,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [tab, setTab] = useState<'prompt' | 'import'>(initialTab);
  const [promptKind, setPromptKind] = useState<'daily' | 'weekly'>(initialCompany ? 'weekly' : 'daily');
  const [selectedTicker, setSelectedTicker] = useState<string>(
    initialCompany?.ticker ?? watchlist.companies[0]?.ticker ?? 'NVDA',
  );
  const [customTopic, setCustomTopic] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  const [jsonText, setJsonText] = useState('');
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setTab(initialTab);
    if (initialCompany) {
      setPromptKind('weekly');
      setSelectedTicker(initialCompany.ticker);
    } else {
      setPromptKind('daily');
    }
    if (open) {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setError('');
      setStatusMsg('');
      setCopyError('');
      setCopied(false);
      setImporting(false);
    }
  }, [initialTab, initialCompany, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss for browsers without native `closedby` support
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const generatedPrompt = useMemo(() => {
    if (promptKind === 'daily') {
      return buildDailyPrompt(watchlist, conceptsStore, customTopic);
    }
    const comp =
      watchlist.companies.find((c) => c.ticker === selectedTicker) ?? watchlist.companies[0];
    return buildWeeklyEarningsPrompt(comp, conceptsStore);
  }, [promptKind, watchlist, conceptsStore, customTopic, selectedTicker]);

  async function handleCopy() {
    setCopyError('');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(generatedPrompt);
      } else {
        const ta = document.createElement('textarea');
        ta.value = generatedPrompt;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (!ok) throw new Error('copy failed');
      }
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      setCopyError('无法自动写入剪贴板，请直接全选上方文本框手动复制。');
    }
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setStatusMsg('');
    try {
      const text = await file.text();
      setJsonText(text);
    } catch {
      setError('读取文件失败，请尝试复制文件内容粘贴。');
    }
  }

  async function handleImport() {
    if (importing) return;
    setError('');
    setStatusMsg('');

    let parsedObj: Record<string, unknown>;
    try {
      const rawParsed = parseJsonFlexible(jsonText);
      if (!rawParsed || typeof rawParsed !== 'object' || Array.isArray(rawParsed)) {
        setError('JSON 根节点必须是对象（{ ... }）。');
        return;
      }
      parsedObj = rawParsed as Record<string, unknown>;
    } catch (e) {
      setError(`JSON 解析失败：${e instanceof Error ? e.message : String(e)}`);
      return;
    }

    const isDaily =
      typeof parsedObj.date === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(parsedObj.date) &&
      ((Array.isArray(parsedObj.sectorCases) && parsedObj.sectorCases.length > 0) ||
        (Array.isArray(parsedObj.facts) && Boolean(parsedObj.perspectives)));
    const isWeekly =
      typeof parsedObj.ticker === 'string' &&
      typeof parsedObj.executiveSummary === 'string' &&
      Array.isArray(parsedObj.keyMetrics) &&
      parsedObj.keyMetrics.length > 0;

    if (!isDaily && !isWeekly) {
      setError(
        '无法识别为有效的每日简报（需含 YYYY-MM-DD 格式 date + title + sectorCases）或每周财报（需含 ticker + executiveSummary + 非空 keyMetrics 数组）。',
      );
      return;
    }

    setImporting(true);
    try {
      if (isDaily) {
        if (typeof parsedObj.title !== 'string' || !parsedObj.title.trim()) {
          setError('每日简报缺少必填字符串字段 title。');
          return;
        }
        const normalizedDaily: DailyBrief = {
          ...(parsedObj as unknown as DailyBrief),
          id: String(parsedObj.id || parsedObj.date),
          newConcepts: Array.isArray(parsedObj.newConcepts) ? (parsedObj.newConcepts as DailyBrief['newConcepts']) : [],
          sectorCases: Array.isArray(parsedObj.sectorCases)
            ? (parsedObj.sectorCases as NonNullable<DailyBrief['sectorCases']>).map((sc, idx) => ({
                ...sc,
                id: sc?.id || `case-${idx + 1}`,
                movers: Array.isArray(sc?.movers) ? sc.movers : [],
                triggerNews: Array.isArray(sc?.triggerNews) ? sc.triggerNews : [],
                causalChain: Array.isArray(sc?.causalChain) ? sc.causalChain : [],
              }))
            : undefined,
        };
        await onImportDaily(normalizedDaily);
        setStatusMsg('每日市场异动简报已校验并导入！');
      } else {
        const pubDate =
          typeof parsedObj.publishedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsedObj.publishedDate)
            ? parsedObj.publishedDate
            : todayISO();
        const rawMoat = parsedObj.moatAndRisks as Partial<WeeklyDeepDive['moatAndRisks']> | undefined;
        const normalizedWeekly: WeeklyDeepDive = {
          ...(parsedObj as unknown as WeeklyDeepDive),
          week: typeof parsedObj.week === 'string' && parsedObj.week ? parsedObj.week : pubDate.slice(0, 7),
          publishedDate: pubDate,
          company: typeof parsedObj.company === 'string' && parsedObj.company ? parsedObj.company : String(parsedObj.ticker),
          period: typeof parsedObj.period === 'string' ? parsedObj.period : '最新季报',
          businessModelTag: typeof parsedObj.businessModelTag === 'string' ? parsedObj.businessModelTag : '',
          managementSignals: Array.isArray(parsedObj.managementSignals)
            ? (parsedObj.managementSignals as WeeklyDeepDive['managementSignals'])
            : [],
          moatAndRisks: {
            moatCheck: Array.isArray(rawMoat?.moatCheck) ? rawMoat.moatCheck : [],
            riskWatch: Array.isArray(rawMoat?.riskWatch) ? rawMoat.riskWatch : [],
          },
        };
        await onImportWeekly(normalizedWeekly);
        setStatusMsg('小白财报专题已校验并导入！');
      }
      setJsonText('');
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        onClose();
      }, 700);
    } catch (e) {
      setError(`导入保存失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setImporting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
    >
      <div className="flex max-h-[86vh] flex-col">
        {/* Top Tech Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-blue-50/40 px-6 py-4">
          <h1 id={titleId} className="text-base font-bold text-slate-900">
            双模式工作台 · 生成 Prompt / 导入 JSON
          </h1>
          <button
            type="button"
            aria-label="关闭弹窗"
            onClick={() => dialogRef.current?.close()}
            className="subtle-surface rounded-lg p-1.5 text-slate-600 hover:border-blue-400 hover:text-blue-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex gap-2 border-b border-[var(--border-subtle)] px-6 py-3">
          <button
            type="button"
            aria-pressed={tab === 'prompt'}
            onClick={() => {
              setTab('prompt');
              setError('');
              setStatusMsg('');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === 'prompt' ? 'tech-btn-primary' : 'subtle-surface text-slate-700'
            }`}
          >
            1. 复制 Prompt（给 Gemini Pro / GPT Plus）
          </button>
          <button
            type="button"
            aria-pressed={tab === 'import'}
            onClick={() => {
              setTab('import');
              setCopyError('');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === 'import' ? 'tech-btn-primary' : 'subtle-surface text-slate-700'
            }`}
          >
            2. 粘贴导入 JSON
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'prompt' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={promptKind === 'daily'}
                  onClick={() => setPromptKind('daily')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    promptKind === 'daily' ? 'bg-blue-600 text-white' : 'subtle-surface text-slate-700'
                  }`}
                >
                  每日 5 大板块异动
                </button>
                <button
                  type="button"
                  aria-pressed={promptKind === 'weekly'}
                  onClick={() => setPromptKind('weekly')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    promptKind === 'weekly' ? 'bg-blue-600 text-white' : 'subtle-surface text-slate-700'
                  }`}
                >
                  周末小白财报精读
                </button>

                {promptKind === 'weekly' && (
                  <select
                    aria-label="选择龙头公司"
                    value={selectedTicker}
                    onChange={(e) => setSelectedTicker(e.target.value)}
                    className="subtle-surface rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-800 outline-none"
                  >
                    {watchlist.companies.map((c) => (
                      <option key={c.ticker} value={c.ticker}>
                        {c.name} ({c.ticker})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {promptKind === 'daily' && (
                <input
                  type="text"
                  aria-label="补充重点关注的股票或行业"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="可选：留空由 AI 分析昨日全球波动最大的 5 个板块；或补充你想重点关注的股票/行业"
                  className="subtle-surface w-full rounded-xl px-3 py-2 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500"
                />
              )}

              <textarea
                readOnly
                aria-label="生成的完整 Prompt 内容"
                rows={12}
                value={generatedPrompt}
                className="subtle-surface w-full rounded-xl p-3 font-mono text-xs leading-relaxed text-slate-800 outline-none"
              />

              {copyError && (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {copyError}
                </p>
              )}

              <div className="flex items-center justify-between">
                <span className="text-muted text-xs">
                  已自动排除 {conceptsStore.concepts.filter((c) => c.mastery >= 2).length} 个已掌握概念
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="tech-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? '已复制到剪贴板' : '一键复制完整 Prompt'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-muted text-xs">
                  粘贴 AI 返回的 JSON（带不带代码块标记均可）或选择本地 JSON 文件，本地开发模式会直接写回{' '}
                  <code className="font-mono text-blue-700">data/</code> 目录。
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="subtle-surface inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:border-blue-400"
                >
                  <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                  选择 JSON 文件
                </button>
              </div>
              <textarea
                aria-label="粘贴待导入的 JSON 内容"
                rows={12}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                placeholder='{ "date": "2026-12-22", "title": "...", ... }'
                className="subtle-surface w-full rounded-xl p-3 font-mono text-xs leading-relaxed text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500"
              />
              {error && (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </div>
              )}
              {statusMsg && (
                <div role="status" className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-700">
                  {statusMsg}
                </div>
              )}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleImport}
                  disabled={!jsonText.trim() || importing}
                  className="tech-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  <Upload className="h-4 w-4" />
                  {importing ? '校验导入中…' : '校验并导入'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
