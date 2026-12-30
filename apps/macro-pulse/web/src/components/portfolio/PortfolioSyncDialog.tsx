import { useEffect, useId, useRef, useState } from 'react';
import {
  Download,
  FileUp,
  Settings,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type { ColorSchemeMode, ExposureRegion, HkChannel, PortfolioConfig, PortfolioLedger } from '../../types/portfolio';
import { downloadJsonFile } from '../../lib/storage';
import { todayISO } from '../../lib/portfolioEngine';
import { DEFAULT_FX_SPREAD_RATE, DEFAULT_TARGET_ALLOCATION, normalizePortfolioConfig } from '../../lib/taxEngine';

type Props = {
  open: boolean;
  ledger: PortfolioLedger;
  onClose: () => void;
  onUpdateConfig: (nextConfig: PortfolioConfig) => Promise<void>;
  onImportLedgerJson: (ledger: PortfolioLedger) => Promise<void>;
};

export function PortfolioSyncDialog({
  open,
  ledger,
  onClose,
  onUpdateConfig,
  onImportLedgerJson,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [tab, setTab] = useState<'rules' | 'backup'>('rules');

  const normalized = normalizePortfolioConfig(ledger.config);
  const [monthlyDeposit, setMonthlyDeposit] = useState(String(normalized.monthlyDepositCNY));
  const [defaultHkChannel, setDefaultHkChannel] = useState<HkChannel>(normalized.defaultHkChannel);
  const [fxSpreadPct, setFxSpreadPct] = useState(
    String(Number(((normalized.fxSpreadRate ?? DEFAULT_FX_SPREAD_RATE) * 100).toFixed(2))),
  );
  const [colorScheme, setColorScheme] = useState<ColorSchemeMode>(normalized.colorScheme ?? 'cn');
  const [applyOverseasCgt, setApplyOverseasCgt] = useState(normalized.applyOverseasCgt);
  const [hasW8Ben, setHasW8Ben] = useState(normalized.hasW8Ben);
  const [targetAlloc, setTargetAlloc] = useState<Record<ExposureRegion | 'CASH', string>>(() => {
    const t = { ...DEFAULT_TARGET_ALLOCATION, ...(normalized.targetAllocation ?? {}) };
    return {
      US: String(t.US),
      CN: String(t.CN),
      HK: String(t.HK),
      GLOBAL: String(t.GLOBAL),
      CASH: String(t.CASH),
    };
  });

  const [importText, setImportText] = useState('');
  const [savingRules, setSavingRules] = useState(false);
  const [importingBackup, setImportingBackup] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [backupMsg, setBackupMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const backupFileRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);

  // 仅在弹窗由关闭 -> 打开时初始化表单，避免 ledger 更新把刚弹出的成功提示或未保存输入冲掉
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      const cfg = normalizePortfolioConfig(ledger.config);
      setMonthlyDeposit(String(cfg.monthlyDepositCNY));
      setDefaultHkChannel(cfg.defaultHkChannel);
      setFxSpreadPct(String(Number(((cfg.fxSpreadRate ?? DEFAULT_FX_SPREAD_RATE) * 100).toFixed(2))));
      setColorScheme(cfg.colorScheme ?? 'cn');
      setApplyOverseasCgt(cfg.applyOverseasCgt);
      setHasW8Ben(cfg.hasW8Ben);
      const t = { ...DEFAULT_TARGET_ALLOCATION, ...(cfg.targetAllocation ?? {}) };
      setTargetAlloc({
        US: String(t.US),
        CN: String(t.CN),
        HK: String(t.HK),
        GLOBAL: String(t.GLOBAL),
        CASH: String(t.CASH),
      });
      setBackupMsg(null);
      setConfirmRestore(false);
    }
    wasOpenRef.current = open;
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

  async function handleSaveRules(e: React.FormEvent) {
    e.preventDefault();
    if (savingRules) return;
    setBackupMsg(null);

    const monthly = Number(monthlyDeposit);
    if (!Number.isFinite(monthly) || monthly < 0 || monthly > 10_000_000) {
      setBackupMsg({ ok: false, text: '每月定投金额需为 0 ~ 10,000,000 之间的有效数字。' });
      return;
    }
    const parsedSpread = Number(fxSpreadPct);
    if (!Number.isFinite(parsedSpread) || parsedSpread < 0 || parsedSpread > 5) {
      setBackupMsg({ ok: false, text: '跨币种换汇点差需在 0% ~ 5% 之间。' });
      return;
    }
    const parsedTarget: Record<ExposureRegion | 'CASH', number> = {
      US: Math.max(0, Number(targetAlloc.US) || 0),
      CN: Math.max(0, Number(targetAlloc.CN) || 0),
      HK: Math.max(0, Number(targetAlloc.HK) || 0),
      GLOBAL: Math.max(0, Number(targetAlloc.GLOBAL) || 0),
      CASH: Math.max(0, Number(targetAlloc.CASH) || 0),
    };
    const targetTotal = Object.values(parsedTarget).reduce((s, v) => s + v, 0);
    if (Math.abs(targetTotal - 100) > 0.5) {
      setBackupMsg({
        ok: false,
        text: `目标配置比例合计当前为 ${targetTotal}%，请调整为 100%。`,
      });
      return;
    }

    setSavingRules(true);
    try {
      const fxSpreadRate = Number((parsedSpread / 100).toFixed(5));
      await onUpdateConfig({
        ...ledger.config,
        monthlyDepositCNY: Math.round(monthly),
        defaultHkChannel,
        fxSpreadRate,
        colorScheme,
        targetAllocation: parsedTarget,
        applyOverseasCgt,
        hasW8Ben,
      });
      setBackupMsg({ ok: true, text: '账户配色、目标配置、换汇点差与税务参数已保存！' });
    } catch (err) {
      setBackupMsg({
        ok: false,
        text: err instanceof Error ? err.message : '保存设置失败，请重试。',
      });
    } finally {
      setSavingRules(false);
    }
  }

  async function handleBackupFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBackupMsg(null);
    setConfirmRestore(false);
    try {
      const text = await file.text();
      setImportText(text);
    } catch {
      setBackupMsg({ ok: false, text: '读取备份文件失败，请手动粘贴 JSON 内容。' });
    }
  }

  async function handleImportBackup() {
    if (importingBackup) return;
    setBackupMsg(null);
    let parsed: PortfolioLedger;
    try {
      parsed = JSON.parse(importText) as PortfolioLedger;
    } catch (err) {
      setBackupMsg({
        ok: false,
        text: `JSON 解析失败：${err instanceof Error ? err.message : String(err)}`,
      });
      return;
    }
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.config ||
      !parsed.config.commissionRates ||
      typeof parsed.config.startDate !== 'string' ||
      !Array.isArray(parsed.cashFlows) ||
      !Array.isArray(parsed.transactions)
    ) {
      setBackupMsg({
        ok: false,
        text: '格式校验失败：缺少 config.commissionRates / startDate / cashFlows / transactions 字段。',
      });
      return;
    }
    if (!confirmRestore) {
      setConfirmRestore(true);
      return;
    }
    setImportingBackup(true);
    try {
      await onImportLedgerJson(parsed);
      setImportText('');
      setConfirmRestore(false);
      setBackupMsg({ ok: true, text: '已恢复账本并同步至云端' });
    } catch (err) {
      setBackupMsg({
        ok: false,
        text: `恢复保存失败：${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setImportingBackup(false);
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
              模拟盘参数与云端/JSON 备份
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
            aria-pressed={tab === 'rules'}
            onClick={() => {
              setTab('rules');
              setBackupMsg(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              tab === 'rules' ? 'tech-btn-primary' : 'subtle-surface text-slate-700'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            配色、配置与税务
          </button>
          <button
            type="button"
            aria-pressed={tab === 'backup'}
            onClick={() => {
              setTab('backup');
              setBackupMsg(null);
              setConfirmRestore(false);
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

              <fieldset className="space-y-2 rounded-xl border border-[var(--border-subtle)] p-3.5">
                <legend className="px-1 text-xs font-bold text-slate-700">
                  目标资产配置比例（合计 100%，用于每月定投增量再平衡）
                </legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {(
                    [
                      ['US', '美股 %'],
                      ['CN', 'A股 %'],
                      ['HK', '港股 %'],
                      ['GLOBAL', '全球/金 %'],
                      ['CASH', '现金 %'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="block text-[11px] font-medium text-slate-600">
                      {label}
                      <input
                        type="text"
                        inputMode="numeric"
                        value={targetAlloc[key]}
                        onChange={(e) => setTargetAlloc((prev) => ({ ...prev, [key]: e.target.value }))}
                        className="subtle-surface mt-1 w-full rounded-lg px-2 py-1.5 text-center font-mono text-xs font-semibold text-slate-900 outline-none focus:border-blue-500"
                      />
                    </label>
                  ))}
                </div>
              </fieldset>

              {backupMsg && (
                <div
                  role={backupMsg.ok ? 'status' : 'alert'}
                  className={`rounded-xl border px-3 py-2 text-xs ${
                    backupMsg.ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-rose-200 bg-rose-50 text-rose-700'
                  }`}
                >
                  {backupMsg.text}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingRules}
                  className="tech-btn-primary rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  {savingRules ? '保存中…' : '保存账户参数'}
                </button>
              </div>
            </form>
          )}

          {tab === 'backup' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-blue-50/40 p-4">
                <div>
                  <div className="text-sm font-bold text-slate-900">导出模拟盘账本 · 已云端互通</div>
                  <div className="text-muted text-xs">
                    登录 Google 后自动同步至你的 Firebase 云端；此处可随时导出/恢复 JSON 快照。当前包含{' '}
                    {ledger.cashFlows.length} 条资金流水、{ledger.transactions.length} 笔成交与{' '}
                    {(ledger.pendingOrders ?? []).length} 条委托记录。
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadJsonFile(`macropulse-portfolio-${todayISO()}.json`, ledger)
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
                  onChange={(e) => {
                    setImportText(e.target.value);
                    setConfirmRestore(false);
                  }}
                  placeholder="粘贴之前导出的 ledger.json 内容..."
                  className="subtle-surface w-full rounded-xl p-3 font-mono text-xs text-slate-900 outline-none focus:border-blue-500"
                />
                {confirmRestore && (
                  <div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                    确认用该备份完整覆盖当前账本（{ledger.transactions.length} 笔交易）？请再次点击下方按钮确认恢复。
                  </div>
                )}
                {backupMsg && (
                  <div
                    role={backupMsg.ok ? 'status' : 'alert'}
                    className={`rounded-xl border px-3 py-2 text-xs ${
                      backupMsg.ok
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                  >
                    {backupMsg.text}
                  </div>
                )}
                <div className="flex justify-end gap-2">
                  {confirmRestore && (
                    <button
                      type="button"
                      onClick={() => setConfirmRestore(false)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      取消
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!importText.trim() || importingBackup}
                    onClick={handleImportBackup}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50 ${
                      confirmRestore ? 'bg-amber-600 text-white hover:bg-amber-700' : 'tech-btn-primary'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    {importingBackup ? '恢复中…' : confirmRestore ? '确认覆盖恢复' : '校验并恢复账本'}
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
