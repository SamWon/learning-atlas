import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { ComputedPosition, CorporateActionEvent, CurrencyCode, PortfolioConfig } from '../../types/portfolio';
import { todayISO } from '../../lib/portfolioEngine';

type Props = {
  available: number;
  frozenCash: number;
  withdrawable: number;
  unsettledCash: number;
  monthly: number;
  claimed: boolean;
  positions: ComputedPosition[];
  fxRates: Record<CurrencyCode, number>;
  config: PortfolioConfig;
  onClaim: () => Promise<void>;
  onTransfer: (amount: number, note: string) => Promise<void>;
  onAddDividend: (action: CorporateActionEvent) => Promise<void>;
  onClose: () => void;
};

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function FundsDialog({
  available,
  frozenCash,
  withdrawable,
  unsettledCash,
  monthly,
  claimed,
  positions,
  fxRates,
  config,
  onClaim,
  onTransfer,
  onAddDividend,
  onClose,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<'deposit' | 'withdraw' | 'dividend'>('deposit');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  // 分红手动补录状态
  const [divTicker, setDivTicker] = useState(positions[0]?.ticker ?? '');
  const [divPerShare, setDivPerShare] = useState('');
  const [divDate, setDivDate] = useState(() => todayISO());

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  // Safari fallback for closedby="any"
  useEffect(() => {
    const dialog = ref.current;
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
      if (!saving && downOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [saving]);

  const value = Number(amount);
  const validCash =
    /^\d+(\.\d{1,2})?$/.test(amount) && value > 0 && Number.isSafeInteger(Math.round(value * 100));
  const overdrawn = mode === 'withdraw' && validCash && value > withdrawable + 0.001;
  const direction = mode === 'withdraw' ? '出金' : '入金';

  const divPos = positions.find((p) => p.ticker === divTicker) ?? positions[0] ?? null;
  const divPerShareNum = Number(divPerShare) || 0;
  const divPreview = (() => {
    if (!divPos || divPerShareNum <= 0) return null;
    const fx = fxRates[divPos.currency] ?? divPos.currentFxRate ?? 1;
    const grossNative = round2(divPos.shares * divPerShareNum);
    const grossCNY = round2(grossNative * fx);
    let withholdingTaxCNY = 0;
    let domesticTaxDueCNY = 0;
    let taxNote = '';

    if (divPos.market === 'CN') {
      // A股派息日不立即扣税，卖出时按 FIFO 持股时长补扣；此处按当前持股期限提示
      taxNote = 'A股派息当日全额到账（红利税于卖出时按 FIFO 持股期补扣：≤1月20% / 1月~1年10% / >1年免税）';
    } else if (divPos.market === 'HK' && divPos.hkChannel !== 'overseas') {
      withholdingTaxCNY = round2(grossCNY * 0.2);
      taxNote = '港股通现金分红通常按 20% 代扣股息税';
    } else if (divPos.market === 'US') {
      const usRate = config.hasW8Ben ? 0.1 : 0.3;
      withholdingTaxCNY = round2(grossCNY * usRate);
      domesticTaxDueCNY = config.hasW8Ben ? round2(grossCNY * 0.1) : 0;
      taxNote = config.hasW8Ben
        ? '美股已签 W-8BEN：美国预扣 10%，另计 10% 待次年国内汇算补税'
        : '美股未签 W-8BEN：美国预扣 30%（国内按 20% 抵免无需再补）';
    } else {
      // 境外直投港股
      withholdingTaxCNY = 0;
      domesticTaxDueCNY = round2(grossCNY * 0.2);
      taxNote = '境外直投港股现金分红（按国内 20% 股息税计入次年汇算清缴台账）';
    }

    const netCashCNY = round2(Math.max(0, grossCNY - withholdingTaxCNY));
    return { grossNative, grossCNY, withholdingTaxCNY, domesticTaxDueCNY, netCashCNY, fx, taxNote };
  })();

  async function save(fn: () => Promise<void>) {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      await fn();
      ref.current?.close();
    } catch {
      setError('保存失败，请核对后重试。');
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={ref}
      {...({ closedby: saving ? 'none' : 'any' } as Record<string, string>)}
      aria-labelledby="funds-title"
      onClose={onClose}
      onCancel={(event) => {
        if (saving) event.preventDefault();
      }}
      className="w-[min(92vw,460px)]! text-sm tabular-nums"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
        <h1 id="funds-title" className="text-base font-bold">
          资金管理与分红
        </h1>
        <button
          type="button"
          aria-label="关闭资金管理"
          disabled={saving}
          className="grid size-9 place-items-center rounded-lg hover:bg-slate-100"
          onClick={() => ref.current?.close()}
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="space-y-4 p-5">
        {/* 本月定投发薪卡片 */}
        <div className="flex items-center justify-between gap-3 rounded-xl bg-blue-50 p-3">
          <div>
            <div className="text-xs text-slate-600">本月定投发薪额度</div>
            <div className="mt-0.5 text-lg font-semibold">¥{monthly.toLocaleString('zh-CN')}</div>
          </div>
          <button
            type="button"
            disabled={claimed || !monthly || saving}
            onClick={() => save(onClaim)}
            className="rounded-lg bg-white px-3 py-2 font-semibold text-blue-700 shadow-xs disabled:bg-transparent disabled:text-slate-500 disabled:shadow-none"
          >
            {claimed ? '本月已领取' : monthly ? '领取定投' : '未设置'}
          </button>
        </div>

        {/* 资金交收与冻结状态说明（真实区分可用买股 vs 可取现） */}
        <dl className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
          <div>
            <dt className="text-slate-500">可用买股现金</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">¥{available.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</dd>
          </div>
          <div>
            <dt className="text-slate-500">当前可取现</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">¥{withdrawable.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</dd>
          </div>
          {frozenCash > 0 && (
            <div>
              <dt className="text-amber-700">买单挂单冻结</dt>
              <dd className="mt-0.5 font-semibold text-amber-800">¥{frozenCash.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</dd>
            </div>
          )}
          {unsettledCash > 0 && (
            <div>
              <dt className="text-blue-700">卖股在途未交收</dt>
              <dd className="mt-0.5 font-semibold text-blue-800">¥{unsettledCash.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</dd>
            </div>
          )}
        </dl>

        {/* 三合一模式切换 */}
        <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-1">
          {(
            [
              ['deposit', '入金'],
              ['withdraw', '出金'],
              ['dividend', '记录分红'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              disabled={saving}
              onClick={() => {
                setMode(id);
                setNote('');
                setAmount('');
                setError('');
              }}
              className="rounded-lg py-2 font-semibold text-slate-600 aria-pressed:bg-white aria-pressed:text-blue-700 aria-pressed:shadow-sm"
            >
              {label}
            </button>
          ))}
        </div>

        {mode !== 'dividend' ? (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (validCash && !overdrawn) {
                void save(() =>
                  onTransfer(
                    mode === 'withdraw' ? -value : value,
                    note.trim() || `模拟${direction}`,
                  ),
                );
              }
            }}
          >
            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                <label htmlFor="cash-amount">{direction}金额（元）</label>
                <span className="text-xs text-slate-500">
                  {mode === 'withdraw'
                    ? `可取 ¥${withdrawable.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`
                    : `可用 ¥${available.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`}
                </span>
              </div>
              <input
                id="cash-amount"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                disabled={saving}
                onChange={(e) => setAmount(e.target.value.trim())}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {mode === 'deposit'
                  ? [1000, 5000, 10000, 50000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        disabled={saving}
                        onClick={() => setAmount(String(preset))}
                        className="flex-1 rounded-lg bg-blue-50 px-2 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                      >
                        ¥{preset.toLocaleString('zh-CN')}
                      </button>
                    ))
                  : [
                      { label: '25%', val: round2(withdrawable * 0.25) },
                      { label: '50%', val: round2(withdrawable * 0.5) },
                      { label: '全部可取', val: round2(withdrawable) },
                    ].map(({ label, val }) => (
                      <button
                        key={label}
                        type="button"
                        disabled={saving || withdrawable <= 0}
                        onClick={() => setAmount(val > 0 ? String(val) : '')}
                        className="flex-1 rounded-lg bg-slate-100 px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                      >
                        {label}
                      </button>
                    ))}
              </div>
              {amount && (!validCash || overdrawn) && (
                <p role="alert" className="mt-1.5 text-xs text-rose-700">
                  {overdrawn
                    ? unsettledCash > 0
                      ? '出金超出可取余额：卖股回款需 A股/美股 T+1、港股 T+2 交收后方可转出（当天可用于继续买股）。'
                      : '出金金额超过当前可取现余额'
                    : '请输入正数，最多保留两位小数'}
                </p>
              )}
            </div>
            <label className="block">
              备注（选填）
              <input
                value={note}
                disabled={saving}
                onChange={(e) => setNote(e.target.value)}
                placeholder={mode === 'withdraw' ? '如提取现金' : '如年终奖追加本金'}
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base"
              />
            </label>
            {error && (
              <p role="alert" className="text-rose-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={!validCash || overdrawn || saving}
              className="tech-btn-primary w-full rounded-xl py-3 font-semibold disabled:opacity-50"
            >
              {saving ? '保存中…' : `确认${direction}`}
            </button>
          </form>
        ) : positions.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-500">
            当前暂无持仓。持有股票/ETF 后，每日流水线会自动同步除权除息，也可在此手动记录分红。
          </p>
        ) : (
          <form
            className="space-y-3.5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!divPos || !divPreview) return;
              const sym = divPos.currency === 'CNY' ? '¥' : divPos.currency === 'HKD' ? 'HK$' : '$';
              const action: CorporateActionEvent = {
                id: `div-${divPos.ticker}-${divDate}-${Date.now()}`,
                type: 'dividend',
                exDate: divDate,
                ticker: divPos.ticker,
                name: divPos.name,
                market: divPos.market,
                currency: divPos.currency,
                value: divPerShareNum,
                sharesEligible: divPos.shares,
                fxRateToCNY: divPreview.fx,
                grossAmountNative: divPreview.grossNative,
                grossAmountCNY: divPreview.grossCNY,
                withholdingTaxCNY: divPreview.withholdingTaxCNY,
                domesticDividendTaxDueCNY: divPreview.domesticTaxDueCNY,
                netCashCNY: divPreview.netCashCNY,
                note: `${divPos.name} 现金分红（${sym}${divPerShareNum}/股 × ${divPos.shares}股）`,
              };
              void save(() => onAddDividend(action));
            }}
          >
            <label className="block text-xs font-medium text-slate-700">
              分红标的
              <select
                value={divPos?.ticker ?? ''}
                onChange={(e) => setDivTicker(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900"
              >
                {positions.map((p) => (
                  <option key={p.ticker} value={p.ticker}>
                    {p.name} ({p.ticker} · {p.shares}股)
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block text-xs font-medium text-slate-700">
                每股税前分红 ({divPos?.currency ?? 'CNY'})
                <input
                  inputMode="decimal"
                  placeholder="如 0.12"
                  value={divPerShare}
                  onChange={(e) => setDivPerShare(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700">
                除息日
                <input
                  type="date"
                  value={divDate}
                  max={todayISO()}
                  onChange={(e) => setDivDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm text-slate-900"
                />
              </label>
            </div>
            {divPreview && (
              <div className="space-y-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                <div className="flex justify-between">
                  <span>税前分红折合</span>
                  <span className="font-semibold">¥{divPreview.grossCNY.toFixed(2)}</span>
                </div>
                {divPreview.withholdingTaxCNY > 0 && (
                  <div className="flex justify-between text-amber-700">
                    <span>渠道/境外预扣股息税</span>
                    <span>-¥{divPreview.withholdingTaxCNY.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-1 font-bold text-slate-900">
                  <span>预计税后入账现金</span>
                  <span>+¥{divPreview.netCashCNY.toFixed(2)}</span>
                </div>
                <p className="pt-1 text-[11px] text-slate-500">{divPreview.taxNote}</p>
              </div>
            )}
            <button
              type="submit"
              disabled={!divPreview || saving}
              className="tech-btn-primary w-full rounded-xl py-3 font-semibold disabled:opacity-50"
            >
              {saving ? '保存中…' : '记入税后分红'}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
