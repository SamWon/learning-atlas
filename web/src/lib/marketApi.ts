import type {
  AssetType,
  CurrencyCode,
  ExposureRegion,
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
    tag: '跨境QDII · 美股',
    lotSize: 100,
  },
  {
    ticker: '513180.SS',
    tencentCode: 'sh513180',
    name: '恒生科技指数ETF（A股场内T+0）',
    market: 'CN',
    assetType: 'etf',
    currency: 'CNY',
    tag: '跨境QDII · 港股',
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

/** 识别 A 股板块：科创板 / 创业板 / 北交所 / 主板 */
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

/** 各市场资金交收天数（影响卖出后资金何时可取现，以及美股现金账户 GFV） */
export function getSettlementDays(market: MarketCode): number {
  if (market === 'HK') return 2; // 港股 T+2 交收
  return 1; // A 股 T+1 可取，美股 2024-05 起 T+1 交收
}

/**
 * 穿透跨境 ETF 的真实底层风险暴露地区与主题，防止把纳指/恒生科技 ETF 误算成 A 股资产。
 */
export function getUnderlyingExposure(
  ticker: string,
  market: MarketCode,
  name: string,
  assetType: AssetType,
): { region: ExposureRegion; theme: string; isCrossBorder: boolean } {
  const upperTicker = ticker.toUpperCase();
  const upperName = name.toUpperCase();

  if (market === 'CN' && assetType === 'etf') {
    const digits = upperTicker.replace(/\D/g, '');
    if (
      ['513100', '513300', '513500', '159941', '159632', '159659', '513110', '513400', '159509'].includes(digits) ||
      /(纳指|纳斯达克|标普|美国|道琼斯|美股)/.test(name)
    ) {
      return {
        region: 'US',
        theme: /(纳指|纳斯达克|科技)/.test(name) ? '美股科技/纳指' : '美股宽基/标普',
        isCrossBorder: true,
      };
    }
    if (
      ['513180', '513050', '513060', '513330', '159920', '513010', '513130', '159740', '513660', '513190'].includes(digits) ||
      /(恒生|港股|香港|中概)/.test(name)
    ) {
      return {
        region: 'HK',
        theme: /(科技|互联|中概)/.test(name) ? '港股/中概科技' : '港股宽基/红利',
        isCrossBorder: true,
      };
    }
    if (
      digits.startsWith('518') ||
      ['513520', '513030', '513080', '159934', '159937'].includes(digits) ||
      /(黄金|日经|德国|法国|印度|沙特|东南亚|商品|原油)/.test(name)
    ) {
      return {
        region: 'GLOBAL',
        theme: /(黄金|金ETF)/.test(name) ? '黄金/商品' : '全球/海外市场',
        isCrossBorder: true,
      };
    }
  }

  if (market === 'HK' && /(标普|纳指|美国|S&P|NASDAQ)/i.test(upperName)) {
    return { region: 'US', theme: '美股指数（港股上市）', isCrossBorder: true };
  }

  if (market === 'US' && ['FXI', 'KWEB', 'MCHI', 'ASHR', 'YINN', 'CQQQ'].includes(upperTicker)) {
    return { region: 'HK', theme: '中国/港股中概（美股上市）', isCrossBorder: true };
  }

  if (market === 'US' && ['GLD', 'IAU', 'SLV', 'USO', 'VT', 'VXUS'].includes(upperTicker)) {
    return { region: 'GLOBAL', theme: '大宗商品/全球配置', isCrossBorder: false };
  }

  return {
    region: market,
    theme:
      market === 'US'
        ? assetType === 'etf'
          ? '美股指数ETF'
          : '美股个股'
        : market === 'HK'
          ? assetType === 'etf'
            ? '港股指数ETF'
            : '港股个股'
          : assetType === 'etf'
            ? 'A股指数ETF'
            : 'A股个股',
    isCrossBorder: false,
  };
}

const LEVERAGED_INVERSE_TICKERS = new Set([
  'TQQQ', 'SQQQ', 'SOXL', 'SOXS', 'UVXY', 'SVXY', 'VXX', 'VIXY',
  'SPXL', 'SPXS', 'UPRO', 'SPXU', 'TNA', 'TZA', 'LABU', 'LABD',
  'NVDL', 'NVDU', 'NVDS', 'NVDX', 'TSLL', 'TSLQ', 'MSTU', 'MSTX', 'MSTZ',
  'YINN', 'YANG', 'FNGU', 'FNGD', 'QLD', 'QID', 'SSO', 'SDS', 'TMF', 'TMV',
  '7200.HK', '7500.HK', '7226.HK', '7552.HK', '7300.HK', '7288.HK', '7568.HK',
]);

/** 识别杠杆/反向 ETF（不适合长线定投，存在显著波动率损耗） */
export function isLeveragedOrInverseEtf(ticker: string, name: string): boolean {
  const upper = ticker.trim().toUpperCase();
  if (LEVERAGED_INVERSE_TICKERS.has(upper)) return true;
  return /(2x|3x|-1x|-2x|-3x|两倍|二倍|三倍|反向|做空|杠杆|ultrapro|proshares ultra|direxion daily|南方两倍|南方一倍)/i.test(
    name,
  );
}

/** 识别 A 股 ST / *ST / 退市整理风险警示股 */
export function isCnRiskWarningStock(market: MarketCode, name: string): boolean {
  if (market !== 'CN') return false;
  const clean = name.trim();
  return /(\*?ST|退市|退$)/i.test(clean);
}

/** 识别 A 股是否处于涨停封板买不进 / 跌停封板卖不出的状态 */
export function getCnLimitBoardStatus(
  quote?: QuoteSnapshot | null,
): { atLimitUp: boolean; atLimitDown: boolean } {
  if (!quote || quote.market !== 'CN') return { atLimitUp: false, atLimitDown: false };
  const atLimitUp =
    !!quote.limitUp &&
    quote.limitUp > 0 &&
    (quote.price >= quote.limitUp * 0.9995 ||
      (quote.ask1 === 0 && !!quote.bid1 && quote.bid1 >= quote.limitUp * 0.9995));
  const atLimitDown =
    !!quote.limitDown &&
    quote.limitDown > 0 &&
    (quote.price <= quote.limitDown * 1.0005 ||
      (quote.bid1 === 0 && !!quote.ask1 && quote.ask1 <= quote.limitDown * 1.0005));
  return { atLimitUp, atLimitDown };
}

// =========================================================================
// 精准 IANA 时区 + 节假日 + 夏令时交易时段识别（Baseline 广泛支持的 Intl API）
// =========================================================================

const MARKET_TIMEZONE: Record<MarketCode, string> = {
  CN: 'Asia/Shanghai',
  HK: 'Asia/Hong_Kong',
  US: 'America/New_York',
};

const HOLIDAYS_BY_MARKET: Record<MarketCode, Record<string, string>> = {
  CN: {
    '2025-01-01': '元旦',
    '2025-01-28': '春节', '2025-01-29': '春节', '2025-01-30': '春节', '2025-01-31': '春节',
    '2025-02-03': '春节', '2025-02-04': '春节',
    '2025-04-04': '清明节',
    '2025-05-01': '劳动节', '2025-05-02': '劳动节', '2025-05-05': '劳动节',
    '2025-06-02': '端午节',
    '2025-10-01': '国庆节', '2025-10-02': '国庆节', '2025-10-03': '国庆节',
    '2025-10-06': '中秋/国庆', '2025-10-07': '国庆节', '2025-10-08': '国庆节',
    '2026-01-01': '元旦', '2026-01-02': '元旦',
    '2026-02-16': '春节', '2026-02-17': '春节', '2026-02-18': '春节', '2026-02-19': '春节',
    '2026-02-20': '春节', '2026-02-23': '春节',
    '2026-04-06': '清明节',
    '2026-05-01': '劳动节', '2026-05-04': '劳动节', '2026-05-05': '劳动节',
    '2026-06-19': '端午节',
    '2026-09-25': '中秋节',
    '2026-10-01': '国庆节', '2026-10-02': '国庆节', '2026-10-05': '国庆节',
    '2026-10-06': '国庆节', '2026-10-07': '国庆节',
    '2027-01-01': '元旦',
    '2027-02-05': '春节', '2027-02-08': '春节', '2027-02-09': '春节',
    '2027-02-10': '春节', '2027-02-11': '春节',
    '2027-04-05': '清明节',
    '2027-05-03': '劳动节', '2027-05-04': '劳动节',
    '2027-06-09': '端午节',
    '2027-09-15': '中秋节',
    '2027-10-01': '国庆节', '2027-10-04': '国庆节', '2027-10-05': '国庆节',
    '2027-10-06': '国庆节', '2027-10-07': '国庆节',
  },
  HK: {
    '2025-01-01': '元旦', '2025-01-29': '农历新年', '2025-01-30': '农历新年', '2025-01-31': '农历新年',
    '2025-04-04': '清明节', '2025-04-18': '耶稣受难节', '2025-04-21': '复活节',
    '2025-05-01': '劳动节', '2025-05-05': '佛诞', '2025-07-01': '香港特区成立纪念日',
    '2025-10-01': '国庆节', '2025-10-07': '中秋节翌日', '2025-10-29': '重阳节',
    '2025-12-25': '圣诞节', '2025-12-26': '圣诞节后首个周日',
    '2026-01-01': '元旦', '2026-02-17': '农历新年', '2026-02-18': '农历新年', '2026-02-19': '农历新年',
    '2026-04-03': '耶稣受难节', '2026-04-06': '清明/复活节', '2026-04-07': '复活节补假',
    '2026-05-01': '劳动节', '2026-05-25': '佛诞补假', '2026-06-19': '端午节',
    '2026-07-01': '香港特区成立纪念日', '2026-09-26': '中秋节翌日',
    '2026-10-01': '国庆节', '2026-10-19': '重阳节补假',
    '2026-12-25': '圣诞节', '2026-12-28': '圣诞节补假',
    '2027-01-01': '元旦', '2027-02-08': '农历新年', '2027-02-09': '农历新年',
    '2027-03-26': '耶稣受难节', '2027-03-29': '复活节', '2027-04-05': '清明节',
    '2027-05-13': '佛诞', '2027-06-09': '端午节', '2027-07-01': '香港特区成立纪念日',
    '2027-09-16': '中秋节翌日', '2027-10-01': '国庆节', '2027-10-08': '重阳节',
    '2027-12-27': '圣诞节补假',
  },
  US: {
    '2025-01-01': 'New Year', '2025-01-20': 'MLK Day', '2025-02-17': 'Presidents Day',
    '2025-04-18': 'Good Friday', '2025-05-26': 'Memorial Day', '2025-06-19': 'Juneteenth',
    '2025-07-04': 'Independence Day', '2025-09-01': 'Labor Day', '2025-11-27': 'Thanksgiving',
    '2025-12-25': 'Christmas',
    '2026-01-01': 'New Year', '2026-01-19': 'MLK Day', '2026-02-16': 'Presidents Day',
    '2026-04-03': 'Good Friday', '2026-05-25': 'Memorial Day', '2026-06-19': 'Juneteenth',
    '2026-07-03': 'Independence Day (Observed)', '2026-09-07': 'Labor Day',
    '2026-11-26': 'Thanksgiving', '2026-12-25': 'Christmas',
    '2027-01-01': 'New Year', '2027-01-18': 'MLK Day', '2027-02-15': 'Presidents Day',
    '2027-03-26': 'Good Friday', '2027-05-31': 'Memorial Day', '2027-06-18': 'Juneteenth (Observed)',
    '2027-07-05': 'Independence Day (Observed)', '2027-09-06': 'Labor Day',
    '2027-11-25': 'Thanksgiving', '2027-12-24': 'Christmas (Observed)',
  },
};

function getMarketLocalParts(market: MarketCode, now = new Date()): {
  dateISO: string;
  weekday: string;
  hhmm: number;
  timeStr: string;
} {
  const tz = MARKET_TIMEZONE[market];
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const year = get('year');
  const month = get('month');
  const day = get('day');
  const weekday = get('weekday');
  const rawHour = Number(get('hour'));
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(get('minute'));

  return {
    dateISO: `${year}-${month}-${day}`,
    weekday,
    hhmm: hour * 100 + minute,
    timeStr: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  };
}

export function isMarketHoliday(market: MarketCode, dateISO: string): string | null {
  const exact = HOLIDAYS_BY_MARKET[market]?.[dateISO];
  if (exact) return exact;
  const mmdd = dateISO.slice(5);
  if (mmdd === '01-01') return '元旦';
  if ((market === 'US' || market === 'HK') && mmdd === '12-25') return '圣诞节';
  return null;
}

/** 计算指定市场从给定日期起的下一个交易日（跳过周末与法定节假日） */
export function getNextTradingDate(market: MarketCode, fromDateISO: string, addTradingDays = 1): string {
  const d = new Date(`${fromDateISO}T12:00:00Z`);
  let added = 0;
  let guard = 0;
  while (added < addTradingDays && guard < 30) {
    d.setUTCDate(d.getUTCDate() + 1);
    guard += 1;
    const dow = d.getUTCDay();
    const iso = d.toISOString().slice(0, 10);
    if (dow === 0 || dow === 6) continue;
    if (isMarketHoliday(market, iso)) continue;
    added += 1;
  }
  return d.toISOString().slice(0, 10);
}

/** 判断指定市场当前是否处于常规交易时段（基于 IANA 时区自动处理夏令时 + 节假日） */
export function getMarketSessionHint(
  market: MarketCode,
  now = new Date(),
  hkChannel?: 'connect' | 'overseas',
): {
  isOpen: boolean;
  phase: 'open' | 'lunch' | 'pre' | 'after' | 'closed' | 'holiday' | 'weekend';
  label: string;
  localDate: string;
  holidayName?: string;
} {
  const local = getMarketLocalParts(market, now);
  if (local.weekday === 'Sat' || local.weekday === 'Sun') {
    return {
      isOpen: false,
      phase: 'weekend',
      label: '周末休市 · 委托将进入挂单队列，待下个开盘撮合',
      localDate: local.dateISO,
    };
  }

  const holiday = isMarketHoliday(market, local.dateISO);
  if (holiday) {
    return {
      isOpen: false,
      phase: 'holiday',
      label: `${holiday}休市 · 委托将进入挂单队列，待复市开盘撮合`,
      localDate: local.dateISO,
      holidayName: holiday,
    };
  }

  // 港股通需 A 股和港股同时开市
  if (market === 'HK' && hkChannel === 'connect') {
    const cnHoliday = isMarketHoliday('CN', local.dateISO);
    if (cnHoliday) {
      return {
        isOpen: false,
        phase: 'holiday',
        label: `内地${cnHoliday}，港股通暂停交易 · 委托待港股通复市撮合`,
        localDate: local.dateISO,
        holidayName: cnHoliday,
      };
    }
  }

  const { hhmm, timeStr } = local;

  if (market === 'CN') {
    if ((hhmm >= 930 && hhmm <= 1130) || (hhmm >= 1300 && hhmm <= 1500)) {
      return { isOpen: true, phase: 'open', label: `A股交易中（北京时间 ${timeStr}）`, localDate: local.dateISO };
    }
    if (hhmm >= 915 && hhmm < 930) {
      return { isOpen: false, phase: 'pre', label: `A股开盘集合竞价中（${timeStr}）· 委托待 09:30 开盘撮合`, localDate: local.dateISO };
    }
    if (hhmm > 1130 && hhmm < 1300) {
      return { isOpen: false, phase: 'lunch', label: `A股午间休市（${timeStr}）· 委托待 13:00 撮合`, localDate: local.dateISO };
    }
    return { isOpen: false, phase: 'closed', label: `A股已收盘（${timeStr}）· 委托将进入挂单队列待下个交易日开盘`, localDate: local.dateISO };
  }

  if (market === 'HK') {
    if ((hhmm >= 930 && hhmm <= 1200) || (hhmm >= 1300 && hhmm <= 1600)) {
      return { isOpen: true, phase: 'open', label: `港股交易中（香港时间 ${timeStr}）`, localDate: local.dateISO };
    }
    if (hhmm >= 900 && hhmm < 930) {
      return { isOpen: false, phase: 'pre', label: `港股开市前竞价时段（${timeStr}）· 委托待 09:30 开盘撮合`, localDate: local.dateISO };
    }
    if (hhmm > 1200 && hhmm < 1300) {
      return { isOpen: false, phase: 'lunch', label: `港股午间休市（${timeStr}）· 委托待 13:00 撮合`, localDate: local.dateISO };
    }
    return { isOpen: false, phase: 'closed', label: `港股已休市（${timeStr}）· 委托将进入挂单队列待下个交易日开盘`, localDate: local.dateISO };
  }

  // US (America/New_York, automatically adjusts for EDT / EST)
  if (hhmm >= 930 && hhmm <= 1600) {
    return { isOpen: true, phase: 'open', label: `美股常规盘中（美东 ${timeStr}）`, localDate: local.dateISO };
  }
  if (hhmm >= 400 && hhmm < 930) {
    return { isOpen: false, phase: 'pre', label: `美股盘前时段（美东 ${timeStr}）· 模拟盘常规委托待 09:30 美东开盘撮合`, localDate: local.dateISO };
  }
  if (hhmm > 1600 && hhmm <= 2000) {
    return { isOpen: false, phase: 'after', label: `美股盘后时段（美东 ${timeStr}）· 委托将待下个交易日开盘撮合`, localDate: local.dateISO };
  }
  return { isOpen: false, phase: 'closed', label: `美股休市（美东 ${timeStr}）· 委托将进入挂单队列待开盘撮合`, localDate: local.dateISO };
}

// =========================================================================
// 腾讯行情搜索与解析
// =========================================================================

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
    const num = Number(codeRaw);
    const rmbCounter = codeRaw.startsWith('8');
    if (num >= 10000 && !rmbCounter) return null;
    const shortCode = codeRaw.startsWith('0') ? codeRaw.slice(1) : codeRaw;
    const isEtf = kind.includes('ETF') || kind.includes('FUND') || (num >= 2800 && num <= 3499) || (num >= 7200 && num <= 7599);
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
    const sym = codeRaw.toUpperCase().replace(/\.(OQ|N|A|PS|O|K|AM)$/, '').replace('-', '.');
    if (!/^[A-Z]{1,6}([.-][A-Z]{1,2})?$/.test(sym)) return null;
    const isEtf =
      kind.includes('ETF') ||
      name.toUpperCase().includes('ETF') ||
      LEVERAGED_INVERSE_TICKERS.has(sym) ||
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
  if (exact.market !== 'US' || !matches.size || trimmed === trimmed.toUpperCase()) {
    const quote = (await fetchLiveQuotes([exact]))[exact.ticker];
    if (quote) return [quote, ...matches.values()];
  }
  return [...matches.values()];
}

