import type {
  AssetType,
  CurrencyCode,
  MarketCode,
  QuoteSnapshot,
  SearchCandidate,
} from '../types/portfolio';

export type PresetSecurity = SearchCandidate & {
  tag: string;
  lotSize: number;
};

/** 常用长线宽基 ETF 与跨市场定投标的快捷池 */
export const POPULAR_ETFS: PresetSecurity[] = [
  {
    ticker: '510300.SS',
    tencentCode: 'sh510300',
    name: '沪深300ETF（A股核心大盘）',
    market: 'CN',
    assetType: 'etf',
    currency: 'CNY',
    tag: 'A股宽基',
    lotSize: 100,
  },
  {
    ticker: '512890.SS',
    tencentCode: 'sh512890',
    name: '红利低波ETF（高股息防御）',
    market: 'CN',
    assetType: 'etf',
    currency: 'CNY',
    tag: 'A股红利',
    lotSize: 100,
  },
  {
    ticker: '513100.SS',
    tencentCode: 'sh513100',
    name: '纳指ETF（A股场内T+0）',
    market: 'CN',
    assetType: 'etf',
    currency: 'CNY',
    tag: '跨境QDII',
    lotSize: 100,
  },
  {
    ticker: '513180.SS',
    tencentCode: 'sh513180',
    name: '恒生科技指数ETF（A股场内T+0）',
    market: 'CN',
    assetType: 'etf',
    currency: 'CNY',
    tag: '跨境QDII',
    lotSize: 100,
  },
  {
    ticker: '2800.HK',
    tencentCode: 'hk02800',
    name: '盈富基金（港股恒指ETF）',
    market: 'HK',
    assetType: 'etf',
    currency: 'HKD',
    tag: '港股宽基',
    lotSize: 500,
  },
  {
    ticker: 'SPY',
    tencentCode: 'usSPY',
    name: 'SPDR 标普500 ETF',
    market: 'US',
    assetType: 'etf',
    currency: 'USD',
    tag: '美股大盘',
    lotSize: 1,
  },
  {
    ticker: 'QQQ',
    tencentCode: 'usQQQ',
    name: 'Invesco 纳斯达克100 ETF',
    market: 'US',
    assetType: 'etf',
    currency: 'USD',
    tag: '美股科技',
    lotSize: 1,
  },
];

/** 将标准 ticker 转换为腾讯行情代码（如 600519.SS -> sh600519, 0700.HK -> hk00700, NVDA -> usNVDA） */
export function tickerToTencentCode(ticker: string, market?: MarketCode): string {
  const clean = ticker.trim().toUpperCase();
  if (/^(SH|SZ|BJ)\d{6}$/.test(clean)) return clean.toLowerCase();
  if (clean.endsWith('.SS')) return `sh${clean.slice(0, -3)}`;
  if (clean.endsWith('.SZ')) return `sz${clean.slice(0, -3)}`;
  if (clean.endsWith('.BJ')) return `bj${clean.slice(0, -3)}`;
  if (clean.endsWith('.HK')) {
    const num = clean.slice(0, -3).replace(/\D/g, '').padStart(5, '0');
    return `hk${num}`;
  }
  if (market === 'CN' || /^\d{6}$/.test(clean)) {
    const code = clean.slice(0, 6);
    if (getCnBoardType(code) === 'bse') return `bj${code}`;
    if (code.startsWith('6') || code.startsWith('5')) return `sh${code}`;
    return `sz${code}`;
  }
  if (market === 'HK') {
    const num = clean.replace(/\D/g, '').padStart(5, '0');
    return `hk${num}`;
  }
  // US stock
  return `us${clean.replace('-', '.')}`;
}

/** 识别 A 股是否为跨境 T+0 ETF（513xxx / 159xxx 港美日跨境类、黄金商品 ETF 518xxx 等） */
export function isCnT0Etf(ticker: string, assetType: AssetType): boolean {
  if (assetType !== 'etf') return false;
  const digits = ticker.replace(/\D/g, '');
  return (
    digits.startsWith('513') ||
    digits.startsWith('518') ||
    digits.startsWith('1595') ||
    digits.startsWith('1596') ||
    digits.startsWith('159941') ||
    digits.startsWith('159920')
  );
}

/** 识别 A 股板块：科创板 / 创业板 / 主板 */
export function getCnBoardType(ticker: string): 'star' | 'chinext' | 'bse' | 'main' {
  const digits = ticker.replace(/\D/g, '');
  if (digits.startsWith('688')) return 'star';
  if (digits.startsWith('300') || digits.startsWith('301')) return 'chinext';
  if (digits.startsWith('8') || digits.startsWith('4') || digits.startsWith('92')) return 'bse';
  return 'main';
}

