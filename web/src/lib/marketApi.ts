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

/** 常用长线宽基 ETF 与跨境场内 QDII ETF 快捷池 */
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
    name: '纳指ETF国泰（场内T+0）',
    market: 'CN',
    assetType: 'etf',
    currency: 'CNY',
    tag: '场内QDII · 美股',
    isQdii: true,
    lotSize: 100,
  },
  {
    ticker: '513500.SS',
    tencentCode: 'sh513500',
    name: '标普500ETF博时（场内T+0）',
    market: 'CN',
    assetType: 'etf',
    currency: 'CNY',
    tag: '场内QDII · 美股',
    isQdii: true,
    lotSize: 100,
  },
  {
    ticker: '159941.SZ',
    tencentCode: 'sz159941',
    name: '纳指ETF广发（场内T+0）',
    market: 'CN',
    assetType: 'etf',
    currency: 'CNY',
    tag: '场内QDII · 美股',
    isQdii: true,
    lotSize: 100,
  },
  {
    ticker: '513180.SS',
    tencentCode: 'sh513180',
    name: '恒生科技指数ETF（场内T+0）',
    market: 'CN',
    assetType: 'etf',
    currency: 'CNY',
    tag: '场内QDII · 港股',
    isQdii: true,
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

/** 常用场外公募基金 & 场外 QDII 联接基金（10元起投、无最低5元佣金、按净值0溢价申购） */
export const POPULAR_OTC_FUNDS: PresetSecurity[] = [
  {
    ticker: '050025.OF',
    tencentCode: 'jj050025',
    name: '博时标普500ETF联接A',
    market: 'CN',
    assetType: 'fund',
    currency: 'CNY',
    tag: '场外QDII · 美股 · 0溢价',
    isQdii: true,
    lotSize: 1,
  },
  {
    ticker: '270042.OF',
    tencentCode: 'jj270042',
    name: '广发纳斯达克100ETF联接(QDII)A',
    market: 'CN',
    assetType: 'fund',
    currency: 'CNY',
    tag: '场外QDII · 美股 · 长持A类',
    isQdii: true,
    lotSize: 1,
  },
  {
    ticker: '006479.OF',
    tencentCode: 'jj006479',
    name: '广发纳斯达克100ETF联接(QDII)C',
    market: 'CN',
    assetType: 'fund',
    currency: 'CNY',
    tag: '场外QDII · 美股 · 0申购费C类',
    isQdii: true,
    lotSize: 1,
  },
  {
    ticker: '012349.OF',
    tencentCode: 'jj012349',
    name: '天弘恒生科技ETF联接C',
    market: 'CN',
    assetType: 'fund',
    currency: 'CNY',
    tag: '场外QDII · 港股',
    isQdii: true,
    lotSize: 1,
  },
  {
    ticker: '110020.OF',
    tencentCode: 'jj110020',
    name: '易方达沪深300ETF联接A',
    market: 'CN',
    assetType: 'fund',
    currency: 'CNY',
    tag: '场外宽基 · 10元起投',
    isQdii: false,
    lotSize: 1,
  },
];

/** 将标准 ticker 转换为腾讯行情代码（如 600519.SS -> sh600519, 050025.OF -> jj050025, 0700.HK -> hk00700, NVDA -> usNVDA） */
export function tickerToTencentCode(ticker: string, market?: MarketCode, assetType?: AssetType): string {
  const clean = ticker.trim().toUpperCase();
  if (/^(SH|SZ|BJ|JJ)\d{6}$/.test(clean)) return clean.toLowerCase();
  if (clean.endsWith('.OF') || assetType === 'fund') {
    const digits = clean.replace(/\D/g, '').slice(0, 6);
    if (digits.length === 6) return `jj${digits}`;
  }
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

const KNOWN_CN_CROSSBORDER_159 = new Set([
  '159941', '159920', '159501', '159502', '159509', '159513', '159518', '159529',
  '159561', '159570', '159605', '159612', '159632', '159655', '159659', '159660',
  '159696', '159740', '159741', '159742', '159792', '159892', '159934', '159937',
]);
const KNOWN_CN_QDII_LOF = new Set(['161125', '161126', '161127', '161128', '161130', '162411', '501018']);
const QDII_NAME_REGEX =
  /(QDII|纳斯达克|纳指|标普|恒生|港股|中概|海外|全球|亚太|美股|道琼斯|日经|德国|法国|印度|沙特|东南亚|美国)/i;
const DOMESTIC_GOLD_REGEX = /(黄金|金ETF)/i;

/** 识别 A 股是否为 T+0 ETF（513xxx / 520xxx 跨境、518xxx 黄金及明确跨境 159xxx，不误伤国内 T+1 行业 ETF） */
export function isCnT0Etf(ticker: string, assetType: AssetType, name = ''): boolean {
  if (assetType !== 'etf') return false;
  const digits = ticker.replace(/\D/g, '');
  if (
    digits.startsWith('513') ||
    digits.startsWith('518') ||
    digits.startsWith('520') ||
    KNOWN_CN_CROSSBORDER_159.has(digits)
  ) {
    return true;
  }
  return QDII_NAME_REGEX.test(name) || DOMESTIC_GOLD_REGEX.test(name);
}

/** 判断标的是否为跨境 QDII（场内 QDII ETF/LOF 或场外 QDII 基金；排除国内现货黄金 ETF） */
export function isQdiiSecurity(ticker: string, name: string, assetType: AssetType): boolean {
  if (assetType === 'stock') return false;
  const digits = ticker.replace(/\D/g, '');
  if (assetType === 'etf') {
    if (digits.startsWith('518') || digits === '159934' || digits === '159937') return false;
    if (digits.startsWith('513') || digits.startsWith('520') || KNOWN_CN_QDII_LOF.has(digits)) {
      return true;
    }
    if (KNOWN_CN_CROSSBORDER_159.has(digits) && !DOMESTIC_GOLD_REGEX.test(name)) {
      return true;
    }
  }
  return QDII_NAME_REGEX.test(name);
}

/** 识别宽基 ETF / 联接基金跟踪的底层指数（用于检测“同指数买重复”防坑提醒） */
export function getUnderlyingIndexKey(
  ticker: string,
  name: string,
  assetType: AssetType,
): { key: string; label: string } | null {
  if (assetType === 'stock') return null;
  const up = ticker.toUpperCase();
  const digits = up.replace(/\D/g, '');
  if (
    ['QQQ', '513100.SS', '159941.SZ', '513300.SS', '159632.SZ', '159659.SZ', '159501.SZ', '270042.OF', '006479.OF'].includes(up) ||
    /(纳指|纳斯达克100|NASDAQ\s*100)/i.test(name)
  ) {
    return { key: 'NASDAQ100', label: '纳斯达克100指数' };
  }
  if (
    ['SPY', 'VOO', 'IVV', '513500.SS', '159612.SZ', '159655.SZ', '050025.OF', '161125.SZ'].includes(up) ||
    /(标普500|S&P\s*500)/i.test(name)
  ) {
    return { key: 'SP500', label: '标普500指数' };
  }
  if (
    ['510300.SS', '159919.SZ', '510310.SS', '510330.SS', '110020.OF'].includes(up) ||
    /沪深300/.test(name)
  ) {
    return { key: 'CSI300', label: '沪深300指数' };
  }
  if (
    ['513180.SS', '513130.SS', '159740.SZ', '159741.SZ', '159742.SZ', '012349.OF'].includes(up) ||
    /恒生科技/.test(name)
  ) {
    return { key: 'HSTECH', label: '恒生科技指数' };
  }
  if (['2800.HK', '159920.SZ'].includes(up) || /恒生指数|盈富基金/.test(name)) {
    return { key: 'HSI', label: '香港恒生指数' };
  }
  if (digits.startsWith('518') || ['GLD', 'IAU', '159934.SZ', '159937.SZ'].includes(up) || /黄金ETF/i.test(name)) {
    return { key: 'GOLD', label: '黄金现货/金价' };
  }
  return null;
}

/** 严格推断标的是否属于当前模拟盘支持的 CN / HK / US 市场（排除 .PA/.DE/.L/.AS/.SW 等欧股代码误判为美股） */
export function inferSupportedMarket(ticker: string): MarketCode | null {
  const up = ticker.trim().toUpperCase();
  if (!up) return null;
  if (up.endsWith('.OF') || up.endsWith('.SS') || up.endsWith('.SZ') || up.endsWith('.BJ') || /^\d{6}$/.test(up)) {
    return 'CN';
  }
  if (up.endsWith('.HK')) return 'HK';
  // 排除常见欧洲/日/加/澳交易所后缀
  if (/\.(PA|DE|AS|SW|L|MI|MC|BR|TO|AX|T|KS|TW|SI)$/.test(up)) return null;
  // 美股代码：纯字母（1~5位）或带单字母股份类别后缀（如 BRK.B / BRK-B）
  if (/^[A-Z]{1,5}([.-][A-Z])?$/.test(up)) return 'US';
  return null;
}

/** 识别场外基金份额类别（A 类 vs C 类） */
export function detectFundShareClass(name: string): 'A' | 'C' {
  const clean = name.trim();
  if (/(C类|C$|C人民币|人民币C|\)C|（C）|\(C\))/i.test(clean)) return 'C';
  return 'A';
}

/** 识别 A 股板块：科创板 / 创业板 / 北交所 / 主板 */
export function getCnBoardType(ticker: string): 'star' | 'chinext' | 'bse' | 'main' {
  const digits = ticker.replace(/\D/g, '');
  if (digits.startsWith('688')) return 'star';
  if (digits.startsWith('300') || digits.startsWith('301')) return 'chinext';
  if (digits.startsWith('8') || digits.startsWith('4') || digits.startsWith('92')) return 'bse';
  return 'main';
}

export function getDefaultLotSize(ticker: string, market: MarketCode, assetType?: AssetType): number {
  if (assetType === 'fund') return 1;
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

/** 各市场/品种资金交收天数（影响卖出/赎回后资金何时可取现） */
export function getSettlementDays(
  market: MarketCode,
  assetType: AssetType = 'stock',
  isQdii = false,
): number {
  if (assetType === 'fund') return isQdii ? 5 : 3; // QDII 场外赎回通常 T+4~T+7，境内基金 T+3
  if (market === 'HK') return 2; // 港股 T+2 交收
  return 1; // A 股 T+1 可取，美股 2024-05 起 T+1 交收
}

/**
 * 穿透跨境 ETF 与场外 QDII 基金的真实底层风险暴露地区与主题，
 * 防止把纳指/标普/恒生科技 ETF 或联接基金误算成 A 股资产。
 */
export function getUnderlyingExposure(
  ticker: string,
  market: MarketCode,
  name: string,
  assetType: AssetType,
): { region: ExposureRegion; theme: string; isCrossBorder: boolean } {
  const upperTicker = ticker.toUpperCase();
  const upperName = name.toUpperCase();

  if (market === 'CN' && (assetType === 'etf' || assetType === 'fund')) {
    const digits = upperTicker.replace(/\D/g, '');
    const suffixLabel = assetType === 'fund' ? '（场外QDII）' : '';
    if (
      [
        '513100', '513300', '513500', '159941', '159632', '159659', '513110', '513400', '159509',
        '161125', '161130', '050025', '270042', '006479', '017091', '160213',
      ].includes(digits) ||
      /(纳指|纳斯达克|标普|美国|道琼斯|美股)/.test(name)
    ) {
      return {
        region: 'US',
        theme: `${/(纳指|纳斯达克|科技)/.test(name) ? '美股科技/纳指' : '美股宽基/标普'}${suffixLabel}`,
        isCrossBorder: true,
      };
    }
    if (
      [
        '513180', '513050', '513060', '513330', '159920', '513010', '513130', '159740', '513660', '513190',
        '012349',
      ].includes(digits) ||
      /(恒生|港股|香港|中概)/.test(name)
    ) {
      return {
        region: 'HK',
        theme: `${/(科技|互联|中概)/.test(name) ? '港股/中概科技' : '港股宽基/红利'}${suffixLabel}`,
        isCrossBorder: true,
      };
    }
    if (
      digits.startsWith('518') ||
      ['513520', '513030', '513080', '159934', '159937', '000041', '377016', '270023', '320013'].includes(digits) ||
      /(黄金|日经|德国|法国|印度|沙特|东南亚|商品|原油|全球|亚太|海外)/.test(name)
    ) {
      return {
        region: 'GLOBAL',
        theme: `${/(黄金|金ETF)/.test(name) ? '黄金/商品' : '全球/海外市场'}${suffixLabel}`,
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
      assetType === 'fund'
        ? 'A股场外公募基金'
        : market === 'US'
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
  if (!quote || quote.market !== 'CN' || quote.assetType === 'fund') {
    return { atLimitUp: false, atLimitDown: false };
  }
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
// 精准 IANA 时区 + 节假日 + 夏令时交易时段识别（含场外基金 15:00 截止规则）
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

/** 获取指定市场当前的本地自然日 YYYY-MM-DD（基于 IANA 时区，避免中美时差导致日期错位） */
export function getMarketLocalDateISO(market: MarketCode, now = new Date()): string {
  return getMarketLocalParts(market, now).dateISO;
}

export function isMarketHoliday(market: MarketCode, dateISO: string): string | null {
  const exact = HOLIDAYS_BY_MARKET[market]?.[dateISO];
  if (exact) return exact;
  const mmdd = dateISO.slice(5);
  if (mmdd === '01-01') return '元旦';
  if ((market === 'US' || market === 'HK') && mmdd === '12-25') return '圣诞节';
  return null;
}

/** 计算指定市场从给定日期起的下一个交易日（跳过周末与法定节假日；港股通同时避开内地与香港假期） */
export function getNextTradingDate(
  market: MarketCode,
  fromDateISO: string,
  addTradingDays = 1,
  hkChannel?: 'connect' | 'overseas',
): string {
  const d = new Date(`${fromDateISO}T12:00:00Z`);
  let added = 0;
  let guard = 0;
  while (added < addTradingDays && guard < 40) {
    d.setUTCDate(d.getUTCDate() + 1);
    guard += 1;
    const dow = d.getUTCDay();
    const iso = d.toISOString().slice(0, 10);
    if (dow === 0 || dow === 6) continue;
    if (isMarketHoliday(market, iso)) continue;
    if (market === 'HK' && hkChannel === 'connect' && isMarketHoliday('CN', iso)) continue;
    added += 1;
  }
  return d.toISOString().slice(0, 10);
}

/** 场外基金申赎截止时段（A 股交易日 15:00 前算当日净值，15:00 后或非交易日顺延下一交易日） */
export function getOtcFundCutoffInfo(isQdii: boolean, now = new Date()): {
  beforeCutoff: boolean;
  localDate: string;
  targetNavDate: string;
  label: string;
} {
  const cn = getMarketLocalParts('CN', now);
  const isWeekend = cn.weekday === 'Sat' || cn.weekday === 'Sun';
  const holiday = isMarketHoliday('CN', cn.dateISO);

  if (!isWeekend && !holiday && cn.hhmm < 1500) {
    return {
      beforeCutoff: true,
      localDate: cn.dateISO,
      targetNavDate: cn.dateISO,
      label: `场外基金当日 15:00 前提交（当前 ${cn.timeStr}）· 按 ${cn.dateISO} 收盘未知净值确认（${isQdii ? 'QDII 通常 T+2 公布净值' : '通常 T+1 确认'}）`,
    };
  }
  const nextDay = getNextTradingDate('CN', cn.dateISO, 1);
  return {
    beforeCutoff: false,
    localDate: cn.dateISO,
    targetNavDate: nextDay,
    label: isWeekend || holiday
      ? `非交易日提交 · 顺延至 ${nextDay} 收盘净值确认（${isQdii ? 'QDII 通常 T+2 公布' : 'T+1 确认'}）`
      : `已过 15:00 截止（当前 ${cn.timeStr}）· 顺延至下一交易日 ${nextDay} 收盘净值确认`,
  };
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

  if (hhmm >= 930 && hhmm <= 1600) {
    return { isOpen: true, phase: 'open', label: `美股常规盘中（美东 ${timeStr}）`, localDate: local.dateISO };
  }
  if (hhmm >= 400 && hhmm < 930) {
    return { isOpen: false, phase: 'pre', label: `美股盘前时段（美东 ${timeStr}）· 常规委托待 09:30 美东开盘撮合`, localDate: local.dateISO };
  }
  if (hhmm > 1600 && hhmm <= 2000) {
    return { isOpen: false, phase: 'after', label: `美股盘后时段（美东 ${timeStr}）· 委托将待下个交易日开盘撮合`, localDate: local.dateISO };
  }
  return { isOpen: false, phase: 'closed', label: `美股休市（美东 ${timeStr}）· 委托将进入挂单队列待开盘撮合`, localDate: local.dateISO };
}

// =========================================================================
// 腾讯行情搜索与解析（支持 A股 / 港股 / 美股 / 场内ETF&LOF / 场外公募与QDII基金）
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

  // 场外公募基金 / 场外 QDII / ETF 联接基金（jj~）
  if (mktRaw === 'jj') {
    if (!/^\d{6}$/.test(codeRaw)) return null;
    // 跳过后端收费/纯货币等极少用于股票模拟的品种时仍允许常规股混/指数/QDII
    const qdii = kind.includes('QDII') || isQdiiSecurity(`${codeRaw}.OF`, name, 'fund');
    return {
      ticker: `${codeRaw}.OF`,
      tencentCode: `jj${codeRaw}`,
      name,
      market: 'CN',
      assetType: 'fund',
      currency: 'CNY',
      tag: qdii ? '场外QDII' : '场外基金',
      isQdii: qdii,
    };
  }

  if (mktRaw === 'sh' || mktRaw === 'sz' || mktRaw === 'bj') {
    if (!/^\d{6}$/.test(codeRaw)) return null;
    const isEtf =
      kind.includes('ETF') ||
      kind.includes('LOF') ||
      kind.includes('QDII') ||
      codeRaw.startsWith('51') ||
      codeRaw.startsWith('58') ||
      codeRaw.startsWith('159');
    if (!isEtf && !kind.includes('GP')) return null;
    const suffix = mktRaw === 'sh' ? 'SS' : mktRaw.toUpperCase();
    const ticker = `${codeRaw}.${suffix}`;
    const qdii = isEtf && (kind.includes('QDII') || isQdiiSecurity(ticker, name, 'etf'));
    return {
      ticker,
      tencentCode: `${mktRaw}${codeRaw}`,
      name,
      market: 'CN',
      assetType: isEtf ? 'etf' : 'stock',
      currency: 'CNY',
      tag: qdii ? '场内QDII' : isEtf ? '场内ETF' : undefined,
      isQdii: qdii,
    };
  }

  if (mktRaw === 'hk') {
    if (!/^\d{5}$/.test(codeRaw)) return null;
    const num = Number(codeRaw);
    const rmbCounter = codeRaw.startsWith('8');
    if (num >= 10000 && !rmbCounter) return null;
    const shortCode = codeRaw.startsWith('0') ? codeRaw.slice(1) : codeRaw;
    const isEtf =
      kind.includes('ETF') ||
      kind.includes('FUND') ||
      (num >= 2800 && num <= 3499) ||
      (num >= 7200 && num <= 7599);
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
  const ofFund = /^(?:JJ)?(\d{6})\.OF$|^JJ(\d{6})$/.exec(code);
  if (ofFund) {
    const digits = ofFund[1] ?? ofFund[2];
    return normalizeSearchRow(`jj~${digits}~${digits}~~FUND`);
  }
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
  // 如果用户输入纯 6 位代码且 Smartbox 已命中对应的 .OF 场外基金，优先直接展示该基金
  if (/^\d{6}$/.test(trimmed) && matches.has(`${trimmed}.OF`)) {
    const fundMatch = matches.get(`${trimmed}.OF`)!;
    matches.delete(fundMatch.ticker);
    return [fundMatch, ...matches.values()];
  }
  if (exact.market !== 'US' || !matches.size || trimmed === trimmed.toUpperCase()) {
    const quote = (await fetchLiveQuotes([exact]))[exact.ticker];
    if (quote) return [quote, ...matches.values()];
    // 若 A 股 6 位代码无场内报价，再尝试按场外基金 jj 查询
    if (/^\d{6}$/.test(trimmed)) {
      const jjCand = normalizeSearchRow(`jj~${trimmed}~${trimmed}~~FUND`);
      if (jjCand) {
        const jjQuote = (await fetchLiveQuotes([jjCand]))[jjCand.ticker];
        if (jjQuote) return [jjQuote, ...matches.values()];
      }
    }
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

  // 场外公募基金（jj 开头，10 字段：代码~名称~...~[5]最新单位净值~[6]累计净值~[7]日涨跌幅%~[8]净值日期）
  if (meta.tencentCode.startsWith('jj') || meta.assetType === 'fund') {
    if (p.length < 9) return null;
    const nav = Number(p[5]);
    if (!Number.isFinite(nav) || nav <= 0) return null;
    const changePct = Number(p[7]);
    const safeChg = Number.isFinite(changePct) ? changePct : 0;
    const prevClose = safeChg > -99 ? Number((nav / (1 + safeChg / 100)).toFixed(4)) : nav;
    const name = p[1]?.trim() || meta.fallbackName || meta.ticker;
    const navDate = /^\d{4}-\d{2}-\d{2}$/.test((p[8] || '').trim()) ? p[8].trim() : undefined;
    const qdii = isQdiiSecurity(meta.ticker, name, 'fund');
    return {
      ticker: meta.ticker,
      tencentCode: meta.tencentCode,
      name,
      market: 'CN',
      assetType: 'fund',
      currency: 'CNY',
      price: nav,
      prevClose,
      changePct: safeChg,
      lotSize: 1,
      securityKind: qdii ? 'QDII-FUND' : 'OTC-FUND',
      isQdii: qdii,
      fundShareClass: detectFundShareClass(name),
      navDate,
      quoteTime: navDate,
      isLive: true,
    };
  }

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
      digits.startsWith('52') ||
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

  let lotSize = getDefaultLotSize(meta.ticker, meta.market, assetType);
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

  const rawTurnover = parsePositive(p[37]);
  const turnoverNative =
    rawTurnover !== undefined
      ? meta.market === 'CN'
        ? Math.round(rawTurnover * 10000)
        : Math.round(rawTurnover)
      : undefined;

  const rawPe = p[39] ? Number(p[39]) : NaN;
  const pe = assetType === 'stock' && Number.isFinite(rawPe) && rawPe !== 0 ? rawPe : undefined;
  const marketCapBillion = parsePositive(p[45]);

  let high52w: number | undefined;
  let low52w: number | undefined;
  let limitUp: number | undefined;
  let limitDown: number | undefined;
  let iopv: number | undefined;
  let premiumRatePct: number | undefined;
  let isQdii: boolean | undefined;

  if (meta.market === 'CN') {
    limitUp = parsePositive(p[47]);
    limitDown = parsePositive(p[48]);
    high52w = parsePositive(p[67]);
    low52w = parsePositive(p[68]);
    if (assetType === 'etf') {
      iopv = parsePositive(p[78]) ?? parsePositive(p[81]);
      const rawPrem = p[77] !== undefined && p[77] !== '' ? Number(p[77]) : NaN;
      if (Number.isFinite(rawPrem)) {
        premiumRatePct = rawPrem;
      } else if (iopv && iopv > 0) {
        premiumRatePct = Number((((price - iopv) / iopv) * 100).toFixed(2));
      }
      isQdii = isQdiiSecurity(meta.ticker, name, 'etf');
    }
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
    iopv,
    premiumRatePct,
    isQdii,
    quoteTime: p[30] || undefined,
    isLive: true,
  };
}

/** 批量拉取 A股 / 港股 / 美股 / 场外公募基金 实时行情与净值 */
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
    tencentCode: it.tencentCode || tickerToTencentCode(it.ticker, it.market, it.assetType),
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

/** 从腾讯 quoteTime / navDate 提取日期 YYYY-MM-DD */
export function extractQuoteDateISO(quoteTime?: string): string | null {
  if (!quoteTime) return null;
  const digits = quoteTime.replace(/\D/g, '');
  if (digits.length >= 8) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
  }
  return null;
}
