import type {
  BriefConceptDraft,
  ConceptEntry,
  ConceptsStore,
  DailyBrief,
  WatchlistConfig,
  WeeklyDeepDive,
} from '../types/schema';
import type { MarketCache, PortfolioLedger, SnapshotsStore } from '../types/portfolio';
import {
  getCloudAppData,
  getCloudState,
  listCloudCollectionJson,
  saveCloudCollectionJson,
  setCloudAppData,
} from '@atlas-shared/cloud-sync.mjs';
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

// Legacy localStorage keys (read-only for one-click migration to Firebase Firestore, no longer written)
const LS_DAILY_KEY = 'macropulse:daily-overrides:v1';
const LS_WEEKLY_KEY = 'macropulse:weekly-overrides:v1';
const LS_CONCEPTS_KEY = 'macropulse:concepts-override:v1';
const LS_PORTFOLIO_KEY = 'macropulse:portfolio-ledger:v1';

// Cloud Firestore keys
const CLOUD_KEY_CONCEPTS = 'macro-pulse-concepts';
const CLOUD_KEY_PORTFOLIO = 'macro-pulse-portfolio';
const CLOUD_COL_DAILY = 'macroPulseDaily';
const CLOUD_COL_WEEKLY = 'macroPulseWeekly';

function readLegacyLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function loadWatchlist(): WatchlistConfig {
  return watchlistRaw as unknown as WatchlistConfig;
}

export function loadInitialDailyBriefs(cloudOverrides: DailyBrief[] = []): DailyBrief[] {
  const map = new Map<string, DailyBrief>();
  for (const mod of Object.values(dailyModules)) {
    const item = mod.default;
    if (item?.date) map.set(item.date, item);
  }
  for (const item of cloudOverrides) {
    if (item?.date) map.set(item.date, item);
  }
  return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
}

export function loadInitialWeeklyDeepDives(cloudOverrides: WeeklyDeepDive[] = []): WeeklyDeepDive[] {
  const map = new Map<string, WeeklyDeepDive>();
  for (const mod of Object.values(weeklyModules)) {
    const item = mod.default;
    if (item?.id) map.set(item.id, item);
  }
  for (const item of cloudOverrides) {
    if (item?.id) map.set(item.id, item);
  }
  return Array.from(map.values()).sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
}

export function mergeConceptsWithBundled(remote: ConceptsStore | null): ConceptsStore {
  const base = conceptsRaw as unknown as ConceptsStore;
  if (!remote || !Array.isArray(remote.concepts)) return base;
  const map = new Map<string, ConceptEntry>();
  // Public catalog updates may add entries, never overwrite cloud mastery or personalNote.
  for (const c of base.concepts) map.set(c.id, c);
  for (const c of remote.concepts) {
    const published = map.get(c.id);
    map.set(
      c.id,
      published ? { ...published, mastery: c.mastery, personalNote: c.personalNote } : c,
    );
  }
  return { updatedAt: remote.updatedAt || base.updatedAt, concepts: Array.from(map.values()) };
}

export function loadInitialConcepts(): ConceptsStore {
  return conceptsRaw as unknown as ConceptsStore;
}

