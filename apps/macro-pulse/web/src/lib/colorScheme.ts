import type { ColorSchemeMode } from '../types/portfolio';

export type MoveTone = {
  text: string;
  badge: string;
  bar: string;
  hex: string;
};

/**
 * 全站统一的涨跌颜色工具：
 * - 'cn'（默认）：红涨绿跌（中国大陆 A 股习惯）
 * - 'intl'：绿涨红跌（港美股/国际习惯）
 */
export function getUpDownPalette(mode: ColorSchemeMode = 'cn') {
  const cn = mode !== 'intl';
  const up: MoveTone = cn
    ? {
        text: 'text-rose-600',
        badge: 'border-rose-200 bg-rose-50 text-rose-700',
        bar: 'border-t-rose-500',
        hex: '#e11d48',
      }
    : {
        text: 'text-emerald-700',
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        bar: 'border-t-emerald-500',
        hex: '#059669',
      };

  const down: MoveTone = cn
    ? {
        text: 'text-emerald-700',
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        bar: 'border-t-emerald-500',
        hex: '#059669',
      }
    : {
        text: 'text-rose-600',
        badge: 'border-rose-200 bg-rose-50 text-rose-700',
        bar: 'border-t-rose-500',
        hex: '#e11d48',
      };

  const flat: MoveTone = {
    text: 'text-slate-600',
    badge: 'border-slate-200 bg-slate-100 text-slate-700',
    bar: 'border-t-blue-500',
    hex: '#64748b',
  };

  return { up, down, flat };
}

export function getSignedMoveTone(value: number, mode: ColorSchemeMode = 'cn', threshold = 0): MoveTone {
  const palette = getUpDownPalette(mode);
  if (value > threshold) return palette.up;
  if (value < -threshold) return palette.down;
  return palette.flat;
}

export function getColorSchemeLabel(mode: ColorSchemeMode = 'cn'): string {
  return mode === 'intl' ? '绿涨红跌（港美股习惯）' : '红涨绿跌（A股习惯）';
}
