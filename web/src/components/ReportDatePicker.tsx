import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, List } from 'lucide-react';

export type DatePickerOption = {
  id: string;
  /** ISO calendar date: YYYY-MM-DD */
  date: string;
  /** Primary display text on trigger, e.g. "2026-12-21" or "2026-W51 · NVDA" */
  primaryLabel: string;
  /** Optional extra chip on trigger */
  secondaryLabel?: string;
  /** Optional title shown in tooltips and archive list */
  title?: string;
};

type Props = {
  options: DatePickerOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  kindLabel: string;
};

const WEEKDAY_HEADERS = ['一', '二', '三', '四', '五', '六', '日'];
const WEEKDAY_SHORT = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function parseIsoDate(iso: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getWeekdayShort(iso: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return '';
  const dow = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)).getUTCDay();
  return WEEKDAY_SHORT[dow] ?? '';
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Returns 0 for Monday ... 6 for Sunday */
function getFirstDayMondayIndex(year: number, month: number): number {
  const dow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return (dow + 6) % 7;
}

export function ReportDatePicker({ options, selectedId, onSelect, kindLabel }: Props) {
  const popoverId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const supportsPopover =
    typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;

  const selectedIndex = useMemo(() => {
    const idx = options.findIndex((o) => o.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [options, selectedId]);

  const active = options[selectedIndex] ?? options[0];

  const initialDate = useMemo(() => {
    const parsed = active ? parseIsoDate(active.date) : null;
    if (parsed) return { year: parsed.year, month: parsed.month };
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  }, [active]);

  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);

  // Sync displayed calendar month when selected report changes
  useEffect(() => {
    setViewYear(initialDate.year);
    setViewMonth(initialDate.month);
  }, [initialDate.year, initialDate.month]);

  // Listen to native popover toggle events to keep chevron & calendar month in sync
  useEffect(() => {
    const el = popoverRef.current;
    if (!el || !supportsPopover) return;
    const handleToggle = (e: Event) => {
      const toggleEvent = e as ToggleEvent;
      const opening = toggleEvent.newState === 'open';
      setIsOpen(opening);
      if (opening) {
        setViewYear(initialDate.year);
        setViewMonth(initialDate.month);
      }
    };
    el.addEventListener('toggle', handleToggle);
    return () => el.removeEventListener('toggle', handleToggle);
  }, [supportsPopover, initialDate.year, initialDate.month]);

  // Fallback click-outside + Escape for browsers without native Popover API
  useEffect(() => {
    if (supportsPopover || !isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [supportsPopover, isOpen]);

  const itemsByDate = useMemo(() => {
    const map = new Map<string, DatePickerOption[]>();
    for (const opt of options) {
      const list = map.get(opt.date) ?? [];
      list.push(opt);
      map.set(opt.date, list);
    }
    return map;
  }, [options]);

  const yearRange = useMemo(() => {
    const years = new Set<number>([viewYear]);
    for (const opt of options) {
      const p = parseIsoDate(opt.date);
      if (p) years.add(p.year);
    }
    const sorted = Array.from(years).sort((a, b) => b - a);
    return sorted;
  }, [options, viewYear]);

  const calendarCells = useMemo(() => {
    const leadingBlanks = getFirstDayMondayIndex(viewYear, viewMonth);
    const totalDays = getDaysInMonth(viewYear, viewMonth);
    const cells: Array<{ iso: string; day: number } | null> = [];
    for (let i = 0; i < leadingBlanks; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      cells.push({ iso: toIsoDate(viewYear, viewMonth, d), day: d });
    }
    return cells;
  }, [viewYear, viewMonth]);

  if (!active) return null;

  const hasOlder = selectedIndex < options.length - 1;
  const hasNewer = selectedIndex > 0;
  const isLatest = selectedIndex === 0;
  const activeDateOptions = itemsByDate.get(active.date) ?? [];
  const activeWeekday = getWeekdayShort(active.date);

  function closePopover() {
    if (supportsPopover) {
      const el = popoverRef.current as (HTMLDivElement & { hidePopover?: () => void }) | null;
      if (el?.matches(':popover-open')) {
        el.hidePopover?.();
      }
    } else {
      setIsOpen(false);
    }
  }

  function handleSelectOption(id: string) {
    onSelect(id);
    closePopover();
  }

  function handleStepMonth(delta: number) {
    let nextMonth = viewMonth + delta;
    let nextYear = viewYear;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    setViewYear(nextYear);
    setViewMonth(nextMonth);
  }

  const popoverPanelContent = (
    <div className="flex flex-col">
      {/* Popover Top Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-blue-50/45 px-4 py-3">
        <span className="text-xs font-bold text-slate-800">{kindLabel}</span>
        <div className="inline-flex rounded-lg border border-blue-200/80 bg-white p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            aria-pressed={viewMode === 'calendar'}
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
              viewMode === 'calendar' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-blue-700'
            }`}
          >
            <Calendar className="h-3 w-3" aria-hidden="true" />
            日历
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 transition ${
              viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:text-blue-700'
            }`}
          >
            <List className="h-3 w-3" aria-hidden="true" />
            列表
          </button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <div className="p-3.5">
          {/* Month / Year Switcher */}
          <div className="flex items-center justify-between gap-1.5">
            <button
              type="button"
              aria-label="上个月"
              onClick={() => handleStepMonth(-1)}
              className="subtle-surface inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:border-blue-400 hover:text-blue-700"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-1.5">
              <select
                aria-label="选择年份"
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="subtle-surface rounded-lg px-2 py-1 font-mono text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
              >
                {yearRange.map((y) => (
                  <option key={y} value={y}>
                    {y}年
                  </option>
                ))}
              </select>
              <select
                aria-label="选择月份"
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="subtle-surface rounded-lg px-2 py-1 font-mono text-xs font-bold text-slate-800 outline-none focus:border-blue-500"
              >
                {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                  <option key={m} value={m}>
                    {String(m).padStart(2, '0')}月
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              aria-label="下个月"
              onClick={() => handleStepMonth(1)}
              className="subtle-surface inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:border-blue-400 hover:text-blue-700"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-500">
            {WEEKDAY_HEADERS.map((wd) => (
              <span key={wd} className="py-1">
                {wd}
              </span>
            ))}
          </div>

          {/* Day Grid */}
          <div className="mt-1 grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <span key={`blank-${idx}`} className="h-9" aria-hidden="true" />;
              }
              const dayItems = itemsByDate.get(cell.iso);
              const hasData = Boolean(dayItems && dayItems.length > 0);
              const isSelectedDate = cell.iso === active.date;
              const tooltip = dayItems
                ? dayItems
                    .map((i) => {
                      const head = i.secondaryLabel ?? i.primaryLabel;
                      return i.title ? `${head} · ${i.title}` : head;
                    })
                    .join('\n')
                : `${cell.iso} 暂无内容`;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={!hasData}
                  title={tooltip}
                  aria-label={hasData ? `${cell.iso}，有内容` : `${cell.iso}，暂无内容`}
                  aria-pressed={isSelectedDate}
                  onClick={() => {
                    if (!dayItems?.length) return;
                    if (dayItems.length === 1) {
                      handleSelectOption(dayItems[0].id);
                    } else {
                      // Select the first report on that date and keep panel open if user wants to pick sibling
                      onSelect(dayItems[0].id);
                    }
                  }}
                  className={`relative flex h-9 flex-col items-center justify-center rounded-lg font-mono text-xs transition ${
                    isSelectedDate
                      ? 'tech-btn-primary font-bold'
                      : hasData
                        ? 'border border-blue-200/80 bg-blue-50/75 font-semibold text-blue-800 hover:border-blue-400 hover:bg-blue-100'
                        : 'cursor-not-allowed text-slate-300'
                  }`}
                >
                  <span>{cell.day}</span>
                  {hasData && (
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 h-1 w-1 rounded-full ${
                        isSelectedDate ? 'bg-white' : 'bg-blue-600'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Same-day multi-report selector (e.g. multiple weekly reports imported on the same day) */}
          {activeDateOptions.length > 1 && (
            <div className="mt-3 space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
              <div className="text-[11px] font-semibold text-slate-500">
                当日共 {activeDateOptions.length} 份内容：
              </div>
              {activeDateOptions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectOption(item.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                    item.id === active.id
                      ? 'bg-blue-600 font-semibold text-white'
                      : 'subtle-surface text-slate-700 hover:border-blue-400'
                  }`}
                >
                  <span className="truncate font-mono">{item.secondaryLabel ?? item.primaryLabel}</span>
                  {item.title && <span className="truncate opacity-85">{item.title}</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Archive List Mode */
        <div className="max-h-68 space-y-1.5 overflow-y-auto p-3">
          {options.map((opt) => {
            const selected = opt.id === active.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                onClick={() => handleSelectOption(opt.id)}
                className={`flex w-full flex-col rounded-xl border px-3 py-2 text-left transition ${
                  selected
                    ? 'tech-btn-primary border-transparent'
                    : 'border-[var(--border-subtle)] bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold">
                    {opt.secondaryLabel ?? opt.primaryLabel}
                  </span>
                  <span className={`font-mono text-[11px] ${selected ? 'text-blue-100' : 'text-slate-500'}`}>
                    {opt.secondaryLabel ? opt.date : getWeekdayShort(opt.date)}
                  </span>
                </div>
                {opt.title && (
                  <span
                    className={`mt-1 line-clamp-1 text-xs ${
                      selected ? 'text-white/90' : 'text-slate-600'
                    }`}
                  >
                    {opt.title}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-slate-50/80 px-4 py-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <span className="inline-block h-2 w-2 rounded-full bg-blue-600" aria-hidden="true" />
          有内容 · 共 {options.length} 期
        </span>
        <button
          type="button"
          disabled={isLatest}
          onClick={() => handleSelectOption(options[0].id)}
          className="font-semibold text-blue-600 transition hover:text-blue-800 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          回到最新
        </button>
      </div>
    </div>
  );

  return (
    <div ref={wrapperRef} className="relative inline-flex items-center gap-1.5">
      {/* Previous (older) */}
      <button
        type="button"
        disabled={!hasOlder}
        aria-label="上一期（更早）"
        title="上一期（更早）"
        onClick={() => hasOlder && onSelect(options[selectedIndex + 1].id)}
        className="card-surface inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:border-blue-400 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* DatePicker Trigger */}
      <button
        type="button"
        aria-controls={popoverId}
        {...(supportsPopover
          ? ({ popoverTarget: popoverId } as Record<string, string>)
          : {
              onClick: () =>
                setIsOpen((v) => {
                  const opening = !v;
                  if (opening) {
                    setViewYear(initialDate.year);
                    setViewMonth(initialDate.month);
                  }
                  return opening;
                }),
            })}
        aria-expanded={isOpen}
        aria-label={`${kindLabel}：当前 ${active.primaryLabel}`}
        className="card-surface inline-flex h-10 min-w-0 items-center gap-2 rounded-xl px-3.5 text-xs font-semibold text-slate-800 transition hover:border-blue-400 hover:text-blue-700 sm:text-sm"
      >
        <Calendar className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
        <span className="truncate font-mono font-bold text-slate-900">{active.primaryLabel}</span>
        {active.secondaryLabel ? (
          <span className="hidden rounded-md bg-blue-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-blue-700 sm:inline-block">
            {active.secondaryLabel}
          </span>
        ) : (
          activeWeekday && (
            <span className="hidden text-xs font-medium text-slate-500 sm:inline-block">
              {activeWeekday}
            </span>
          )
        )}
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-blue-600' : ''}`}
          aria-hidden="true"
        />
      </button>

      {/* Next (newer) */}
      <button
        type="button"
        disabled={!hasNewer}
        aria-label="下一期（更新）"
        title="下一期（更新）"
        onClick={() => hasNewer && onSelect(options[selectedIndex - 1].id)}
        className="card-surface inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:border-blue-400 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Native Popover (with CSS Anchor Positioning + graceful fallback) */}
      {supportsPopover ? (
        <div
          id={popoverId}
          ref={popoverRef}
          {...({ popover: 'auto' } as Record<string, string>)}
          className="datepicker-popover"
        >
          {popoverPanelContent}
        </div>
      ) : (
        isOpen && (
          <div className="datepicker-popover absolute top-full left-0 z-40 mt-2">
            {popoverPanelContent}
          </div>
        )
      )}
    </div>
  );
}
