import type {
  AssetType,
  CurrencyCode,
  FeeBreakdown,
  FeeItem,
  FifoLotConsumption,
  HkChannel,
  MarketCode,
  PortfolioConfig,
  PositionLot,
  SellPreviewResult,
} from '../types/portfolio';

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function daysBetweenISO(startISO: string, endISO: string): number {
  const s = new Date(`${startISO}T00:00:00Z`).getTime();
  const e = new Date(`${endISO}T00:00:00Z`).getTime();
  if (!Number.isFinite(s) || !Number.isFinite(e)) return 0;
  return Math.max(0, Math.round((e - s) / 86400000));
}

export const DEFAULT_FX_SPREAD_RATE = 0.002;

export const DEFAULT_TARGET_ALLOCATION: Record<'CN' | 'HK' | 'US' | 'GLOBAL' | 'CASH', number> = {
  CN: 25,
  HK: 10,
  US: 40,
  GLOBAL: 5,
  CASH: 20,
};

export const DEFAULT_COMMISSION_RATES = {
  cnRate: 0.00025,
  cnMinCNY: 5,
  hkConnectRate: 0.00025,
  hkConnectMinHKD: 5,
  hkOverseasPlatformHKD: 15,
  usPerShareUSD: 0.0049,
  usMinUSD: 1.99,
};

export function normalizePortfolioConfig(config: Partial<PortfolioConfig> | undefined | null): PortfolioConfig {
  const c = config ?? {};
  return {
    initialCashCNY: typeof c.initialCashCNY === 'number' && Number.isFinite(c.initialCashCNY) ? c.initialCashCNY : 300000,
    monthlyDepositCNY:
      typeof c.monthlyDepositCNY === 'number' && Number.isFinite(c.monthlyDepositCNY) ? c.monthlyDepositCNY : 1500,
    defaultHkChannel: c.defaultHkChannel === 'overseas' ? 'overseas' : 'connect',
    startDate: c.startDate || '2026-12-24',
    commissionRates: {
      ...DEFAULT_COMMISSION_RATES,
      ...(c.commissionRates ?? {}),
    },
    fxSpreadRate:
      typeof c.fxSpreadRate === 'number' && Number.isFinite(c.fxSpreadRate) && c.fxSpreadRate >= 0
        ? c.fxSpreadRate
        : DEFAULT_FX_SPREAD_RATE,
    colorScheme: c.colorScheme === 'intl' ? 'intl' : 'cn',
    applyOverseasCgt: c.applyOverseasCgt ?? true,
    hasW8Ben: c.hasW8Ben ?? true,
    benchmarks: Array.isArray(c.benchmarks) && c.benchmarks.length > 0 ? c.benchmarks : ['510300.SS', 'SPY', 'QQQ'],
    targetAllocation: {
      ...DEFAULT_TARGET_ALLOCATION,
      ...(c.targetAllocation ?? {}),
    },
  };
}

export type FeeCalcInput = {
  side: 'buy' | 'sell';
  market: MarketCode;
  assetType: AssetType;
  currency: CurrencyCode;
  hkChannel?: HkChannel;
  /** 场外基金份额类别（A 类 vs C 类） */
  fundShareClass?: 'A' | 'C';
  shares: number;
  price: number;
  fxRateToCNY: number;
  config: PortfolioConfig;
  /** 仅卖出时传入：预计本次单笔已实现盈亏（CNY），用于测算境外 20% 资本利得税 */
  realizedPnlCNY?: number;
  /** 仅卖出时传入：对应自然年内在此笔之前已实现的境外（美股+境外港股）净盈亏（CNY） */
  ytdOverseasBeforeCNY?: number;
  /** 仅卖出时传入：加权持股天数（用于提示 A 股分红红利税档位 / 场外基金赎回费） */
  holdingDaysWeighted?: number;
  /** 仅卖出时传入：精确 FIFO 卖出批次明细 */
  lotBreakdown?: FifoLotConsumption[];
};

/**
 * 中国大陆居民跨市场（A股 / 港股通 / 境外港股 / 美股）交易费用、换汇点差与预估税务计算引擎
 */
