import type {
  BriefConceptDraft,
  ConceptEntry,
  ConceptsStore,
  DailyBrief,
  WatchlistConfig,
  WeeklyDeepDive,
} from '../types/schema';
import type { MarketCache, PortfolioLedger, SnapshotsStore } from '../types/portfolio';
import { todayISO } from './portfolioEngine';

import watchlistRaw from '../../../config/watchlist.json';
import conceptsRaw from '../../../data/concepts.json';
import portfolioLedgerRaw from '../../../data/portfolio/ledger.json';
import marketCacheRaw from '../../../data/portfolio/market-cache.json';
import snapshotsRaw from '../../../data/portfolio/snapshots.json';

const dailyModules = import.meta.glob<{ default: DailyBrief }>('../../../data/daily/*.json', {
  eager: true,
});
const weeklyModules = import.meta.glob<{ default: WeeklyDeepDive }>('../../../data/weekly/*.json', {
  eager: true,
});

const LS_DAILY_KEY = 'macropulse:daily-overrides:v1';
const LS_WEEKLY_KEY = 'macropulse:weekly-overrides:v1';
const LS_CONCEPTS_KEY = 'macropulse:concepts-override:v1';
const LS_PORTFOLIO_KEY = 'macropulse:portfolio-ledger:v1';

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadWatchlist(): WatchlistConfig {
  return watchlistRaw as unknown as WatchlistConfig;
}

export function loadInitialDailyBriefs(): DailyBrief[] {
  const map = new Map<string, DailyBrief>();
  for (const mod of Object.values(dailyModules)) {
    const item = mod.default;
    if (item?.date) map.set(item.date, item);
  }
  const overrides = readLS<DailyBrief[]>(LS_DAILY_KEY, []);
  for (const item of overrides) {
    if (item?.date) map.set(item.date, item);
  }
  return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
}

export function loadInitialWeeklyDeepDives(): WeeklyDeepDive[] {
  const map = new Map<string, WeeklyDeepDive>();
  for (const mod of Object.values(weeklyModules)) {
    const item = mod.default;
    if (item?.id) map.set(item.id, item);
  }
  const overrides = readLS<WeeklyDeepDive[]>(LS_WEEKLY_KEY, []);
  for (const item of overrides) {
    if (item?.id) map.set(item.id, item);
  }
  return Array.from(map.values()).sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
}

export function loadInitialConcepts(): ConceptsStore {
  const base = conceptsRaw as unknown as ConceptsStore;
  const override = readLS<ConceptsStore | null>(LS_CONCEPTS_KEY, null);
  if (!override) return base;
  const map = new Map<string, ConceptEntry>();
  // Public catalog updates may add entries, never overwrite this device's notes or progress.
  for (const c of base.concepts) map.set(c.id, c);
  for (const c of override.concepts) {
    const published = map.get(c.id);
    map.set(c.id, published
      ? { ...published, mastery: c.mastery, personalNote: c.personalNote }
      : c);
  }
  return { updatedAt: override.updatedAt, concepts: Array.from(map.values()) };
}

export function mergeNewConceptsIntoStore(
  store: ConceptsStore,
  drafts: BriefConceptDraft[],
  eventRef: { type: 'daily' | 'weekly' | 'portfolio'; id: string; title: string },
): ConceptsStore {
  if (!drafts.length) return store;
  const today = todayISO();
  const map = new Map<string, ConceptEntry>(store.concepts.map((c) => [c.id, { ...c }]));

  for (const d of drafts) {
    if (!d.id || !d.term) continue;
    const existing = map.get(d.id);
    if (existing) {
      const idx = existing.linkedEvents.findIndex(
        (e) => e.id === eventRef.id && e.type === eventRef.type,
      );
      if (idx >= 0) {
        const nextLinks = [...existing.linkedEvents];
        nextLinks[idx] = eventRef;
        existing.linkedEvents = nextLinks;
      } else {
        existing.linkedEvents = [eventRef, ...existing.linkedEvents];
      }
      map.set(d.id, existing);
    } else {
      map.set(d.id, {
        ...d,
        mastery: 0,
        firstSeenDate: today,
        linkedEvents: [eventRef],
        personalNote: '',
      });
    }
  }

  return {
    updatedAt: today,
    concepts: Array.from(map.values()),
  };
}

export async function persistDailyBrief(item: DailyBrief): Promise<'disk' | 'localStorage'> {
  const overrides = readLS<DailyBrief[]>(LS_DAILY_KEY, []).filter((x) => x.date !== item.date);
  writeLS(LS_DAILY_KEY, [item, ...overrides]);

  if (import.meta.env.DEV) {
    try {
      const res = await fetch('/api/save-daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (res.ok) return 'disk';
    } catch {
      // fall back to localStorage
    }
  }
  return 'localStorage';
}

export async function persistWeeklyDeepDive(item: WeeklyDeepDive): Promise<'disk' | 'localStorage'> {
  const overrides = readLS<WeeklyDeepDive[]>(LS_WEEKLY_KEY, []).filter((x) => x.id !== item.id);
  writeLS(LS_WEEKLY_KEY, [item, ...overrides]);

  if (import.meta.env.DEV) {
    try {
      const res = await fetch('/api/save-weekly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (res.ok) return 'disk';
    } catch {
      // fall back to localStorage
    }
  }
  return 'localStorage';
}

type SaveResult = { dest: 'disk' | 'localStorage'; error?: string };

async function savePrivateRecord(key: string, kind: 'concepts' | 'portfolio', value: unknown): Promise<SaveResult> {
  const saved = writeLS(key, value);
  if (import.meta.env.DEV && import.meta.env.MODE === 'manage') {
    try {
      const res = await fetch('/api/save-' + kind, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value),
      });
      if (res.ok) return { dest: 'disk' };
    } catch {
      // Keep the browser copy if the local editor is unavailable.
    }
  }
  return saved ? { dest: 'localStorage' } : { dest: 'localStorage', error: '浏览器存储不可用，请导出备份' };
}

export function persistConceptsStore(store: ConceptsStore) {
  return savePrivateRecord(LS_CONCEPTS_KEY, 'concepts', store);
}

export function persistPortfolioLedger(ledger: PortfolioLedger) {
  return savePrivateRecord(LS_PORTFOLIO_KEY, 'portfolio', ledger);
}

export function loadInitialPortfolioLedger(): PortfolioLedger {
  return readLS<PortfolioLedger | null>(LS_PORTFOLIO_KEY, null) ?? (portfolioLedgerRaw as unknown as PortfolioLedger);
}

export function loadMarketCache(): MarketCache {
  return marketCacheRaw as unknown as MarketCache;
}

export function loadSnapshotsStore(): SnapshotsStore {
  return snapshotsRaw as unknown as SnapshotsStore;
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
