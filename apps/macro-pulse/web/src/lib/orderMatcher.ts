import type {
  AssetType,
  CurrencyCode,
  HkChannel,
  MarketCache,
  MarketCode,
  OrderType,
  PendingOrder,
  PortfolioLedger,
  QuoteSnapshot,
  TimeInForce,
  TradeTransaction,
} from '../types/portfolio';
import {
  detectFundShareClass,
  extractQuoteDateISO,
  getCnLimitBoardStatus,
  getMarketLocalDateISO,
  getMarketSessionHint,
  getNextTradingDate,
  getOtcFundCutoffInfo,
  isCnT0Etf,
  isQdiiSecurity,
} from './marketApi';
import { computePortfolioSummary } from './portfolioEngine';
import { buildSellPreview, calculateTradeFees, normalizePortfolioConfig } from './taxEngine';

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function addCalendarDaysISO(dateISO: string, days: number): string {
  const d = new Date(`${dateISO}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export type OrderRoutingDecision =
  | {
      mode: 'immediate';
      executionPrice: number;
      priceImprovementNote?: string;
    }
  | {
      mode: 'pending';
      pendingReason: string;
      eligibleFromDate: string;
      expiresDate: string;
    };

/**
 * 评估当前实时委托（非手动补录）是立即成交还是进入挂单队列：
 * - 场外基金（assetType === 'fund'）：始终按 15:00 截止进入待净值确认队列（真实未知价申赎）
 * - 休市/周末/节假日/竞价时段：必须进入挂单队列，等待开盘撮合
 * - A股涨停封板买 / 跌停封板卖：进入挂单队列排队
 * - 盘中市价单：按对手盘买一/卖一（或现价）立即成交
 * - 盘中限价单：达到可成交价格时按更优价立即成交，否则挂单等待
 */
export function evaluateOrderRouting(params: {
  side: 'buy' | 'sell';
  orderType: OrderType;
  timeInForce: TimeInForce;
  limitPrice: number;
  market: MarketCode;
  assetType?: AssetType;
  ticker?: string;
  name?: string;
  hkChannel?: HkChannel;
  quote: QuoteSnapshot | null;
  now?: Date;
}): OrderRoutingDecision {
  const {
    side,
    orderType,
    timeInForce,
    limitPrice,
    market,
    assetType = 'stock',
    ticker = '',
    name = '',
    hkChannel,
    quote,
    now = new Date(),
  } = params;

  // 0. 场外公募基金 / 场外 QDII：永远按收盘未知净值确认（不按昨日静态净值立即成交）
  if (assetType === 'fund') {
    const qdii = quote?.isQdii ?? isQdiiSecurity(ticker, name, 'fund');
    const cutoff = getOtcFundCutoffInfo(qdii, now);
    return {
      mode: 'pending',
      pendingReason: cutoff.label,
      eligibleFromDate: cutoff.targetNavDate,
      // QDII 净值可能跨节假日/周末延迟公布，给足 14 个自然日等待净值发布
      expiresDate: addCalendarDaysISO(cutoff.targetNavDate, qdii ? 14 : 7),
    };
  }

  const session = getMarketSessionHint(market, now, hkChannel);

  const computeDates = (waitNextSession: boolean) => {
    const eligibleFromDate = waitNextSession
      ? getNextTradingDate(market, session.localDate, 1, hkChannel)
      : session.localDate;
    const expiresDate =
      timeInForce === 'GTC' ? addCalendarDaysISO(eligibleFromDate, 30) : eligibleFromDate;
    return { eligibleFromDate, expiresDate };
  };

  // 1. 休市 / 周末 / 节假日 / 盘前 / 午休 / 盘后
  if (!session.isOpen) {
    const waitNextDay =
      session.phase === 'closed' ||
      session.phase === 'after' ||
      session.phase === 'weekend' ||
      session.phase === 'holiday';
    const { eligibleFromDate, expiresDate } = computeDates(waitNextDay);
    return {
      mode: 'pending',
      pendingReason: session.label,
      eligibleFromDate,
      expiresDate,
    };
  }

  // 2. 盘中检查 A 股涨跌停封板
  const { atLimitUp, atLimitDown } = getCnLimitBoardStatus(quote);
  if (side === 'buy' && atLimitUp) {
    const { eligibleFromDate, expiresDate } = computeDates(false);
    return {
      mode: 'pending',
      pendingReason: 'A 股涨停封板排队中：现实中涨停板买单需排队，打开涨停前难以成交',
      eligibleFromDate,
      expiresDate,
    };
  }
  if (side === 'sell' && atLimitDown) {
    const { eligibleFromDate, expiresDate } = computeDates(false);
    return {
      mode: 'pending',
      pendingReason: 'A 股跌停封板排队中：现实中跌停板卖单拥堵，开板前难以卖出',
      eligibleFromDate,
      expiresDate,
    };
  }

  const askPrice = quote?.ask1 && quote.ask1 > 0 ? quote.ask1 : quote?.price ?? limitPrice;
  const bidPrice = quote?.bid1 && quote.bid1 > 0 ? quote.bid1 : quote?.price ?? limitPrice;

  // 3. 盘中市价单
  if (orderType === 'market') {
    return {
      mode: 'immediate',
      executionPrice: side === 'buy' ? askPrice : bidPrice,
    };
  }

  // 4. 盘中限价单
  if (side === 'buy') {
    if (limitPrice >= askPrice) {
      const improved = limitPrice > askPrice * 1.0001;
      return {
        mode: 'immediate',
        executionPrice: askPrice,
        priceImprovementNote: improved
          ? `你的限价高于卖一价，按真实交易所价格优先原则，以更优价 ${askPrice} 成交`
          : undefined,
      };
    }
    const { eligibleFromDate, expiresDate } = computeDates(false);
    return {
      mode: 'pending',
      pendingReason: `限价买单等待价格回落至 ${limitPrice}（当前卖一/现价 ${askPrice}）`,
      eligibleFromDate,
      expiresDate,
    };
  } else {
    if (limitPrice <= bidPrice) {
      const improved = limitPrice < bidPrice * 0.9999;
      return {
        mode: 'immediate',
        executionPrice: bidPrice,
        priceImprovementNote: improved
          ? `你的限价低于买一价，按真实交易所价格优先原则，以更优价 ${bidPrice} 成交`
          : undefined,
      };
    }
    const { eligibleFromDate, expiresDate } = computeDates(false);
    return {
      mode: 'pending',
      pendingReason: `限价卖单等待价格上涨至 ${limitPrice}（当前买一/现价 ${bidPrice}）`,
      eligibleFromDate,
      expiresDate,
    };
  }
}

export type MatchResult = {
  ledger: PortfolioLedger;
  changed: boolean;
  filledOrders: Array<{ order: PendingOrder; tx: TradeTransaction }>;
  expiredOrders: PendingOrder[];
  cancelledOrders: PendingOrder[];
};

/**
 * 使用最新行情、净值与汇率扫描所有 `pending` 委托，自动撮合达到条件的挂单（含场外基金净值确认）或清理过期单。
 */
export function matchPendingOrdersWithQuotes(
  ledger: PortfolioLedger,
  marketCache: MarketCache,
  liveQuotes: Record<string, QuoteSnapshot>,
  liveFxRates: Record<CurrencyCode, number> | null,
  now = new Date(),
): MatchResult {
  const pendingList = ledger.pendingOrders ?? [];
  if (!pendingList.some((o) => o.status === 'pending')) {
    return {
      ledger,
      changed: false,
      filledOrders: [],
      expiredOrders: [],
      cancelledOrders: [],
    };
  }

  const config = normalizePortfolioConfig(ledger.config);
  const fxRates: Record<CurrencyCode, number> = {
    CNY: 1,
    USD: liveFxRates?.USD ?? marketCache.fxRates?.USD ?? 7.0,
    HKD: liveFxRates?.HKD ?? marketCache.fxRates?.HKD ?? 0.9,
  };

  let workingLedger: PortfolioLedger = {
    ...ledger,
    transactions: [...ledger.transactions],
    pendingOrders: pendingList.map((o) => ({ ...o })),
  };

  const filledOrders: Array<{ order: PendingOrder; tx: TradeTransaction }> = [];
  const expiredOrders: PendingOrder[] = [];
  const cancelledOrders: PendingOrder[] = [];
  let changed = false;

  for (let i = 0; i < workingLedger.pendingOrders!.length; i += 1) {
    const order = workingLedger.pendingOrders![i];
    if (order.status !== 'pending') continue;

    const quote = liveQuotes[order.ticker] ?? marketCache.quotes[order.ticker];
    const session = getMarketSessionHint(order.market, now, order.hkChannel);
    const eligibleDate = order.eligibleFromDate ?? order.submittedDate;

    // -----------------------------------------------------------------------
    // 场外公募基金 / 场外 QDII：按最新已公布净值日期 >= eligibleDate 自动确认
    // -----------------------------------------------------------------------
    if (order.assetType === 'fund') {
      const navDate = quote?.navDate ?? extractQuoteDateISO(quote?.quoteTime);
      if (quote && navDate && navDate >= eligibleDate && quote.price > 0) {
        const nav = quote.price;
        const shareClass = quote.fundShareClass ?? detectFundShareClass(quote.name || order.name);
        const summary = computePortfolioSummary(
          workingLedger,
          marketCache,
          liveQuotes,
          liveFxRates,
          [],
          navDate,
        );
        const otherFrozenCash = workingLedger.pendingOrders!
          .filter((o) => o.status === 'pending' && o.side === 'buy' && o.id !== order.id)
          .reduce((s, o) => s + Math.max(0, o.reservedCashCNY), 0);

        if (order.side === 'buy') {
          const totalPayCNY = round2(order.orderAmountCNY ?? order.reservedCashCNY);
          // 用未钳位的真实现金扣减“其他挂单冻结与赎回在途资金”，避免 Math.max(0,...) 钳位漏洞
          const spendable = round2(summary.cashCNY - otherFrozenCash - summary.fundInTransitCashCNY);
          if (totalPayCNY > spendable + 0.01) {
            order.status = 'cancelled';
            order.resolvedAt = now.toISOString();
            order.resolvedReason = `可用现金不足 ¥${totalPayCNY.toFixed(2)}，基金申购撤单`;
            cancelledOrders.push(order);
            changed = true;
            continue;
          }
          // 中国公募基金外扣法：净申购金额 = 申购金额 / (1 + 申购费率)，份额 = 净申购金额 / 净值
          const subRate = shareClass === 'C' ? 0 : 0.0012;
          const netSubCNY = round2(totalPayCNY / (1 + subRate));
          const subFeeCNY = round2(totalPayCNY - netSubCNY);
          const confirmedShares = round2(netSubCNY / nav);
          const fees = calculateTradeFees({
            side: 'buy',
            market: 'CN',
            assetType: 'fund',
            currency: 'CNY',
            fundShareClass: shareClass,
            shares: confirmedShares,
            price: nav,
            fxRateToCNY: 1,
            config,
          });
          // 对齐外扣法精确申购费，保证 gross + totalFee === totalPayCNY
          const exactGross = round2(totalPayCNY - subFeeCNY);
          fees.totalFeeNative = subFeeCNY;
          fees.totalFeeCNY = subFeeCNY;
          if (fees.items[0]) {
            fees.items[0].amountNative = subFeeCNY;
            fees.items[0].amountCNY = subFeeCNY;
          }

          const tx: TradeTransaction = {
            id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: now.toISOString(),
            tradeDate: navDate,
            side: 'buy',
            orderType: 'market',
            ticker: order.ticker,
            tencentCode: order.tencentCode,
            name: quote.name || order.name,
            market: 'CN',
            assetType: 'fund',
            currency: 'CNY',
            lotSize: 1,
            shares: confirmedShares,
            price: nav,
            fxRateToCNY: 1,
            grossAmountNative: exactGross,
            grossAmountCNY: exactGross,
            fees,
            netCashImpactCNY: -totalPayCNY,
            thesis: order.thesis,
            exitCondition: order.exitCondition,
            linkedBriefId: order.linkedBriefId,
            linkedBriefType: order.linkedBriefType,
            linkedBriefTitle: order.linkedBriefTitle,
            coachWarningsAck: order.coachWarningsAck,
            fromPendingOrderId: order.id,
          };

          order.status = 'filled';
          order.resolvedAt = now.toISOString();
          order.resolvedReason = `按 ${navDate} 净值 ¥${nav.toFixed(4)} 确认申购 ${confirmedShares.toFixed(2)} 份`;
          order.filledTransactionId = tx.id;
          workingLedger.transactions.push(tx);
          filledOrders.push({ order, tx });
          changed = true;
          continue;
        } else {
          const pos = summary.positions.find((p) => p.ticker === order.ticker);
          const otherFrozenSell = workingLedger.pendingOrders!
            .filter((o) => o.status === 'pending' && o.side === 'sell' && o.ticker === order.ticker && o.id !== order.id)
            .reduce((s, o) => s + o.shares, 0);
          const qdiiFund = quote.isQdii ?? isQdiiSecurity(order.ticker, quote.name || order.name, 'fund');
          const confirmDays = qdiiFund ? 2 : 1;
          const unconfirmed = (pos?.lots ?? [])
            .filter((l) => navDate < getNextTradingDate('CN', l.tradeDate, confirmDays))
            .reduce((acc, l) => acc + l.shares, 0);
          const avail = round2((pos?.shares ?? 0) - unconfirmed - otherFrozenSell);
          if (!pos || order.shares > avail + 0.01) {
            order.status = 'cancelled';
            order.resolvedAt = now.toISOString();
            order.resolvedReason = '当前可赎回份额不足，场外基金赎回自动撤单';
            cancelledOrders.push(order);
            changed = true;
            continue;
          }
          const sellPreview = buildSellPreview({
            market: 'CN',
            assetType: 'fund',
            currency: 'CNY',
            fundShareClass: shareClass,
            shares: order.shares,
            sellPrice: nav,
            currentFxRate: 1,
            tradeDate: navDate,
            lots: pos.lots,
            ytdOverseasBeforeCNY: 0,
            config,
          });
          const tx: TradeTransaction = {
            id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: now.toISOString(),
            tradeDate: navDate,
            side: 'sell',
            orderType: 'market',
            ticker: order.ticker,
            tencentCode: order.tencentCode,
            name: quote.name || order.name,
            market: 'CN',
            assetType: 'fund',
            currency: 'CNY',
            lotSize: 1,
            shares: order.shares,
            price: nav,
            fxRateToCNY: 1,
            grossAmountNative: sellPreview.grossNative,
            grossAmountCNY: sellPreview.grossCNY,
            fees: sellPreview.fees,
            netCashImpactCNY: sellPreview.brokerProceedsCNY,
            realizedPnlNative: sellPreview.realizedPnlNative,
            realizedPnlCNY: sellPreview.realizedPnlCNY,
            fxPnlCNY: 0,
            estimatedChinaTaxCNY: 0,
            lotBreakdown: sellPreview.lotBreakdown,
            thesis: order.thesis,
            exitCondition: order.exitCondition,
            linkedBriefId: order.linkedBriefId,
            linkedBriefType: order.linkedBriefType,
            linkedBriefTitle: order.linkedBriefTitle,
            coachWarningsAck: order.coachWarningsAck,
            fromPendingOrderId: order.id,
          };
          order.status = 'filled';
          order.resolvedAt = now.toISOString();
          order.resolvedReason = `按 ${navDate} 净值 ¥${nav.toFixed(4)} 确认赎回，实得 ¥${sellPreview.brokerProceedsCNY.toFixed(2)}`;
          order.filledTransactionId = tx.id;
          workingLedger.transactions.push(tx);
          filledOrders.push({ order, tx });
          changed = true;
          continue;
        }
      }
      if (order.expiresDate && session.localDate > order.expiresDate) {
        order.status = 'expired';
        order.resolvedAt = now.toISOString();
        order.resolvedReason = `超过 ${order.expiresDate} 仍未获取到对应净值，委托自动撤单`;
        expiredOrders.push(order);
        changed = true;
      }
      continue;
    }

    // -----------------------------------------------------------------------
    // 场内股票 / ETF 撮合逻辑
    // -----------------------------------------------------------------------
    const quoteDate = extractQuoteDateISO(quote?.quoteTime);
    let fillPrice: number | null = null;
    const fillDate = quoteDate ?? session.localDate;

    const quoteIsEligible =
      !!quote &&
      !!quoteDate &&
      quoteDate >= eligibleDate &&
      (!order.expiresDate || quoteDate <= order.expiresDate) &&
      (quoteDate > order.submittedDate ||
        session.isOpen ||
        session.phase === 'closed' ||
        session.phase === 'after');

    if (quote && quoteIsEligible) {
      const { atLimitUp, atLimitDown } = getCnLimitBoardStatus(quote);
      const dayHigh = quote.high ?? quote.price;
      const dayLow = quote.low ?? quote.price;
      const dayOpen = quote.open ?? quote.price;
      const sameDayCreated = quoteDate === order.submittedDate;

      if (order.side === 'buy') {
        const sealedAllDay = atLimitUp && (!quote.limitUp || dayLow >= quote.limitUp * 0.9995);
        if (!sealedAllDay) {
          if (order.orderType === 'market') {
            if (quoteDate > order.submittedDate || session.isOpen) {
              fillPrice = quoteDate > order.submittedDate ? dayOpen : quote.ask1 || quote.price;
            }
          } else if (order.limitPrice && order.limitPrice > 0) {
            const lp = order.limitPrice;
            const currentAsk = quote.ask1 && quote.ask1 > 0 ? quote.ask1 : quote.price;
            if (!sameDayCreated && dayOpen <= lp) {
              fillPrice = dayOpen;
            } else if (currentAsk <= lp || quote.price <= lp) {
              fillPrice = Math.min(lp, quote.price);
            } else if (!sameDayCreated && dayLow <= lp) {
              fillPrice = lp;
            }
          }
        }
      } else {
        const sealedAllDay = atLimitDown && (!quote.limitDown || dayHigh <= quote.limitDown * 1.0005);
        if (!sealedAllDay) {
          if (order.orderType === 'market') {
            if (quoteDate > order.submittedDate || session.isOpen) {
              fillPrice = quoteDate > order.submittedDate ? dayOpen : quote.bid1 || quote.price;
            }
          } else if (order.limitPrice && order.limitPrice > 0) {
            const lp = order.limitPrice;
            const currentBid = quote.bid1 && quote.bid1 > 0 ? quote.bid1 : quote.price;
            if (!sameDayCreated && dayOpen >= lp) {
              fillPrice = dayOpen;
            } else if (currentBid >= lp || quote.price >= lp) {
              fillPrice = Math.max(lp, quote.price);
            } else if (!sameDayCreated && dayHigh >= lp) {
              fillPrice = lp;
            }
          }
        }
      }
    }

    if (fillPrice !== null && fillPrice > 0) {
      const marketAsOf = getMarketLocalDateISO(order.market, now);
      const summary = computePortfolioSummary(
        workingLedger,
        marketCache,
        liveQuotes,
        liveFxRates,
        [],
        fillDate || marketAsOf,
      );
      const fxRate = fxRates[order.currency] ?? order.fxRateAtOrder;
      const grossNative = round2(order.shares * fillPrice);
      const grossCNY = round2(grossNative * fxRate);

      if (order.side === 'buy') {
        const fees = calculateTradeFees({
          side: 'buy',
          market: order.market,
          assetType: order.assetType,
          currency: order.currency,
          hkChannel: order.hkChannel,
          shares: order.shares,
          price: fillPrice,
          fxRateToCNY: fxRate,
          config,
        });
        const totalCostCNY = round2(grossCNY + fees.totalFeeCNY);
        const otherFrozenCash = workingLedger.pendingOrders!
          .filter((o) => o.status === 'pending' && o.side === 'buy' && o.id !== order.id)
          .reduce((s, o) => s + Math.max(0, o.reservedCashCNY), 0);
        const spendableWithOwnReserve = round2(
          summary.cashCNY - otherFrozenCash - summary.fundInTransitCashCNY,
        );

        if (totalCostCNY > spendableWithOwnReserve + 0.01) {
          order.status = 'cancelled';
          order.resolvedAt = now.toISOString();
          order.resolvedReason = `开盘跳空或汇率变动导致所需资金 ¥${totalCostCNY.toFixed(2)} 超出可用现金，自动撤单`;
          cancelledOrders.push(order);
          changed = true;
          continue;
        }

        const tx: TradeTransaction = {
          id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: now.toISOString(),
          tradeDate: fillDate,
          side: 'buy',
          orderType: order.orderType,
          limitPrice: order.limitPrice,
          ticker: order.ticker,
          tencentCode: order.tencentCode,
          name: quote?.name ?? order.name,
          market: order.market,
          assetType: order.assetType,
          currency: order.currency,
          hkChannel: order.hkChannel,
          lotSize: order.lotSize,
          shares: order.shares,
          price: fillPrice,
          fxRateToCNY: fxRate,
          fxSpreadCostCNY: fees.fxSpreadCostCNY,
          grossAmountNative: grossNative,
          grossAmountCNY: grossCNY,
          fees,
          netCashImpactCNY: -totalCostCNY,
          thesis: order.thesis,
          exitCondition: order.exitCondition,
          linkedBriefId: order.linkedBriefId,
          linkedBriefType: order.linkedBriefType,
          linkedBriefTitle: order.linkedBriefTitle,
          coachWarningsAck: order.coachWarningsAck,
          fromPendingOrderId: order.id,
        };

        order.status = 'filled';
        order.resolvedAt = now.toISOString();
        order.resolvedReason = `已按 ${fillPrice} 撮合成交（${fillDate}）`;
        order.filledTransactionId = tx.id;
        workingLedger.transactions.push(tx);
        filledOrders.push({ order, tx });
        changed = true;
        continue;
      } else {
        const pos = summary.positions.find((p) => p.ticker === order.ticker);
        const otherFrozenSell = workingLedger.pendingOrders!
          .filter((o) => o.status === 'pending' && o.side === 'sell' && o.ticker === order.ticker && o.id !== order.id)
          .reduce((s, o) => s + o.shares, 0);
        const t1Locked =
          pos && order.market === 'CN' && !isCnT0Etf(order.ticker, order.assetType, quote?.name ?? order.name)
            ? pos.lots.filter((l) => l.tradeDate >= fillDate).reduce((acc, l) => acc + l.shares, 0)
            : 0;
        const availableForThisSell = (pos?.shares ?? 0) - t1Locked - otherFrozenSell;
        if (!pos || order.shares > availableForThisSell + 1e-6) {
          order.status = 'cancelled';
          order.resolvedAt = now.toISOString();
          order.resolvedReason = '当前可卖持仓不足，卖出委托自动撤销';
          cancelledOrders.push(order);
          changed = true;
          continue;
        }

        const fillYear = fillDate.slice(0, 4);
        const yearTax = summary.annualOverseasTaxes.find((t) => t.year === fillYear);
        const sellPreview = buildSellPreview({
          market: order.market,
          assetType: order.assetType,
          currency: order.currency,
          hkChannel: order.hkChannel ?? pos.hkChannel,
          shares: order.shares,
          sellPrice: fillPrice,
          currentFxRate: fxRate,
          tradeDate: fillDate,
          lots: pos.lots,
          ytdOverseasBeforeCNY: yearTax?.netRealizedPnlCNY ?? 0,
          config,
        });

        const tx: TradeTransaction = {
          id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: now.toISOString(),
          tradeDate: fillDate,
          side: 'sell',
          orderType: order.orderType,
          limitPrice: order.limitPrice,
          ticker: order.ticker,
          tencentCode: order.tencentCode,
          name: quote?.name ?? order.name,
          market: order.market,
          assetType: order.assetType,
          currency: order.currency,
          hkChannel: order.hkChannel ?? pos.hkChannel,
          lotSize: order.lotSize,
          shares: order.shares,
          price: fillPrice,
          fxRateToCNY: fxRate,
          fxSpreadCostCNY: sellPreview.fees.fxSpreadCostCNY,
          grossAmountNative: grossNative,
          grossAmountCNY: grossCNY,
          fees: sellPreview.fees,
          netCashImpactCNY: sellPreview.brokerProceedsCNY,
          realizedPnlNative: sellPreview.realizedPnlNative,
          realizedPnlCNY: sellPreview.realizedPnlCNY,
          fxPnlCNY: sellPreview.fxPnlCNY,
          estimatedChinaTaxCNY: sellPreview.incrementalOverseasTaxCNY,
          lotBreakdown: sellPreview.lotBreakdown,
          thesis: order.thesis,
          exitCondition: order.exitCondition,
          linkedBriefId: order.linkedBriefId,
          linkedBriefType: order.linkedBriefType,
          linkedBriefTitle: order.linkedBriefTitle,
          coachWarningsAck: order.coachWarningsAck,
          fromPendingOrderId: order.id,
        };

        order.status = 'filled';
        order.resolvedAt = now.toISOString();
        order.resolvedReason = `已按 ${fillPrice} 撮合成交（${fillDate}）`;
        order.filledTransactionId = tx.id;
        workingLedger.transactions.push(tx);
        filledOrders.push({ order, tx });
        changed = true;
        continue;
      }
    }

    if (order.expiresDate) {
      const pastDate = session.localDate > order.expiresDate;
      const closedOnExpiryDay =
        session.localDate === order.expiresDate &&
        (session.phase === 'closed' || session.phase === 'after') &&
        (!quoteDate || quoteDate >= order.expiresDate);
      if (pastDate || closedOnExpiryDay) {
        order.status = 'expired';
        order.resolvedAt = now.toISOString();
        order.resolvedReason =
          order.timeInForce === 'DAY'
            ? `当日有效（DAY）委托已过 ${order.expiresDate} 收盘未成交，自动撤单`
            : `GTC 委托已过 ${order.expiresDate} 有效期未成交，自动撤单`;
        expiredOrders.push(order);
        changed = true;
      }
    }
  }

  if (changed) {
    workingLedger.updatedAt = now.toISOString();
  }

  return {
    ledger: changed ? workingLedger : ledger,
    changed,
    filledOrders,
    expiredOrders,
    cancelledOrders,
  };
}
