import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { BookOpen, Clock, HelpCircle, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { ConceptEntry, MasteryLevel, WeeklyDeepDive } from '../types/schema';

type Props = {
  reports: WeeklyDeepDive[];
  selectedId: string;
  onSelectId: (id: string) => void;
  conceptsMap: Map<string, ConceptEntry>;
  onUpdateMastery: (conceptId: string, level: MasteryLevel) => void;
};

export function WeeklyDeepDiveView({
  reports,
  selectedId,
  onSelectId,
  conceptsMap,
  onUpdateMastery,
}: Props) {
  const active = reports.find((r) => r.id === selectedId) ?? reports[0];
  const trendRef = useRef<HTMLDivElement>(null);
  const sankeyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active?.quarterlyTrend || !trendRef.current) return;
    const chart = echarts.init(trendRef.current);
    const textColor = '#334155';
    const splitLineColor = '#e2edf9';
    const t = active.quarterlyTrend;

    chart.setOption({
      tooltip: { trigger: 'axis' },
      legend: {
        data: ['营收', '净利润', '毛利率 (%)'],
        textStyle: { color: textColor },
        bottom: 0,
      },
      grid: { left: 48, right: 50, top: 32, bottom: 40 },
      xAxis: {
        type: 'category',
        data: t.quarters,
        axisLabel: { color: textColor },
        axisLine: { lineStyle: { color: '#cbd5e1' } },
      },
      yAxis: [
        {
          type: 'value',
          name: t.unit,
          nameTextStyle: { color: textColor, fontSize: 11 },
          axisLabel: { color: textColor },
          splitLine: { lineStyle: { color: splitLineColor } },
        },
        {
          type: 'value',
          name: '毛利率 %',
          nameTextStyle: { color: textColor, fontSize: 11 },
          axisLabel: { color: textColor, formatter: '{value}%' },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: '营收',
          type: 'bar',
          data: t.revenue,
          itemStyle: { color: '#2563eb', borderRadius: [6, 6, 0, 0] },
        },
        {
          name: '净利润',
          type: 'bar',
          data: t.netIncome,
          itemStyle: { color: '#0ea5e9', borderRadius: [6, 6, 0, 0] },
        },
        {
          name: '毛利率 (%)',
          type: 'line',
          yAxisIndex: 1,
          data: t.grossMarginPct,
          smooth: true,
          itemStyle: { color: '#1e3a8a' },
          lineStyle: { width: 3, color: '#1e3a8a' },
        },
      ],
    });

    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(trendRef.current);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [active]);

  useEffect(() => {
    if (!active?.revenueFlow || !sankeyRef.current) return;
    const chart = echarts.init(sankeyRef.current);

    chart.setOption({
      color: ['#1d4ed8', '#2563eb', '#0284c7', '#0ea5e9', '#38bdf8', '#6366f1', '#1e40af'],
      tooltip: {
        trigger: 'item',
        formatter: (params: { name?: string; value?: number }) =>
          `${params.name ?? ''}: ${params.value ?? ''} ${active.revenueFlow?.unit ?? ''}`,
      },
      series: [
        {
          type: 'sankey',
          layout: 'none',
          emphasis: { focus: 'adjacency' },
          nodeAlign: 'justify',
          data: active.revenueFlow.nodes,
          links: active.revenueFlow.links,
          label: { color: '#0f172a', fontSize: 12, fontWeight: 500 },
          lineStyle: { color: 'gradient', curveness: 0.45, opacity: 0.4 },
        },
      ],
    });

    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(sankeyRef.current);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [active]);

  if (!active) {
    return (
      <div className="card-surface rounded-2xl p-10 text-center">
        <p className="text-lg font-semibold text-slate-900">还没有周末财报专题</p>
        <p className="text-muted mt-2 text-sm">可以在「龙头观察池」中选中任意公司一键生成财报分析 Prompt。</p>
      </div>
    );
  }

  const lessonMastery: MasteryLevel = active.financialLesson
    ? conceptsMap.get(active.financialLesson.id)?.mastery ?? 0
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {reports.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectId(r.id)}
              className={`rounded-xl px-3 py-1.5 font-mono text-xs font-semibold transition ${
                r.id === active.id
                  ? 'tech-btn-primary'
                  : 'card-surface text-slate-700 hover:border-blue-400'
              }`}
            >
              {r.week} · {r.ticker}
            </button>
          ))}
        </div>
        <span className="subtle-surface inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-blue-700">
          <Clock className="h-3.5 w-3.5" />
          周末 {active.readingMinutes ?? 20} 分钟商业精读
        </span>
      </div>

      {/* Header & Summary */}
      <section className="tech-hero rounded-2xl p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-blue-600 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
            {active.ticker}
          </span>
          <span className="rounded-md border border-blue-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-blue-700">
            {active.businessModelTag}
          </span>
          <span className="text-muted text-xs">{active.period}</span>
        </div>
        <h2 className="mt-2.5 text-2xl font-bold text-slate-900">{active.company} 财报与商业模式解剖</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-700">{active.executiveSummary}</p>

        {/* Key Metrics */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {active.keyMetrics.map((m, idx) => (
            <div key={idx} className="rounded-xl border border-blue-200/80 bg-white/95 p-4">
              <div className="text-muted text-xs font-medium">{m.label}</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-xl font-bold text-slate-900">{m.value}</span>
                <span
                  className={`font-mono text-xs font-bold ${
                    m.trend === 'up'
                      ? 'text-blue-600'
                      : m.trend === 'down'
                        ? 'text-rose-600'
                        : 'text-sky-600'
                  }`}
                >
                  {m.yoy}
                </span>
              </div>
              {m.note && <div className="text-muted mt-1 text-xs">{m.note}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        {active.quarterlyTrend && (
          <section className="card-surface rounded-2xl p-5">
            <h3 className="text-sm font-bold text-slate-900">季度营收 / 净利润与毛利率趋势</h3>
            <div ref={trendRef} className="mt-3 h-72 w-full" />
          </section>
        )}
        {active.revenueFlow && (
          <section className="card-surface rounded-2xl p-5">
            <h3 className="text-sm font-bold text-slate-900">单季营收与利润流向（桑基图）</h3>
            <div ref={sankeyRef} className="mt-3 h-72 w-full" />
          </section>
        )}
      </div>

      {/* Management Signals + Moat & Risks */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card-surface rounded-2xl p-5">
          <h3 className="font-mono text-xs font-bold tracking-wider text-blue-700 uppercase">
            SIGNALS · 管理层与资本开支信号
          </h3>
          <div className="mt-3 space-y-3">
            {active.managementSignals.map((sig, i) => (
              <div key={i} className="subtle-surface rounded-xl p-3.5">
                <p className="text-sm font-semibold text-slate-900">{sig.signal}</p>
                <p className="text-muted mt-1.5 text-xs leading-relaxed">→ {sig.interpretation}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="card-surface space-y-4 rounded-2xl p-5">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-blue-700">
              <ShieldCheck className="h-4 w-4" />
              本季印证的护城河
            </h3>
            <ul className="text-muted mt-2 space-y-1.5 text-xs leading-relaxed">
              {active.moatAndRisks.moatCheck.map((item, i) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
          </div>
          <div className="border-t border-[var(--border-subtle)] pt-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-rose-600">
              <ShieldAlert className="h-4 w-4" />
              需要持续盯防的风险裂痕
            </h3>
            <ul className="text-muted mt-2 space-y-1.5 text-xs leading-relaxed">
              {active.moatAndRisks.riskWatch.map((item, i) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Financial Lesson + Reflection */}
      <div className="grid gap-4 md:grid-cols-2">
        {active.financialLesson && (
          <section className="card-surface rounded-2xl p-5">
            <div className="flex items-center gap-1.5 text-sm font-bold text-blue-700">
              <BookOpen className="h-4 w-4" />
              本周财务小课堂：{active.financialLesson.term}
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900">{active.financialLesson.oneLiner}</p>
            <p className="text-muted mt-2 text-xs leading-relaxed">{active.financialLesson.explanation}</p>
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="text-muted mr-1 text-xs">掌握度：</span>
              {([0, 1, 2, 3] as MasteryLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onUpdateMastery(active.financialLesson!.id, lvl)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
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

        {active.reflectionQuestion && (
          <section className="card-surface rounded-2xl border-l-4 border-l-sky-500 p-5">
            <div className="flex items-center gap-1.5 text-sm font-bold text-sky-700">
              <HelpCircle className="h-4 w-4" />
              周末商业思考题
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-800">{active.reflectionQuestion}</p>
          </section>
        )}
      </div>
    </div>
  );
}
