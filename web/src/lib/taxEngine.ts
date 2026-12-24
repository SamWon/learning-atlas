import type {
  AssetType,
  CurrencyCode,
  FeeBreakdown,
  FeeItem,
  HkChannel,
  MarketCode,
  PortfolioConfig,
  SellPreviewResult,
} from '../types/portfolio';

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export type FeeCalcInput = {
  side: 'buy' | 'sell';
  market: MarketCode;
  assetType: AssetType;
  currency: CurrencyCode;
  hkChannel?: HkChannel;
  shares: number;
  price: number;
  fxRateToCNY: number;
  config: PortfolioConfig;
  /** 仅卖出时传入：预计本次单笔已实现盈亏（CNY），用于测算境外 20% 资本利得税 */
  realizedPnlCNY?: number;
  /** 仅卖出时传入：本自然年内在此笔之前已实现的境外（美股+境外港股）净盈亏（CNY） */
  ytdOverseasBeforeCNY?: number;
  /** 仅卖出时传入：加权持股天数（用于提示 A 股分红红利税档位） */
  holdingDaysWeighted?: number;
};

/**
 * 中国大陆居民跨市场（A股 / 港股通 / 境外港股 / 美股）交易费用与预估税务计算引擎
 */
export function calculateTradeFees(input: FeeCalcInput): FeeBreakdown {
  const {
    side,
    market,
    assetType,
    currency,
    hkChannel = input.config.defaultHkChannel,
    shares,
    price,
    fxRateToCNY,
    config,
    realizedPnlCNY = 0,
    ytdOverseasBeforeCNY = 0,
    holdingDaysWeighted = 0,
  } = input;

  const grossNative = shares * price;
  const items: FeeItem[] = [];

  if (market === 'CN') {
    // 1. 券商佣金（双向，默认万2.5，最低 5 元）
    const commission = Math.max(config.commissionRates.cnMinCNY, grossNative * config.commissionRates.cnRate);
    items.push({
      label: '券商佣金',
      amountNative: round2(commission),
      amountCNY: round2(commission),
      rateDesc: `万${(config.commissionRates.cnRate * 10000).toFixed(1)}（最低 ¥${config.commissionRates.cnMinCNY}）`,
      explanation: '券商收取的交易服务费，买卖双向征收；不足 5 元按 5 元收（小额买入最容易被此项吃掉收益）。',
    });

    // 2. 印花税（仅卖出股票 0.05%，ETF 免印花税）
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

    // 3. 过户费（双向 0.001%）
    const transfer = grossNative * 0.00001;
    items.push({
      label: '过户费',
      amountNative: round2(transfer),
      amountCNY: round2(transfer),
      rateDesc: '0.001%（双向）',
      explanation: '中国结算收取的股权变更登记费，费率极低。',
    });
  } else if (market === 'HK') {
    if (hkChannel === 'connect') {
      // 港股通通道
      const commission = Math.max(
        config.commissionRates.hkConnectMinHKD,
        grossNative * config.commissionRates.hkConnectRate,
      );
      items.push({
        label: '券商佣金（港股通）',
        amountNative: round2(commission),
        amountCNY: round2(commission * fxRateToCNY),
        rateDesc: `万${(config.commissionRates.hkConnectRate * 10000).toFixed(1)}（最低 HK$${config.commissionRates.hkConnectMinHKD}）`,
        explanation: '通过境内券商港股通买入港股的交易佣金（现实中开通港股通需满足 50 万人民币资产门槛）。',
      });
    } else {
      // 境外券商直投港股（按主流互联网券商阶梯/固定平台费估算）
      const commission = Math.max(3, grossNative * 0.0003);
      items.push({
        label: '境外券商佣金',
        amountNative: round2(commission),
        amountCNY: round2(commission * fxRateToCNY),
        rateDesc: '0.03%（最低 HK$3）',
        explanation: '境外券商直投港股佣金（部分券商可免佣，但仍会收取平台使用费）。',
      });
      const platform = config.commissionRates.hkOverseasPlatformHKD;
      items.push({
        label: '平台使用费',
        amountNative: round2(platform),
        amountCNY: round2(platform * fxRateToCNY),
        rateDesc: `HK$${platform}/笔`,
        explanation: '境外互联网券商按笔收取的固定平台费，单笔金额太小时会显著拉高交易成本。',
      });
    }

    // 香港政府印花税（双向 0.1%，不足 1 港元向上取整至 1 港元；ETF 免征）
    if (assetType === 'stock') {
      const stamp = Math.ceil(grossNative * 0.001);
      items.push({
        label: '香港印花税',
        amountNative: round2(stamp),
        amountCNY: round2(stamp * fxRateToCNY),
        rateDesc: '0.1%（双向，向上取整至 HK$1）',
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

    // 联交所交易费 0.00565% + 证监会交易征费 0.0027% + 会财局征费 0.00015% + 结算费 0.002%(最低2HKD)
    const exchangeLevies = grossNative * (0.0000565 + 0.000027 + 0.0000015);
    const settlement = Math.min(100, Math.max(2, grossNative * 0.00002));
    items.push({
      label: '联交所与证监会杂费',
      amountNative: round2(exchangeLevies + settlement),
      amountCNY: round2((exchangeLevies + settlement) * fxRateToCNY),
      rateDesc: '约 0.0105% + 最低 HK$2 结算费',
      explanation: '包含香港联交所交易费、证监会交易征费、会财局征费及中央结算交收费。',
    });
  } else {
    // 美股（境外券商）
    const brokerFee = Math.max(
      config.commissionRates.usMinUSD,
      shares * config.commissionRates.usPerShareUSD,
    );
    items.push({
      label: '佣金与平台费',
      amountNative: round2(brokerFee),
      amountCNY: round2(brokerFee * fxRateToCNY),
      rateDesc: `$${config.commissionRates.usPerShareUSD}/股（最低 $${config.commissionRates.usMinUSD}）`,
      explanation: '境外券商按股收取的佣金与平台使用费（美股无印花税，但小额下单容易触发最低收费）。',
    });

    if (side === 'sell') {
      const secFee = Math.max(0.01, grossNative * 0.0000278);
      const tafFee = Math.min(8.3, Math.max(0.01, shares * 0.000166));
      items.push({
        label: 'SEC 规费 + FINRA 活动费',
        amountNative: round2(secFee + tafFee),
        amountCNY: round2((secFee + tafFee) * fxRateToCNY),
        rateDesc: '仅卖出收取（极低）',
        explanation: '美国证监会（SEC）和金融业监管局（FINRA）在卖出美股时收取的监管规费。',
      });
    }
  }

  const totalFeeNative = round2(items.reduce((acc, it) => acc + it.amountNative, 0));
  const totalFeeCNY = round2(items.reduce((acc, it) => acc + it.amountCNY, 0));
  const effectiveFeeRatePct = grossNative > 0 ? round2((totalFeeNative / grossNative) * 100) : 0;

  // 中国大陆居民个人所得税（资本利得税）与股息税说明
  let estimatedOverseasCgtCNY = 0;
  let overseasTaxNote = '';
  let dividendTaxHint = '';

  if (market === 'CN') {
    overseasTaxNote = 'A股二级市场买卖价差目前暂免征收个人所得税（资本利得税 0%）。';
    if (side === 'sell') {
      if (holdingDaysWeighted <= 30) {
        dividendTaxHint =
          '持股 ≤ 1 个月：若持股期间领过分红，卖出时将按 20% 补扣股息红利税（长线持股超 1 年才免税）。';
      } else if (holdingDaysWeighted <= 365) {
        dividendTaxHint =
          '持股 1 个月~1 年：若持股期间领过分红，卖出时将按 10% 补扣股息红利税（满 1 年免税）。';
      } else {
        dividendTaxHint = '持股已超过 1 年：A股股息红利税暂免（0%），完美享受长线税收优惠！';
      }
    } else {
      dividendTaxHint = 'A股分红实行差异化税率：持股≤1月 20%、1月~1年 10%、>1年免税。';
    }
  } else if (market === 'HK' && hkChannel === 'connect') {
    overseasTaxNote =
      '通过「港股通」投资港股的转让差价暂免征收个人所得税（现行政策执行至 2027 年 12 月 31 日）。';
    dividendTaxHint = '港股通股息红利税通常按 20% 代扣（部分红筹股可能更高），明显高于 A 股长持免税。';
  } else {
    // 境外券商直投港股 或 美股
    const isUS = market === 'US';
    if (side === 'sell' && config.applyOverseasCgt) {
      const ytdAfter = ytdOverseasBeforeCNY + realizedPnlCNY;
      const taxBefore = Math.max(0, ytdOverseasBeforeCNY) * 0.2;
      const taxAfter = Math.max(0, ytdAfter) * 0.2;
      estimatedOverseasCgtCNY = round2(Math.max(0, taxAfter - taxBefore));

      if (realizedPnlCNY <= 0) {
        overseasTaxNote =
          '本次卖出为亏损，不产生境外资本利得税；且该亏损可在同一自然年内用于抵减其他美股/境外港股盈利（注意：不可跨年结转）。';
      } else if (estimatedOverseasCgtCNY === 0) {
        overseasTaxNote =
          '本次盈利已被你本自然年内先前的境外交易亏损全部抵消，目前累计年内净盈利 ≤ 0，暂无需补缴 20% 境外资本利得税。';
      } else {
        overseasTaxNote = `${isUS ? '美国' : '香港'}层面免资本利得税，但作为中国大陆税务居民，境外股票盈利法定按「财产转让所得」缴纳 20% 个税（次年 3–6 月通过个税 APP 申报，同年度内可盈亏互抵）。本次增量预估个税 ¥${estimatedOverseasCgtCNY.toLocaleString()}。`;
      }
    } else {
      overseasTaxNote = `${isUS ? '美股' : '境外直投港股'}盈利在当地免利得税，但中国大陆居民依法需按全球所得申报 20% 资本利得税（同年度盈亏可互抵，不可跨年）。`;
    }

    dividendTaxHint = isUS
      ? config.hasW8Ben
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
    estimatedOverseasCgtCNY,
    overseasTaxNote,
    dividendTaxHint,
  };
}

/** 卖出实得与税费完整预演 */
export function buildSellPreview(params: {
  market: MarketCode;
  assetType: AssetType;
  currency: CurrencyCode;
  hkChannel?: HkChannel;
  shares: number;
  sellPrice: number;
  currentFxRate: number;
  avgCostNative: number;
  avgCostCNY: number;
  avgBuyFxRate: number;
  holdingDaysWeighted: number;
  ytdOverseasBeforeCNY: number;
  config: PortfolioConfig;
}): SellPreviewResult {
  const {
    market,
    assetType,
    currency,
    hkChannel,
    shares,
    sellPrice,
    currentFxRate,
    avgCostNative,
    avgCostCNY,
    avgBuyFxRate,
    holdingDaysWeighted,
    ytdOverseasBeforeCNY,
    config,
  } = params;

  const grossNative = round2(shares * sellPrice);
  const grossCNY = round2(grossNative * currentFxRate);
  const costBasisNative = round2(shares * avgCostNative);
  const costBasisCNY = round2(shares * avgCostCNY);

  // 先算券商与交易所费用，以便得出税前已实现盈亏
  const prelimFees = calculateTradeFees({
    side: 'sell',
    market,
    assetType,
    currency,
    hkChannel,
    shares,
    price: sellPrice,
    fxRateToCNY: currentFxRate,
    config,
    realizedPnlCNY: 0,
    ytdOverseasBeforeCNY,
    holdingDaysWeighted,
  });

  const brokerProceedsNative = round2(grossNative - prelimFees.totalFeeNative);
  const brokerProceedsCNY = round2(grossCNY - prelimFees.totalFeeCNY);
  const realizedPnlNative = round2(brokerProceedsNative - costBasisNative);
  const realizedPnlCNY = round2(brokerProceedsCNY - costBasisCNY);

  // 股价变动盈亏（按原买入汇率折算，扣除卖出交易费） vs 汇率变动盈亏
  const pricePnlCNY = round2((sellPrice - avgCostNative) * shares * avgBuyFxRate - prelimFees.totalFeeCNY);
  const fxPnlCNY = round2(realizedPnlCNY - pricePnlCNY);

  // 带入真实已实现盈亏重算境外资本利得税
  const fees = calculateTradeFees({
    side: 'sell',
    market,
    assetType,
    currency,
    hkChannel,
    shares,
    price: sellPrice,
    fxRateToCNY: currentFxRate,
    config,
    realizedPnlCNY,
    ytdOverseasBeforeCNY,
    holdingDaysWeighted,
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
  };
}
