import { xirr, type DatedCashFlow } from 'finlytic';
import type {
  BenchmarkSeriesPoint,
  ComputedPosition,
  CurrencyCode,
  MarketCache,
  MarketCode,
  PortfolioDailySnapshot,
  PortfolioLedger,
  PortfolioSummary,
  PositionLot,
  QuoteSnapshot,
  TradeTransaction,
} from '../types/portfolio';
import { isCnT0Etf } from './marketApi';

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysBetween(startISO: string, endISO: string): number {
  const s = new Date(`${startISO}T00:00:00Z`).getTime();
  const e = new Date(`${endISO}T00:00:00Z`).getTime();
  if (!Number.isFinite(s) || !Number.isFinite(e)) return 0;
  return Math.max(0, Math.round((e - s) / 86400000));
}

const BENCHMARK_LABELS: Record<string, string> = {
  '510300.SS': '沪深300 ETF',
  SPY: '标普500 (SPY)',
  QQQ: '纳指100 (QQQ)',
};

function findClosestPrice(series: BenchmarkSeriesPoint[], dateISO: string): number | null {
  if (!series.length) return null;
  let chosen: BenchmarkSeriesPoint | null = null;
  for (const pt of series) {
    if (pt.date <= dateISO) {
      chosen = pt;
    } else {
      break;
    }
  }
  return chosen ? chosen.close : series[0].close;
}

/**
 * 基于不可变现金流与交易流水重放，计算完整账户状态、持仓、XIRR、TWR、最大回撤、
 * 收益归因（股价 vs 汇率 vs 税费）及影子大盘基准对比。
 */
