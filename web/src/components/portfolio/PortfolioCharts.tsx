import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type {
  MarketCache,
  PortfolioDailySnapshot,
  PortfolioSummary,
} from '../../types/portfolio';

type Props = {
  summary: PortfolioSummary;
  snapshots: PortfolioDailySnapshot[];
  marketCache: MarketCache;
};

export function PortfolioCharts({ summary, snapshots, marketCache }: Props) {
  const navChartRef = useRef<HTMLDivElement>(null);
  const attributionChartRef = useRef<HTMLDivElement>(null);
  const allocChartRef = useRef<HTMLDivElement>(null);

  // 1. 账户收益率 vs 影子大盘折线图
  useEffect(() => {
    const el = navChartRef.current;
    if (!el) return;
    const chart = echarts.init(el);

    const dates = snapshots.map((s) => s.date);
    const portfolioPct = snapshots.map((s) => Number(((s.twrIndex - 1) * 100).toFixed(2)));

    const buildBenchPct = (ticker: string) => {
      const series = marketCache.benchmarkHistory?.[ticker] ?? [];
      if (!series.length || !dates.length) return dates.map(() => 0);

      const findClose = (d: string) => {
        let val = series[0].close;
        for (const pt of series) {
          if (pt.date <= d) val = pt.close;
          else break;
        }
        return val;
      };
      const base = findClose(dates[0]);
      if (!base || base <= 0) return dates.map(() => 0);
      return dates.map((d) => Number((((findClose(d) - base) / base) * 100).toFixed(2)));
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
          data: buildBenchPct('510300.SS'),
        },
        {
          name: '标普500 (SPY)',
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1.8, type: 'dashed', color: '#10b981' },
          itemStyle: { color: '#10b981' },
          data: buildBenchPct('SPY'),
        },
        {
          name: '纳指100 (QQQ)',
          type: 'line',
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 1.8, type: 'dashed', color: '#8b5cf6' },
          itemStyle: { color: '#8b5cf6' },
          data: buildBenchPct('QQQ'),
        },
      ],
    });

    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      chart.dispose();
    };
  }, [snapshots, marketCache]);

  // 2. 收益归因柱状图（股价 / 汇率 / 分红 / 税费磨损 / 预估境外个税）
  useEffect(() => {
    const el = attributionChartRef.current;
    if (!el) return;
    const chart = echarts.init(el);

    const items = [
      { name: '股价涨跌', value: summary.pricePnlTotalCNY },
      { name: '汇率损益', value: summary.fxPnlTotalCNY },
      { name: '累计分红', value: summary.totalDividendsCNY },
      { name: '交易税费', value: -summary.totalFeesPaidCNY },
      { name: '预估境外税', value: -summary.ytdEstimatedOverseasTaxCNY },
    ];

    chart.setOption({
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        valueFormatter: (v: unknown) => `¥${Number(v).toLocaleString()}`,
      },
      grid: { left: 56, right: 16, top: 20, bottom: 32 },
      xAxis: {
        type: 'category',
        data: items.map((i) => i.name),
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        axisLabel: { color: '#475569', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#64748b',
          fontSize: 11,
          formatter: (val: number) => (Math.abs(val) >= 1000 ? `${(val / 1000).toFixed(1)}k` : `${val}`),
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
              color: i.value >= 0 ? '#2563eb' : '#e11d48',
              borderRadius: i.value >= 0 ? [6, 6, 0, 0] : [0, 0, 6, 6],
            },
          })),
        },
      ],
    });

    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      chart.dispose();
    };
  }, [summary]);

  // 3. 跨市场与现金配置环形图
  useEffect(() => {
    const el = allocChartRef.current;
    if (!el) return;
    const chart = echarts.init(el);

    const data = [
      { name: 'A股资产', value: summary.marketAllocation.CN, itemStyle: { color: '#2563eb' } },
      { name: '港股资产', value: summary.marketAllocation.HK, itemStyle: { color: '#0ea5e9' } },
      { name: '美股资产', value: summary.marketAllocation.US, itemStyle: { color: '#6366f1' } },
      { name: '人民币现金', value: summary.marketAllocation.CASH, itemStyle: { color: '#cbd5e1' } },
    ].filter((d) => d.value > 0);

    chart.setOption({
      tooltip: {
        trigger: 'item',
        formatter: '{b}<br/>¥{c} ({d}%)',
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

    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      chart.dispose();
    };
  }, [summary]);

  return (
    <div className="space-y-4">
      <div className="card-surface rounded-2xl p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">账户净值与基准走势</h3>
            <p className="text-muted text-xs">
              账户按时间加权收益展示，基准按原币价格变化展示。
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
          <p className="text-muted mb-2 text-xs">看清赚的是股价还是汇率，以及被税费吃掉了多少</p>
          <div ref={attributionChartRef} className="h-56 w-full" />
        </div>

        <div className="card-surface rounded-2xl p-4 sm:p-5">
          <h3 className="text-sm font-bold text-slate-900">跨市场与现金配置</h3>
          <p className="text-muted mb-2 text-xs">A股 / 港股 / 美股与现金池分布比例</p>
          <div ref={allocChartRef} className="h-56 w-full" />
        </div>
      </div>
    </div>
  );
}