export function getDefaultLotSize(ticker: string, market: MarketCode): number {
  if (market === 'US') return 1;
  if (market === 'CN') {
    return getCnBoardType(ticker) === 'star' ? 200 : 100;
  }
  // 港股默认 100，实时拉取后会用腾讯行情 [60] 真实每手股数覆盖
  const clean = ticker.toUpperCase();
  if (clean === '0992.HK' || clean === '00992.HK') return 2000;
  if (clean === '2800.HK' || clean === '02800.HK') return 500;
  return 100;
}

export function marketToCurrency(market: MarketCode): CurrencyCode {
  if (market === 'CN') return 'CNY';
  if (market === 'HK') return 'HKD';
  return 'USD';
}

// Smartbox 仅提供脚本响应。隔离执行，主页面只接收该次请求的文本。
function fetchSearchHint(query: string): Promise<string> {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.sandbox.add('allow-scripts');
    const timer = window.setTimeout(() => finish(''), 6000);
    function finish(hint: string) {
      window.clearTimeout(timer);
      window.removeEventListener('message', receive);
      frame.remove();
      resolve(hint);
    }
    function receive(event: MessageEvent) {
      if (event.source === frame.contentWindow && event.origin === 'null' && typeof event.data === 'string') {
        finish(event.data);
      }
    }
    window.addEventListener('message', receive);
    const url = `https://smartbox.gtimg.cn/s3/?v=2&q=${encodeURIComponent(query)}&t=all&_=${Date.now()}`;
    frame.srcdoc = `<script src="${url}"></script><script>parent.postMessage(window.v_hint || '', '*')</script>`;
    document.body.appendChild(frame);
  });
}

function normalizeSearchRow(rawRow: string): SearchCandidate | null {
  const parts = rawRow.split('~');
  if (parts.length < 5) return null;
  const [mktRaw, codeRaw, nameRaw, , kindRaw] = parts;
  const kind = (kindRaw || '').toUpperCase();
  // 跳过指数、期货、权证、窝轮
  if (kind.startsWith('ZS') || kind.includes('QH') || kind.includes('QZ') || kind.includes('WJ')) {
    return null;
  }

  let name = nameRaw;
  try {
    name = JSON.parse(`"${nameRaw.replace(/"/g, '\\"')}"`);
  } catch {
    name = nameRaw;
  }

  if (mktRaw === 'sh' || mktRaw === 'sz' || mktRaw === 'bj') {
    if (!/^\d{6}$/.test(codeRaw)) return null;
    const isEtf =
      kind.includes('ETF') ||
      kind.includes('LOF') ||
      codeRaw.startsWith('51') ||
      codeRaw.startsWith('58') ||
      codeRaw.startsWith('159');
    if (!isEtf && !kind.includes('GP')) return null;
    const suffix = mktRaw === 'sh' ? 'SS' : mktRaw.toUpperCase();
    return {
      ticker: `${codeRaw}.${suffix}`,
      tencentCode: `${mktRaw}${codeRaw}`,
      name,
      market: 'CN',
      assetType: isEtf ? 'etf' : 'stock',
      currency: 'CNY',
    };
  }

  if (mktRaw === 'hk') {
    if (!/^\d{5}$/.test(codeRaw)) return null;
    // 港币柜台及 8xxxx 人民币柜台，排除窝轮和牛熊证。
    const num = Number(codeRaw);
    const rmbCounter = codeRaw.startsWith('8');
    if (num >= 10000 && !rmbCounter) return null;
    const shortCode = codeRaw.startsWith('0') ? codeRaw.slice(1) : codeRaw;
    const isEtf = kind.includes('ETF') || (num >= 2800 && num <= 3499);
    return {
      ticker: `${shortCode}.HK`,
      tencentCode: `hk${codeRaw}`,
      name,
      market: 'HK',
      assetType: isEtf ? 'etf' : 'stock',
      currency: rmbCounter ? 'CNY' : 'HKD',
    };
  }

  if (mktRaw === 'us') {
    // 只剥离交易所后缀，保留 BRK.B 等类别股代码。
    const sym = codeRaw.toUpperCase().replace(/\.(OQ|N|A|PS|O|K|AM)$/, '').replace('-', '.');
    if (!/^[A-Z]{1,6}([.-][A-Z]{1,2})?$/.test(sym)) return null;
    const isEtf =
      kind.includes('ETF') ||
      name.toUpperCase().includes('ETF') ||
      ['SPY', 'QQQ', 'VOO', 'VTI', 'IVV', 'TLT', 'GLD', 'SCHD', 'XLK', 'SOXX'].includes(sym);
    return {
      ticker: sym,
      tencentCode: `us${sym}`,
      name,
      market: 'US',
      assetType: isEtf ? 'etf' : 'stock',
      currency: 'USD',
    };
  }

  return null;
}