export function computePortfolioSummary(
  ledger: PortfolioLedger,
  marketCache: MarketCache,
  liveQuotes: Record<string, QuoteSnapshot>,
  liveFxRates: Record<CurrencyCode, number> | null,
  snapshots: PortfolioDailySnapshot[],
  asOfDate = todayISO(),
): PortfolioSummary {
  const fxRates: Record<CurrencyCode, number> = {
    CNY: 1,
    USD: liveFxRates?.USD ?? marketCache.fxRates?.USD ?? 7.0,
    HKD: liveFxRates?.HKD ?? marketCache.fxRates?.HKD ?? 0.9,
  };

  let cashCNY = 0;
  let netInvestedCNY = 0;
  let totalDividendsCNY = 0;

  const sortedCashFlows = [...ledger.cashFlows].sort((a, b) => a.date.localeCompare(b.date));
  for (const cf of sortedCashFlows) {
    cashCNY += cf.amountCNY;
    if (cf.type === 'dividend') {
      totalDividendsCNY += cf.amountCNY;
    } else {
      netInvestedCNY += cf.amountCNY;
    }
  }

  type LotState = {
    ticker: string;
    tencentCode: string;
    name: string;
    market: MarketCode;
    assetType: 'stock' | 'etf';
    currency: CurrencyCode;
    hkChannel?: 'connect' | 'overseas';
    lotSize: number;
    lots: PositionLot[];
  };

  const posMap = new Map<string, LotState>();
  let realizedPnlCNY = 0;
  let realizedPricePnlCNY = 0;
  let realizedFxPnlCNY = 0;
  let totalFeesPaidCNY = 0;
  let ytdOverseasRealizedPnlCNY = 0;

  const currentYear = asOfDate.slice(0, 4);
  const sortedTxs = [...ledger.transactions].sort(
    (a, b) => a.tradeDate.localeCompare(b.tradeDate) || a.timestamp.localeCompare(b.timestamp),
  );

  for (const tx of sortedTxs) {
    cashCNY += tx.netCashImpactCNY;
    totalFeesPaidCNY += tx.fees.totalFeeCNY;

    if (tx.side === 'buy') {
      let state = posMap.get(tx.ticker);
      if (!state) {
        state = {
          ticker: tx.ticker,
          tencentCode: tx.tencentCode,
          name: tx.name,
          market: tx.market,
          assetType: tx.assetType,
          currency: tx.currency,
          hkChannel: tx.hkChannel,
          lotSize: tx.lotSize,
          lots: [],
        };
        posMap.set(tx.ticker, state);
      }
      // 买入成本含买入手续费摊入每股成本（行业标准成本法）
      const costNativePerShare = (tx.grossAmountNative + tx.fees.totalFeeNative) / tx.shares;
      const costCNYPerShare = (tx.grossAmountCNY + tx.fees.totalFeeCNY) / tx.shares;
      state.lots.push({
        tradeDate: tx.tradeDate,
        shares: tx.shares,
        costNativePerShare,
        costCNYPerShare,
        fxRateToCNY: tx.fxRateToCNY,
        hkChannel: tx.hkChannel,
      });
      state.lotSize = tx.lotSize;
      if (tx.hkChannel) state.hkChannel = tx.hkChannel;
    } else {
      // FIFO 扣减持仓批次
      const state = posMap.get(tx.ticker);
      if (state) {
        let remainToSell = tx.shares;
        let soldCostNative = 0;
        let soldCostCNY = 0;
        let soldWeightedBuyFx = 0;

        while (remainToSell > 0 && state.lots.length > 0) {
          const lot = state.lots[0];
          const take = Math.min(lot.shares, remainToSell);
          soldCostNative += take * lot.costNativePerShare;
          soldCostCNY += take * lot.costCNYPerShare;
          soldWeightedBuyFx += take * lot.fxRateToCNY;
          lot.shares -= take;
          remainToSell -= take;
          if (lot.shares <= 0) {
            state.lots.shift();
          }
        }

        const proceedsCNY = tx.netCashImpactCNY;
        const txRealizedCNY = tx.realizedPnlCNY ?? round2(proceedsCNY - soldCostCNY);
        const avgBuyFx = tx.shares > 0 ? soldWeightedBuyFx / tx.shares : tx.fxRateToCNY;
        const avgCostNative = tx.shares > 0 ? soldCostNative / tx.shares : tx.price;
        const txPricePnl =
          round2((tx.price - avgCostNative) * tx.shares * avgBuyFx - tx.fees.totalFeeCNY);
        const txFxPnl = tx.fxPnlCNY ?? round2(txRealizedCNY - txPricePnl);

        realizedPnlCNY += txRealizedCNY;
        realizedPricePnlCNY += txPricePnl;
        realizedFxPnlCNY += txFxPnl;

        const isOverseasTaxable =
          tx.market === 'US' || (tx.market === 'HK' && (tx.hkChannel ?? state.hkChannel) === 'overseas');
        if (isOverseasTaxable && tx.tradeDate.startsWith(currentYear)) {
          ytdOverseasRealizedPnlCNY += txRealizedCNY;
        }

        if (state.lots.length === 0) {
          posMap.delete(tx.ticker);
        }
      }
    }
  }

  // 计算当前持仓市值与归因
  const rawPositions: ComputedPosition[] = [];
  let holdingsValueCNY = 0;
  let unrealizedPnlCNY = 0;
  let unrealizedPricePnlCNY = 0;
  let unrealizedFxPnlCNY = 0;

  for (const state of posMap.values()) {
    const shares = state.lots.reduce((a, l) => a + l.shares, 0);
    if (shares <= 0) continue;

    const costBasisNative = state.lots.reduce((a, l) => a + l.shares * l.costNativePerShare, 0);
    const costBasisCNY = state.lots.reduce((a, l) => a + l.shares * l.costCNYPerShare, 0);
    const avgCostNative = costBasisNative / shares;
    const avgCostCNY = costBasisCNY / shares;
    const avgFxRate =
      state.lots.reduce((a, l) => a + l.shares * l.fxRateToCNY, 0) / shares;

    const quote = liveQuotes[state.ticker] ?? marketCache.quotes[state.ticker];
    const currentPrice = quote?.price ?? avgCostNative;
    const currentFxRate = fxRates[state.currency] ?? avgFxRate;

    const marketValueNative = round2(shares * currentPrice);
    const marketValueCNY = round2(marketValueNative * currentFxRate);
    const posUnrealizedNative = round2(marketValueNative - costBasisNative);
    const posUnrealizedCNY = round2(marketValueCNY - costBasisCNY);
    const posUnrealizedPct = costBasisCNY > 0 ? round2((posUnrealizedCNY / costBasisCNY) * 100) : 0;

    // 股价涨跌盈亏（按原买入汇率折算） vs 汇率波动盈亏
    const pricePnlCNY = round2((currentPrice - avgCostNative) * shares * avgFxRate);
    const fxPnlCNY = round2(posUnrealizedCNY - pricePnlCNY);

    // 加权平均持股天数 & A股 T+1 今日可卖数量
    const weightedDays =
      state.lots.reduce((acc, l) => acc + l.shares * daysBetween(l.tradeDate, asOfDate), 0) / shares;
    const earliestBuyDate = state.lots.reduce(
      (min, l) => (l.tradeDate < min ? l.tradeDate : min),
      state.lots[0].tradeDate,
    );

    let sellableSharesToday = shares;
    if (state.market === 'CN' && !isCnT0Etf(state.ticker, state.assetType)) {
      const boughtToday = state.lots
        .filter((l) => l.tradeDate >= asOfDate)
        .reduce((acc, l) => acc + l.shares, 0);
      sellableSharesToday = Math.max(0, shares - boughtToday);
    }

    holdingsValueCNY += marketValueCNY;
    unrealizedPnlCNY += posUnrealizedCNY;
    unrealizedPricePnlCNY += pricePnlCNY;
    unrealizedFxPnlCNY += fxPnlCNY;

    rawPositions.push({
      ticker: state.ticker,
      tencentCode: state.tencentCode,
      name: quote?.name || state.name,
      market: state.market,
      assetType: state.assetType,
      currency: state.currency,
      hkChannel: state.hkChannel,
      lotSize: quote?.lotSize ?? state.lotSize,
      shares,
      sellableSharesToday,
      avgCostNative: round2(avgCostNative),
      avgCostCNY: round2(avgCostCNY),
      avgFxRate: Number(avgFxRate.toFixed(4)),
      currentPrice,
      currentFxRate,
      marketValueNative,
      marketValueCNY,
      costBasisNative: round2(costBasisNative),
      costBasisCNY: round2(costBasisCNY),
      unrealizedPnlNative: posUnrealizedNative,
      unrealizedPnlCNY: posUnrealizedCNY,
      unrealizedPnlPct: posUnrealizedPct,
      pricePnlCNY,
      fxPnlCNY,
      weightPct: 0,
      holdingDaysAvg: round2(weightedDays),
      earliestBuyDate,
      lots: state.lots,
    });
  }

  cashCNY = round2(cashCNY);
  holdingsValueCNY = round2(holdingsValueCNY);
  const totalAssetsCNY = round2(cashCNY + holdingsValueCNY);
  const cashRatioPct = totalAssetsCNY > 0 ? round2((cashCNY / totalAssetsCNY) * 100) : 100;

  const positions = rawPositions
    .map((p) => ({
      ...p,
      weightPct: totalAssetsCNY > 0 ? round2((p.marketValueCNY / totalAssetsCNY) * 100) : 0,
    }))
    .sort((a, b) => b.marketValueCNY - a.marketValueCNY);

  const marketAllocation: Record<MarketCode | 'CASH', number> = {
    CN: 0,
    HK: 0,
    US: 0,
    CASH: cashCNY,
  };
  for (const p of positions) {
    marketAllocation[p.market] = round2(marketAllocation[p.market] + p.marketValueCNY);
  }

  const totalReturnCNY = round2(totalAssetsCNY - netInvestedCNY);
  const totalReturnPct = netInvestedCNY > 0 ? round2((totalReturnCNY / netInvestedCNY) * 100) : 0;

  const ytdEstimatedOverseasTaxCNY =
    ledger.config.applyOverseasCgt && ytdOverseasRealizedPnlCNY > 0
      ? round2(ytdOverseasRealizedPnlCNY * 0.2)
      : 0;
  const afterTaxTotalAssetsCNY = round2(totalAssetsCNY - ytdEstimatedOverseasTaxCNY);

  // 1. XIRR（借力 finlytic 计算资金加权年化收益率）
  const holdingDaysSinceStart = daysBetween(ledger.config.startDate, asOfDate);
  let xirrPct: number | null = null;
  if (holdingDaysSinceStart >= 7 && totalAssetsCNY > 0 && sortedCashFlows.length > 0) {
    const flows: DatedCashFlow[] = sortedCashFlows
      .filter((cf) => cf.type !== 'dividend')
      .map((cf) => ({
        amount: -cf.amountCNY, // 投入账户对个人而言是现金流出（负）
        date: new Date(`${cf.date}T00:00:00Z`),
      }));
    flows.push({
      amount: totalAssetsCNY, // 今日总资产视为可赎回终值（正）
      date: new Date(`${asOfDate}T00:00:00Z`),
    });
    try {
      const rate = xirr(flows);
      if (Number.isFinite(rate) && rate > -0.999 && rate < 50) {
        xirrPct = round2(rate * 100);
      }
    } catch {
      xirrPct = null;
    }
  }

  // 2. TWR & 最大回撤（从每日快照序列 + 今日实时状态计算）
  let twrPct: number | null = null;
  let maxDrawdownPct = 0;
  const effectiveSnapshots = buildEffectiveSnapshots(snapshots, {
    date: asOfDate,
    totalAssetsCNY,
    cashCNY,
    holdingsValueCNY,
    netInvestedCNY,
  });
  if (effectiveSnapshots.length >= 2) {
    const latest = effectiveSnapshots[effectiveSnapshots.length - 1];
    twrPct = round2((latest.twrIndex - 1) * 100);
    let peak = effectiveSnapshots[0].twrIndex;
    for (const s of effectiveSnapshots) {
      if (s.twrIndex > peak) peak = s.twrIndex;
      if (peak > 0) {
        const dd = ((peak - s.twrIndex) / peak) * 100;
        if (dd > maxDrawdownPct) maxDrawdownPct = dd;
      }
    }
    maxDrawdownPct = round2(maxDrawdownPct);
  } else {
    twrPct = totalReturnPct;
  }

  // 3. 影子大盘基准对比（把你同样日期、同样金额的每一笔投入全部无脑买大盘指数）
  const shadowBenchmarks = ledger.config.benchmarks.map((benchTicker) => {
    const series = marketCache.benchmarkHistory?.[benchTicker] ?? [];
    const liveBenchQuote = liveQuotes[benchTicker] ?? marketCache.quotes?.[benchTicker];
    const latestPrice =
      liveBenchQuote?.price ??
      (series.length > 0 ? series[series.length - 1].close : null);

    let units = 0;
    for (const cf of sortedCashFlows) {
      if (cf.type === 'dividend') continue;
      const buyPrice = findClosestPrice(series, cf.date) ?? latestPrice;
      if (buyPrice && buyPrice > 0) {
        units += cf.amountCNY / buyPrice;
      }
    }

    const valueCNY = latestPrice && units > 0 ? round2(units * latestPrice) : netInvestedCNY;
    const returnCNY = round2(valueCNY - netInvestedCNY);
    const returnPct = netInvestedCNY > 0 ? round2((returnCNY / netInvestedCNY) * 100) : 0;

    return {
      ticker: benchTicker,
      name: BENCHMARK_LABELS[benchTicker] ?? benchTicker,
      valueCNY,
      returnCNY,
      returnPct,
      alphaPct: round2(totalReturnPct - returnPct),
    };
  });

  return {
    totalAssetsCNY,
    cashCNY,
    holdingsValueCNY,
    cashRatioPct,
    netInvestedCNY: round2(netInvestedCNY),
    totalReturnCNY,
    totalReturnPct,
    unrealizedPnlCNY: round2(unrealizedPnlCNY),
    realizedPnlCNY: round2(realizedPnlCNY),
    pricePnlTotalCNY: round2(unrealizedPricePnlCNY + realizedPricePnlCNY),
    fxPnlTotalCNY: round2(unrealizedFxPnlCNY + realizedFxPnlCNY),
    totalDividendsCNY: round2(totalDividendsCNY),
    totalFeesPaidCNY: round2(totalFeesPaidCNY),
    ytdOverseasRealizedPnlCNY: round2(ytdOverseasRealizedPnlCNY),
    ytdEstimatedOverseasTaxCNY,
    afterTaxTotalAssetsCNY,
    xirrPct,
    twrPct,
    maxDrawdownPct,
    positions,
    marketAllocation,
    shadowBenchmarks,
    holdingDaysSinceStart,
  };
}