export function calculateTradeFees(input: FeeCalcInput): FeeBreakdown {
  const normalizedConfig = normalizePortfolioConfig(input.config);
  const {
    side,
    market,
    assetType,
    currency,
    hkChannel = normalizedConfig.defaultHkChannel,
    fundShareClass = 'A',
    shares,
    price,
    fxRateToCNY,
    realizedPnlCNY = 0,
    ytdOverseasBeforeCNY = 0,
    holdingDaysWeighted = 0,
    lotBreakdown,
  } = input;

  const grossNative = shares * price;
  const items: FeeItem[] = [];
  const curSym = currency === 'CNY' ? '¥' : currency === 'HKD' ? 'HK$' : '$';

  if (assetType === 'fund') {
    // 中国大陆场外公募基金 / 场外 QDII 联接基金（无最低 5 元佣金、无印花税、无个人换汇点差）
    if (side === 'buy') {
      const subRate = fundShareClass === 'C' ? 0 : 0.0012;
      const subFee = round2(grossNative * subRate);
      items.push({
        label: fundShareClass === 'C' ? '基金申购费（C类）' : '基金申购费（A类 1折参考）',
        amountNative: subFee,
        amountCNY: subFee,
        rateDesc: fundShareClass === 'C' ? '0%（免申购费，按日计提销售服务费）' : '0.12%（无最低 5 元限制）',
        explanation:
          fundShareClass === 'C'
            ? 'C 类场外基金免申购费，但基金内部每天会从净值里按年化 0.2%~0.4% 计提销售服务费，适合中短期持有；长拿 2~3 年以上通常 A 类更省钱。'
            : '场外 A 类基金在主流互联网渠道通常享 1 折申购费（约 0.10%~0.15%），且没有 A 股券商最低 5 元佣金门槛，非常适合每月 1,500 元这类小额定投。',
      });
    } else {
      let penaltyFee = 0;
      let regularFee = 0;
      let penaltyShares = 0;
      if (lotBreakdown && lotBreakdown.length > 0) {
        for (const lot of lotBreakdown) {
          const lotGross = lot.shares * price;
          if (lot.holdingDays < 7) {
            penaltyFee += lotGross * 0.015;
            penaltyShares += lot.shares;
          } else if (fundShareClass === 'A' && lot.holdingDays < 365) {
            regularFee += lotGross * 0.001;
          }
        }
      } else if (holdingDaysWeighted < 7) {
        penaltyFee = grossNative * 0.015;
        penaltyShares = shares;
      } else if (fundShareClass === 'A' && holdingDaysWeighted < 365) {
        regularFee = grossNative * 0.001;
      }
      if (penaltyFee > 0) {
        items.push({
          label: '短期惩罚性赎回费（< 7天）',
          amountNative: round2(penaltyFee),
          amountCNY: round2(penaltyFee),
          rateDesc: `1.50%（涉及 ${penaltyShares.toFixed(2)} 份）`,
          explanation: '证监会规定：持有公募基金不满 7 个自然日赎回，强制收取不低于 1.5% 的惩罚性赎回费并全额归入基金资产！',
        });
      }
      if (regularFee > 0 || penaltyFee === 0) {
        items.push({
          label: fundShareClass === 'C' ? '基金赎回费（C类 ≥ 7天）' : '基金赎回费（A类参考）',
          amountNative: round2(regularFee),
          amountCNY: round2(regularFee),
          rateDesc:
            fundShareClass === 'C'
              ? '0%（满 7 天免赎回费）'
              : regularFee > 0
                ? '0.10%（7天~1年参考，满1年免）'
                : '0%（满 1 年免赎回费）',
          explanation: '场外指数/联接基金满 7 天（C类）或满 1 年（A类）通常免赎回费，具体以各基金招募说明书为准。',
        });
      }
    }
  } else if (market === 'CN') {
    const commission = Math.max(
      normalizedConfig.commissionRates.cnMinCNY,
      grossNative * normalizedConfig.commissionRates.cnRate,
    );
    items.push({
      label: '券商佣金',
      amountNative: round2(commission),
      amountCNY: round2(commission),
      rateDesc: `万${(normalizedConfig.commissionRates.cnRate * 10000).toFixed(1)}（最低 ¥${normalizedConfig.commissionRates.cnMinCNY}）`,
      explanation: '券商收取的交易服务费，买卖双向征收；不足 5 元按 5 元收（小额买入最容易被此项吃掉收益）。',
    });

    if (side === 'sell' && assetType === 'stock') {
      const stamp = grossNative * 0.0005;
      items.push({
        label: '证券交易印花税',
        amountNative: round2(stamp),
        amountCNY: round2(stamp),
        rateDesc: '0.05%（仅卖出）',
        explanation: '国家税务局单边征收，仅在卖出股票时扣除；买入股票及买卖场内 ETF 均免征印花税。',
      });
    } else if (assetType === 'etf') {
      items.push({
        label: '证券交易印花税',
        amountNative: 0,
        amountCNY: 0,
        rateDesc: '0%（ETF免征）',
        explanation: 'A股场内 ETF 无论买入还是卖出均免征印花税，非常适合长期定投。',
      });
    }

    const transfer = grossNative * 0.00001;
    items.push({
      label: '过户费',
      amountNative: round2(transfer),
      amountCNY: round2(transfer),
      rateDesc: '0.001%（双向）',
      explanation: '中国结算收取的股权变更登记费，费率极低。',
    });
  } else if (market === 'HK') {
    const isRmbCounter = currency === 'CNY';
    if (hkChannel === 'connect') {
      const commission = Math.max(
        normalizedConfig.commissionRates.hkConnectMinHKD,
        grossNative * normalizedConfig.commissionRates.hkConnectRate,
      );
      items.push({
        label: '券商佣金（港股通）',
        amountNative: round2(commission),
        amountCNY: round2(commission * fxRateToCNY),
        rateDesc: `万${(normalizedConfig.commissionRates.hkConnectRate * 10000).toFixed(1)}（最低 ${curSym}${normalizedConfig.commissionRates.hkConnectMinHKD}）`,
        explanation: isRmbCounter
          ? '港股人民币柜台（8xxxx）以人民币计价，但现实中港股通尚未全面覆盖所有人民币双柜台标的，请以券商名单为准。'
          : '通过境内券商港股通买入港股的交易佣金（现实中开通港股通需满足 50 万人民币资产门槛）。',
      });
    } else {
      const commission = Math.max(3, grossNative * 0.0003);
      items.push({
        label: '境外券商佣金',
        amountNative: round2(commission),
        amountCNY: round2(commission * fxRateToCNY),
        rateDesc: `0.03%（最低 ${curSym}3）`,
        explanation: '境外券商直投港股佣金（部分券商可免佣，但仍会收取平台使用费）。',
      });
      const platform = normalizedConfig.commissionRates.hkOverseasPlatformHKD;
      items.push({
        label: '平台使用费',
        amountNative: round2(platform),
        amountCNY: round2(platform * fxRateToCNY),
        rateDesc: `${curSym}${platform}/笔`,
        explanation: '境外互联网券商按笔收取的固定平台费，单笔金额太小时会显著拉高交易成本。',
      });
    }

    if (assetType === 'stock') {
      const stamp = Math.ceil(grossNative * 0.001);
      items.push({
        label: '香港印花税',
        amountNative: round2(stamp),
        amountCNY: round2(stamp * fxRateToCNY),
        rateDesc: `0.1%（双向，向上取整至 ${curSym}1）`,
        explanation: '港股买卖双向均须缴纳 0.1% 印花税（比 A 股高 4 倍！），所以港股更不适合频繁短线倒腾。',
      });
    } else {
      items.push({
        label: '香港印花税',
        amountNative: 0,
        amountCNY: 0,
        rateDesc: '0%（港股ETF免征）',
        explanation: '香港交易所上市的 ETF（如盈富基金 2800.HK）免征印花税。',
      });
    }

    const exchangeLevies = grossNative * (0.0000565 + 0.000027 + 0.0000015);
    const settlement = Math.min(100, Math.max(2, grossNative * 0.00002));
    items.push({
      label: '联交所与证监会杂费',
      amountNative: round2(exchangeLevies + settlement),
      amountCNY: round2((exchangeLevies + settlement) * fxRateToCNY),
      rateDesc: `约 0.0105% + 最低 ${curSym}2 结算费`,
      explanation: '包含香港联交所交易费、证监会交易征费、会财局征费及中央结算交收费。',
    });
  } else {
    // 美股（境外券商）
    const brokerFee = Math.max(
      normalizedConfig.commissionRates.usMinUSD,
      shares * normalizedConfig.commissionRates.usPerShareUSD,
    );
    items.push({
      label: '佣金与平台费',
      amountNative: round2(brokerFee),
      amountCNY: round2(brokerFee * fxRateToCNY),
      rateDesc: `$${normalizedConfig.commissionRates.usPerShareUSD}/股（最低 $${normalizedConfig.commissionRates.usMinUSD}）`,
      explanation: '境外券商按股收取的佣金与平台使用费（美股无印花税，但小额下单容易触发最低收费）。',
    });

    if (side === 'sell') {
      // 美国证监会 SEC Section 31 规费自 2025-05-14 起降至 $0/百万美元；卖出仅计 FINRA 交易活动费（TAF）
      const tafFee = Math.min(8.3, Math.max(0.01, shares * 0.000166));
      items.push({
        label: 'FINRA 活动费（SEC 规费当前 $0）',
        amountNative: round2(tafFee),
        amountCNY: round2(tafFee * fxRateToCNY),
        rateDesc: '仅卖出收取（约 $0.000166/股，上限 $8.30）',
        explanation: '美国金融业监管局（FINRA）在卖出美股时按股收取的微小监管费；SEC Section 31 规费自 2025 年 5 月起已调降至 $0。',
      });
    }
  }

  // 非人民币交易模拟单边换汇点差（统一人民币资金池下真实还原跨币种汇兑摩擦）
  const fxSpreadRate = normalizedConfig.fxSpreadRate ?? DEFAULT_FX_SPREAD_RATE;
  let fxSpreadCostCNY = 0;
  if (currency !== 'CNY' && fxSpreadRate > 0 && grossNative > 0) {
    const spreadNative = round2(grossNative * fxSpreadRate);
    fxSpreadCostCNY = round2(grossNative * fxRateToCNY * fxSpreadRate);
    items.push({
      label: '模拟换汇点差',
      amountNative: spreadNative,
      amountCNY: fxSpreadCostCNY,
      rateDesc: `单边 ${(fxSpreadRate * 100).toFixed(2)}%`,
      explanation:
        market === 'HK' && hkChannel === 'connect'
          ? '港股通虽直接用人民币结算，但中国结算买入按上浮约 3% 的参考汇率冻结、清算按结算汇兑比率折算，一买一卖仍有隐性汇兑点差。'
          : '真实跨币种投资需在银行或境外券商换汇，买入价高于中间价、卖出价低于中间价，模拟单边点差帮你计入真实摩擦成本（可在设置中调为 0）。',
    });
  }

  const totalFeeNative = round2(items.reduce((acc, it) => acc + it.amountNative, 0));
  const totalFeeCNY = round2(items.reduce((acc, it) => acc + it.amountCNY, 0));
  const effectiveFeeRatePct = grossNative > 0 ? round2((totalFeeNative / grossNative) * 100) : 0;

  let estimatedOverseasCgtCNY = 0;
  let overseasTaxNote = '';
  let dividendTaxHint = '';

  if (assetType === 'fund') {
    overseasTaxNote =
      '通过中国境内公募基金（含场外 QDII 基金）申购与赎回获得的价差收益，目前对个人投资者暂免征收个人所得税（0%），也不占用个人年度 5 万美元购汇额度。';
    dividendTaxHint =
      '公募基金向个人投资者分配的红利暂免个税；注意场外 QDII 按收盘未知净值成交（T+2 确认份额），赎回到账约 T+4~T+7 个交易日。';
  } else if (market === 'CN') {
    overseasTaxNote = 'A股二级市场买卖价差目前暂免征收个人所得税（资本利得税 0%）。';
    if (side === 'sell') {
      if (lotBreakdown && lotBreakdown.length > 0) {
        const tier20 = lotBreakdown.filter((l) => l.holdingDays <= 30).reduce((s, l) => s + l.shares, 0);
        const tier10 = lotBreakdown
          .filter((l) => l.holdingDays > 30 && l.holdingDays <= 365)
          .reduce((s, l) => s + l.shares, 0);
        const tier0 = lotBreakdown.filter((l) => l.holdingDays > 365).reduce((s, l) => s + l.shares, 0);
        const parts: string[] = [];
        if (tier20 > 0) parts.push(`${tier20}股≤1月（红利税20%）`);
        if (tier10 > 0) parts.push(`${tier10}股1月~1年（红利税10%）`);
        if (tier0 > 0) parts.push(`${tier0}股>1年（免税）`);
        dividendTaxHint = `按真实「先进先出（FIFO）」逐笔核算持股期：${parts.join('、')}。若持股期间领过分红，卖出时将按各批次税率补扣。`;
      } else if (holdingDaysWeighted <= 30) {
        dividendTaxHint =
          '持股 ≤ 1 个月：若持股期间领过分红，卖出时将按 20% 补扣股息红利税（长线持股超 1 年才免税）。';
      } else if (holdingDaysWeighted <= 365) {
        dividendTaxHint =
          '持股 1 个月~1 年：若持股期间领过分红，卖出时将按 10% 补扣股息红利税（满 1 年免税）。';
      } else {
        dividendTaxHint = '持股已超过 1 年：A股股息红利税暂免（0%），享受长线税收优惠！';
      }
    } else {
      dividendTaxHint = 'A股分红实行差异化税率（按 FIFO 先进先出核算）：持股≤1月 20%、1月~1年 10%、>1年免税。';
    }
  } else if (market === 'HK' && hkChannel === 'connect') {
    overseasTaxNote =
      '通过「港股通」投资港股的转让差价暂免征收个人所得税（现行政策执行至 2027 年 12 月 31 日）。';
    dividendTaxHint = '港股通股息红利税通常按 20% 代扣（部分红筹股可能更高），明显高于 A 股长持免税。';
  } else {
    const isUS = market === 'US';
    if (side === 'sell' && normalizedConfig.applyOverseasCgt) {
      const ytdAfter = ytdOverseasBeforeCNY + realizedPnlCNY;
      const taxBefore = Math.max(0, ytdOverseasBeforeCNY) * 0.2;
      const taxAfter = Math.max(0, ytdAfter) * 0.2;
      estimatedOverseasCgtCNY = round2(Math.max(0, taxAfter - taxBefore));

      if (realizedPnlCNY <= 0) {
        overseasTaxNote =
          '本次卖出为亏损，不产生境外资本利得税；且该亏损可在同一自然年内用于抵减其他美股/境外港股盈利（注意：不可跨年结转）。';
      } else if (estimatedOverseasCgtCNY === 0) {
        overseasTaxNote =
          '本次盈利已被同自然年内先前的境外交易亏损全部抵消，目前累计年内净盈利 ≤ 0，暂无需补缴 20% 境外资本利得税。';
      } else {
        overseasTaxNote = `${isUS ? '美国' : '香港'}层面免资本利得税，但作为中国大陆税务居民，境外股票盈利法定按「财产转让所得」缴纳 20% 个税（次年 3–6 月通过个税 APP 申报，同年度内可盈亏互抵）。本次增量预估个税 ¥${estimatedOverseasCgtCNY.toLocaleString()}。`;
      }
    } else {
      overseasTaxNote = `${isUS ? '美股' : '境外直投港股'}盈利在当地免利得税，但中国大陆居民依法需按全球所得申报 20% 资本利得税（同年度盈亏可互抵，不可跨年）。`;
    }

    dividendTaxHint = isUS
      ? normalizedConfig.hasW8Ben
        ? '美股股息（已签 W-8BEN）：美国预扣 10%，国内汇算按 20% 申报并抵免已缴 10%（需再补 10%）。'
        : '美股股息（未签 W-8BEN）：美国将高额预扣 30%！真实开户务必签署 W-8BEN 享受中美税收协定 10%。'
      : '境外直投港股：非 H 股香港免股息税但国内申报 20%；H 股在港预扣 10%，国内补齐至 20%。';
  }

  return {
    currency,
    items,
    totalFeeNative,
    totalFeeCNY,
    effectiveFeeRatePct,
    fxSpreadCostCNY,
    estimatedOverseasCgtCNY,
    overseasTaxNote,
    dividendTaxHint,
  };
}