/** 部分股票（例如北交所）有报价但不在 Smartbox 索引内。 */
function candidateByCode(query: string): SearchCandidate | null {
  const code = query.toUpperCase();
  const cn = /^(?:(SH|SZ|BJ))?(\d{6})(?:\.(SS|SZ|BJ))?$/.exec(code);
  if (cn) {
    const market = cn[1] ?? cn[3] ?? tickerToTencentCode(cn[2], 'CN').slice(0, 2);
    const prefix = market === 'SS' ? 'sh' : market.toLowerCase();
    return normalizeSearchRow(`${prefix}~${cn[2]}~${cn[2]}~~GP`);
  }
  const hk = /^(?:HK)?(\d{4,5})(?:\.HK)?$/.exec(code);
  if (hk) return normalizeSearchRow(`hk~${hk[1].padStart(5, '0')}~${hk[1]}~~GP`);
  if (/^[A-Z]{1,6}([.-][A-Z]{1,2})?$/.test(code)) {
    return normalizeSearchRow(`us~${code}.N~${code}~~GP`);
  }
  return null;
}

export async function searchSecurities(query: string): Promise<SearchCandidate[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const exact = candidateByCode(trimmed);
  const hint = await fetchSearchHint(trimmed);
  const matches = new Map<string, SearchCandidate>();
  for (const row of hint.split('^')) {
    const item = normalizeSearchRow(row);
    if (item && !matches.has(item.ticker)) matches.set(item.ticker, item);
  }
  if (!exact) return [...matches.values()];
  const match = matches.get(exact.ticker);
  if (match) {
    matches.delete(exact.ticker);
    return [match, ...matches.values()];
  }
  // 拼音也可能符合美股代码格式，仅在行情源确认后追加。
  if (exact.market !== 'US' || !matches.size || trimmed === trimmed.toUpperCase()) {
    const quote = (await fetchLiveQuotes([exact]))[exact.ticker];
    if (quote) return [quote, ...matches.values()];
  }
  return [...matches.values()];
}

function parseTencentQuoteString(
  raw: string,
  meta: {
    ticker: string;
    tencentCode: string;
    market: MarketCode;
    assetType?: AssetType;
    fallbackName?: string;
  },
): QuoteSnapshot | null {
  if (!raw) return null;
  const p = raw.split('~');
  if (p.length < 35) return null;
  const price = Number(p[3]);
  const prevClose = Number(p[4]);
  if (!Number.isFinite(price) || price <= 0) return null;

  const changePct = Number(p[32]);
  const name = p[1]?.trim() || meta.fallbackName || meta.ticker;
  const hkCurrency = p[75];
  const currency = meta.market === 'HK' && (hkCurrency === 'CNY' || hkCurrency === 'USD')
    ? hkCurrency
    : marketToCurrency(meta.market);

  let assetType: AssetType = meta.assetType ?? 'stock';
  if (meta.market === 'CN') {
    const kind = (p[61] || '').toUpperCase();
    const digits = meta.ticker.replace(/\D/g, '');
    if (
      kind.includes('ETF') ||
      kind.includes('LOF') ||
      digits.startsWith('51') ||
      digits.startsWith('58') ||
      digits.startsWith('159')
    ) {
      assetType = 'etf';
    }
  } else if (meta.market === 'HK') {
    const num = Number(meta.ticker.replace(/\D/g, ''));
    if (name.toUpperCase().includes('ETF') || (num >= 2800 && num <= 3499)) {
      assetType = 'etf';
    }
  } else if (meta.market === 'US') {
    if (
      name.toUpperCase().includes('ETF') ||
      ['SPY', 'QQQ', 'VOO', 'VTI', 'IVV', 'GLD', 'TLT', 'SCHD'].includes(meta.ticker.toUpperCase())
    ) {
      assetType = 'etf';
    }
  }

  let lotSize = getDefaultLotSize(meta.ticker, meta.market);
  if (meta.market === 'HK') {
    const hkLot = Number(p[60]);
    if (Number.isFinite(hkLot) && hkLot >= 1 && hkLot <= 100000) {
      lotSize = Math.round(hkLot);
    }
  }

  let high52w: number | undefined;
  let low52w: number | undefined;
  let limitUp: number | undefined;
  let limitDown: number | undefined;

  if (meta.market === 'CN') {
    const lu = Number(p[47]);
    const ld = Number(p[48]);
    if (Number.isFinite(lu) && lu > 0) limitUp = lu;
    if (Number.isFinite(ld) && ld > 0) limitDown = ld;
    const h52 = Number(p[67]);
    const l52 = Number(p[68]);
    if (Number.isFinite(h52) && h52 > 0) high52w = h52;
    if (Number.isFinite(l52) && l52 > 0) low52w = l52;
  } else {
    const h52 = Number(p[48]);
    const l52 = Number(p[49]);
    if (Number.isFinite(h52) && h52 > 0) high52w = h52;
    if (Number.isFinite(l52) && l52 > 0) low52w = l52;
  }

  return {
    ticker: meta.ticker,
    tencentCode: meta.tencentCode,
    name,
    market: meta.market,
    assetType,
    currency,
    price,
    prevClose: Number.isFinite(prevClose) && prevClose > 0 ? prevClose : price,
    changePct: Number.isFinite(changePct) ? changePct : 0,
    lotSize,
    high52w,
    low52w,
    limitUp,
    limitDown,
    quoteTime: p[30] || undefined,
    isLive: true,
  };
}

