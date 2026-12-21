import { Sparkles } from 'lucide-react';
import type { WatchlistCompany, WatchlistConfig } from '../types/schema';

type Props = {
  watchlist: WatchlistConfig;
  onGenerateCompanyPrompt: (company: WatchlistCompany) => void;
};

const MARKET_BADGE: Record<string, string> = {
  US: 'bg-blue-50 text-blue-700 border border-blue-200',
  HK: 'bg-sky-50 text-sky-700 border border-sky-200',
  CN: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  EU: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
};

export function WatchlistView({ watchlist, onGenerateCompanyPrompt }: Props) {
  return (
    <div className="space-y-5">
      <div className="tech-hero rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              行业龙头观察池（共 {watchlist.companies.length} 家）
            </h2>
            <p className="text-muted mt-1 text-xs">{watchlist.description}</p>
          </div>
          <span className="rounded-full border border-blue-200 bg-white px-3 py-1 font-mono text-xs text-blue-700">
            config/watchlist.json
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {watchlist.companies.map((c) => (
          <article
            key={c.ticker}
            className="card-surface flex flex-col rounded-2xl p-5 transition hover:border-blue-400"
          >
            <div className="flex items-center gap-2">
              <span className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${MARKET_BADGE[c.market] ?? ''}`}>
                {c.market} · {c.ticker}
              </span>
              <span className="text-muted text-xs font-medium">{c.sector}</span>
            </div>

            <h3 className="mt-2.5 text-base font-bold text-slate-900">{c.name}</h3>

            <p className="mt-1.5 text-xs font-semibold text-blue-600">{c.businessModel}</p>

            <div className="mt-3.5 flex-1">
              <div className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                FOCUS METRICS · 财报盯盘指标
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {c.focusMetrics.map((m) => (
                  <span key={m} className="subtle-surface rounded-md px-2 py-0.5 text-xs text-slate-700">
                    {m}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
              <span className="font-mono text-[11px] text-slate-400">源: {c.dataSource}</span>
              <button
                type="button"
                onClick={() => onGenerateCompanyPrompt(c)}
                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                生成财报 Prompt
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
