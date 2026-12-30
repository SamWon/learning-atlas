import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Compass,
  ExternalLink,
  Globe,
  Landmark,
  Lightbulb,
  LineChart,
  Minus,
  Newspaper,
  Scale,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { BriefConceptDraft, ConceptEntry, DailyBrief, MasteryLevel, SectorSwingCase } from '../types/schema';
import type { ColorSchemeMode, OrderDraftPreset } from '../types/portfolio';
import { getSignedMoveTone } from '../lib/colorScheme';
import { inferSupportedMarket } from '../lib/marketApi';
import { ReportDatePicker } from './ReportDatePicker';

type Props = {
  briefs: DailyBrief[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  conceptsMap: Map<string, ConceptEntry>;
  onUpdateMastery: (conceptId: string, level: MasteryLevel, draft?: BriefConceptDraft) => void;
  onOpenImport: (mode: 'daily') => void;
  colorScheme?: ColorSchemeMode;
  onPracticeTrade?: (preset: OrderDraftPreset) => void;
};

const MASTERY_LABELS: Record<MasteryLevel, string> = {
  0: '陌生',
  1: '了解',
  2: '已掌握',
  3: '融会贯通',
};

function safeHttpUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null;
  } catch {
    return null;
  }
}

function getDirectionStyle(colorScheme: ColorSchemeMode) {
  const upTone = getSignedMoveTone(1, colorScheme);
  const downTone = getSignedMoveTone(-1, colorScheme);
  return {
    positive: { label: '利好传导', className: `border ${upTone.badge}`, Icon: TrendingUp },
    negative: { label: '承压传导', className: `border ${downTone.badge}`, Icon: TrendingDown },
    mixed: { label: '双面博弈', className: 'bg-amber-50 text-amber-700 border border-amber-200', Icon: Minus },
    neutral: { label: '中性观察', className: 'bg-slate-100 text-slate-600 border border-slate-200', Icon: Minus },
  };
}

function getMoveColors(pct: number, colorScheme: ColorSchemeMode = 'cn') {
  const tone = getSignedMoveTone(pct, colorScheme, 0.005);
  if (pct > 0.005) {
    return { ...tone, Icon: ArrowUpRight };
  }
  if (pct < -0.005) {
    return { ...tone, Icon: ArrowDownRight };
  }
  return { ...tone, Icon: Minus };
}