/** 批量拉取 A股 / 港股 / 美股实时行情（直接解析报价文本，支持带点的证券代码） */
export async function fetchLiveQuotes(
  items: Array<{
    ticker: string;
    tencentCode?: string;
    market: MarketCode;
    assetType?: AssetType;
    name?: string;
  }>,
): Promise<Record<string, QuoteSnapshot>> {
  if (!items.length) return {};
  const normalized = items.map((it) => ({
    ...it,
    tencentCode: it.tencentCode || tickerToTencentCode(it.ticker, it.market),
  }));

  const codes = Array.from(new Set(normalized.map((i) => i.tencentCode)));
  const url = `https://qt.gtimg.cn/q=${codes.join(',')}&_=${Date.now()}`;
  const results: Record<string, QuoteSnapshot> = {};

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return results;
    const text = new TextDecoder('gbk').decode(await res.arrayBuffer());
    const quotes = new Map<string, string>();
    for (const match of text.matchAll(/v_([\w.-]+)="([^"]*)"/g)) {
      quotes.set(match[1], match[2]);
    }
    for (const item of normalized) {
      const raw = quotes.get(item.tencentCode);
      if (typeof raw === 'string') {
        const parsed = parseTencentQuoteString(raw, {
          ticker: item.ticker,
          tencentCode: item.tencentCode,
          market: item.market,
          assetType: item.assetType,
          fallbackName: item.name,
        });
        if (parsed) {
          results[item.ticker] = parsed;
        }
      }
    }
  } catch {
    // 静默降级为缓存行情
  }
  return results;
}

/** 拉取实时外汇汇率（USD/CNY 与 HKD/CNY） */
export async function fetchLiveFxRates(): Promise<Record<CurrencyCode, number> | null> {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD');
    if (!res.ok) return null;
    const data = (await res.json()) as { rates?: Record<string, number> };
    const usdCny = data.rates?.CNY;
    const usdHkd = data.rates?.HKD;
    if (!usdCny || !usdHkd) return null;
    return {
      CNY: 1,
      USD: Number(usdCny.toFixed(4)),
      HKD: Number((usdCny / usdHkd).toFixed(4)),
    };
  } catch {
    return null;
  }
}

/** 判断指定市场当前大致是否处于常规交易时段（北京时间估算，仅作长线教学提醒） */
export function getMarketSessionHint(market: MarketCode, now = new Date()): {
  isOpen: boolean;
  label: string;
} {
  // 转换为北京时间 (UTC+8)
  const bjMs = now.getTime() + (now.getTimezoneOffset() + 480) * 60000;
  const bj = new Date(bjMs);
  const day = bj.getDay();
  const hhmm = bj.getHours() * 100 + bj.getMinutes();

  if (day === 0 || day === 6) {
    return { isOpen: false, label: '周末休市 · 按最近收盘价模拟' };
  }

  if (market === 'CN') {
    const open = (hhmm >= 930 && hhmm <= 1130) || (hhmm >= 1300 && hhmm <= 1500);
    return open
      ? { isOpen: true, label: 'A股交易中 (09:30-11:30, 13:00-15:00)' }
      : { isOpen: false, label: 'A股休市 · 按最近收盘价模拟' };
  }

  if (market === 'HK') {
    const open = (hhmm >= 930 && hhmm <= 1200) || (hhmm >= 1300 && hhmm <= 1600);
    return open
      ? { isOpen: true, label: '港股交易中 (09:30-12:00, 13:00-16:00)' }
      : { isOpen: false, label: '港股休市 · 按最近收盘价模拟' };
  }

  // 美股（冬令时 22:30-05:00，夏令时 21:30-04:00，简化按 21:30-05:00 提示）
  const open = hhmm >= 2130 || hhmm <= 500;
  return open
    ? { isOpen: true, label: '美股常规盘中（北京时间夜间）' }
    : { isOpen: false, label: '美股休市 · 按最近收盘价模拟' };
}
