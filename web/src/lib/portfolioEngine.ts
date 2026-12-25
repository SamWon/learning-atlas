import { xirr, type DatedCashFlow } from 'finlytic';
import type {
  AnnualOverseasTaxSummary,
  AssetType,
  BenchmarkSeriesPoint,
  CashFlowEvent,
  ComputedPosition,
  CorporateActionEvent,
  CurrencyCode,
  ExposureRegion,
  MarketCache,
  MarketCode,
  PendingOrder,
  PortfolioDailySnapshot,
  PortfolioLedger,
  PortfolioSummary,
  PositionLot,
  QuoteSnapshot,
  TaxSettlementRecord,
  TradeTransaction,
} from '../types/portfolio';
import {
  getNextTradingDate,
  getSettlementDays,
  getUnderlyingExposure,
  isCnT0Etf,
  isQdiiSecurity,
} from './marketApi';
import { normalizePortfolioConfig } from './taxEngine';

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

const BENCHMARK_META: Record<string, { name: string; currency: CurrencyCode }> = {
  '510300.SS': { name: '沪深300 ETF', currency: 'CNY' },
  SPY: { name: '标普500 (SPY)', currency: 'USD' },
  QQQ: { name: '纳指100 (QQQ)', currency: 'USD' },
};

export function findClosestSeriesValue(series: BenchmarkSeriesPoint[], dateISO: string): number | null {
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
 * 基于不可变现金流、交易流水、除权除息/拆股、挂单队列与年度税务结算记录，
 * 严格按 FIFO 重放计算完整账户状态、可用/可取资金、穿透底层风险暴露、
 * 跨年境外个税台账、XIRR/TWR/最大回撤及汇率调整后的影子大盘对比。
 */
export function computePortfolioSummary(
  ledger: PortfolioLedger,
  marketCache: MarketCache,
  liveQuotes: Record<string, QuoteSnapshot>,
  liveFxRates: Record<CurrencyCode, number> | null,
  snapshots: PortfolioDailySnapshot[],
  asOfDate = todayISO(),
): PortfolioSummary {
  const config = normalizePortfolioConfig(ledger.config);
  const fxRates: Record<CurrencyCode, number> = {
    CNY: 1,
    USD: liveFxRates?.USD ?? marketCache.fxRates?.USD ?? 7.0,
    HKD: liveFxRates?.HKD ?? marketCache.fxRates?.HKD ?? 0.9,
  };

  let cashCNY = 0;
  let netInvestedCNY = 0;
  let totalDividendsCNY = 0;
  let totalTaxPaidCNY = 0;

  const sortedCashFlows = [...ledger.cashFlows].sort((a, b) => a.date.localeCompare(b.date));
  for (const cf of sortedCashFlows) {
    cashCNY += cf.amountCNY;
    if (cf.type === 'dividend') {
      totalDividendsCNY += cf.amountCNY;
    } else if (cf.type === 'tax_payment') {
      totalTaxPaidCNY += Math.abs(cf.amountCNY);
    } else {
      netInvestedCNY += cf.amountCNY;
    }
  }

  type LotState = {
    ticker: string;
    tencentCode: string;
    name: string;
    market: MarketCode;
    assetType: AssetType;
    currency: CurrencyCode;
    hkChannel?: 'connect' | 'overseas';
    lotSize: number;
    lots: PositionLot[];
    buyTheses: Array<{ date: string; shares: number; thesis: string; exitCondition?: string }>;
  };

  const posMap = new Map<string, LotState>();
  let realizedPnlCNY = 0;
  let realizedPricePnlCNY = 0;
  let realizedFxPnlCNY = 0;
  let totalFeesPaidCNY = 0;
  let rawUnsettledSellProceedsCNY = 0;

  // 年度境外所得税务统计桶（按自然年度）
  type YearTaxBucket = {
    realizedGainsCNY: number;
    realizedLossesCNY: number;
    dividendGrossCNY: number;
    foreignDividendTaxWithheldCNY: number;
    domesticDividendTaxDueCNY: number;
    settledTaxCNY: number;
    txCount: number;
  };
  const taxBuckets = new Map<string, YearTaxBucket>();
  const getTaxBucket = (year: string): YearTaxBucket => {
    let b = taxBuckets.get(year);
    if (!b) {
      b = {
        realizedGainsCNY: 0,
        realizedLossesCNY: 0,
        dividendGrossCNY: 0,
        foreignDividendTaxWithheldCNY: 0,
        domesticDividendTaxDueCNY: 0,
        settledTaxCNY: 0,
        txCount: 0,
      };
      taxBuckets.set(year, b);
    }
    return b;
  };

  // 将拆股事件与交易流水按时间顺序交错重放（拆股在除权日开盘前先执行）
  type ReplayEvent =
    | { kind: 'split'; date: string; sortKey: string; action: CorporateActionEvent }
    | { kind: 'tx'; date: string; sortKey: string; tx: TradeTransaction };

  const events: ReplayEvent[] = [];
  for (const act of ledger.corporateActions ?? []) {
    if (act.type === 'split' && act.value > 0 && act.value !== 1) {
      events.push({ kind: 'split', date: act.exDate, sortKey: `0-${act.id}`, action: act });
    } else if (act.type === 'dividend') {
      const year = act.exDate.slice(0, 4);
      const isOverseas = act.market === 'US' || (act.market === 'HK' && (act.domesticDividendTaxDueCNY ?? 0) > 0);
      if (isOverseas) {
        const bucket = getTaxBucket(year);
        bucket.dividendGrossCNY += act.grossAmountCNY ?? 0;
        bucket.foreignDividendTaxWithheldCNY += act.withholdingTaxCNY ?? 0;
        bucket.domesticDividendTaxDueCNY += act.domesticDividendTaxDueCNY ?? 0;
      }
    }
  }
  for (const tx of ledger.transactions) {
    events.push({ kind: 'tx', date: tx.tradeDate, sortKey: `1-${tx.timestamp}`, tx });
  }
  events.sort((a, b) => a.date.localeCompare(b.date) || a.sortKey.localeCompare(b.sortKey));

  for (const ev of events) {
    if (ev.kind === 'split') {
      const state = posMap.get(ev.action.ticker);
      if (state && ev.action.value > 0) {
        const ratio = ev.action.value;
        for (const lot of state.lots) {
          lot.shares = Math.round(lot.shares * ratio);
          lot.costNativePerShare = lot.costNativePerShare / ratio;
          lot.costCNYPerShare = lot.costCNYPerShare / ratio;
        }
      }
      continue;
    }

    const tx = ev.tx;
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
          buyTheses: [],
        };
        posMap.set(tx.ticker, state);
      }
      const costNativePerShare = (tx.grossAmountNative + tx.fees.totalFeeNative) / tx.shares;
      const costCNYPerShare = (tx.grossAmountCNY + tx.fees.totalFeeCNY) / tx.shares;
      state.lots.push({
        tradeDate: tx.tradeDate,
        shares: tx.shares,
        costNativePerShare,
        costCNYPerShare,
        fxRateToCNY: tx.fxRateToCNY,
        hkChannel: tx.hkChannel,
        thesis: tx.thesis,
        exitCondition: tx.exitCondition,
      });
      if (tx.thesis?.trim()) {
        state.buyTheses.push({
          date: tx.tradeDate,
          shares: tx.shares,
          thesis: tx.thesis.trim(),
          exitCondition: tx.exitCondition?.trim() || undefined,
        });
      }
      state.lotSize = tx.lotSize;
      if (tx.hkChannel) state.hkChannel = tx.hkChannel;
    } else {
      // 卖出/赎回：严格按 FIFO 扣减批次并重算已实现盈亏，保证账目 100% 恒等无漂移
      const txIsQdii = isQdiiSecurity(tx.ticker, tx.name, tx.assetType);
      const settleDate = getNextTradingDate(
        tx.market,
        tx.tradeDate,
        getSettlementDays(tx.market, tx.assetType, txIsQdii),
      );
      if (asOfDate < settleDate && tx.netCashImpactCNY > 0) {
        rawUnsettledSellProceedsCNY += tx.netCashImpactCNY;
      }

      const state = posMap.get(tx.ticker);
      if (state) {
        let remainToSell = tx.shares;
        let soldCostNative = 0;
        let soldCostCNY = 0;
        let soldWeightedBuyFx = 0;

        while (remainToSell > 1e-6 && state.lots.length > 0) {
          const lot = state.lots[0];
          const take = Math.min(lot.shares, remainToSell);
          soldCostNative += take * lot.costNativePerShare;
          soldCostCNY += take * lot.costCNYPerShare;
          soldWeightedBuyFx += take * lot.fxRateToCNY;
          lot.shares = state.assetType === 'fund' ? round2(lot.shares - take) : lot.shares - take;
          remainToSell = state.assetType === 'fund' ? round2(remainToSell - take) : remainToSell - take;
          if (lot.shares <= 1e-6) {
            state.lots.shift();
          }
        }

        const proceedsCNY = tx.netCashImpactCNY;
        const txRealizedCNY = round2(proceedsCNY - soldCostCNY);
        const matchedShares = tx.shares - remainToSell;
        const avgBuyFx = matchedShares > 0 ? soldWeightedBuyFx / matchedShares : tx.fxRateToCNY;
        const avgCostNative = matchedShares > 0 ? soldCostNative / matchedShares : tx.price;
        const txPricePnl = round2(
          (tx.price - avgCostNative) * matchedShares * avgBuyFx - tx.fees.totalFeeCNY,
        );
        const txFxPnl = round2(txRealizedCNY - txPricePnl);

        realizedPnlCNY += txRealizedCNY;
        realizedPricePnlCNY += txPricePnl;
        realizedFxPnlCNY += txFxPnl;

        const effectiveChannel = tx.hkChannel ?? state.hkChannel;
        const isOverseasTaxable =
          tx.market === 'US' || (tx.market === 'HK' && effectiveChannel === 'overseas');
        if (isOverseasTaxable) {
          const txYear = tx.tradeDate.slice(0, 4);
          const bucket = getTaxBucket(txYear);
          bucket.txCount += 1;
          if (txRealizedCNY >= 0) bucket.realizedGainsCNY += txRealizedCNY;
          else bucket.realizedLossesCNY += txRealizedCNY;
        }

        if (state.lots.length === 0) {
          posMap.delete(tx.ticker);
        }
      }
    }
  }

  // 合并已完成的年度汇算清缴记录
  for (const s of ledger.taxSettlements ?? []) {
    const bucket = getTaxBucket(s.taxYear);
    bucket.settledTaxCNY += s.taxPaidCNY;
  }

  const currentYear = asOfDate.slice(0, 4);
  if (!taxBuckets.has(currentYear)) {
    getTaxBucket(currentYear);
  }

  const annualOverseasTaxes: AnnualOverseasTaxSummary[] = Array.from(taxBuckets.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, b]) => {
      const netRealizedPnlCNY = round2(b.realizedGainsCNY + b.realizedLossesCNY);
      const cgtDueCNY =
        config.applyOverseasCgt && netRealizedPnlCNY > 0 ? round2(netRealizedPnlCNY * 0.2) : 0;
      const domesticDividendTaxDueCNY = config.applyOverseasCgt ? round2(b.domesticDividendTaxDueCNY) : 0;
      const totalEstimatedTaxCNY = round2(cgtDueCNY + domesticDividendTaxDueCNY);
      const settledTaxCNY = round2(b.settledTaxCNY);
      const remainingTaxDueCNY = round2(Math.max(0, totalEstimatedTaxCNY - settledTaxCNY));
      return {
        year,
        realizedGainsCNY: round2(b.realizedGainsCNY),
        realizedLossesCNY: round2(b.realizedLossesCNY),
        netRealizedPnlCNY,
        cgtDueCNY,
        dividendGrossCNY: round2(b.dividendGrossCNY),
        foreignDividendTaxWithheldCNY: round2(b.foreignDividendTaxWithheldCNY),
        domesticDividendTaxDueCNY,
        totalEstimatedTaxCNY,
        settledTaxCNY,
        remainingTaxDueCNY,
        isCurrentYear: year === currentYear,
        txCount: b.txCount,
      };
    });

  const currentYearTax = annualOverseasTaxes.find((t) => t.year === currentYear);
  const ytdOverseasRealizedPnlCNY = currentYearTax?.netRealizedPnlCNY ?? 0;
  const ytdEstimatedOverseasTaxCNY = currentYearTax?.remainingTaxDueCNY ?? 0;
  const priorYearsUnsettledTaxCNY = round2(
    annualOverseasTaxes
      .filter((t) => t.year < currentYear)
      .reduce((sum, t) => sum + t.remainingTaxDueCNY, 0),
  );
  const totalUnpaidOverseasTaxCNY = round2(ytdEstimatedOverseasTaxCNY + priorYearsUnsettledTaxCNY);

  // 挂单冻结资金与冻结卖出股数
  const activePendingOrders = (ledger.pendingOrders ?? []).filter((o) => o.status === 'pending');
  const frozenCashCNY = round2(
    activePendingOrders
      .filter((o) => o.side === 'buy')
      .reduce((sum, o) => sum + Math.max(0, o.reservedCashCNY), 0),
  );
  const frozenSellByTicker = new Map<string, number>();
  for (const o of activePendingOrders) {
    if (o.side === 'sell') {
      frozenSellByTicker.set(o.ticker, (frozenSellByTicker.get(o.ticker) ?? 0) + o.shares);
    }
  }

  // 计算当前持仓市值、底层风险暴露与归因
  const rawPositions: ComputedPosition[] = [];
  let holdingsValueCNY = 0;
  let unrealizedPnlCNY = 0;
  let unrealizedPricePnlCNY = 0;
  let unrealizedFxPnlCNY = 0;

  for (const state of posMap.values()) {
    const rawShares = state.lots.reduce((a, l) => a + l.shares, 0);
    const shares = state.assetType === 'fund' ? round2(rawShares) : Math.round(rawShares);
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
    const displayName = quote?.name || state.name;
    const exposure = getUnderlyingExposure(state.ticker, state.market, displayName, state.assetType);

    const marketValueNative = round2(shares * currentPrice);
    const marketValueCNY = round2(marketValueNative * currentFxRate);
    const posUnrealizedNative = round2(marketValueNative - costBasisNative);
    const posUnrealizedCNY = round2(marketValueCNY - costBasisCNY);
    const posUnrealizedPct = costBasisCNY > 0 ? round2((posUnrealizedCNY / costBasisCNY) * 100) : 0;

    const pricePnlCNY = round2((currentPrice - avgCostNative) * shares * avgFxRate);
    const fxPnlCNY = round2(posUnrealizedCNY - pricePnlCNY);

    const weightedDays =
      state.lots.reduce((acc, l) => acc + l.shares * daysBetween(l.tradeDate, asOfDate), 0) / shares;
    const earliestBuyDate = state.lots.reduce(
      (min, l) => (l.tradeDate < min ? l.tradeDate : min),
      state.lots[0].tradeDate,
    );

    const frozenSellShares = frozenSellByTicker.get(state.ticker) ?? 0;
    let sellableSharesToday = shares;
    if (state.assetType === 'fund') {
      const qdiiFund = isQdiiSecurity(state.ticker, displayName, 'fund');
      const confirmDays = qdiiFund ? 2 : 1;
      const unconfirmed = state.lots
        .filter((l) => asOfDate < getNextTradingDate('CN', l.tradeDate, confirmDays))
        .reduce((acc, l) => acc + l.shares, 0);
      sellableSharesToday = round2(Math.max(0, shares - unconfirmed - frozenSellShares));
    } else if (state.market === 'CN' && !isCnT0Etf(state.ticker, state.assetType)) {
      const boughtToday = state.lots
        .filter((l) => l.tradeDate >= asOfDate)
        .reduce((acc, l) => acc + l.shares, 0);
      sellableSharesToday = Math.max(0, shares - boughtToday - frozenSellShares);
    } else {
      sellableSharesToday = Math.max(0, shares - frozenSellShares);
    }

    holdingsValueCNY += marketValueCNY;
    unrealizedPnlCNY += posUnrealizedCNY;
    unrealizedPricePnlCNY += pricePnlCNY;
    unrealizedFxPnlCNY += fxPnlCNY;

    rawPositions.push({
      ticker: state.ticker,
      tencentCode: state.tencentCode,
      name: displayName,
      market: state.market,
      underlyingRegion: exposure.region,
      assetType: state.assetType,
      currency: state.currency,
      hkChannel: state.hkChannel,
      lotSize: quote?.lotSize ?? state.lotSize,
      shares,
      frozenSellShares,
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
      buyTheses: state.buyTheses,
      lots: state.lots,
    });
  }

  cashCNY = round2(cashCNY);
  const availableCashCNY = round2(Math.max(0, cashCNY - frozenCashCNY));
  const unsettledCashCNY = round2(Math.min(availableCashCNY, rawUnsettledSellProceedsCNY));
  const withdrawableCashCNY = round2(Math.max(0, availableCashCNY - unsettledCashCNY));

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
  const exposureAllocation: Record<ExposureRegion | 'CASH', number> = {
    CN: 0,
    HK: 0,
    US: 0,
    GLOBAL: 0,
    CASH: cashCNY,
  };
  for (const p of positions) {
    marketAllocation[p.market] = round2(marketAllocation[p.market] + p.marketValueCNY);
    exposureAllocation[p.underlyingRegion] = round2(
      exposureAllocation[p.underlyingRegion] + p.marketValueCNY,
    );
  }

  const totalReturnCNY = round2(totalAssetsCNY - netInvestedCNY);
  const totalReturnPct = netInvestedCNY > 0 ? round2((totalReturnCNY / netInvestedCNY) * 100) : 0;
  const afterTaxTotalAssetsCNY = round2(totalAssetsCNY - totalUnpaidOverseasTaxCNY);

  // 1. XIRR（资金加权年化收益率，仅包含外部资金进出）
  const holdingDaysSinceStart = daysBetween(config.startDate, asOfDate);
  let xirrPct: number | null = null;
  if (holdingDaysSinceStart >= 7 && totalAssetsCNY > 0 && sortedCashFlows.length > 0) {
    const flows: DatedCashFlow[] = sortedCashFlows
      .filter((cf) => cf.type !== 'dividend' && cf.type !== 'tax_payment')
      .map((cf) => ({
        amount: -cf.amountCNY,
        date: new Date(`${cf.date}T00:00:00Z`),
      }));
    flows.push({
      amount: totalAssetsCNY,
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

  // 2. TWR & 最大回撤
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

  // 3. 影子大盘基准对比（纳入历史 USD/CNY 汇率，确保与人民币账户同口径公平对比）
  const shadowBenchmarks = config.benchmarks.map((benchTicker) => {
    const meta = BENCHMARK_META[benchTicker] ?? { name: benchTicker, currency: 'USD' as CurrencyCode };
    const series = marketCache.benchmarkHistory?.[benchTicker] ?? [];
    const fxSeries = meta.currency === 'CNY' ? [] : marketCache.fxHistory?.[meta.currency] ?? [];
    const fxAdjusted = meta.currency === 'CNY' || fxSeries.length > 0;

    const liveBenchQuote = liveQuotes[benchTicker] ?? marketCache.quotes?.[benchTicker];
    const latestNativePrice =
      liveBenchQuote?.price ??
      (series.length > 0 ? series[series.length - 1].close : null);
    const latestFx =
      meta.currency === 'CNY'
        ? 1
        : fxRates[meta.currency] ?? (fxSeries.length > 0 ? fxSeries[fxSeries.length - 1].close : 1);
    const latestCNYPrice =
      latestNativePrice && latestNativePrice > 0
        ? fxAdjusted
          ? latestNativePrice * latestFx
          : latestNativePrice
        : null;

    let units = 0;
    for (const cf of sortedCashFlows) {
      if (cf.type === 'dividend' || cf.type === 'tax_payment') continue;
      const buyNative = findClosestSeriesValue(series, cf.date) ?? latestNativePrice;
      const buyFx =
        meta.currency === 'CNY'
          ? 1
          : fxAdjusted
            ? findClosestSeriesValue(fxSeries, cf.date) ?? latestFx
            : 1;
      const buyCNY = buyNative && buyNative > 0 ? buyNative * buyFx : null;
      if (buyCNY && buyCNY > 0) {
        units += cf.amountCNY / buyCNY;
      }
    }

    const valueCNY = latestCNYPrice && units > 0 ? round2(units * latestCNYPrice) : netInvestedCNY;
    const returnCNY = round2(valueCNY - netInvestedCNY);
    const returnPct = netInvestedCNY > 0 ? round2((returnCNY / netInvestedCNY) * 100) : 0;

    return {
      ticker: benchTicker,
      name: meta.name,
      valueCNY,
      returnCNY,
      returnPct,
      alphaPct: round2(totalReturnPct - returnPct),
      fxAdjusted,
    };
  });

  return {
    totalAssetsCNY,
    cashCNY,
    frozenCashCNY,
    availableCashCNY,
    unsettledCashCNY,
    withdrawableCashCNY,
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
    totalTaxPaidCNY: round2(totalTaxPaidCNY),
    ytdOverseasRealizedPnlCNY,
    ytdEstimatedOverseasTaxCNY,
    priorYearsUnsettledTaxCNY,
    totalUnpaidOverseasTaxCNY,
    annualOverseasTaxes,
    afterTaxTotalAssetsCNY,
    xirrPct,
    twrPct,
    maxDrawdownPct,
    positions,
    activePendingOrders,
    marketAllocation,
    exposureAllocation,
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
    const periodReturn =
      base > 0 ? (liveToday.totalAssetsCNY - (prev.totalAssetsCNY + cashFlowToday)) / base : 0;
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

export function hasClaimedMonthlyDca(
  ledger: PortfolioLedger,
  monthYYYYMM = todayISO().slice(0, 7),
): boolean {
  return ledger.cashFlows.some(
    (cf) => cf.type === 'monthly_dca' && cf.date.startsWith(monthYYYYMM),
  );
}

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

export function appendPendingOrderToLedger(
  ledger: PortfolioLedger,
  order: PendingOrder,
): PortfolioLedger {
  return {
    ...ledger,
    updatedAt: new Date().toISOString(),
    pendingOrders: [...(ledger.pendingOrders ?? []), order],
  };
}

export function cancelPendingOrderInLedger(
  ledger: PortfolioLedger,
  orderId: string,
  reason = '用户手动撤单',
): PortfolioLedger {
  return {
    ...ledger,
    updatedAt: new Date().toISOString(),
    pendingOrders: (ledger.pendingOrders ?? []).map((o) =>
      o.id === orderId && o.status === 'pending'
        ? { ...o, status: 'cancelled', resolvedAt: new Date().toISOString(), resolvedReason: reason }
        : o,
    ),
  };
}

export function updateTransactionReviewInLedger(
  ledger: PortfolioLedger,
  txId: string,
  reviewNote: string,
  reviewVerdict: TradeTransaction['reviewVerdict'],
): PortfolioLedger {
  return {
    ...ledger,
    updatedAt: new Date().toISOString(),
    transactions: ledger.transactions.map((t) =>
      t.id === txId ? { ...t, reviewNote, reviewVerdict } : t,
    ),
  };
}

/** 模拟完成某一自然年度的境外所得汇算清缴（真实从现金池扣税，并生成结算凭据） */
export function settleAnnualOverseasTaxInLedger(
  ledger: PortfolioLedger,
  taxSummary: AnnualOverseasTaxSummary,
  settledDate = todayISO(),
): PortfolioLedger {
  if (taxSummary.remainingTaxDueCNY <= 0) return ledger;
  const amount = round2(taxSummary.remainingTaxDueCNY);
  const settlement: TaxSettlementRecord = {
    id: `tax-settle-${taxSummary.year}-${Date.now()}`,
    taxYear: taxSummary.year,
    settledDate,
    overseasRealizedPnlCNY: taxSummary.netRealizedPnlCNY,
    overseasDividendGrossCNY: taxSummary.dividendGrossCNY,
    foreignDividendTaxCreditCNY: taxSummary.foreignDividendTaxWithheldCNY,
    taxPaidCNY: amount,
    note: `${taxSummary.year} 年度中国大陆居民境外所得模拟汇算清缴`,
  };
  const cf: CashFlowEvent = {
    id: `cf-tax-${taxSummary.year}-${Date.now()}`,
    date: settledDate,
    type: 'tax_payment',
    amountCNY: -amount,
    note: `${taxSummary.year} 年度境外个税模拟汇算清缴缴税`,
    taxYear: taxSummary.year,
  };
  return {
    ...ledger,
    updatedAt: new Date().toISOString(),
    cashFlows: [...ledger.cashFlows, cf],
    taxSettlements: [...(ledger.taxSettlements ?? []), settlement],
  };
}

/** 手动记入一笔除息分红（按市场税制自动折算税后实得并计入现金流与企业行动台账） */
export function appendDividendToLedger(
  ledger: PortfolioLedger,
  action: CorporateActionEvent,
): PortfolioLedger {
  const netCash = round2(action.netCashCNY ?? 0);
  const cf: CashFlowEvent = {
    id: `cf-div-${action.id}`,
    date: action.exDate,
    type: 'dividend',
    amountCNY: netCash,
    note: action.note,
    ticker: action.ticker,
  };
  return {
    ...ledger,
    updatedAt: new Date().toISOString(),
    cashFlows: [...ledger.cashFlows, cf],
    corporateActions: [...(ledger.corporateActions ?? []), action],
  };
}
