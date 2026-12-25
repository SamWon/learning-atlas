import { useEffect, useRef, useState } from 'react';
import { echarts } from '../lib/echarts';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Clock,
  Coins,
  Info,
  Lightbulb,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { BriefConceptDraft, ConceptEntry, JargonItem, MasteryLevel, WeeklyDeepDive } from '../types/schema';
import type { ColorSchemeMode, OrderDraftPreset } from '../types/portfolio';
import { getSignedMoveTone } from '../lib/colorScheme';
import { inferSupportedMarket } from '../lib/marketApi';
import { ReportDatePicker } from './ReportDatePicker';

type Props = {
  reports: WeeklyDeepDive[];
  selectedId: string;
  onSelectId: (id: string) => void;
  conceptsMap: Map<string, ConceptEntry>;
  onUpdateMastery: (conceptId: string, level: MasteryLevel, draft?: BriefConceptDraft) => void;
  colorScheme?: ColorSchemeMode;
  onOpenImport?: () => void;
  onPracticeTrade?: (preset: OrderDraftPreset) => void;
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const DEFAULT_JARGON: JargonItem[] = [
  {
    term: '营收 (Revenue)',
    plain: '公司这一季度卖产品或服务总共收进来的全部货款（还没扣任何成本和费用）。',
    example: '就像奶茶店一个月一共卖了 10 万元奶茶，这 10 万就是营收。',
  },
  {
    term: '毛利率 (Gross Margin)',
    plain: '每卖 100 块钱货，扣掉最直接的原料和生产成本后还剩多少钱。它最直接反映公司有没有定价权。',
    example: '传统制造业毛利率约 15%~25%，高端芯片或软件龙头能做到 60%~75%。',
  },
  {
    term: '净利润 (Net Income)',
    plain: '从总营收里扣掉生产成本、研发、员工工资、营销和缴税之后，真正落袋为安的纯利润。',
    example: '奶茶店卖 10 万，扣掉茶叶牛奶房租人工税费，最后老板口袋里剩 1.5 万就是净利润。',
  },
  {
    term: '经营性现金流 (OCF)',
    plain: '公司做生意真正收到银行账户里的真金白银现金，比账面净利润更难造假。',
    example: '如果净利润很高但经营现金流很低，说明可能都是“白条/应收账款”，钱还没真收到。',
  },
  {
    term: 'YoY / pct',
    plain: 'YoY = 同比（和去年同一个季度比）；pct = 百分点（用于形容毛利率等百分比指标的加减变化）。',
    example: '毛利率从 74.0% 涨到 74.6%，就记作 +0.6pct。',
  },
  {
    term: 'CapEx (资本开支)',
    plain: '企业为了未来生意扩张，提前砸钱建厂房、买服务器或建数据中心的重资产投入。',
    example: '微软、谷歌砸大钱建 AI 数据中心的 CapEx，直接变成了英伟达的营收。',
  },
];

const VERDICT_META = {
  great: { label: '表现极佳', className: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  good: { label: '稳健健康', className: 'border-blue-200 bg-blue-50 text-blue-700' },
  watch: { label: '需留意', className: 'border-amber-200 bg-amber-50 text-amber-700' },
  warn: { label: '警惕信号', className: 'border-rose-200 bg-rose-50 text-rose-700' },
};

function getSentimentMeta(colorScheme: ColorSchemeMode) {
  const upTone = getSignedMoveTone(1, colorScheme);
  const downTone = getSignedMoveTone(-1, colorScheme);
  return {
    bullish: { label: '偏利好', className: upTone.badge },
    bearish: { label: '偏谨慎', className: downTone.badge },
    neutral: { label: '中性信号', className: 'bg-slate-100 text-slate-600 border-slate-200' },
  };
}

export function WeeklyDeepDiveView({
  reports,
  selectedId,
  onSelectId,
  conceptsMap,
  onUpdateMastery,
  colorScheme = 'cn',
  onOpenImport,
  onPracticeTrade,
}: Props) {
  const active = reports.find((r) => r.id === selectedId) ?? reports[0];
  const trendRef = useRef<HTMLDivElement>(null);
  const sankeyRef = useRef<HTMLDivElement>(null);
  const [selectedJargonIdx, setSelectedJargonIdx] = useState<number>(0);
  const sentimentMeta = getSentimentMeta(colorScheme);
  const upTone = getSignedMoveTone(1, colorScheme);
  const downTone = getSignedMoveTone(-1, colorScheme);

  const jargonList = active?.jargonBuster?.length ? active.jargonBuster : DEFAULT_JARGON;
  const activeJargon = jargonList[selectedJargonIdx] ?? jargonList[0];

  useEffect(() => {
    setSelectedJargonIdx(0);
  }, [active?.id]);

  useEffect(() => {
    if (!active?.quarterlyTrend || !trendRef.current) return;
    const container = trendRef.current;
    const chart = echarts.init(container);
    const textColor = '#334155';
    const splitLineColor = '#e2edf9';
    const t = active.quarterlyTrend;

    chart.setOption({
      tooltip: {
        trigger: 'axis',
        textStyle: { fontSize: 13 },
        formatter: (params: unknown) => {
          const rows = Array.isArray(params) ? params : [];
          if (!rows.length) return '';
          const header = escapeHtml(String((rows[0] as { axisValueLabel?: string }).axisValueLabel ?? ''));
          const lines = rows.map((p) => {
            const item = p as { marker?: string; seriesName?: string; value?: unknown };
            const name = String(item.seriesName ?? '');
            const num = Number(item.value);
            const valStr = Number.isFinite(num)
              ? name.includes('%')
                ? `${num.toFixed(1)}%`
                : `${num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })} ${escapeHtml(t.unit)}`
              : '—';
            return `${item.marker ?? ''}${escapeHtml(name)}：<b>${valStr}</b>`;
          });
          return `${header}<br/>${lines.join('<br/>')}`;
        },
      },
      legend: {
        data: ['总营收', '净利润', '毛利率 (%)'],
        textStyle: { color: textColor, fontSize: 13 },
        bottom: 0,
      },
      grid: { left: 50, right: 54, top: 40, bottom: 44 },
      xAxis: {
        type: 'category',
        data: t.quarters,
        axisLabel: { color: textColor, fontSize: 12 },
        axisLine: { lineStyle: { color: '#cbd5e1' } },
      },
      yAxis: [
        {
          type: 'value',
          name: t.unit,
          nameTextStyle: { color: textColor, fontSize: 12 },
          axisLabel: { color: textColor, fontSize: 12 },
          splitLine: { lineStyle: { color: splitLineColor } },
        },
        {
          type: 'value',
          name: '毛利率 %',
          nameTextStyle: { color: textColor, fontSize: 12 },
          axisLabel: { color: textColor, fontSize: 12, formatter: '{value}%' },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: '总营收',
          type: 'bar',
          barMaxWidth: 38,
          data: t.revenue,
          itemStyle: { color: '#2563eb', borderRadius: [6, 6, 0, 0] },
        },
        {
          name: '净利润',
          type: 'bar',
          barMaxWidth: 38,
          data: t.netIncome,
          itemStyle: { color: '#0ea5e9', borderRadius: [6, 6, 0, 0] },
        },
        {
          name: '毛利率 (%)',
          type: 'line',
          yAxisIndex: 1,
          data: t.grossMarginPct,
          smooth: true,
          symbolSize: 8,
          itemStyle: { color: '#1e3a8a' },
          lineStyle: { width: 3, color: '#1e3a8a' },
        },
      ],
    });

    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(container);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [active]);

  useEffect(() => {
    if (!active?.revenueFlow || !sankeyRef.current) return;
    const container = sankeyRef.current;
    const chart = echarts.init(container);

    const buildOption = (w: number) => {
      const compact = w < 460;
      return {
        color: ['#1d4ed8', '#2563eb', '#0284c7', '#0ea5e9', '#38bdf8', '#6366f1', '#1e40af'],
        tooltip: {
          trigger: 'item',
          textStyle: { fontSize: 13 },
          formatter: (params: { name?: string; value?: number }) => {
            const safeName = escapeHtml(String(params.name ?? ''));
            const safeUnit = escapeHtml(String(active.revenueFlow?.unit ?? ''));
            const val = Number(params.value);
            const fmtVal = Number.isFinite(val)
              ? val.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
              : '';
            return `${safeName}: ${fmtVal} ${safeUnit}`;
          },
        },
        series: [
          {
            type: 'sankey',
            layout: 'none',
            draggable: false,
            left: compact ? 8 : 16,
            right: compact ? 108 : 160,
            top: 16,
            bottom: 16,
            nodeWidth: compact ? 14 : 18,
            nodeGap: compact ? 14 : 18,
            emphasis: { focus: 'adjacency' },
            nodeAlign: 'justify',
            data: active.revenueFlow!.nodes,
            links: active.revenueFlow!.links,
            label: {
              color: '#0f172a',
              fontSize: compact ? 11 : 13,
              fontWeight: 600,
              overflow: 'truncate',
              width: compact ? 96 : 146,
            },
            lineStyle: { color: 'gradient', curveness: 0.45, opacity: 0.42 },
          },
        ],
      };
    };

    chart.setOption(buildOption(container.clientWidth));

    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? container.clientWidth;
      chart.setOption(buildOption(w));
      chart.resize();
    });
    ro.observe(container);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [active]);

  if (!active) {
    return (
      <div className="card-surface rounded-2xl p-10 text-center">
        <p className="text-lg font-semibold text-slate-900">还没有周末财报专题</p>
        <p className="text-muted mt-2 text-sm">
          可以在「龙头观察池」中选中任意公司一键生成小白财报 Prompt，或运行{' '}
          <code className="font-mono text-blue-700">fetch_weekly_earnings.py</code> 自动拉取真实季报。
        </p>
        {onOpenImport && (
          <button
            type="button"
            onClick={onOpenImport}
            className="tech-btn-primary mt-5 rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            生成财报 Prompt / 导入 JSON
          </button>
        )}
      </div>
    );
  }

  const lessonMastery: MasteryLevel = active.financialLesson
    ? conceptsMap.get(active.financialLesson.id)?.mastery ?? 0
    : 0;
  const supportedMarket = inferSupportedMarket(active.ticker);

  return (
    <div className="space-y-8">
      {/* DatePicker report switcher bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ReportDatePicker
          kindLabel="选择周报日期"
          selectedId={active.id}
          onSelect={onSelectId}
          options={reports.map((r) => ({
            id: r.id,
            date: r.publishedDate,
            primaryLabel: r.publishedDate,
            secondaryLabel: `${r.week} · ${r.ticker}`,
            title: `${r.company} · ${r.period}`,
          }))}
        />
        <span className="subtle-surface hidden shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-blue-700 sm:inline-flex">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          小白精读 · 约 {active.readingMinutes ?? 15} 分钟
        </span>
      </div>

      {/* Hero + Beginner 30-Second Intro（垂直宽栏展示，阅读极度轻松） */}
      <section className="tech-hero rounded-2xl p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-md bg-blue-600 px-2.5 py-1 font-mono text-xs font-bold text-white">
              {active.ticker}
            </span>
            <span className="rounded-md border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-700 sm:text-sm">
              {active.businessModelTag}
            </span>
            <span className="text-muted text-xs sm:text-sm">{active.period}</span>
          </div>
          {onPracticeTrade && supportedMarket && (
            <button
              type="button"
              onClick={() =>
                onPracticeTrade({
                  side: 'buy',
                  ticker: active.ticker,
                  market: supportedMarket,
                  name: active.company,
                  assetType: 'stock',
                  linkedBriefId: active.id,
                  linkedBriefType: 'weekly',
                  linkedBriefTitle: `${active.company} · ${active.period}财报`,
                  prefillThesis: `精读 ${active.company} ${active.period} 财报后计划跟踪/建仓：`,
                })
              }
              className="tech-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              去模拟盘演练 {active.ticker}
            </button>
          )}
        </div>

        <h1 className="mt-3.5 text-2xl font-bold text-slate-900 sm:text-[28px] sm:leading-snug">
          {active.company} · 小白财报体检报告
        </h1>

        {active.dataSourceNote && (
          <p className="mt-2 font-mono text-xs text-blue-700/85">{active.dataSourceNote}</p>
        )}

        {/* 先讲人话再看数字（全宽垂直卡片） */}
        {active.beginnerIntro ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-blue-200/90 bg-white/95 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-blue-800 sm:text-[15px]">
                <Coins className="h-4.5 w-4.5 text-blue-600" aria-hidden="true" />
                30 秒看懂它怎么赚钱
              </div>
              <p className="mt-2 text-[15px] leading-7 text-slate-800 sm:text-base sm:leading-relaxed">
                {active.beginnerIntro.howItMakesMoney}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200/90 bg-white/95 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800 sm:text-[15px]">
                <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" aria-hidden="true" />
                本季财报一句话体检
              </div>
              <p className="mt-2 text-[15px] leading-7 text-slate-800 sm:text-base sm:leading-relaxed">
                {active.beginnerIntro.oneLineVerdict}
              </p>
            </div>

            <div className="rounded-xl border border-indigo-200/90 bg-white/95 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-indigo-800 sm:text-[15px]">
                <Sparkles className="h-4.5 w-4.5 text-indigo-600" aria-hidden="true" />
                小白最该记住的一件事
              </div>
              <p className="mt-2 text-[15px] leading-7 text-slate-800 sm:text-base sm:leading-relaxed">
                {active.beginnerIntro.keyTakeaway}
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-[15px] leading-7 text-slate-700 sm:text-base sm:leading-8">
            {active.executiveSummary}
          </p>
        )}

        {active.beginnerIntro && (
          <p className="mt-5 rounded-xl bg-white/80 px-4 py-4 text-[15px] leading-7 text-slate-700 ring-1 ring-blue-100 sm:px-5 sm:text-base sm:leading-relaxed">
            <strong className="text-slate-900">本季核心摘要：</strong>
            {active.executiveSummary}
          </p>
        )}
      </section>

      {/* Interactive Jargon Buster */}
      <section className="card-surface rounded-2xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg">
            <Info className="h-5 w-5 text-blue-600" aria-hidden="true" />
            行话秒懂词典（点一下专业词，立刻翻译成人话）
          </h2>
          <span className="text-muted text-xs sm:text-sm">共 {jargonList.length} 个本页高频词</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {jargonList.map((item, idx) => (
            <button
              key={item.term}
              type="button"
              aria-pressed={selectedJargonIdx === idx}
              onClick={() => setSelectedJargonIdx(idx)}
              className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                selectedJargonIdx === idx
                  ? 'tech-btn-primary'
                  : 'subtle-surface text-slate-700 hover:border-blue-400 hover:text-blue-700'
              }`}
            >
              {item.term}
            </button>
          ))}
        </div>

        {activeJargon && (
          <div className="mt-4 rounded-xl border border-blue-200/80 bg-blue-50/50 p-4 sm:p-5">
            <div className="text-base font-bold text-blue-900">{activeJargon.term}</div>
            <p className="mt-2 text-[15px] leading-7 text-slate-800 sm:text-base sm:leading-relaxed">
              {activeJargon.plain}
            </p>
            {activeJargon.example && (
              <p className="text-muted mt-2.5 text-sm leading-7 sm:text-[15px]">
                <strong className="text-slate-800">举个例子：</strong>
                {activeJargon.example}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Key Metrics with Plain Explanations & Industry Benchmarks */}
      <section className="space-y-4">
        <h2 className="text-sm font-bold tracking-wider text-blue-700 uppercase">
          核心指标体检卡（含大白话翻译 + 行业对照尺）
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {active.keyMetrics.map((m, idx) => {
            const verdict = m.verdict ? VERDICT_META[m.verdict] : null;
            return (
              <article key={idx} className="card-surface flex flex-col rounded-2xl p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-slate-800">{m.label}</span>
                  {verdict && (
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${verdict.className}`}
                    >
                      {verdict.label}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-baseline gap-3">
                  <span className="font-mono text-3xl font-bold text-slate-900">{m.value}</span>
                  <span
                    className={`rounded-lg border px-2 py-0.5 font-mono text-sm font-bold ${
                      m.trend === 'up'
                        ? upTone.badge
                        : m.trend === 'down'
                          ? downTone.badge
                          : 'border-sky-200 bg-sky-50 text-sky-700'
                    }`}
                  >
                    {m.yoy}
                  </span>
                </div>

                {m.note && (
                  <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-700">
                    {m.note}
                  </p>
                )}

                {(m.plainExplanation || m.benchmark) && (
                  <div className="mt-4 space-y-3 border-t border-[var(--border-subtle)] pt-4 text-sm leading-7">
                    {m.plainExplanation && (
                      <div className="subtle-surface rounded-xl px-4 py-3 text-slate-700">
                        <strong className="text-blue-800">大白话：</strong>
                        {m.plainExplanation}
                      </div>
                    )}
                    {m.benchmark && (
                      <div className="rounded-xl bg-amber-50/75 px-4 py-3 text-slate-700 ring-1 ring-amber-200/70">
                        <strong className="text-amber-900">行业对照尺：</strong>
                        {m.benchmark}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Post-Earnings Market Reaction（全宽垂直舒展排版） */}
      {active.marketReaction && (
        <section className="card-surface rounded-2xl border-l-4 border-l-indigo-600 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-indigo-900 sm:text-lg">
              <TrendingUp className="h-5 w-5 text-indigo-600" aria-hidden="true" />
              发完财报，股价为什么这样走？（财报与股市的真实联动）
            </h2>
            <span className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 font-mono text-xs font-bold text-indigo-700 sm:text-sm">
              {active.marketReaction.priceMove}
            </span>
          </div>
          <div className="mt-5 space-y-4">
            <div className="subtle-surface rounded-xl p-4 sm:p-5">
              <div className="text-sm font-bold text-slate-900 sm:text-[15px]">市场资金的真实逻辑</div>
              <p className="mt-2 text-[15px] leading-7 text-slate-700 sm:text-base sm:leading-relaxed">
                {active.marketReaction.whyMarketReacted}
              </p>
            </div>
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/55 p-4 sm:p-5">
              <div className="text-sm font-bold text-indigo-900 sm:text-[15px]">华尔街盯着的关键「预期差」</div>
              <p className="mt-2 text-[15px] leading-7 text-slate-700 sm:text-base sm:leading-relaxed">
                {active.marketReaction.expectationGap}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Charts + Beginner Reading Guides（每张图独占全宽一行，大号清晰不拥挤！） */}
      <div className="space-y-7">
        {active.quarterlyTrend && (
          <section className="card-surface flex min-w-0 flex-col overflow-hidden rounded-2xl p-5 sm:p-7">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              季度营收 / 净利润与毛利率趋势
            </h2>
            <p className="text-muted mt-2 text-sm leading-7 sm:text-[15px]">
              {active.chartGuides?.trendGuide?.howToRead ??
                '看图口诀：深蓝柱 = 一季总收入，浅蓝柱 = 最后纯利润，黑折线 = 每卖 100 块扣掉直接成本还剩多少（毛利率）。'}
            </p>
            <div ref={trendRef} className="mt-4 h-72 w-full min-w-0 sm:h-88" />
            {active.chartGuides?.trendGuide?.takeaways && (
              <div className="subtle-surface mt-5 rounded-xl p-4 sm:p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-blue-900 sm:text-[15px]">
                  <Lightbulb className="h-4.5 w-4.5 text-amber-500" aria-hidden="true" />
                  这张图给小白的结论
                </div>
                <ul className="mt-2.5 space-y-2.5 text-[15px] leading-7 text-slate-700 sm:text-base sm:leading-relaxed">
                  {active.chartGuides.trendGuide.takeaways.map((tk, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-blue-600">•</span>
                      <span>{tk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {active.revenueFlow && (
          <section className="card-surface flex min-w-0 flex-col overflow-hidden rounded-2xl p-5 sm:p-7">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              单季赚钱与花钱流向（桑基图）
            </h2>
            <p className="text-muted mt-2 text-sm leading-7 sm:text-[15px]">
              {active.chartGuides?.sankeyGuide?.howToRead ??
                '看图口诀：把营收想成水流，线越粗钱越多；从左到右展示「钱怎么赚进来 → 扣掉各项开销 → 最后剩下多少纯利润」。'}
            </p>
            <div ref={sankeyRef} className="mt-4 h-72 w-full min-w-0 sm:h-88" />

            {/* 每卖 100 元钱流向拆解 */}
            {active.chartGuides?.sankeyGuide?.per100Breakdown && (
              <div className="mt-5 rounded-2xl border border-blue-200/80 bg-blue-50/45 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-blue-900 sm:text-[15px]">
                  <Activity className="h-4.5 w-4.5 text-blue-600" aria-hidden="true" />
                  翻译成大白话：每卖出 100 元，钱流去哪儿了？
                </div>
                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  {active.chartGuides.sankeyGuide.per100Breakdown.map((item, idx) => (
                    <div key={idx} className="rounded-xl bg-white/95 p-4 ring-1 ring-blue-100">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 sm:text-[15px]">{item.label}</span>
                        <span className="font-mono text-base font-bold text-blue-700">{item.amount}</span>
                      </div>
                      <p className="text-muted mt-1.5 text-sm leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {active.chartGuides?.sankeyGuide?.takeaways && (
              <ul className="mt-4 space-y-2 text-[15px] leading-7 text-slate-700">
                {active.chartGuides.sankeyGuide.takeaways.map((tk, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-blue-600">•</span>
                    <span>{tk}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      {/* Management Signals（全宽舒展卡片） */}
      <section className="card-surface rounded-2xl p-5 sm:p-7">
        <h2 className="text-sm font-bold tracking-wider text-blue-700 uppercase">
          管理层话里藏着什么信号？
        </h2>
        <div className="mt-4 space-y-4">
          {(active.managementSignals ?? []).map((sig, i) => {
            const sm = sentimentMeta[sig.sentiment] ?? sentimentMeta.neutral;
            return (
              <div key={i} className="subtle-surface rounded-xl p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="flex-1 text-[15px] font-bold leading-7 text-slate-900 sm:text-base">
                    {sig.signal}
                  </p>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${sm.className}`}
                  >
                    {sm.label}
                  </span>
                </div>
                <p className="mt-2.5 text-[15px] leading-7 text-slate-700">
                  <strong className="text-blue-800">大白话解读：</strong>
                  {sig.interpretation}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Moat & Risks（全宽上下分区，字大好读） */}
      <section className="card-surface space-y-6 rounded-2xl p-5 sm:p-7">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-blue-800 sm:text-lg">
            <ShieldCheck className="h-5 w-5 text-blue-600" aria-hidden="true" />
            本季印证的护城河（别人为什么抢不走生意？）
          </h2>
          <ul className="mt-3.5 space-y-3 text-[15px] leading-7 sm:text-base sm:leading-relaxed">
            {(active.moatAndRisks?.moatCheck ?? []).map((item, i) => (
              <li key={i} className="rounded-xl bg-blue-50/55 px-4 py-3.5 text-slate-800">
                • {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t border-[var(--border-subtle)] pt-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-rose-700 sm:text-lg">
            <ShieldAlert className="h-5 w-5 text-rose-600" aria-hidden="true" />
            需要持续盯防的风险裂痕（未来可能在哪栽跟头？）
          </h2>
          <ul className="mt-3.5 space-y-3 text-[15px] leading-7 sm:text-base sm:leading-relaxed">
            {(active.moatAndRisks?.riskWatch ?? []).map((item, i) => (
              <li key={i} className="rounded-xl bg-rose-50/55 px-4 py-3.5 text-slate-800">
                • {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Financial Lesson */}
      {active.financialLesson && (
        <section className="card-surface rounded-2xl p-5 sm:p-7">
          <div className="flex items-center gap-2 text-base font-bold text-blue-800 sm:text-lg">
            <BookOpen className="h-5 w-5 text-blue-600" aria-hidden="true" />
            本周财务小课堂：{active.financialLesson.term}
          </div>
          <p className="mt-3 text-[15px] font-semibold leading-7 text-slate-900 sm:text-base">
            {active.financialLesson.oneLiner}
          </p>
          <p className="text-muted mt-2.5 text-[15px] leading-7 sm:text-base sm:leading-relaxed">
            {active.financialLesson.explanation}
          </p>
          {active.financialLesson.analogy && (
            <p className="subtle-surface mt-4 rounded-xl px-4 py-3.5 text-sm leading-7 text-slate-700 sm:text-[15px]">
              <strong className="text-blue-800">生活类比：</strong>
              {active.financialLesson.analogy}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-muted mr-1 text-sm">掌握度：</span>
            {([0, 1, 2, 3] as MasteryLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                aria-pressed={lessonMastery === lvl}
                onClick={() => onUpdateMastery(active.financialLesson!.id, lvl, active.financialLesson)}
                className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                  lessonMastery === lvl
                    ? lvl >= 2
                      ? 'bg-sky-600 text-white'
                      : 'bg-blue-600 text-white'
                    : 'subtle-surface text-slate-700 hover:border-blue-400'
                }`}
              >
                {['陌生', '了解', '已掌握', '融会贯通'][lvl]}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