/**
 * 严格按「先进先出（FIFO）」逐笔批次计算卖出实得、成本、汇兑拆解与税费预演，
 * 保证与 portfolioEngine 账本重放口径 100% 一致。
 */
export function buildSellPreview(params: {
  market: MarketCode;
  assetType: AssetType;
  currency: CurrencyCode;
  hkChannel?: HkChannel;
  fundShareClass?: 'A' | 'C';
  shares: number;
  sellPrice: number;
  currentFxRate: number;
  tradeDate: string;
  lots: PositionLot[];
  ytdOverseasBeforeCNY: number;
  config: PortfolioConfig;
}): SellPreviewResult {
  const {
    market,
    assetType,
    currency,
    hkChannel,
    fundShareClass,
    shares,
    sellPrice,
    currentFxRate,
    tradeDate,
    lots,
    ytdOverseasBeforeCNY,
    config,
  } = params;

  const grossNative = round2(shares * sellPrice);
  const grossCNY = round2(grossNative * currentFxRate);

  // 严格 FIFO 扣减持仓批次
  let remain = shares;
  let soldCostNative = 0;
  let soldCostCNY = 0;
  let soldWeightedBuyFx = 0;
  let soldWeightedDays = 0;
  const lotBreakdown: FifoLotConsumption[] = [];

  for (const lot of lots) {
    if (remain <= 0) break;
    const take = Math.min(lot.shares, remain);
    if (take <= 0) continue;
    const holdingDays = daysBetweenISO(lot.tradeDate, tradeDate);
    soldCostNative += take * lot.costNativePerShare;
    soldCostCNY += take * lot.costCNYPerShare;
    soldWeightedBuyFx += take * lot.fxRateToCNY;
    soldWeightedDays += take * holdingDays;
    lotBreakdown.push({
      buyDate: lot.tradeDate,
      shares: take,
      holdingDays,
      costNativePerShare: lot.costNativePerShare,
      costCNYPerShare: lot.costCNYPerShare,
      fxRateToCNY: lot.fxRateToCNY,
    });
    remain -= take;
  }

  const matchedShares = shares - remain;
  const costBasisNative = round2(soldCostNative);
  const costBasisCNY = round2(soldCostCNY);
  const fifoAvgCostNative = matchedShares > 0 ? soldCostNative / matchedShares : sellPrice;
  const fifoAvgBuyFx = matchedShares > 0 ? soldWeightedBuyFx / matchedShares : currentFxRate;
  const holdingDaysWeighted = matchedShares > 0 ? round2(soldWeightedDays / matchedShares) : 0;

  const prelimFees = calculateTradeFees({
    side: 'sell',
    market,
    assetType,
    currency,
    hkChannel,
    fundShareClass,
    shares,
    price: sellPrice,
    fxRateToCNY: currentFxRate,
    config,
    realizedPnlCNY: 0,
    ytdOverseasBeforeCNY,
    holdingDaysWeighted,
    lotBreakdown,
  });

  const brokerProceedsNative = round2(grossNative - prelimFees.totalFeeNative);
  const brokerProceedsCNY = round2(grossCNY - prelimFees.totalFeeCNY);
  const realizedPnlNative = round2(brokerProceedsNative - costBasisNative);
  const realizedPnlCNY = round2(brokerProceedsCNY - costBasisCNY);

  const pricePnlCNY = round2((sellPrice - fifoAvgCostNative) * shares * fifoAvgBuyFx - prelimFees.totalFeeCNY);
  const fxPnlCNY = round2(realizedPnlCNY - pricePnlCNY);

  const fees = calculateTradeFees({
    side: 'sell',
    market,
    assetType,
    currency,
    hkChannel,
    fundShareClass,
    shares,
    price: sellPrice,
    fxRateToCNY: currentFxRate,
    config,
    realizedPnlCNY,
    ytdOverseasBeforeCNY,
    holdingDaysWeighted,
    lotBreakdown,
  });

  const isOverseasTaxable = market === 'US' || (market === 'HK' && hkChannel === 'overseas');
  const ytdOverseasAfterCNY = isOverseasTaxable
    ? round2(ytdOverseasBeforeCNY + realizedPnlCNY)
    : ytdOverseasBeforeCNY;

  const netAfterChinaTaxCNY = round2(brokerProceedsCNY - fees.estimatedOverseasCgtCNY);
  const netAfterChinaTaxPnlCNY = round2(realizedPnlCNY - fees.estimatedOverseasCgtCNY);
  const netReturnPct = costBasisCNY > 0 ? round2((netAfterChinaTaxPnlCNY / costBasisCNY) * 100) : 0;

  return {
    grossNative,
    grossCNY,
    fees,
    brokerProceedsNative,
    brokerProceedsCNY,
    costBasisNative,
    costBasisCNY,
    realizedPnlNative,
    realizedPnlCNY,
    pricePnlCNY,
    fxPnlCNY,
    netAfterChinaTaxCNY,
    netAfterChinaTaxPnlCNY,
    netReturnPct,
    ytdOverseasBeforeCNY,
    ytdOverseasAfterCNY,
    incrementalOverseasTaxCNY: fees.estimatedOverseasCgtCNY,
    holdingDaysWeighted,
    lotBreakdown,
  };
}
