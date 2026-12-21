import {
  ArrowRight,
  BarChart3,
  BookMarked,
  Building2,
  Cpu,
  HardDrive,
  Newspaper,
  Sparkles,
  Terminal,
} from 'lucide-react';

type NavTab = 'daily' | 'weekly' | 'watchlist' | 'concepts' | 'guide';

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
    Icon: typeof Newspaper;
    oneLiner: string;
    tip: string;
  }> = [
    {
      tab: 'daily',
      tag: '01',
      title: '每日 5 分钟',
      Icon: Newspaper,
      oneLiner: '每天精读 1 条头号大事：客观事实 + 西/中/市场三视角 + 龙头联动。',
      tip: '读完顺手点概念掌握度',
    },
    {
      tab: 'weekly',
      tag: '02',
      title: '周末 20 分钟财报',
      Icon: BarChart3,
      oneLiner: '每周看懂 1 家龙头财报：KPI 卡片 + 季度趋势图 + 营收流向桑基图。',
      tip: '一眼看清赚钱与花钱结构',
    },
    {
      tab: 'watchlist',
      tag: '03',
      title: `龙头观察池（${companyCount} 家）`,
      Icon: Building2,
      oneLiner: '13 家跨模式龙头 × 4 季报 = 52 份/年，刚好对应每周 1 份。',
      tip: '点卡片直接生成财报 Prompt',
    },
    {
      tab: 'concepts',
      tag: '04',
      title: `概念词典（${conceptCount} 条）`,
      Icon: BookMarked,
      oneLiner: '沉淀政经/金融概念；标为「2 已掌握」后，未来 Prompt 自动跳过不再重复解释。',
      tip: `当前已自动排除 ${masteredCount} 条`,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Compact 3-Step Flow */}
      <section className="tech-hero rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Cpu className="h-4 w-4" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-slate-900">MacroPulse 速览手册</h1>
              <p className="text-muted text-xs">3 步日常闭环 · 少废话、省 Token、长知识</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onOpenWorkbench('prompt')}
              className="tech-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              生成 Prompt
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkbench('import')}
              className="subtle-surface rounded-xl px-3.5 py-2 text-xs font-semibold text-blue-700 hover:border-blue-400"
            >
              导入 JSON
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { num: 'STEP 1', title: '复制 Prompt / 脚本初筛', desc: '点右上角生成（或跑脚本筛出 Top 5）' },
            { num: 'STEP 2', title: '喂给 Gemini / GPT 导入', desc: '拿到纯 JSON，贴回弹窗一键入库' },
            { num: 'STEP 3', title: '阅读并标记「已掌握」', desc: '下次自动跳过老概念，只学新知识' },
          ].map((s) => (
            <div key={s.num} className="rounded-xl border border-blue-200/80 bg-white/90 px-4 py-3">
              <div className="font-mono text-[11px] font-bold text-blue-600">{s.num}</div>
              <div className="mt-0.5 text-sm font-bold text-slate-900">{s.title}</div>
              <div className="text-muted mt-0.5 text-xs">{s.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Modules Quick Cards */}
      <section className="grid gap-3.5 sm:grid-cols-2">
        {modules.map(({ tab, tag, title, Icon, oneLiner, tip }) => (
          <button
            key={tab}
            type="button"
            onClick={() => onNavigate(tab)}
            className="card-surface group flex flex-col rounded-2xl p-4 text-left transition hover:border-blue-400"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-600">
                  {tag}
                </span>
                <Icon className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-bold text-slate-900">{title}</span>
              </div>
              <ArrowRight className="h-4 w-4 text-blue-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600" />
            </div>
            <p className="text-muted mt-2 text-xs leading-relaxed">{oneLiner}</p>
            <span className="mt-3 inline-block w-fit rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
              {tip}
            </span>
          </button>
        ))}
      </section>

      {/* Ultra-compact Footer Reference */}
      <section className="grid gap-3.5 md:grid-cols-2">
        <div className="card-surface rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700">
            <HardDrive className="h-3.5 w-3.5" />
            数据存储与配置
          </div>
          <ul className="text-muted mt-2 space-y-1.5 text-xs">
            <li>• <strong className="text-slate-800">本地 `pnpm dev`</strong>：导入与掌握度修改直接写回 <code className="font-mono text-blue-700">data/</code> 文件。</li>
            <li>• <strong className="text-slate-800">云端部署</strong>：存浏览器本地，可随时导出 JSON 同步回 Git。</li>
            <li>• <strong className="text-slate-800">改观察池</strong>：直接编辑 <code className="font-mono text-blue-700">config/watchlist.json</code> 即全局生效。</li>
          </ul>
        </div>

        <div className="card-surface rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-700">
            <Terminal className="h-3.5 w-3.5" />
            两条常用命令
          </div>
          <div className="mt-2 space-y-2">
            <div className="subtle-surface flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5">
              <code className="font-mono text-[11px] text-blue-700">cd web && pnpm dev</code>
              <span className="text-muted text-[11px]">启动本地面板</span>
            </div>
            <div className="subtle-surface flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5">
              <code className="font-mono text-[11px] text-blue-700">python pipeline/fetch_daily_candidates.py</code>
              <span className="text-muted text-[11px]">0-Token 每日初筛</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
