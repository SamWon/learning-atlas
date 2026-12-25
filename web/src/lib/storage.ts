import type {
  BriefConceptDraft,
  ConceptEntry,
  ConceptsStore,
  DailyBrief,
  WatchlistConfig,
  WeeklyDeepDive,
} from '../types/schema';
import type { MarketCache, PortfolioLedger, SnapshotsStore } from '../types/portfolio';
import { isGitHubSyncReady, pullJsonFromGitHub, pushJsonToGitHub, type GitHubSyncConfig } from './githubSync';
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

function writeLS(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota or privacy mode errors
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
  // 若仓库静态构建数据比本机缓存更新，优先以仓库为基准再保留本机独有条目，避免旧设备缓存盖掉云端新掌握度
  const repoIsNewer = Boolean(base.updatedAt && override.updatedAt && base.updatedAt > override.updatedAt);
  if (repoIsNewer) {
    for (const c of override.concepts) map.set(c.id, c);
    for (const c of base.concepts) map.set(c.id, c);
  } else {
    for (const c of base.concepts) map.set(c.id, c);
    for (const c of override.concepts) map.set(c.id, c);
  }
  return {
    updatedAt: repoIsNewer ? base.updatedAt : override.updatedAt || base.updatedAt,
    concepts: Array.from(map.values()),
  };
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

export async function persistConceptsStore(
  store: ConceptsStore,
): Promise<{ dest: 'disk' | 'github' | 'localStorage'; error?: string }> {
  writeLS(LS_CONCEPTS_KEY, store);

  if (import.meta.env.DEV) {
    try {
      const res = await fetch('/api/save-concepts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(store),
      });
      if (res.ok) return { dest: 'disk' };
    } catch {
      // fall through
    }
  }

  if (isGitHubSyncReady()) {
    try {
      await pushJsonToGitHub(
        'data/concepts.json',
        store,
        `chore(concepts): update concept dictionary (${store.updatedAt})`,
      );
      return { dest: 'github' };
    } catch (err) {
      return {
        dest: 'localStorage',
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }
  return { dest: 'localStorage' };
}

export async function pullLatestConceptsFromGitHub(
  currentLocalUpdatedAt?: string,
  force = false,
  cfg?: GitHubSyncConfig,
): Promise<ConceptsStore | null> {
  const result = await pullJsonFromGitHub<ConceptsStore>('data/concepts.json', cfg);
  if (!result?.data) return null;
  if (force || !currentLocalUpdatedAt || (result.data.updatedAt && result.data.updatedAt >= currentLocalUpdatedAt)) {
    writeLS(LS_CONCEPTS_KEY, result.data);
    return result.data;
  }
  return null;
}

export function loadInitialPortfolioLedger(): PortfolioLedger {
  const base = portfolioLedgerRaw as unknown as PortfolioLedger;
  const override = readLS<PortfolioLedger | null>(LS_PORTFOLIO_KEY, null);
  if (!override) return base;
  // 若仓库静态构建数据比本机缓存更新，优先采用仓库数据（避免旧缓存盖掉云端最新）
  if (base.updatedAt && override.updatedAt && base.updatedAt > override.updatedAt) {
    return base;
  }
  return override;
}

export function loadMarketCache(): MarketCache {
  return marketCacheRaw as unknown as MarketCache;
}

export function loadSnapshotsStore(): SnapshotsStore {
  return snapshotsRaw as unknown as SnapshotsStore;
}

export async function persistPortfolioLedger(
  ledger: PortfolioLedger,
  commitNote = 'update paper trading ledger',
  previousUpdatedAt?: string,
): Promise<{ dest: 'disk' | 'github' | 'localStorage'; error?: string }> {
  writeLS(LS_PORTFOLIO_KEY, ledger);

  if (import.meta.env.DEV) {
    try {
      const res = await fetch('/api/save-portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ledger),
      });
      if (res.ok) return { dest: 'disk' };
    } catch {
      // fall through
    }
  }

  if (isGitHubSyncReady()) {
    try {
      await pushJsonToGitHub(
        'data/portfolio/ledger.json',
        ledger,
        `chore(portfolio): ${commitNote}`,
        undefined,
        previousUpdatedAt ? { knownBaseUpdatedAt: previousUpdatedAt } : undefined,
      );
      return { dest: 'github' };
    } catch (err) {
      return {
        dest: 'localStorage',
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  return { dest: 'localStorage' };
}

export async function pullLatestPortfolioFromGitHub(
  currentLocalUpdatedAt?: string,
  force = false,
  cfg?: GitHubSyncConfig,
): Promise<PortfolioLedger | null> {
  const result = await pullJsonFromGitHub<PortfolioLedger>('data/portfolio/ledger.json', cfg);
  if (!result?.data) return null;
  // 只有在强制拉取或远端确实不旧于本地时才写入 localStorage，防止静默覆盖未推送成功的本地交易
  if (
    force ||
    !currentLocalUpdatedAt ||
    (result.data.updatedAt && result.data.updatedAt >= currentLocalUpdatedAt)
  ) {
    writeLS(LS_PORTFOLIO_KEY, result.data);
    return result.data;
  }
  return null;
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
