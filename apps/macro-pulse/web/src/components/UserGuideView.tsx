import {
  ArrowRight,
  BarChart3,
  BookMarked,
  Building2,
  Cpu,
  HardDrive,
  Sparkles,
  Terminal,
  TrendingUp,
  Wallet,
} from 'lucide-react';

type NavTab = 'daily' | 'weekly' | 'portfolio' | 'watchlist' | 'concepts' | 'guide';

type Props = {
  companyCount: number;
  conceptCount: number;
  masteredCount: number;
  onNavigate: (tab: NavTab) => void;
  onOpenWorkbench: (tab: 'prompt' | 'import') => void;
};

export function UserGuideView({
  companyCount,
  conceptCount,
  masteredCount,
  onNavigate,
  onOpenWorkbench,
}: Props) {
  const modules: Array<{
    tab: NavTab;
    tag: string;
    title: string;
    Icon: typeof TrendingUp;
    oneLiner: string;
    tip: string;
  }> = [
    {
      tab: 'daily',
      tag: '01',
      title: '每日 5 大异动',
      Icon: TrendingUp,
      oneLiner: '每天锁定昨日全球波动最剧烈的 5 个板块：真实涨跌幅 + 触发新闻 + 因果传导链 + 世界经济运转规则。',
      tip: '从真实股市涨跌学底层规律',
    },
    {
      tab: 'weekly',
      tag: '02',
      title: '小白看财报',
      Icon: BarChart3,
      oneLiner: '用大白话+行业标尺+「每卖100元流向图」+行话即时词典，帮金融小白真正看懂龙头财报。',
      tip: '支持 yfinance/SEC 真实财报自动抓取',
    },
    {
      tab: 'portfolio',
      tag: '03',
      title: '模拟实战（长线防坑模拟盘）',
      Icon: Wallet,
      oneLiner: '统一人民币资金池跨 A/港/美三地实战：真实限价/挂单撮合、换汇点差与内地居民税费、20+条防坑教练与交易复盘。',
      tip: '从看懂财报到真实练手闭环',
    },
    {
      tab: 'watchlist',
      tag: '04',
      title: `龙头观察池（${companyCount} 家）`,
      Icon: Building2,
      oneLiner: `${companyCount} 家跨商业模式全球龙头 × 4 季报 = ${companyCount * 4} 份/年，覆盖 AI 芯片、云、电商、消费、新能源、医药与能源。`,
      tip: '从公司卡片进入模拟交易',
    },
    {
      tab: 'concepts',
      tag: '05',
      title: `概念词典（${conceptCount} 条）`,
      Icon: BookMarked,
      oneLiner: '标记掌握度并记下自己的理解。学习记录保存在本机浏览器中。',
      tip: `当前已自动排除 ${masteredCount} 条`,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Compact 3-Step Flow */}
      <section className="tech-hero rounded-2xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Cpu className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">MacroPulse 速览手册</h1>
              <p className="text-muted mt-0.5 text-sm">真实行情驱动 · 告别空洞新闻 · 零基础学懂世界经济</p>
            </div>
          </div>
          {import.meta.env.DEV && <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => onOpenWorkbench('prompt')}
              className="tech-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              生成 Prompt
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkbench('import')}
              className="subtle-surface rounded-xl px-4 py-2.5 text-sm font-semibold text-blue-700 hover:border-blue-400"
            >
              导入 JSON
            </button>
          </div>}
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {[
            { num: 'STEP 1', title: '行情雷达自动扫描', desc: 'yfinance 周一至周五 0-Token 抓取全球 14 大板块实盘涨跌与原因新闻' },
            { num: 'STEP 2', title: '5 大案例因果拆解', desc: 'AI 基于真实涨跌输出 5 个板块案例 + 世界经济运转规则' },
            { num: 'STEP 3', title: '周末小白财报精读', desc: 'yfinance + SEC 自动拉取真实季报，用大白话+标尺讲透' },
            { num: 'STEP 4', title: '长线防坑模拟实战', desc: '按真实限价挂单、税费点差与防坑教练演练买卖，沉淀个人交易复盘本' },
          ].map((s) => (
            <div key={s.num} className="rounded-xl border border-blue-200/80 bg-white/95 px-4 py-3.5 sm:px-5">
              <div className="font-mono text-xs font-bold text-blue-600">{s.num}</div>
              <div className="mt-1 text-base font-bold text-slate-900">{s.title}</div>
              <div className="text-muted mt-1 text-sm leading-relaxed">{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Modules Quick Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map(({ tab, tag, title, Icon, oneLiner, tip }) => (
          <button
            key={tab}
            type="button"
            onClick={() => onNavigate(tab)}
            className="card-surface group flex flex-col rounded-2xl p-5 text-left transition hover:border-blue-400 sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-600">
                  {tag}
                </span>
                <Icon className="h-4.5 w-4.5 text-blue-600" aria-hidden="true" />
                <span className="text-base font-bold text-slate-900">{title}</span>
              </div>
              <ArrowRight className="h-4.5 w-4.5 text-blue-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600" aria-hidden="true" />
            </div>
            <p className="text-muted mt-3 text-sm leading-7">{oneLiner}</p>
            <span className="mt-4 inline-block w-fit rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
              {tip}
            </span>
          </button>
        ))}
      </section>

      {/* Footer Reference */}
      <section className="space-y-4">
        <div className="card-surface rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-blue-700">
            <HardDrive className="h-4 w-4" aria-hidden="true" />
            开源工具与自动化
          </div>
          <ul className="text-muted mt-3 space-y-2.5 text-sm leading-7">
            <li>• <strong className="text-slate-900">每日行情雷达</strong>：<code className="font-mono text-blue-700">yfinance</code> + Google News / 财经 RSS，周一至周五 08:00 自动跑（周末不发请求）。</li>
            <li>• <strong className="text-slate-900">周末真实财报</strong>：<code className="font-mono text-blue-700">yfinance</code> + <code className="font-mono text-blue-700">edgartools</code>，每周六自动拉取 1 家龙头。</li>
            <li>• <strong className="text-slate-900">零服务器成本</strong>：GitHub Actions 自动提交 JSON 并触发 GitHub Pages 部署。</li>
          </ul>
        </div>

        <div className="card-surface rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-blue-700">
            <Terminal className="h-4 w-4" aria-hidden="true" />
            常用本地命令
          </div>
          <div className="mt-3 space-y-2.5">
            <div className="subtle-surface flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3">
              <code className="font-mono text-xs text-blue-700 sm:text-sm">python pipeline/fetch_daily_candidates.py</code>
              <span className="text-muted text-xs sm:text-sm">5 板块行情雷达</span>
            </div>
            <div className="subtle-surface flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3">
              <code className="font-mono text-xs text-blue-700 sm:text-sm">python pipeline/fetch_weekly_earnings.py NVDA</code>
              <span className="text-muted text-xs sm:text-sm">拉真实财报</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