/** 合并历史每日快照与今日实时估值点，并维护平滑 TWR 净值指数 */
export function buildEffectiveSnapshots(
  historical: PortfolioDailySnapshot[],
  liveToday: {
    date: string;
    totalAssetsCNY: number;
    cashCNY: number;
    holdingsValueCNY: number;
    netInvestedCNY: number;
  },
): PortfolioDailySnapshot[] {
  const map = new Map<string, PortfolioDailySnapshot>();
  for (const s of historical) {
    if (s?.date) map.set(s.date, { ...s });
  }

  const prevDates = Array.from(map.keys())
    .filter((d) => d < liveToday.date)
    .sort();
  const prev = prevDates.length ? map.get(prevDates[prevDates.length - 1])! : null;

  let twrIndex = 1;
  if (prev && prev.totalAssetsCNY > 0) {
    const cashFlowToday = liveToday.netInvestedCNY - prev.netInvestedCNY;
    const base = prev.totalAssetsCNY + Math.max(0, cashFlowToday);
    const periodReturn = base > 0 ? (liveToday.totalAssetsCNY - (prev.totalAssetsCNY + cashFlowToday)) / base : 0;
    twrIndex = Number((prev.twrIndex * (1 + periodReturn)).toFixed(6));
  } else if (liveToday.netInvestedCNY > 0) {
    twrIndex = Number((liveToday.totalAssetsCNY / liveToday.netInvestedCNY).toFixed(6));
  }

  map.set(liveToday.date, {
    ...liveToday,
    twrIndex,
  });

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

/** 检查当月是否已经领取过每月 ¥1,500 模拟发薪定投 */
export function hasClaimedMonthlyDca(ledger: PortfolioLedger, monthYYYYMM = todayISO().slice(0, 7)): boolean {
  return ledger.cashFlows.some(
    (cf) => cf.type === 'monthly_dca' && cf.date.startsWith(monthYYYYMM),
  );
}

/** 构造一条新的模拟交易记录并校验更新账本 */
export function appendTransactionToLedger(
  ledger: PortfolioLedger,
  tx: TradeTransaction,
): PortfolioLedger {
  return {
    ...ledger,
    updatedAt: new Date().toISOString(),
    transactions: [...ledger.transactions, tx],
  };
}
