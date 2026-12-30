import { Sparkles, Wallet } from 'lucide-react';
import type { WatchlistCompany, WatchlistConfig } from '../types/schema';
import type { OrderDraftPreset } from '../types/portfolio';

type Props = {
  watchlist: WatchlistConfig;
  onGenerateCompanyPrompt: (company: WatchlistCompany) => void;
  onPracticeTrade?: (preset: OrderDraftPreset) => void;
};

const MARKET_BADGE: Record<string, string> = {
  CN: 'bg-rose-50 text-rose-700 border border-rose-200',
  HK: 'bg-amber-50 text-amber-700 border border-amber-200',
  US: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  EU: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
};

export function WatchlistView({ watchlist, onGenerateCompanyPrompt, onPracticeTrade }: Props) {
  return (
    <div className="space-y-7">
      <div className="tech-hero rounded-2xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              行业龙头观察池（共 {watchlist.companies.length} 家）
            </h1>
            <p className="text-muted mt-2 text-sm leading-7 sm:text-[15px]">
              {watchlist.description}
            </p>
          </div>
          <span className="rounded-full border border-blue-200 bg-white px-3.5 py-1.5 font-mono text-xs text-blue-700">
            config/watchlist.json
          </span>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {watchlist.companies.map((c) => (
          <article
            key={c.ticker}
            className="card-surface flex flex-col rounded-2xl p-5 transition hover:border-blue-400 sm:p-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md px-2.5 py-0.5 font-mono text-xs font-bold ${MARKET_BADGE[c.market] ?? ''}`}
              >
                {c.market} · {c.ticker}
              </span>
              <span className="text-muted text-sm font-medium">{c.sector}</span>
            </div>

            <h2 className="mt-3 text-lg font-bold text-slate-900">{c.name}</h2>

            <p className="mt-2 text-sm font-semibold leading-relaxed text-blue-700">
              {c.businessModel}
            </p>

            <div className="mt-4 flex-1">
              <div className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                财报盯盘指标
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {c.focusMetrics.map((m) => (
                  <span
                    key={m}
                    className="subtle-surface rounded-lg px-2.5 py-1 text-[13px] text-slate-700"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
              <span className="font-mono text-xs text-slate-500">源: {c.dataSource}</span>
              <div className="flex flex-wrap items-center gap-2">
                {onPracticeTrade && c.market !== 'EU' && (
                  <button
                    type="button"
                    onClick={() =>
                      onPracticeTrade({
                        side: 'buy',
                        ticker: c.ticker,
                        market: c.market as 'CN' | 'HK' | 'US',
                        name: c.name.split('（')[0],
                        assetType: 'stock',
                        linkedBriefType: 'watchlist',
                        linkedBriefTitle: `龙头观察池 · ${c.name.split('（')[0]}`,
                      })
                    }
                    className="subtle-surface inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-700"
                  >
                    <Wallet className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    模拟交易
                  </button>
                )}
                {import.meta.env.DEV && (<button
                  type="button"
                  onClick={() => onGenerateCompanyPrompt(c)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  生成财报 Prompt
                </button>)}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