export function loadInitialPortfolioLedger(): PortfolioLedger {
  return portfolioLedgerRaw as unknown as PortfolioLedger;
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

export type SaveResult = { dest: 'disk' | 'cloud' | 'memory'; error?: string };

export async function loadAllMacroPulseCloudData(): Promise<{
  dailyBriefs: DailyBrief[];
  weeklyReports: WeeklyDeepDive[];
  concepts: ConceptsStore;
  portfolio: PortfolioLedger;
}> {
  const [portfolioDoc, conceptsDoc, dailyRows, weeklyRows] = await Promise.all([
    getCloudAppData<PortfolioLedger>(CLOUD_KEY_PORTFOLIO),
    getCloudAppData<ConceptsStore>(CLOUD_KEY_CONCEPTS),
    listCloudCollectionJson<DailyBrief>(CLOUD_COL_DAILY),
    listCloudCollectionJson<WeeklyDeepDive>(CLOUD_COL_WEEKLY),
  ]);

  const dailyBriefs = loadInitialDailyBriefs(dailyRows.map((r) => r.data));
  const weeklyReports = loadInitialWeeklyDeepDives(weeklyRows.map((r) => r.data));
  const concepts = mergeConceptsWithBundled(conceptsDoc?.data ?? null);
  const portfolio = portfolioDoc?.data ?? loadInitialPortfolioLedger();

  return { dailyBriefs, weeklyReports, concepts, portfolio };
}

export async function persistDailyBrief(item: DailyBrief): Promise<SaveResult> {
  if (import.meta.env.DEV) {
    try {
      const res = await fetch('/api/save-daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (res.ok) return { dest: 'disk' };
    } catch {
      // fall through to cloud
    }
  }
  const cloud = getCloudState();
  if (!cloud.user) {
    return {
      dest: 'memory',
      error: '未登录 Google 云同步，日报仅保留在本次会话；请点击顶部「登录同步」。',
    };
  }
  try {
    await saveCloudCollectionJson(CLOUD_COL_DAILY, item.date, item);
    return { dest: 'cloud' };
  } catch (err) {
    return {
      dest: 'memory',
      error: err instanceof Error ? err.message : '日报云端保存失败，请检查代理后重试。',
    };
  }
}

export async function persistWeeklyDeepDive(item: WeeklyDeepDive): Promise<SaveResult> {
  if (import.meta.env.DEV) {
    try {
      const res = await fetch('/api/save-weekly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (res.ok) return { dest: 'disk' };
    } catch {
      // fall through to cloud
    }
  }
  const cloud = getCloudState();
  if (!cloud.user) {
    return {
      dest: 'memory',
      error: '未登录 Google 云同步，财报专题仅保留在本次会话；请点击顶部「登录同步」。',
    };
  }
  try {
    const id = item.id || `${item.week}-${item.ticker}`;
    await saveCloudCollectionJson(CLOUD_COL_WEEKLY, id, item);
    return { dest: 'cloud' };
  } catch (err) {
    return {
      dest: 'memory',
      error: err instanceof Error ? err.message : '财报云端保存失败，请检查代理后重试。',
    };
  }
}

async function savePrivateRecord(
  cloudKey: string,
  kind: 'concepts' | 'portfolio',
  value: unknown,
): Promise<SaveResult> {
  if (import.meta.env.DEV && import.meta.env.MODE === 'manage') {
    try {
      const res = await fetch('/api/save-' + kind, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value),
      });
      if (res.ok) return { dest: 'disk' };
    } catch {
      // Fall through to cloud when local manager API is unavailable
    }
  }
  const cloud = getCloudState();
  if (!cloud.user) {
    return {
      dest: 'memory',
      error: '当前未登录 Google 云同步，修改未上传云端（也不存本地）；请点击顶部「登录同步」。',
    };
  }
  try {
    await setCloudAppData(cloudKey, value, 1);
    return { dest: 'cloud' };
  } catch (err) {
    return {
      dest: 'memory',
      error: err instanceof Error ? err.message : '云端保存失败，请检查代理后重试。',
    };
  }
}

export function persistConceptsStore(store: ConceptsStore): Promise<SaveResult> {
  return savePrivateRecord(CLOUD_KEY_CONCEPTS, 'concepts', store);
}

export function persistPortfolioLedger(ledger: PortfolioLedger): Promise<SaveResult> {
  return savePrivateRecord(CLOUD_KEY_PORTFOLIO, 'portfolio', ledger);
}

// ==================== One-Click Legacy LocalStorage -> Firebase Cloud Migration ====================

export function getLegacyLocalSummary(): { hasData: boolean; description: string } {
  const portfolio = readLegacyLS<PortfolioLedger | null>(LS_PORTFOLIO_KEY, null);
  const concepts = readLegacyLS<ConceptsStore | null>(LS_CONCEPTS_KEY, null);
  const dailies = readLegacyLS<DailyBrief[]>(LS_DAILY_KEY, []);
  const weeklies = readLegacyLS<WeeklyDeepDive[]>(LS_WEEKLY_KEY, []);

  const parts: string[] = [];
  if (portfolio && (portfolio.transactions?.length || portfolio.cashFlows?.length || portfolio.pendingOrders?.length)) {
    parts.push(`模拟盘账本（${portfolio.transactions?.length ?? 0} 笔成交）`);
  }
  if (concepts && Array.isArray(concepts.concepts) && concepts.concepts.length > 0) {
    const noted = concepts.concepts.filter((c) => c.mastery > 0 || (c.personalNote && c.personalNote.trim())).length;
    parts.push(`概念词典（${noted || concepts.concepts.length} 条记录）`);
  }
  if (Array.isArray(dailies) && dailies.length > 0) {
    parts.push(`${dailies.length} 篇本机导入日报`);
  }
  if (Array.isArray(weeklies) && weeklies.length > 0) {
    parts.push(`${weeklies.length} 篇本机导入财报`);
  }

  if (!parts.length) return { hasData: false, description: '' };
  return {
    hasData: true,
    description: `本机浏览器存有旧版数据：${parts.join('、')}。迁移后将统一上传至你的 Firebase 云端并清理本机缓存。`,
  };
}

export async function migrateLegacyLocalDataToCloud(): Promise<string> {
  const portfolio = readLegacyLS<PortfolioLedger | null>(LS_PORTFOLIO_KEY, null);
  const concepts = readLegacyLS<ConceptsStore | null>(LS_CONCEPTS_KEY, null);
  const dailies = readLegacyLS<DailyBrief[]>(LS_DAILY_KEY, []);
  const weeklies = readLegacyLS<WeeklyDeepDive[]>(LS_WEEKLY_KEY, []);

  const migrated: string[] = [];

  if (portfolio) {
    await setCloudAppData(CLOUD_KEY_PORTFOLIO, portfolio, 1);
    migrated.push('模拟盘账本');
  }
  if (concepts && Array.isArray(concepts.concepts)) {
    const merged = mergeConceptsWithBundled(concepts);
    await setCloudAppData(CLOUD_KEY_CONCEPTS, merged, 1);
    migrated.push('概念词典');
  }
  if (Array.isArray(dailies) && dailies.length > 0) {
    for (const brief of dailies) {
      if (brief?.date) {
        await saveCloudCollectionJson(CLOUD_COL_DAILY, brief.date, brief);
      }
    }
    migrated.push(`${dailies.length} 篇日报`);
  }
  if (Array.isArray(weeklies) && weeklies.length > 0) {
    for (const rep of weeklies) {
      const id = rep?.id || (rep ? `${rep.week}-${rep.ticker}` : '');
      if (id) {
        await saveCloudCollectionJson(CLOUD_COL_WEEKLY, id, { ...rep, id });
      }
    }
    migrated.push(`${weeklies.length} 篇财报`);
  }

  try {
    localStorage.removeItem(LS_PORTFOLIO_KEY);
    localStorage.removeItem(LS_CONCEPTS_KEY);
    localStorage.removeItem(LS_DAILY_KEY);
    localStorage.removeItem(LS_WEEKLY_KEY);
  } catch {
    // ignore cleanup restrictions
  }

  if (!migrated.length) return '未检测到需要迁移的本机旧数据。';
  return `已成功将 ${migrated.join('、')} 迁移到 Firebase 云端，并清理本机缓存。`;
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