function SectorCaseCard({
  item,
  index,
  briefDate,
  briefTitle,
  colorScheme,
  onPracticeTrade,
}: {
  item: SectorSwingCase;
  index: number;
  briefDate: string;
  briefTitle: string;
  colorScheme: ColorSchemeMode;
  onPracticeTrade?: (preset: OrderDraftPreset) => void;
}) {
  const move = getMoveColors(item.sectorChangePct, colorScheme);
  const MoveIcon = move.Icon;

  const anchorId = item.id || String(index);
  return (
    <article
      id={`case-${anchorId}`}
      className={`card-surface scroll-mt-20 rounded-2xl border-t-4 p-5 sm:p-8 ${move.bar}`}
    >
      {/* Case Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-slate-900 px-2 font-mono text-xs font-bold text-white">
              #{index + 1}
            </span>
            <span className="text-base font-bold text-blue-700 sm:text-lg">{item.sector}</span>
            {item.etfSymbol && (
              <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-xs font-semibold text-blue-700">
                {item.etfSymbol}
              </span>
            )}
          </div>
          <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
            {item.headline}
          </h3>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-3.5 py-2 font-mono text-base font-bold ${move.badge}`}
        >
          <MoveIcon className="h-4.5 w-4.5" aria-hidden="true" />
          {item.sectorChangeDisplay}
        </span>
      </div>

      {/* 1. Real Stock Movers（宽松 2 列卡片，绝不挤成小字条） */}
      {item.movers?.length > 0 && (
        <div className="mt-6">
          <div className="text-xs font-bold tracking-wider text-slate-500 uppercase">
            头部公司昨日实盘涨跌
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {item.movers.map((mv) => {
              const mc = getMoveColors(mv.changePct, colorScheme);
              const MIcon = mc.Icon;
              const market = inferSupportedMarket(mv.ticker);
              return (
                <div
                  key={mv.ticker}
                  className="subtle-surface flex flex-col justify-between gap-2 rounded-xl px-4 py-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-[15px] font-bold text-slate-900">{mv.company}</span>
                      <span className="font-mono text-xs font-semibold text-blue-600">
                        {mv.ticker}
                      </span>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-0.5 rounded-lg border px-2.5 py-1 font-mono text-sm font-bold ${mc.badge}`}
                    >
                      <MIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      {mv.changeDisplay}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-[13px] leading-snug text-slate-600">
                    <span>{mv.role}</span>
                    <div className="flex shrink-0 items-center gap-2">
                      {mv.price && (
                        <span className="font-mono text-xs text-slate-500">{mv.price}</span>
                      )}
                      {onPracticeTrade && market && (
                        <button
                          type="button"
                          onClick={() =>
                            onPracticeTrade({
                              side: 'buy',
                              ticker: mv.ticker,
                              market,
                              name: mv.company,
                              assetType: 'stock',
                              linkedBriefId: briefDate,
                              linkedBriefType: 'daily',
                              linkedBriefTitle: `${briefDate} · ${item.sector}`,
                              prefillThesis: `关注 ${briefTitle}（${item.sector}）：`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-200 hover:bg-blue-600 hover:text-white"
                        >
                          <Wallet className="h-3 w-3" aria-hidden="true" />
                          模拟演练
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Trigger News Brief（全宽单栏顺畅阅读） */}
      <div className="mt-6 rounded-2xl border border-slate-200/90 bg-slate-50/75 p-5 sm:p-6">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 sm:text-[15px]">
          <Newspaper className="h-4.5 w-4.5 text-blue-600" aria-hidden="true" />
          发生了什么？触发波动的新闻简报
        </div>
        <ul className="mt-3.5 space-y-4">
          {(item.triggerNews ?? []).map((nw, idx) => {
            const href = safeHttpUrl(nw.url);
            return (
              <li key={idx} className="text-[15px] leading-7 text-slate-800 sm:text-base sm:leading-relaxed">
                <p>{nw.summary}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  <span className="rounded-md bg-white px-2.5 py-1 font-medium text-slate-600 ring-1 ring-slate-200">
                    来源：{nw.sourceName}
                  </span>
                  {href && (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                    >
                      <span>查看原报道</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 3. Causal Chain（全宽垂直步骤流，视线逐级向下） */}
      <div className="mt-5 rounded-2xl border border-blue-200/80 bg-blue-50/45 p-5 sm:p-6">
        <div className="flex items-center gap-2 text-sm font-bold text-blue-900 sm:text-[15px]">
          <Activity className="h-4.5 w-4.5 text-blue-600" aria-hidden="true" />
          因果传导链：为什么这条新闻会让股票涨/跌？
        </div>
        <ol className="mt-4 space-y-3.5">
          {(item.causalChain ?? []).map((step, sIdx) => (
            <li
              key={sIdx}
              className="flex items-start gap-3 text-[15px] leading-7 text-slate-800 sm:text-base sm:leading-relaxed"
            >
              <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 font-mono text-xs font-bold text-white">
                {sIdx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* 4. Underlying World Economic Rule */}
      {import.meta.env.VITE_ATLAS === '1' && (
        <a className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm font-semibold text-blue-900 hover:border-blue-500"
           href={`../reasoning-lab/?case=${encodeURIComponent(briefDate + '_' + anchorId)}#independence`}>
          <span>看完一批股票再挑出最大涨跌，和事先选定一只有何不同？</span>
          <span className="text-xs text-blue-700">概率实验 ↗</span>
        </a>
      )}

      {item.economicRule && (
        <div className="mt-5 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/75 via-blue-50/60 to-sky-50/70 p-5 sm:p-6">
          <div className="flex items-center gap-2 text-[15px] font-bold text-indigo-900 sm:text-base">
            <Compass className="h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
            <span>世界经济运转规则 · {item.economicRule.title}</span>
          </div>
          <p className="mt-3 text-[15px] leading-7 text-slate-800 sm:text-base sm:leading-relaxed">
            {item.economicRule.principle}
          </p>
          {item.economicRule.analogy && (
            <p className="mt-4 flex items-start gap-2.5 rounded-xl bg-white/90 px-4 py-3.5 text-sm leading-7 text-slate-700 ring-1 ring-indigo-100 sm:text-[15px]">
              <Lightbulb className="mt-1 h-4.5 w-4.5 shrink-0 text-amber-500" aria-hidden="true" />
              <span>
                <strong className="text-indigo-800">生活类比：</strong>
                {item.economicRule.analogy}
              </span>
            </p>
          )}
        </div>
      )}

      {/* Optional Market Divergence / Watchlist Link（垂直宽松排版） */}
      {(item.marketDivergence || item.watchlistLink) && (
        <div className="mt-5 space-y-3 border-t border-[var(--border-subtle)] pt-5 text-sm leading-7 sm:text-[15px]">
          {item.marketDivergence && (
            <div className="flex items-start gap-2.5 text-slate-700">
              <Scale className="mt-1 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
              <span>
                <strong className="text-slate-900">市场分歧 / 预期差：</strong>
                {item.marketDivergence}
              </span>
            </div>
          )}
          {item.watchlistLink && (
            <div className="flex items-start gap-2.5 text-slate-700">
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
              <span>
                <strong className="text-slate-900">观察池联动：</strong>
                {item.watchlistLink}
              </span>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function DailyBriefView({
  briefs,
  selectedDate,
  onSelectDate,
  conceptsMap,
  onUpdateMastery,
  onOpenImport,
  colorScheme = 'cn',
  onPracticeTrade,
}: Props) {
  const active = briefs.find((b) => b.date === selectedDate) ?? briefs[0];
  const directionStyle = getDirectionStyle(colorScheme);

  if (!active) {
    return (
      <div className="card-surface rounded-2xl p-10 text-center">
        <p className="text-lg font-semibold text-slate-900">还没有每日市场异动数据</p>
        <p className="text-muted mt-2 text-sm">
          最新简报发布后会出现在这里。
        </p>
        {import.meta.env.DEV && (<button
          type="button"
          onClick={() => onOpenImport('daily')}
          className="tech-btn-primary mt-5 rounded-xl px-4 py-2.5 text-sm font-medium"
        >
          生成今日 Prompt / 导入 JSON
        </button>)}
      </div>
    );
  }

  const isV2 = Array.isArray(active.sectorCases) && active.sectorCases.length > 0;

  return (
    <div className="space-y-8">
      {/* DatePicker switcher bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ReportDatePicker
          kindLabel="选择日报日期"
          selectedId={active.date}
          onSelect={onSelectDate}
          options={briefs.map((b) => ({
            id: b.date,
            date: b.date,
            primaryLabel: b.date,
            title: b.title,
          }))}
        />
        <div className="hidden shrink-0 items-center gap-2.5 text-xs sm:flex">
          {active.tradingDate && (
            <span className="subtle-surface inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs font-medium text-slate-600">
              <Calendar className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              交易日 {active.tradingDate}
            </span>
          )}
          <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 font-semibold text-blue-700">
            {isV2 ? `${active.sectorCases!.length} 大板块异动` : active.category}
          </span>
        </div>
      </div>

      {/* Global Market Snapshot Strip (V2) */}
      {active.marketSnapshot && active.marketSnapshot.length > 0 && (
        <section aria-label="全球大盘与宏观指标速览">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              全球大盘与宏观风向标<span className="sm:hidden">（横向滑动查看更多）</span>
            </h2>
          </div>
          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 xl:grid-cols-5">
            {active.marketSnapshot.map((m) => {
              const mc = getMoveColors(m.changePct, colorScheme);
              const diffDate = m.tradingDate && active.tradingDate && m.tradingDate !== active.tradingDate;
              return (
                <div
                  key={m.symbol}
                  className="card-surface min-w-[162px] shrink-0 rounded-xl px-4 py-3 sm:min-w-0"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-slate-700">{m.name}</span>
                    <span className="flex shrink-0 items-center gap-1">
                      {diffDate && (
                        <span
                          title={`该市场最近收盘日为 ${m.tradingDate}`}
                          className="rounded bg-amber-50 px-1 py-0.5 font-mono text-[10px] font-medium text-amber-800"
                        >
                          {m.tradingDate!.slice(5)}
                        </span>
                      )}
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                        {m.region}
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-baseline justify-between gap-2">
                    <span className="font-mono text-base font-bold text-slate-900">{m.close}</span>
                    <span className={`font-mono text-[13px] font-bold ${mc.text}`}>
                      {m.changeDisplay}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Hero Section */}
      <section className="tech-hero rounded-2xl p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="rounded-md bg-blue-600 px-2.5 py-1 font-mono text-xs font-bold text-white">
            {isV2 ? `昨日 ${active.sectorCases!.length} 大异动复盘` : '历史单事件简报'}
          </span>
          {active.tradingDate && (
            <span className="text-muted font-mono text-xs sm:hidden">
              交易日 {active.tradingDate}
            </span>
          )}
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px] sm:leading-snug">
          {active.title}
        </h1>
        {active.summary && (
          <p className="mt-3.5 text-[15px] leading-7 text-slate-700 sm:text-base sm:leading-8">
            {active.summary}
          </p>
        )}

        {/* Quick Jump Pills */}
        {isV2 && (
          <div className="mt-6">
            <div className="text-xs font-bold tracking-wider text-blue-700 uppercase">
              今日板块异动目录（点击直达）
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {active.sectorCases!.map((sc, idx) => {
                const mc = getMoveColors(sc.sectorChangePct, colorScheme);
                const anchorId = sc.id || String(idx);
                return (
                  <a
                    key={anchorId}
                    href={`#case-${anchorId}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-blue-200/90 bg-white/95 px-3.5 py-2 text-sm font-semibold text-slate-800 transition hover:border-blue-400 hover:bg-blue-50"
                  >
                    <span className="font-mono text-xs text-blue-600">#{idx + 1}</span>
                    <span>{sc.sector}</span>
                    <span className={`font-mono text-xs font-bold ${mc.text}`}>
                      {sc.sectorChangeDisplay}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {/* Legacy V1 Objective Facts */}
        {!isV2 && active.facts && active.facts.length > 0 && (
          <div className="mt-5 space-y-3">
            <div className="text-xs font-bold tracking-wider text-blue-600 uppercase">
              客观事实底板
            </div>
            <ul className="space-y-3">
              {active.facts.map((fact, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[15px] leading-7 text-slate-800">
                  <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 font-mono text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* V2 Main Body: 5+ Sector Swing Cases */}
      {isV2 && (
        <section className="space-y-7 sm:space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold tracking-wider text-blue-700 uppercase">
              昨日 {active.sectorCases!.length} 大板块异动深度拆解
            </h2>
            <span className="text-muted text-xs sm:text-sm">实盘涨跌 → 原因新闻 → 因果链 → 经济规则</span>
          </div>
          {active.sectorCases!.map((sc, idx) => (
            <SectorCaseCard
              key={sc.id || idx}
              item={sc}
              index={idx}
              briefDate={active.date}
              briefTitle={active.title}
              colorScheme={colorScheme}
              onPracticeTrade={onPracticeTrade}
            />
          ))}
        </section>
      )}

      {/* Legacy V1 Fallback */}
      {!isV2 && active.perspectives && (
        <section className="space-y-4">
          <h2 className="text-sm font-bold tracking-wider text-blue-700 uppercase">
            多视角交叉对照（历史旧版格式）
          </h2>
          <div className="space-y-4">
            {[
              {
                key: 'western' as const,
                title: '西方主流视角',
                Icon: Globe,
                accent: 'text-blue-700',
                topBar: 'border-t-blue-600',
                data: active.perspectives.western,
              },
              {
                key: 'chinese' as const,
                title: '中文 / 产业视角',
                Icon: Landmark,
                accent: 'text-sky-700',
                topBar: 'border-t-sky-500',
                data: active.perspectives.chinese,
              },
              {
                key: 'market' as const,
                title: '金融市场定价信号',
                Icon: LineChart,
                accent: 'text-indigo-700',
                topBar: 'border-t-indigo-600',
                data: active.perspectives.market,
              },
            ].map(({ key, title, Icon, accent, topBar, data }) => (
              <article key={key} className={`card-surface flex flex-col rounded-2xl border-t-4 p-5 sm:p-6 ${topBar}`}>
                <div className={`flex items-center gap-2 text-base font-bold ${accent}`}>
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  {title}
                </div>
                <p className="mt-3 text-[15px] font-semibold leading-7 text-slate-900">{data.stance}</p>
                <ul className="text-muted mt-3 space-y-2 text-sm leading-7">
                  {data.points.map((pt, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-blue-500">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div className="subtle-surface mt-4 rounded-xl p-4 text-sm leading-relaxed">
                  <span className="font-semibold text-blue-800">底层利益 / 预期差：</span>
                  <span className="text-slate-700">{data.underlyingInterest}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* New Concepts（单栏舒展阅读卡片，避免小字拥挤） */}
      {active.newConcepts && active.newConcepts.length > 0 && (
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-bold tracking-wider text-blue-700 uppercase">
            <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
            今日提炼新知识点（标记「已掌握」后，未来自动跳过）
          </h2>
          <div className="space-y-4">
            {active.newConcepts.map((c) => {
              const stored = conceptsMap.get(c.id);
              const mastery: MasteryLevel = stored?.mastery ?? 0;
              return (
                <article key={c.id} className="card-surface rounded-2xl p-5 sm:p-7">
                  <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {c.category}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">{c.term}</h3>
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
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span className="text-muted mr-1 text-sm">掌握度：</span>
                    {([0, 1, 2, 3] as MasteryLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        aria-pressed={mastery === lvl}
                        onClick={() => onUpdateMastery(c.id, lvl, c)}
                        className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                          mastery === lvl
                            ? lvl >= 2
                              ? 'bg-sky-600 text-white shadow-sm'
                              : 'bg-blue-600 text-white shadow-sm'
                            : 'subtle-surface text-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {MASTERY_LABELS[lvl]}
                      </button>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Watchlist Impacts */}
      {active.watchlistImpacts && active.watchlistImpacts.length > 0 && (
        <section className="card-surface rounded-2xl p-5 sm:p-7">
          <h2 className="text-sm font-bold tracking-wider text-blue-700 uppercase">
            观察池龙头传导联动
          </h2>
          <div className="mt-4 space-y-3.5">
            {active.watchlistImpacts.map((imp, idx) => {
              const style = directionStyle[imp.direction] ?? directionStyle.neutral;
              const DirIcon = style.Icon;
              const market = inferSupportedMarket(imp.ticker);
              return (
                <div key={idx} className="subtle-surface rounded-xl p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-bold text-slate-900">{imp.company}</span>
                      <span className="font-mono text-xs font-semibold text-blue-600">{imp.ticker}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${style.className}`}
                      >
                        <DirIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        {style.label}
                      </span>
                      {onPracticeTrade && market && (
                        <button
                          type="button"
                          onClick={() =>
                            onPracticeTrade({
                              side: 'buy',
                              ticker: imp.ticker,
                              market,
                              name: imp.company,
                              assetType: 'stock',
                              linkedBriefId: active.date,
                              linkedBriefType: 'daily',
                              linkedBriefTitle: `${active.date} · ${active.title.slice(0, 18)}`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200 hover:bg-blue-600 hover:text-white"
                        >
                          <Wallet className="h-3 w-3" aria-hidden="true" />
                          模拟演练
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-2.5 text-[15px] leading-7 text-slate-700">{imp.transmission}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Sources */}
      {active.sources && active.sources.length > 0 && (
        <section className="card-surface rounded-2xl p-5 sm:p-6">
          <div className="text-xs font-bold tracking-wider text-blue-700 uppercase">参考信源</div>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed">
            {active.sources.map((src, i) => {
              const href = safeHttpUrl(src.url);
              return (
                <li key={i}>
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      <span>
                        {src.name}：{src.title}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="text-slate-600">
                      {src.name}：{src.title}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
