import { useEffect, useMemo, useRef, useState } from 'react';
import { echarts } from '../../lib/echarts';
import type {
  ColorSchemeMode,
  MarketCache,
  PortfolioDailySnapshot,
  PortfolioSummary,
} from '../../types/portfolio';
import { findClosestSeriesValue } from '../../lib/portfolioEngine';
import { getUpDownPalette } from '../../lib/colorScheme';

function fmtSignedCNY(val: number): string {
  const sign = val < 0 ? '-' : val > 0 ? '+' : '';
  return `${sign}¥${Math.abs(val).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

type Props = {
  summary: PortfolioSummary;
  snapshots: PortfolioDailySnapshot[];
  marketCache: MarketCache;
  colorScheme: ColorSchemeMode;
};

export function PortfolioCharts({ summary, snapshots, marketCache, colorScheme }: Props) {
  const navChartRef = useRef<HTMLDivElement>(null);
  const attributionChartRef = useRef<HTMLDivElement>(null);
  const allocChartRef = useRef<HTMLDivElement>(null);
  const [allocView, setAllocView] = useState<'exposure' | 'market'>('exposure');

  const usdFxHistory = useMemo(
    () => marketCache.fxHistory?.USD ?? [],
    [marketCache.fxHistory?.USD],
  );
  const benchmarksFxAdjusted = usdFxHistory.length > 0;

  // 1. 账户收益率 vs 影子大盘折线图（海外基准纳入历史 USD/CNY 汇率折算为人民币口径）
  useEffect(() => {
    const el = navChartRef.current;
    if (!el) return;
    const chart = echarts.init(el);

    const dates = snapshots.map((s) => s.date);
    const portfolioPct = snapshots.map((s) => Number(((s.twrIndex - 1) * 100).toFixed(2)));

    const buildBenchPct = (ticker: string, isUsd: boolean) => {
      const series = marketCache.benchmarkHistory?.[ticker] ?? [];
      if (!series.length || !dates.length) return dates.map(() => 0);

      const valueAt = (d: string) => {
        const px = findClosestSeriesValue(series, d) ?? series[0].close;
        if (!isUsd || !usdFxHistory.length) return px;
        const fx = findClosestSeriesValue(usdFxHistory, d) ?? marketCache.fxRates.USD ?? 7.0;
        return px * fx;
      };

      const base = valueAt(dates[0]);
      if (!base || base <= 0) return dates.map(() => 0);
      return dates.map((d) => Number((((valueAt(d) - base) / base) * 100).toFixed(2)));
    };

    chart.setOption({
      tooltip: {
        trigger: 'axis',
        valueFormatter: (v: unknown) => `${Number(v).toFixed(2)}%`,
      },
      legend: {
        bottom: 0,
        textStyle: { fontSize: 12, color: '#475569' },
      },
      grid: { left: 48, right: 18, top: 20, bottom: 42 },
      xAxis: {
        type: 'category',
        data: dates,
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        axisLabel: { color: '#64748b', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#64748b', fontSize: 11, formatter: '{value}%' },
        splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } },
      },
      series: [
        {
          name: '我的模拟盘 (TWR)',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: { width: 3, color: '#2563eb' },
          itemStyle: { color: '#2563eb' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(37,99,235,0.20)' },
              { offset: 1, color: 'rgba(37,99,235,0.01)' },
            ]),
          },
          data: portfolioPct,
        },
        {
          name: '沪深300 ETF',
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1.8, type: 'dashed', color: '#f59e0b' },
          itemStyle: { color: '#f59e0b' },
          data: buildBenchPct('510300.SS', false),
        },
        {
          name: benchmarksFxAdjusted ? '标普500 (人民币口径)' : '标普500 (SPY)',
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1.8, type: 'dashed', color: '#10b981' },
          itemStyle: { color: '#10b981' },
          data: buildBenchPct('SPY', true),
        },
        {
          name: benchmarksFxAdjusted ? '纳指100 (人民币口径)' : '纳指100 (QQQ)',
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1.8, type: 'dashed', color: '#8b5cf6' },
          itemStyle: { color: '#8b5cf6' },
          data: buildBenchPct('QQQ', true),
        },
      ],
    });

    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [snapshots, marketCache, benchmarksFxAdjusted, usdFxHistory]);

  // 2. 收益归因柱状图（使用未扣费的纯粹股价涨跌 grossPricePnlTotalCNY，保证四柱恒等于税前总收益、绝不双扣手续费）
  useEffect(() => {
    const el = attributionChartRef.current;
    if (!el) return;
    const chart = echarts.init(el);
    const palette = getUpDownPalette(colorScheme);

    const items = [
      { name: '股价涨跌', value: summary.grossPricePnlTotalCNY },
      { name: '汇率损益', value: summary.fxPnlTotalCNY },
      { name: '累计分红', value: summary.totalDividendsCNY },
      { name: '交易费/点差', value: -summary.totalFeesPaidCNY },
      {
        name: summary.totalTaxPaidCNY > 0 ? '境外个税' : '预估境外税',
        value: -(summary.totalUnpaidOverseasTaxCNY + summary.totalTaxPaidCNY),
      },
    ];

    const buildOption = (width: number) => ({
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        valueFormatter: (v: unknown) => fmtSignedCNY(Number(v)),
      },
      grid: { left: 52, right: 12, top: 20, bottom: width < 380 ? 44 : 32 },
      xAxis: {
        type: 'category',
        data: items.map((i) => i.name),
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        axisLabel: {
          color: '#475569',
          fontSize: width < 380 ? 10 : 11,
          interval: 0,
          rotate: width < 380 ? 18 : 0,
        },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#64748b',
          fontSize: 11,
          formatter: (val: number) =>
            Math.abs(val) >= 1000 ? `${(val / 1000).toFixed(1)}k` : `${val}`,
        },
        splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } },
      },
      series: [
        {
          type: 'bar',
          barMaxWidth: 34,
          data: items.map((i) => ({
            value: Number(i.value.toFixed(2)),
            itemStyle: {
              color: i.value >= 0 ? palette.up.hex : palette.down.hex,
              borderRadius: i.value >= 0 ? [6, 6, 0, 0] : [0, 0, 6, 6],
            },
          })),
        },
      ],
    });

    chart.setOption(buildOption(el.clientWidth));

    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? el.clientWidth;
      chart.setOption(buildOption(w));
      chart.resize();
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [summary, colorScheme]);

  // 3. 资产配置环形图（默认按穿透后的真实底层市场暴露，避免把 A 股纳指 ETF 算成 A 股资产）
  useEffect(() => {
    const el = allocChartRef.current;
    if (!el) return;
    const chart = echarts.init(el);

    const data =
      allocView === 'exposure'
        ? [
            { name: 'A股底层暴露', value: summary.exposureAllocation.CN, itemStyle: { color: '#2563eb' } },
            { name: '港股/中概暴露', value: summary.exposureAllocation.HK, itemStyle: { color: '#0ea5e9' } },
            { name: '美股底层暴露', value: summary.exposureAllocation.US, itemStyle: { color: '#6366f1' } },
            { name: '黄金/全球资产', value: summary.exposureAllocation.GLOBAL, itemStyle: { color: '#f59e0b' } },
            { name: '人民币现金', value: summary.exposureAllocation.CASH, itemStyle: { color: '#cbd5e1' } },
          ].filter((d) => d.value > 0)
        : [
            { name: 'A股账户标的', value: summary.marketAllocation.CN, itemStyle: { color: '#2563eb' } },
            { name: '港股账户标的', value: summary.marketAllocation.HK, itemStyle: { color: '#0ea5e9' } },
            { name: '美股账户标的', value: summary.marketAllocation.US, itemStyle: { color: '#6366f1' } },
            { name: '人民币现金', value: summary.marketAllocation.CASH, itemStyle: { color: '#cbd5e1' } },
          ].filter((d) => d.value > 0);

    chart.setOption({
      tooltip: {
        trigger: 'item',
        formatter: (params: { name?: string; value?: number; percent?: number }) => {
          const val = Number(params.value ?? 0);
          const pct = Number(params.percent ?? 0);
          return `${params.name ?? ''}<br/>¥${val.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${pct.toFixed(1)}%)`;
        },
      },
      legend: {
        bottom: 0,
        textStyle: { fontSize: 12, color: '#475569' },
      },
      series: [
        {
          type: 'pie',
          radius: ['46%', '72%'],
          center: ['50%', '43%'],
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          data,
        },
      ],
    });

    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [summary, allocView]);

  return (
    <div className="space-y-4">
      <div className="card-surface rounded-2xl p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">账户净值与基准走势</h3>
            <p className="text-muted text-xs">
              {benchmarksFxAdjusted
                ? '账户按时间加权收益展示，标普500/纳指100 已按历史 USD/CNY 汇率折算为人民币同口径。'
                : '账户按时间加权收益展示；运行每日更新脚本后将自动补齐历史汇率折算。'}
            </p>
          </div>
          <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-blue-700">
            共 {snapshots.length} 个净值日
          </span>
        </div>
        {snapshots.length < 2 ? (
          <p className="py-8 text-center text-sm text-slate-500">积累两个净值日后显示走势。</p>
        ) : (
          <div ref={navChartRef} className="h-64 w-full" />
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="card-surface rounded-2xl p-4 sm:p-5">
          <h3 className="text-sm font-bold text-slate-900">收益归因拆解（CNY）</h3>
          <p className="text-muted mb-2 text-xs">看清赚的是股价还是汇率，以及被费用/税费吃掉了多少</p>
          <div ref={attributionChartRef} className="h-56 w-full" />
        </div>

        <div className="card-surface rounded-2xl p-4 sm:p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">资产配置分布</h3>
              <p className="text-muted text-xs">
                {allocView === 'exposure'
                  ? '已穿透跨境 ETF（如 A股纳指ETF 归入美股暴露）'
                  : '按证券上市交易市场分类'}
              </p>
            </div>
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-[11px]">
              <button
                type="button"
                aria-pressed={allocView === 'exposure'}
                onClick={() => setAllocView('exposure')}
                className="rounded-md px-2 py-1 font-semibold text-slate-600 aria-pressed:bg-white aria-pressed:text-blue-700 aria-pressed:shadow-xs"
              >
                真实暴露
              </button>
              <button
                type="button"
                aria-pressed={allocView === 'market'}
                onClick={() => setAllocView('market')}
                className="rounded-md px-2 py-1 font-semibold text-slate-600 aria-pressed:bg-white aria-pressed:text-blue-700 aria-pressed:shadow-xs"
              >
                交易市场
              </button>
            </div>
          </div>
          <div ref={allocChartRef} className="h-56 w-full" />
        </div>
      </div>
    </div>
  );
}
