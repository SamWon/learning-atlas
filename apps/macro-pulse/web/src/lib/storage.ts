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

export function readLegacyPortfolioLedger(): PortfolioLedger | null {
  const parsed = readLegacyLS<PortfolioLedger | null>(LS_PORTFOLIO_KEY, null);
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !parsed.config ||
    !Array.isArray(parsed.cashFlows) ||
    !Array.isArray(parsed.transactions)
  ) {
    return null;
  }
  return parsed;
}

export function readLegacyConceptsStore(): ConceptsStore | null {
  const parsed = readLegacyLS<ConceptsStore | null>(LS_CONCEPTS_KEY, null);
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.concepts)) {
    return null;
  }
  return parsed;
}

export function readLegacyDailyBriefs(): DailyBrief[] {
  const parsed = readLegacyLS<DailyBrief[]>(LS_DAILY_KEY, []);
  return Array.isArray(parsed) ? parsed.filter((item) => Boolean(item?.date)) : [];
}

export function readLegacyWeeklyDeepDives(): WeeklyDeepDive[] {
  const parsed = readLegacyLS<WeeklyDeepDive[]>(LS_WEEKLY_KEY, []);
  return Array.isArray(parsed) ? parsed.filter((item) => Boolean(item?.id)) : [];
}

export function loadWatchlist(): WatchlistConfig {
  return watchlistRaw as unknown as WatchlistConfig;
}

export function loadInitialDailyBriefs(overrides?: DailyBrief[]): DailyBrief[] {
  const map = new Map<string, DailyBrief>();
  for (const mod of Object.values(dailyModules)) {
    const item = mod.default;
    if (item?.date) map.set(item.date, item);
  }
  const extra = overrides === undefined ? readLegacyDailyBriefs() : overrides;
  for (const item of extra) {
    if (item?.date) map.set(item.date, item);
  }
  return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
}