function parsePositive(val: string | undefined): number | undefined {
  if (!val) return undefined;
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? n : undefined;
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
  const currency =
    meta.market === 'HK' && (hkCurrency === 'CNY' || hkCurrency === 'USD')
      ? hkCurrency
      : marketToCurrency(meta.market);

  let assetType: AssetType = meta.assetType ?? 'stock';
  let securityKind: string | undefined;

  if (meta.market === 'CN') {
    securityKind = (p[61] || '').trim().toUpperCase() || undefined;
    const digits = meta.ticker.replace(/\D/g, '');
    if (
      securityKind?.includes('ETF') ||
      securityKind?.includes('LOF') ||
      digits.startsWith('51') ||
      digits.startsWith('58') ||
      digits.startsWith('159')
    ) {
      assetType = 'etf';
    }
  } else if (meta.market === 'HK') {
    securityKind = (p[63] || '').trim().toUpperCase() || undefined;
    const num = Number(meta.ticker.replace(/\D/g, ''));
    if (
      securityKind?.includes('FUND') ||
      securityKind?.includes('ETF') ||
      name.toUpperCase().includes('ETF') ||
      (num >= 2800 && num <= 3499) ||
      (num >= 7200 && num <= 7599)
    ) {
      assetType = 'etf';
    }
  } else if (meta.market === 'US') {
    securityKind = (p[56] || '').trim().toUpperCase() || undefined;
    if (
      securityKind?.includes('ETF') ||
      name.toUpperCase().includes('ETF') ||
      LEVERAGED_INVERSE_TICKERS.has(meta.ticker.toUpperCase()) ||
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

  const open = parsePositive(p[5]);
  const high = parsePositive(p[33]);
  const low = parsePositive(p[34]);
  const rawBid1 = Number(p[9]);
  const rawAsk1 = Number(p[19]);
  const bid1 = Number.isFinite(rawBid1) && rawBid1 >= 0 ? rawBid1 : undefined;
  const ask1 = Number.isFinite(rawAsk1) && rawAsk1 >= 0 ? rawAsk1 : undefined;

  // 成交额（CN [37] 单位为万元；HK/US [37] 单位为原币元）
  const rawTurnover = parsePositive(p[37]);
  const turnoverNative =
    rawTurnover !== undefined
      ? meta.market === 'CN'
        ? Math.round(rawTurnover * 10000)
        : Math.round(rawTurnover)
      : undefined;

  // 市盈率 PE（个股可能为负数代表亏损；ETF 忽略 0）
  const rawPe = p[39] ? Number(p[39]) : NaN;
  const pe =
    assetType === 'stock' && Number.isFinite(rawPe) && rawPe !== 0 ? rawPe : undefined;

  // 总市值（A股/港股/美股 [45] 统一以“亿原币”计）
  const marketCapBillion = parsePositive(p[45]);

  let high52w: number | undefined;
  let low52w: number | undefined;
  let limitUp: number | undefined;
  let limitDown: number | undefined;

  if (meta.market === 'CN') {
    limitUp = parsePositive(p[47]);
    limitDown = parsePositive(p[48]);
    high52w = parsePositive(p[67]);
    low52w = parsePositive(p[68]);
  } else {
    high52w = parsePositive(p[48]);
    low52w = parsePositive(p[49]);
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
    open,
    high,
    low,
    bid1,
    ask1,
    changePct: Number.isFinite(changePct) ? changePct : 0,
    lotSize,
    turnoverNative,
    pe,
    marketCapBillion,
    securityKind,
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

/** 从腾讯 quoteTime 提取日期 YYYY-MM-DD */
export function extractQuoteDateISO(quoteTime?: string): string | null {
  if (!quoteTime) return null;
  const digits = quoteTime.replace(/\D/g, '');
  if (digits.length >= 8) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
  }
  return null;
}
