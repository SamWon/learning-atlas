import { useEffect, useId, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudUpload,
  Download,
  Eye,
  EyeOff,
  FileUp,
  Settings,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type { ColorSchemeMode, HkChannel, PortfolioConfig, PortfolioLedger } from '../../types/portfolio';
import {
  loadGitHubSyncConfig,
  saveGitHubSyncConfig,
  testGitHubSyncConnection,
  type GitHubSyncConfig,
} from '../../lib/githubSync';
import { downloadJsonFile } from '../../lib/storage';
import { DEFAULT_FX_SPREAD_RATE, normalizePortfolioConfig } from '../../lib/taxEngine';

type Props = {
  open: boolean;
  ledger: PortfolioLedger;
  onClose: () => void;
  onUpdateConfig: (nextConfig: PortfolioConfig) => Promise<void>;
  onPullFromGitHub: () => Promise<void>;
  onPushToGitHub: () => Promise<void>;
  onImportLedgerJson: (ledger: PortfolioLedger) => Promise<void>;
  onSyncConfigChange: (cfg: GitHubSyncConfig) => void;
};

export function PortfolioSyncDialog({
  open,
  ledger,
  onClose,
  onUpdateConfig,
  onPullFromGitHub,
  onPushToGitHub,
  onImportLedgerJson,
  onSyncConfigChange,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [tab, setTab] = useState<'sync' | 'rules' | 'backup'>('rules');

  const [ghCfg, setGhCfg] = useState<GitHubSyncConfig>(() => loadGitHubSyncConfig());
  const [showToken, setShowToken] = useState(false);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  const normalized = normalizePortfolioConfig(ledger.config);
  const [monthlyDeposit, setMonthlyDeposit] = useState(String(normalized.monthlyDepositCNY));
  const [defaultHkChannel, setDefaultHkChannel] = useState<HkChannel>(normalized.defaultHkChannel);
  const [fxSpreadPct, setFxSpreadPct] = useState(
    String(Number(((normalized.fxSpreadRate ?? DEFAULT_FX_SPREAD_RATE) * 100).toFixed(2))),
  );
  const [colorScheme, setColorScheme] = useState<ColorSchemeMode>(normalized.colorScheme ?? 'cn');
  const [applyOverseasCgt, setApplyOverseasCgt] = useState(normalized.applyOverseasCgt);
  const [hasW8Ben, setHasW8Ben] = useState(normalized.hasW8Ben);

  const [importText, setImportText] = useState('');
  const [backupMsg, setBackupMsg] = useState('');
  const backupFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const cfg = normalizePortfolioConfig(ledger.config);
      setGhCfg(loadGitHubSyncConfig());
      setMonthlyDeposit(String(cfg.monthlyDepositCNY));
      setDefaultHkChannel(cfg.defaultHkChannel);
      setFxSpreadPct(String(Number(((cfg.fxSpreadRate ?? DEFAULT_FX_SPREAD_RATE) * 100).toFixed(2))));
      setColorScheme(cfg.colorScheme ?? 'cn');
      setApplyOverseasCgt(cfg.applyOverseasCgt);
      setHasW8Ben(cfg.hasW8Ben);
      setTestResult(null);
      setBackupMsg('');
    }
  }, [open, ledger]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  // Safari fallback for closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let downOutside = false;
    const onDown = (e: PointerEvent) => {
      downOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (downOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  function handleSaveGh(e: React.FormEvent) {
    e.preventDefault();
    saveGitHubSyncConfig(ghCfg);
    onSyncConfigChange(ghCfg);
    setTestResult({
      ok: true,
      message: ghCfg.enabled
        ? '已保存至本机浏览器，后续下单与掌握度修改将自动同步回 GitHub！'
        : '已保存配置（云端同步当前处于关闭状态）。',
    });
  }

  async function handleTestConnection() {
    setTesting(true);
    setTestResult(null);
    const res = await testGitHubSyncConnection(ghCfg);
    setTestResult(res);
    setTesting(false);
  }

  async function handleManualPull() {
    setSyncing(true);
    setTestResult(null);
    try {
      saveGitHubSyncConfig(ghCfg);
      onSyncConfigChange(ghCfg);
      await onPullFromGitHub();
      setTestResult({ ok: true, message: '已成功从 GitHub 拉取最新模拟盘账本！' });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : '拉取失败',
      });
    } finally {
      setSyncing(false);
    }
  }

  async function handleManualPush() {
    setSyncing(true);
    setTestResult(null);
    try {
      const enabledCfg = { ...ghCfg, enabled: true };
      setGhCfg(enabledCfg);
      saveGitHubSyncConfig(enabledCfg);
      onSyncConfigChange(enabledCfg);
      await onPushToGitHub();
      setTestResult({ ok: true, message: '已成功将当前账本推送到 GitHub data/portfolio/ledger.json！' });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : '推送失败',
      });
    } finally {
      setSyncing(false);
    }
  }

  async function handleSaveRules(e: React.FormEvent) {
    e.preventDefault();
    const monthly = Math.max(0, Number(monthlyDeposit) || 0);
    const parsedSpread = Number(fxSpreadPct);
    const fxSpreadRate =
      Number.isFinite(parsedSpread) && parsedSpread >= 0 && parsedSpread <= 5
        ? Number((parsedSpread / 100).toFixed(5))
        : DEFAULT_FX_SPREAD_RATE;
    await onUpdateConfig({
      ...ledger.config,
      monthlyDepositCNY: monthly,
      defaultHkChannel,
      fxSpreadRate,
      colorScheme,
      applyOverseasCgt,
      hasW8Ben,
    });
    setBackupMsg('账户配色、换汇点差与税务参数已保存！');
  }

  async function handleBackupFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBackupMsg('');
    try {
      const text = await file.text();
      setImportText(text);
    } catch {
      setBackupMsg('读取备份文件失败，请手动粘贴 JSON 内容。');
    }
  }

  async function handleImportBackup() {
    setBackupMsg('');
    try {
      const parsed = JSON.parse(importText) as PortfolioLedger;
      if (!parsed.config || !Array.isArray(parsed.cashFlows) || !Array.isArray(parsed.transactions)) {
        setBackupMsg('格式错误：缺少 config / cashFlows / transactions 字段。');
        return;
      }
      await onImportLedgerJson(parsed);
      setImportText('');
      setBackupMsg('账本 JSON 已校验恢复并同步！');
    } catch (err) {
      setBackupMsg(`JSON 解析失败：${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
    >
      <div className="flex max-h-[86vh] flex-col">
        <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400" />

        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-blue-50/40 px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <Settings className="h-4.5 w-4.5 text-blue-600" aria-hidden="true" />
            <h1 id={titleId} className="text-base font-bold text-slate-900">
              模拟盘参数 & 云端同步设置
            </h1>
          </div>
          <button
            type="button"
            aria-label="关闭设置弹窗"
            onClick={() => dialogRef.current?.close()}
            className="subtle-surface rounded-lg p-1.5 text-slate-600 hover:border-blue-400 hover:text-blue-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] px-5 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setTab('rules');
              setBackupMsg('');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === 'rules' ? 'tech-btn-primary' : 'subtle-surface text-slate-700'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            配色、点差与税务
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('sync');
              setTestResult(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === 'sync' ? 'tech-btn-primary' : 'subtle-surface text-slate-700'
            }`}
          >
            <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
            手机/电脑 GitHub 同步
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('backup');
              setBackupMsg('');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === 'backup' ? 'tech-btn-primary' : 'subtle-surface text-slate-700'
            }`}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            导入 / 导出备份
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {tab === 'sync' && (
            <form onSubmit={handleSaveGh} className="space-y-4">
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs leading-relaxed text-slate-700">
                <p className="font-bold text-blue-900">手机 + 电脑跨年零丢失同步（方案 A）</p>
                <p className="mt-1">
                  在手机和电脑浏览器各自配置一次 GitHub Fine-grained PAT（仅保存在当前设备{' '}
                  <code className="font-mono text-blue-700">localStorage</code>，绝不上传）。每次模拟下单会自动 commit 到仓库{' '}
                  <code className="font-mono text-blue-700">data/portfolio/ledger.json</code>，切换设备打开即自动拉取最新记录。
                </p>
                <p className="mt-1.5 text-[11px] text-slate-600">
                  获取方式：GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → 仅选{' '}
                  <b>macro-pulse</b> 仓库 → Permissions 授予 <b>Contents: Read and write</b>。
                </p>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2.5">
                <input
                  type="checkbox"
                  checked={ghCfg.enabled}
                  onChange={(e) => setGhCfg((prev) => ({ ...prev, enabled: e.target.checked }))}
                  className="h-4 w-4 rounded"
                />
                <span className="text-sm font-semibold text-slate-900">开启 GitHub 云端自动同步</span>
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="gh-owner" className="mb-1 block text-xs font-semibold text-slate-700">
                    GitHub 用户名
                  </label>
                  <input
                    id="gh-owner"
                    name="owner"
                    type="text"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={ghCfg.owner}
                    onChange={(e) => setGhCfg((prev) => ({ ...prev, owner: e.target.value }))}
                    className="subtle-surface w-full rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="gh-repo" className="mb-1 block text-xs font-semibold text-slate-700">
                    仓库名称
                  </label>
                  <input
                    id="gh-repo"
                    name="repo"
                    type="text"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={ghCfg.repo}
                    onChange={(e) => setGhCfg((prev) => ({ ...prev, repo: e.target.value }))}
                    className="subtle-surface w-full rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="gh-branch" className="mb-1 block text-xs font-semibold text-slate-700">
                    分支
                  </label>
                  <input
                    id="gh-branch"
                    name="branch"
                    type="text"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={ghCfg.branch}
                    onChange={(e) => setGhCfg((prev) => ({ ...prev, branch: e.target.value }))}
                    className="subtle-surface w-full rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="gh-token" className="mb-1 block text-xs font-semibold text-slate-700">
                  Fine-grained PAT（仅存本机浏览器）
                </label>
                <div className="flex gap-2">
                  <input
                    id="gh-token"
                    name="token"
                    type={showToken ? 'text' : 'password'}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="github_pat_..."
                    value={ghCfg.token}
                    onChange={(e) => setGhCfg((prev) => ({ ...prev, token: e.target.value }))}
                    className="subtle-surface flex-1 rounded-xl px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    aria-pressed={showToken}
                    aria-label={showToken ? '隐藏 Token' : '显示 Token'}
                    onClick={() => setShowToken((v) => !v)}
                    className="subtle-surface rounded-xl px-3 text-slate-600 hover:border-blue-400"
                  >
                    {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {testResult && (
                <div
                  role="status"
                  className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                    testResult.ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-rose-200 bg-rose-50 text-rose-700'
                  }`}
                >
                  {testResult.message}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={testing}
                    onClick={handleTestConnection}
                    className="subtle-surface rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700 disabled:opacity-50"
                  >
                    {testing ? '测试中...' : '测试连接'}
                  </button>
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={handleManualPull}
                    className="subtle-surface inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700 disabled:opacity-50"
                  >
                    <CloudDownload className="h-3.5 w-3.5" aria-hidden="true" />
                    拉取云端最新
                  </button>
                  <button
                    type="button"
                    disabled={syncing || !ghCfg.token.trim()}
                    onClick={handleManualPush}
                    className="subtle-surface inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700 disabled:opacity-50"
                  >
                    <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                    立即推送云端
                  </button>
                </div>

                <button
                  type="submit"
                  className="tech-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  保存同步设置
                </button>
              </div>
            </form>
          )}

          {tab === 'rules' && (
            <form onSubmit={handleSaveRules} className="space-y-4">
              <fieldset className="space-y-2 rounded-xl border border-[var(--border-subtle)] p-3.5">
                <legend className="px-1 text-xs font-bold text-slate-700">全站统一涨跌配色</legend>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs">
                    <input
                      type="radio"
                      name="colorScheme"
                      checked={colorScheme === 'cn'}
                      onChange={() => setColorScheme('cn')}
                    />
                    <span>
                      <b className="text-rose-600">红涨</b>
                      <b className="ml-1 text-emerald-700">绿跌</b>
                      <span className="ml-1 text-slate-500">（A股习惯 · 默认）</span>
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs">
                    <input
                      type="radio"
                      name="colorScheme"
                      checked={colorScheme === 'intl'}
                      onChange={() => setColorScheme('intl')}
                    />
                    <span>
                      <b className="text-emerald-700">绿涨</b>
                      <b className="ml-1 text-rose-600">红跌</b>
                      <span className="ml-1 text-slate-500">（港美股习惯）</span>
                    </span>
                  </label>
                </div>
              </fieldset>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="monthly-dca" className="mb-1 block text-xs font-semibold text-slate-700">
                    每月模拟定投发薪（CNY）
                  </label>
                  <input
                    id="monthly-dca"
                    name="monthlyDeposit"
                    type="text"
                    inputMode="decimal"
                    value={monthlyDeposit}
                    onChange={(e) => setMonthlyDeposit(e.target.value)}
                    className="subtle-surface w-full rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="fx-spread" className="mb-1 block text-xs font-semibold text-slate-700">
                    跨币种单边换汇点差（%）
                  </label>
                  <input
                    id="fx-spread"
                    name="fxSpreadPct"
                    type="text"
                    inputMode="decimal"
                    value={fxSpreadPct}
                    onChange={(e) => setFxSpreadPct(e.target.value)}
                    className="subtle-surface w-full rounded-xl px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500"
                  />
                  <p className="text-muted mt-1 text-[11px]">默认 0.20%（模拟港股通/券商换汇磨损，填 0 可关闭）</p>
                </div>
              </div>

              <fieldset className="space-y-2 rounded-xl border border-[var(--border-subtle)] p-3.5">
                <legend className="px-1 text-xs font-bold text-slate-700">港股默认模拟交易通道</legend>
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="radio"
                    name="defaultHkChannel"
                    checked={defaultHkChannel === 'connect'}
                    onChange={() => setDefaultHkChannel('connect')}
                    className="mt-1"
                  />
                  <span className="text-xs leading-relaxed text-slate-700">
                    <b className="text-slate-900">港股通（境内合规通道）</b>：2027 年底前免资本利得税、无固定平台费，现实开户需 50 万人民币门槛。
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="radio"
                    name="defaultHkChannel"
                    checked={defaultHkChannel === 'overseas'}
                    onChange={() => setDefaultHkChannel('overseas')}
                    className="mt-1"
                  />
                  <span className="text-xs leading-relaxed text-slate-700">
                    <b className="text-slate-900">境外券商直投</b>：无 50 万门槛，但有固定平台费（HK$15/笔），且中国居民盈利需申报 20% 资本利得税。
                  </span>
                </label>
              </fieldset>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] p-3.5">
                <input
                  type="checkbox"
                  checked={applyOverseasCgt}
                  onChange={(e) => setApplyOverseasCgt(e.target.checked)}
                  className="mt-0.5 h-4 w-4"
                />
                <span className="text-xs leading-relaxed text-slate-700">
                  <b className="text-slate-900">开启中国大陆居民境外 20% 资本利得税年度台账（推荐）</b>
                  <br />
                  按自然年度统计美股与境外直投港股盈亏互抵与美股股息补税，跨年后生成待汇算清缴账单。
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] p-3.5">
                <input
                  type="checkbox"
                  checked={hasW8Ben}
                  onChange={(e) => setHasW8Ben(e.target.checked)}
                  className="mt-0.5 h-4 w-4"
                />
                <span className="text-xs leading-relaxed text-slate-700">
                  <b className="text-slate-900">美股已签署 W-8BEN（非美国税务居民声明）</b>
                  <br />
                  勾选后按中美税收协定 10% 预扣美股股息税 + 10% 国内补税核算（未签则按 30% 预扣）。
                </span>
              </label>

              {backupMsg && (
                <div role="status" className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-800">
                  {backupMsg}
                </div>
              )}

              <div className="flex justify-end">
                <button type="submit" className="tech-btn-primary rounded-xl px-4 py-2 text-xs font-semibold">
                  保存账户参数
                </button>
              </div>
            </form>
          )}

          {tab === 'backup' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-blue-50/40 p-4">
                <div>
                  <div className="text-sm font-bold text-slate-900">导出完整模拟盘账本 JSON</div>
                  <div className="text-muted text-xs">
                    包含 {ledger.cashFlows.length} 条资金流水、{ledger.transactions.length} 笔成交与{' '}
                    {(ledger.pendingOrders ?? []).length} 条委托记录。
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadJsonFile(
                      `macropulse-portfolio-${new Date().toISOString().slice(0, 10)}.json`,
                      ledger,
                    )
                  }
                  className="tech-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  下载 JSON 备份
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="import-ledger-json" className="block text-xs font-semibold text-slate-700">
                    从备份 JSON 恢复账本
                  </label>
                  <input
                    ref={backupFileRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleBackupFileSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => backupFileRef.current?.click()}
                    className="subtle-surface inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-blue-700 hover:border-blue-400"
                  >
                    <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                    选择备份文件
                  </button>
                </div>
                <textarea
                  id="import-ledger-json"
                  rows={8}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="粘贴之前导出的 ledger.json 内容..."
                  className="subtle-surface w-full rounded-xl p-3 font-mono text-xs text-slate-900 outline-none focus:border-blue-500"
                />
                {backupMsg && (
                  <div role="status" className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-800">
                    {backupMsg}
                  </div>
                )}
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!importText.trim()}
                    onClick={handleImportBackup}
                    className="tech-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    校验并恢复账本
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