export function loadInitialWeeklyDeepDives(overrides?: WeeklyDeepDive[]): WeeklyDeepDive[] {
  const map = new Map<string, WeeklyDeepDive>();
  for (const mod of Object.values(weeklyModules)) {
    const item = mod.default;
    if (item?.id) map.set(item.id, item);
  }
  const extra = overrides === undefined ? readLegacyWeeklyDeepDives() : overrides;
  for (const item of extra) {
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

function mergeTwoConceptsStores(primary: ConceptsStore | null, legacy: ConceptsStore): ConceptsStore {
  if (!primary || !Array.isArray(primary.concepts)) {
    return mergeConceptsWithBundled(legacy);
  }
  const base = mergeConceptsWithBundled(primary);
  const map = new Map<string, ConceptEntry>(base.concepts.map((c) => [c.id, { ...c }]));
  for (const old of legacy.concepts) {
    if (!old?.id) continue;
    const cur = map.get(old.id);
    if (!cur) {
      map.set(old.id, old);
      continue;
    }
    const curNote = (cur.personalNote || '').trim();
    const oldNote = (old.personalNote || '').trim();
    const mergedNote =
      !curNote
        ? oldNote
        : !oldNote || curNote === oldNote
          ? cur.personalNote
          : `${curNote}\n\n[旧版笔记]\n${oldNote}`;
    map.set(old.id, {
      ...cur,
      mastery: Math.max(cur.mastery ?? 0, old.mastery ?? 0) as ConceptEntry['mastery'],
      personalNote: mergedNote,
    });
  }
  return { updatedAt: todayISO(), concepts: Array.from(map.values()) };
}

export function loadInitialConcepts(): ConceptsStore {
  return mergeConceptsWithBundled(readLegacyConceptsStore());
}

export function loadInitialPortfolioLedger(): PortfolioLedger {
  return readLegacyPortfolioLedger() ?? (portfolioLedgerRaw as unknown as PortfolioLedger);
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
  cloudPresence: {
    hasPortfolio: boolean;
    portfolioTxCount: number;
    hasConcepts: boolean;
    dailyCount: number;
    weeklyCount: number;
  };
}> {
  const [portfolioDoc, conceptsDoc, dailyRows, weeklyRows] = await Promise.all([
    getCloudAppData<PortfolioLedger>(CLOUD_KEY_PORTFOLIO),
    getCloudAppData<ConceptsStore>(CLOUD_KEY_CONCEPTS),
    listCloudCollectionJson<DailyBrief>(CLOUD_COL_DAILY),
    listCloudCollectionJson<WeeklyDeepDive>(CLOUD_COL_WEEKLY),
  ]);

  const dailyBriefs = loadInitialDailyBriefs(
    dailyRows.length > 0 ? dailyRows.map((r) => r.data) : readLegacyDailyBriefs(),
  );
  const weeklyReports = loadInitialWeeklyDeepDives(
    weeklyRows.length > 0 ? weeklyRows.map((r) => r.data) : readLegacyWeeklyDeepDives(),
  );
  const concepts = mergeConceptsWithBundled(conceptsDoc?.data ?? readLegacyConceptsStore());
  const portfolio = portfolioDoc?.data ?? loadInitialPortfolioLedger();

  return {
    dailyBriefs,
    weeklyReports,
    concepts,
    portfolio,
    cloudPresence: {
      hasPortfolio: Boolean(portfolioDoc?.data),
      portfolioTxCount: portfolioDoc?.data?.transactions?.length ?? 0,
      hasConcepts: Boolean(conceptsDoc?.data),
      dailyCount: dailyRows.length,
      weeklyCount: weeklyRows.length,
    },
  };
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

export type LegacyLocalDetails = {
  hasData: boolean;
  description: string;
  itemsSummary: string;
  hasPortfolio: boolean;
  portfolioTxCount: number;
  portfolioPendingCount: number;
  hasConcepts: boolean;
  conceptsNotedCount: number;
  dailyCount: number;
  weeklyCount: number;
};

export function getLegacyLocalSummary(): LegacyLocalDetails {
  const portfolio = readLegacyPortfolioLedger();
  const concepts = readLegacyConceptsStore();
  const dailies = readLegacyDailyBriefs();
  const weeklies = readLegacyWeeklyDeepDives();

  const portfolioTxCount = portfolio?.transactions?.length ?? 0;
  const portfolioPendingCount = (portfolio?.pendingOrders ?? []).filter(
    (o) => o.status === 'pending',
  ).length;
  const hasPortfolio = Boolean(
    portfolio &&
      (portfolioTxCount > 0 ||
        portfolioPendingCount > 0 ||
        portfolio.cashFlows.length > 0 ||
        (portfolio.corporateActions?.length ?? 0) > 0 ||
        (portfolio.taxSettlements?.length ?? 0) > 0),
  );
  const conceptsNotedCount = concepts
    ? concepts.concepts.filter((c) => c.mastery > 0 || Boolean(c.personalNote?.trim())).length
    : 0;
  const hasConcepts = Boolean(concepts && concepts.concepts.length > 0);

  const parts: string[] = [];
  if (hasPortfolio) {
    if (portfolioTxCount > 0 || portfolioPendingCount > 0) {
      parts.push(
        `模拟盘账本（${portfolioTxCount} 笔成交${portfolioPendingCount > 0 ? `、${portfolioPendingCount} 笔挂单` : ''}）`,
      );
    } else {
      parts.push(`模拟盘账本（${portfolio?.cashFlows.length ?? 0} 条资金流水）`);
    }
  }
  if (hasConcepts) {
    parts.push(`概念词典（${conceptsNotedCount || concepts!.concepts.length} 条记录）`);
  }
  if (dailies.length > 0) {
    parts.push(`${dailies.length} 篇本机导入日报`);
  }
  if (weeklies.length > 0) {
    parts.push(`${weeklies.length} 篇本机导入财报`);
  }

  const itemsSummary = parts.join('、');
  if (!parts.length) {
    return {
      hasData: false,
      description: '',
      itemsSummary: '',
      hasPortfolio: false,
      portfolioTxCount: 0,
      portfolioPendingCount: 0,
      hasConcepts: false,
      conceptsNotedCount: 0,
      dailyCount: 0,
      weeklyCount: 0,
    };
  }
  return {
    hasData: true,
    itemsSummary,
    description: `本机浏览器存有旧版数据：${itemsSummary}。迁移后将统一上传至你的 Firebase 云端并清理本机缓存。`,
    hasPortfolio,
    portfolioTxCount,
    portfolioPendingCount,
    hasConcepts,
    conceptsNotedCount,
    dailyCount: dailies.length,
    weeklyCount: weeklies.length,
  };
}

export function exportLegacyLocalBackup(): string | null {
  const portfolio = readLegacyPortfolioLedger();
  if (portfolio) {
    downloadJsonFile(`macropulse-legacy-portfolio-${todayISO()}.json`, portfolio);
    return `已导出本机旧模拟盘账本备份（${portfolio.transactions.length} 笔成交）`;
  }
  const concepts = readLegacyConceptsStore();
  if (concepts) {
    downloadJsonFile(`macropulse-legacy-concepts-${todayISO()}.json`, concepts);
    return `已导出本机旧概念词典备份（${concepts.concepts.length} 条记录）`;
  }
  return null;
}

export function clearLegacyLocalCache(): void {
  try {
    localStorage.removeItem(LS_PORTFOLIO_KEY);
    localStorage.removeItem(LS_CONCEPTS_KEY);
    localStorage.removeItem(LS_DAILY_KEY);
    localStorage.removeItem(LS_WEEKLY_KEY);
  } catch {
    // ignore cleanup restrictions
  }
}

export async function migrateLegacyLocalDataToCloud(): Promise<string> {
  const portfolio = readLegacyPortfolioLedger();
  const concepts = readLegacyConceptsStore();
  const dailies = readLegacyDailyBriefs();
  const weeklies = readLegacyWeeklyDeepDives();

  const migrated: string[] = [];

  if (portfolio) {
    await setCloudAppData(CLOUD_KEY_PORTFOLIO, portfolio, 1);
    migrated.push(`模拟盘账本（${portfolio.transactions.length} 笔成交）`);
  }
  if (concepts && Array.isArray(concepts.concepts)) {
    const existingCloudConcepts = await getCloudAppData<ConceptsStore>(CLOUD_KEY_CONCEPTS);
    const merged = mergeTwoConceptsStores(existingCloudConcepts?.data ?? null, concepts);
    await setCloudAppData(CLOUD_KEY_CONCEPTS, merged, 1);
    migrated.push('概念词典');
  }
  if (dailies.length > 0) {
    for (const brief of dailies) {
      if (brief?.date) {
        await saveCloudCollectionJson(CLOUD_COL_DAILY, brief.date, brief);
      }
    }
    migrated.push(`${dailies.length} 篇日报`);
  }
  if (weeklies.length > 0) {
    for (const rep of weeklies) {
      const id = rep?.id || (rep ? `${rep.week}-${rep.ticker}` : '');
      if (id) {
        await saveCloudCollectionJson(CLOUD_COL_WEEKLY, id, { ...rep, id });
      }
    }
    migrated.push(`${weeklies.length} 篇财报`);
  }

  clearLegacyLocalCache();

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
