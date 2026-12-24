import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

type Props = {
  available: number;
  monthly: number;
  claimed: boolean;
  onClaim: () => Promise<void>;
  onTransfer: (amount: number, note: string) => Promise<void>;
  onClose: () => void;
};

export function FundsDialog({ available, monthly, claimed, onClaim, onTransfer, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [withdraw, setWithdraw] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const value = Number(amount);
  const valid = /^\d+(\.\d{1,2})?$/.test(amount) && value > 0 && Number.isSafeInteger(Math.round(value * 100));
  const overdrawn = withdraw && valid && value > available;
  const direction = withdraw ? '出金' : '入金';

  async function save(transfer: () => Promise<void>) {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      await transfer();
      ref.current?.close();
    } catch {
      setError('保存失败，请核对资金流水后重试。');
      setSaving(false);
    }
  }

  return (
    <dialog ref={ref} aria-labelledby="funds-title" onClose={onClose}
      onCancel={(event) => { if (saving) event.preventDefault(); }}
      className="w-[min(92vw,440px)]! text-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
        <h2 id="funds-title" className="text-base font-bold">资金管理</h2>
        <button type="button" aria-label="关闭资金管理" disabled={saving}
          className="grid size-9 place-items-center rounded-lg hover:bg-slate-100" onClick={() => ref.current?.close()}>
          <X className="size-5" />
        </button>
      </div>
      <form className="space-y-5 p-5" onSubmit={(e) => {
        e.preventDefault();
        if (valid && !overdrawn) void save(() => onTransfer(withdraw ? -value : value, note.trim() || `模拟${direction}`));
      }}>
        <div className="flex items-center justify-between gap-3 rounded-xl bg-blue-50 p-3">
          <div>
            <div className="text-xs text-slate-600">本月定投</div>
            <div className="mt-1 text-lg font-semibold">¥{monthly.toLocaleString('zh-CN')}</div>
          </div>
          <button type="button" disabled={claimed || !monthly || saving} onClick={() => save(onClaim)}
            className="rounded-lg bg-white px-3 py-2 font-semibold text-blue-700 disabled:bg-transparent disabled:text-slate-500">
            {claimed ? '本月已领取' : monthly ? '领取定投' : '未设置'}
          </button>
        </div>
        <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          {[false, true].map((out) => (
            <button key={String(out)} type="button" aria-pressed={withdraw === out} disabled={saving}
              onClick={() => { setWithdraw(out); setNote(''); setAmount(''); setError(''); }}
              className="rounded-lg py-2 font-semibold text-slate-600 aria-pressed:bg-white aria-pressed:text-blue-700 aria-pressed:shadow-sm">
              {out ? '出金' : '入金'}
            </button>
          ))}
        </div>
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
            <label htmlFor="cash-amount">{direction}金额（元）</label>
            <span className="text-xs text-slate-600">可用 ¥{available.toLocaleString('zh-CN')}</span>
          </div>
          <input id="cash-amount" inputMode="decimal" placeholder="0.00" value={amount}
            disabled={saving} onChange={(e) => setAmount(e.target.value.trim())}
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base" />
          {amount && (!valid || overdrawn) && (
            <p role="alert" className="mt-2 text-xs text-rose-700">{overdrawn ? '出金金额超过可用现金' : '请输入正数，最多保留两位小数'}</p>
          )}
        </div>
        <label className="block">
          备注（选填）
          <input value={note} disabled={saving} onChange={(e) => setNote(e.target.value)}
            placeholder={withdraw ? '如提取现金' : '如追加定投'} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base" />
        </label>
        {error && <p role="alert" className="text-rose-700">{error}</p>}
        <button type="submit" disabled={!valid || overdrawn || saving} className="tech-btn-primary w-full rounded-xl py-3 font-semibold disabled:opacity-50">
          {saving ? '保存中…' : `确认${direction}`}
        </button>
      </form>
    </dialog>
  );
}
