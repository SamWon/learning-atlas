import { BookOpen, Clock, ExternalLink, Globe, HelpCircle, Landmark, LineChart, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import type { ConceptEntry, DailyBrief, MasteryLevel } from '../types/schema';

type Props = {
  briefs: DailyBrief[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  conceptsMap: Map<string, ConceptEntry>;
  onUpdateMastery: (conceptId: string, level: MasteryLevel) => void;
  onOpenImport: (mode: 'daily') => void;
};

const MASTERY_LABELS: Record<MasteryLevel, string> = {
  0: '陌生',
  1: '了解',
  2: '已掌握',
  3: '融会贯通',
};

const DIRECTION_STYLE = {
  positive: { label: '利好传导', className: 'bg-sky-50 text-sky-700 border border-sky-200', Icon: TrendingUp },
  negative: { label: '承压传导', className: 'bg-rose-50 text-rose-700 border border-rose-200', Icon: TrendingDown },
  mixed: { label: '双面博弈', className: 'bg-amber-50 text-amber-700 border border-amber-200', Icon: Minus },
  neutral: { label: '中性观察', className: 'bg-slate-100 text-slate-600 border border-slate-200', Icon: Minus },
};

export function DailyBriefView({
  briefs,
  selectedDate,
  onSelectDate,
  conceptsMap,
  onUpdateMastery,
  onOpenImport,
}: Props) {
  const active = briefs.find((b) => b.date === selectedDate) ?? briefs[0];

  if (!active) {
    return (
      <div className="card-surface rounded-2xl p-10 text-center">
        <p className="text-lg font-semibold text-slate-900">还没有每日简报数据</p>
        <p className="text-muted mt-2 text-sm">点击右上角生成今日 Prompt 或导入 AI 返回的 JSON 即可开始。</p>
        <button
          type="button"
          onClick={() => onOpenImport('daily')}
          className="tech-btn-primary mt-5 rounded-xl px-4 py-2 text-sm font-medium"
        >
          生成今日 Prompt / 导入 JSON
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Date switcher bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {briefs.map((b) => (
            <button
              key={b.date}
              type="button"
              onClick={() => onSelectDate(b.date)}
              className={`rounded-xl px-3 py-1.5 font-mono text-xs font-semibold transition ${
                b.date === active.date
                  ? 'tech-btn-primary'
                  : 'card-surface text-slate-700 hover:border-blue-400'
              }`}
            >
              {b.date}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="subtle-surface inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium text-blue-700">
            <Clock className="h-3.5 w-3.5" />
            约 {active.readingMinutes ?? 5} 分钟精读
          </span>
          <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">
            {active.category}
          </span>
        </div>
      </div>

      {/* Hero Title + Facts */}
      <section className="tech-hero rounded-2xl p-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">{active.title}</h2>
        <div className="mt-4 space-y-2.5">
          <div className="font-mono text-[11px] font-bold tracking-wider text-blue-600 uppercase">
            OBJECTIVE FACTS · 客观事实底板
          </div>
          <ul className="space-y-2">
            {active.facts.map((fact, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-800">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 font-mono text-[11px] font-bold text-white">
                  {idx + 1}
                </span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3-Perspective Comparison */}
      <section>
        <h3 className="mb-3 font-mono text-xs font-bold tracking-wider text-blue-700 uppercase">
          MULTI-PERSPECTIVE · 多视角交叉对照
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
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
            <article key={key} className={`card-surface flex flex-col rounded-2xl border-t-4 p-5 ${topBar}`}>
              <div className={`flex items-center gap-2 text-sm font-bold ${accent}`}>
                <Icon className="h-4 w-4" />
                {title}
              </div>
              <p className="mt-2.5 text-sm font-semibold leading-relaxed text-slate-900">{data.stance}</p>
              <ul className="text-muted mt-3 flex-1 space-y-1.5 text-xs leading-relaxed">
                {data.points.map((pt, i) => (
                  <li key={i} className="flex gap-1.5">
                    <span className="text-blue-500">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <div className="subtle-surface mt-4 rounded-xl p-3 text-xs">
                <span className="font-semibold text-blue-800">底层利益 / 预期差：</span>
                <span className="text-slate-700">{data.underlyingInterest}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* New Concepts */}
      {active.newConcepts.length > 0 && (
        <section>
          <h3 className="mb-3 flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-blue-700 uppercase">
            <BookOpen className="h-4 w-4" />
            KEY CONCEPTS · 今日提炼新知识点（标记「已掌握」后，未来 Prompt 自动跳过）
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {active.newConcepts.map((c) => {
              const stored = conceptsMap.get(c.id);
              const mastery: MasteryLevel = stored?.mastery ?? 0;
              return (
                <article key={c.id} className="card-surface rounded-2xl p-5">
                  <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                    {c.category}
                  </span>
                  <h4 className="mt-2 text-base font-bold text-slate-900">{c.term}</h4>
                  <p className="mt-1.5 text-sm font-medium text-slate-800">{c.oneLiner}</p>
                  <p className="text-muted mt-2 text-xs leading-relaxed">{c.explanation}</p>
                  {c.analogy && (
                    <p className="subtle-surface mt-3 rounded-xl px-3 py-2 text-xs text-slate-700">
                      <span className="font-semibold text-blue-700">类比：</span>
                      {c.analogy}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <span className="text-muted mr-1 text-xs">掌握度：</span>
                    {([0, 1, 2, 3] as MasteryLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onUpdateMastery(c.id, lvl)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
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
      {active.watchlistImpacts.length > 0 && (
        <section className="card-surface rounded-2xl p-6">
          <h3 className="font-mono text-xs font-bold tracking-wider text-blue-700 uppercase">
            WATCHLIST IMPACT · 龙头观察池传导联动
          </h3>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {active.watchlistImpacts.map((imp, idx) => {
              const style = DIRECTION_STYLE[imp.direction] ?? DIRECTION_STYLE.neutral;
              const DirIcon = style.Icon;
              return (
                <div key={idx} className="subtle-surface rounded-xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-slate-900">{imp.company}</span>
                      <span className="ml-1.5 font-mono text-xs text-blue-600">{imp.ticker}</span>
                    </div>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${style.className}`}>
                      <DirIcon className="h-3 w-3" />
                      {style.label}
                    </span>
                  </div>
                  <p className="text-muted mt-2.5 text-xs leading-relaxed">{imp.transmission}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Follow-up Question & Sources */}
      <div className="grid gap-4 md:grid-cols-3">
        {active.followUpQuestion && (
          <div className="card-surface rounded-2xl border-l-4 border-l-blue-600 p-5 md:col-span-2">
            <div className="flex items-center gap-2 text-sm font-bold text-blue-700">
              <HelpCircle className="h-4 w-4" />
              30 秒思考题（可追踪验证）
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-800">{active.followUpQuestion}</p>
          </div>
        )}
        {active.sources && active.sources.length > 0 && (
          <div className="card-surface rounded-2xl p-5">
            <div className="font-mono text-xs font-bold text-blue-700 uppercase">参考信源</div>
            <ul className="mt-2 space-y-1.5 text-xs">
              {active.sources.map((src, i) => (
                <li key={i}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    <span>{src.name}：{src.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
