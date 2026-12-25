import type { WatchlistConfig } from '../types/schema';
import type {
  AssetType,
  CoachAlert,
  ComputedPosition,
  ExposureRegion,
  FeeBreakdown,
  HkChannel,
  MarketCode,
  OrderType,
  PortfolioLedger,
  PortfolioSummary,
  QuoteSnapshot,
} from '../types/portfolio';
import {
  detectFundShareClass,
  getCnBoardType,
  getCnLimitBoardStatus,
  getMarketSessionHint,
  getNextTradingDate,
  getUnderlyingExposure,
  getUnderlyingIndexKey,
  isCnRiskWarningStock,
  isCnT0Etf,
  isLeveragedOrInverseEtf,
  isQdiiSecurity,
} from './marketApi';
import { daysBetween, getHeldSharesAsOfDate } from './portfolioEngine';

export type OrderCheckContext = {
  side: 'buy' | 'sell';
  orderType: OrderType;
  isBackfill?: boolean;
  ticker: string;
  name: string;
  market: MarketCode;
  assetType: AssetType;
  hkChannel?: HkChannel;
  lotSize: number;
  shares: number;
  price: number;
  /** 盘中实际撮合价（用于市价买单校验真实扣款金额，防止现价与卖一价差导致穿透可用现金） */
  executionPrice?: number;
  fxRateToCNY: number;
  tradeDate: string;
  thesis: string;
  exitCondition?: string;
  quote?: QuoteSnapshot | null;
  /** 缓存的上一完整交易日行情（供盘中补齐日成交额流动性检查与财报日读取） */
  cachedQuote?: QuoteSnapshot | null;
  fees: FeeBreakdown;
  summary: PortfolioSummary;
  ledger: PortfolioLedger;
  watchlist?: WatchlistConfig;
  existingPosition?: ComputedPosition | null;
  /** 卖出时按 FIFO 核算的本次卖出批次加权持股天数 */
  fifoSellHoldingDays?: number;
  /** 卖出时按 FIFO 核算的本次卖出批次中最短持有天数（用于精准识别场外基金 < 7天惩罚费） */
  fifoSellMinHoldingDays?: number;
};

/** 供交易复盘页展示「当时忽略的教练提醒」中文短标签 */
export const COACH_ALERT_SHORT_LABELS: Record<string, string> = {
  'warn-market-order-slippage': '市价单滑点风险',
  'warn-off-hours-gap': '休市隔夜跳空',
  'warn-cn-limit-board-queue': '涨跌停封板排队',
  'warn-cn-st-stock': 'ST/退市风险股',
  'warn-cn-microcap-delisting': '微盘/面值退市风险',
  'warn-hk-penny-stock': '港股仙股(<1HK$)',
  'warn-us-penny-stock': '美股毛票(<$5)',
  'warn-leveraged-inverse-etf': '杠杆/反向ETF磨损',
  'warn-low-liquidity': '低流动性/宽价差',
  'warn-valuation-negative-pe': '亏损股(PE为负)',
  'warn-valuation-high-pe': '高估值(PE≥80)',
  'warn-earnings-window': '财报窗口期赌财报',
  'warn-revenge-or-overtrading': '报复性/高频交易',
  'warn-duplicate-index-etf': '同指数重复配置',
  'warn-high-fee-drag': '交易费磨损过高',
  'warn-averaging-down-stock': '暴跌个股向下摊平',
  'warn-first-buy-heavy': '新标的首次重仓',
  'warn-over-concentration': '单标的仓位过重',
  'warn-correlated-exposure': '同市场/赛道假分散',
  'warn-all-in-no-cash': '满仓不留现金',
  'warn-over-diversified': '持仓过多成股票超市',
  'warn-chasing-rally': '单日大涨追高',
  'warn-52w-high-lump-sum': '52周高点重仓',
  'warn-short-holding-sell': '短期持有(<30天)卖出',
  'warn-panic-sell': '大幅浮亏恐慌割肉',
  'warn-disposition-effect': '处置效应(卖赢留输)',
  'warn-breakeven-anchor': '回本即卖心理锚定',
  'warn-us-gfv-settlement': '美股未交收资金(GFV)',
  'warn-cn-board-threshold': '板块准入门槛/大波动',
  'warn-hk-connect-threshold': '港股通50万门槛',
  'warn-overseas-compliance': '跨境汇率/税费/购汇',
  'warn-qdii-etf-premium': 'QDII ETF高溢价陷阱',
  'warn-fund-7day-penalty': '基金不满7天1.5%惩罚赎回费',
  'warn-fund-a-vs-c-class': '场外基金A类vsC类选择',
  'warn-fund-qdii-quota-lag': '场外QDII净值滞后/限购',
  'warn-fund-qdii-nav-timing': 'QDII今晚净值时间差',
  'warn-missing-thesis': '未填交易理由',
  'warn-missing-exit-condition': '未设退出/证伪条件',
};

const REGION_LABELS: Record<ExposureRegion, string> = {
  CN: 'A股',
  HK: '港股/中概',
  US: '美股',
  GLOBAL: '海外/大宗商品',
};

/**
 * 两级「新手防坑教练」引擎：
 * - block（红牌）：真实市场硬性交易规则，无法提交，阻止下单并科普原因
 * - warn（黄牌）：经验丰富的长线投资者一般不会这么做，提示原因与建议，支持一键收录进「概念词典」
 */
export function evaluateTradeCoach(ctx: OrderCheckContext): CoachAlert[] {
  const alerts: CoachAlert[] = [];
  const {
    side,
    orderType,
    isBackfill = false,
    ticker,
    name,
    market,
    assetType,
    hkChannel,
    lotSize,
    shares,
    price,
    executionPrice,
    fxRateToCNY,
    tradeDate,
    thesis,
    exitCondition,
    quote,
    cachedQuote,
    fees,
    summary,
    ledger,
    watchlist,
    existingPosition,
    fifoSellHoldingDays,
    fifoSellMinHoldingDays,
  } = ctx;

  if (!Number.isFinite(shares) || shares <= 0 || !Number.isFinite(price) || price <= 0) {
    return alerts;
  }

  const isFund = assetType === 'fund';
  const effectivePriceForCash = side === 'buy' ? Math.max(price, executionPrice ?? price) : price;
  const grossCNY = shares * effectivePriceForCash * fxRateToCNY;
  const session = getMarketSessionHint(market, new Date(), hkChannel);

  // =========================================================================
  // Tier 1: 红牌硬拦截（真实世界交易规则）
  // =========================================================================

  // 0. 场外公募基金专属硬规则（按金额起投 ≥ ¥10，支持小数份额；新申购未确认不可赎回）
  if (isFund) {
    if (side === 'buy' && grossCNY + fees.totalFeeCNY < 10 - 0.01) {
      alerts.push({
        id: 'rule-fund-min-amount',
        severity: 'block',
        title: '场外公募基金申购最低 10 元起',
        reason: `本次申购金额不足 ¥10。主流场外基金平台（支付宝/天天基金等）通常要求单笔最低申购 10 元人民币起（无最低 5 元佣金限制）。`,
        suggestion: '请将申购金额调整为 ≥ ¥10。',
      });
    }
    if (side === 'sell' && existingPosition) {
      const qdiiFund = quote?.isQdii ?? isQdiiSecurity(ticker, name, 'fund');
      const confirmDays = qdiiFund ? 2 : 1;
      const unconfirmed = existingPosition.lots
        .filter((l) => tradeDate < getNextTradingDate('CN', l.tradeDate, confirmDays))
        .reduce((acc, l) => acc + l.shares, 0);
      const redeemable = Math.max(0, existingPosition.shares - unconfirmed - existingPosition.frozenSellShares);
      if (shares > redeemable + 0.01 && unconfirmed > 0) {
        alerts.push({
          id: 'rule-fund-unconfirmed-redeem',
          severity: 'block',
          title: `场外基金份额尚未确认（${qdiiFund ? 'QDII 需 T+2 确认' : '需 T+1 确认'}）`,
          reason: `你有 ${unconfirmed.toFixed(2)} 份刚申购尚未完成登记确认，当前可赎回份额为 ${redeemable.toFixed(2)} 份。现实中场外基金必须待份额确认后才能发起赎回。`,
          suggestion: redeemable > 0 ? `当前最多可赎回 ${redeemable.toFixed(2)} 份。` : '请待份额确认后再操作（而且持有不满 7 天赎回还要扣 1.5% 惩罚费！）。',
        });
      }
    }
  }

  // 1. 股数必须为正整数（场外基金支持两位小数份额，跳过此拦截）
  if (!isFund && !Number.isInteger(shares)) {
    alerts.push({
      id: 'rule-integer-shares',
      severity: 'block',
      title: '股数必须为整数',
      reason: 'A 股与港股不支持小数股，美股虽然部分境外券商支持碎股，但主流成交与教学仍以整股计价（如需按金额小数份额定投，可买场外公募/联接基金）。',
      suggestion: '请输入正整数股数。',
    });
  }

  // 2. A 股场内整手、T+1、涨跌停规则（场外基金不适用）
  if (market === 'CN' && !isFund) {
    const board = getCnBoardType(ticker);
    if (side === 'buy') {
      if (board === 'star') {
        if (shares < 200) {
          alerts.push({
            id: 'rule-cn-star-200',
            severity: 'block',
            title: '科创板（688 开头）买入最低 200 股起',
            reason: '上海证券交易所规定，科创板单笔买入申报数量不得少于 200 股，超过 200 股的部分可以按 1 股递增。',
            suggestion: '请将买入数量调整为 ≥ 200 股。',
            conceptDraft: {
              id: 'cn-lot-rule',
              term: 'A股「1手」与科创板/北交所申报规则',
              category: '交易规则',
              oneLiner: '主板/创业板须 100 股整数倍；科创板 200 股起、北交所 100 股起（超出可按 1 股递增）。',
              explanation: 'A股普通股票和 ETF 最小买入单位为 1 手（100 股），只能买 100、200、300 股；科创板（688开头）起步门槛为 200 股、北交所为 100 股，超过起步股数后均可按 1 股递增。',
            },
          });
        }
      } else if (board === 'bse') {
        if (shares < 100) {
          alerts.push({
            id: 'rule-cn-bse-100',
            severity: 'block',
            title: '北交所买入最低 100 股起',
            reason: '北京证券交易所规定，单笔买入申报数量不得少于 100 股，超过 100 股的部分可按 1 股递增。',
            suggestion: '请将买入数量调整为 ≥ 100 股。',
          });
        }
      } else if (shares % 100 !== 0) {
        alerts.push({
          id: 'rule-cn-lot-100',
          severity: 'block',
          title: 'A 股买入必须是 100 股（1手）的整数倍',
          reason: `你填写了 ${shares} 股。在真实 A 股主板/创业板与 ETF 市场，买入只能以「手」为单位（1 手 = 100 股），买不了 50 股或 150 股。`,
          suggestion: `请调整为 ${Math.max(100, Math.round(shares / 100) * 100)} 股。`,
          conceptDraft: {
            id: 'cn-lot-rule',
            term: 'A股「1手」交易单位',
            category: '交易规则',
            oneLiner: 'A股买入必须为 100 股整数倍（1手=100股）。',
            explanation: 'A股（除科创板200股起、北交所100股起后可1股递增外）最小买入单位是 100 股。这也是为什么贵州茅台 1500 元/股时，买 1 手就需要 15 万元起步的原因。',
          },
        });
      }
    } else if (side === 'sell' && existingPosition) {
      const isFullClose = shares === existingPosition.shares;
      const remainingAfter = existingPosition.shares - shares;
      if (board === 'star') {
        if (!isFullClose && existingPosition.shares < 200) {
          alerts.push({
            id: 'rule-cn-star-sell-odd',
            severity: 'block',
            title: '科创板不足 200 股的余额须一次性全部卖出',
            reason: `你当前仅持有 ${existingPosition.shares} 股科创板股票（不足 200 股），上交所规定余额不足 200 股时必须一次性全部申报卖出。`,
            suggestion: `请一次性卖出全部 ${existingPosition.shares} 股。`,
          });
        } else if (!isFullClose && shares < 200 && remainingAfter > 0) {
          alerts.push({
            id: 'rule-cn-star-sell-min',
            severity: 'block',
            title: '科创板部分卖出单笔不得少于 200 股',
            reason: '科创板卖出若非一次性清仓，单笔卖出申报也应不少于 200 股。',
            suggestion: `可卖出 ≥ 200 股，或一次性清仓 ${existingPosition.shares} 股。`,
          });
        }
      } else if (board === 'bse') {
        if (!isFullClose && shares < 100) {
          alerts.push({
            id: 'rule-cn-bse-sell-min',
            severity: 'block',
            title: '北交所部分卖出单笔不得少于 100 股',
            reason: '北交所卖出不足 100 股时须一次性全部卖出，部分卖出需 ≥ 100 股。',
            suggestion: `可卖出 ≥ 100 股，或一次性清仓 ${existingPosition.shares} 股。`,
          });
        }
      } else if (!isFullClose && shares % 100 !== 0) {
        alerts.push({
          id: 'rule-cn-sell-odd-lot',
          severity: 'block',
          title: 'A 股部分卖出也须为 100 股整数倍',
          reason: 'A 股卖出时，只有清仓（把零股一次性全卖掉）才允许非 100 股整数倍，部分卖出仍须按 100 股整数倍申报。',
          suggestion: `可卖出 ${Math.floor(shares / 100) * 100} 股，或一次性全部卖出 ${existingPosition.shares} 股。`,
        });
      }
    }

    // 3. A 股 T+1 限制（同时扣除挂单冻结股数；历史补录时只拦截同一天买入，避免误把更晚的买入算进来）
    if (side === 'sell' && existingPosition && !isCnT0Etf(ticker, assetType, name)) {
      const boughtSameDay = existingPosition.lots
        .filter((l) => (isBackfill ? l.tradeDate === tradeDate : l.tradeDate >= tradeDate))
        .reduce((acc, l) => acc + l.shares, 0);
      const baseShares = isBackfill
        ? getHeldSharesAsOfDate(ledger, ticker, tradeDate)
        : existingPosition.shares;
      const sellable = Math.max(
        0,
        baseShares - boughtSameDay - (isBackfill ? 0 : existingPosition.frozenSellShares),
      );
      if (shares > sellable && boughtSameDay > 0) {
        alerts.push({
          id: 'rule-cn-t1',
          severity: 'block',
          title: '触发 A 股「T+1」制度：今天买的不能今天卖',
          reason: `你在 ${tradeDate} 当日新买入了 ${boughtSameDay} 股${!isBackfill && existingPosition.frozenSellShares > 0 ? `，另有 ${existingPosition.frozenSellShares} 股在卖单挂单中` : ''}，当日可卖仓位仅 ${sellable} 股。A 股股票和绝大多数国内 ETF 实行 T+1 交收，今天买进必须等到下一个交易日才能卖出。`,
          suggestion: sellable > 0 ? `当日最多可卖出此前持有的 ${sellable} 股。` : '请等到下一个交易日再卖出（顺便也防止了冲动短线交易）。',
          conceptDraft: {
            id: 'cn-t-plus-1',
            term: 'T+1 交易制度',
            category: '交易规则',
            oneLiner: '当天买入的股票，必须等到下一个交易日（T+1）才能卖出。',
            explanation: 'A股实行 T+1（港股、美股以及 A 股部分跨境 QDII ETF 如纳指 ETF 实行 T+0，可当天买卖）。T+1 降低了日内投机，但也意味着买错时当天无法止损。',
          },
        });
      }
    }

    // 4. A 股涨跌停校验（仅针对非历史补录的实时委托，避免用今日涨跌停误拦截历史补录！）
    if (!isBackfill && orderType === 'limit' && quote?.limitUp && quote?.limitDown) {
      if (price > quote.limitUp * 1.002 || price < quote.limitDown * 0.998) {
        alerts.push({
          id: 'rule-cn-price-limit',
          severity: 'block',
          title: '限价委托价格超出 A 股当日涨跌停板限制',
          reason: `该标的当日跌停价 ¥${quote.limitDown.toFixed(2)}、涨停价 ¥${quote.limitUp.toFixed(2)}，你输入的限价 ¥${price.toFixed(2)} 在真实交易所会被直接废单。`,
          suggestion: '请将委托价调整回涨跌停板区间内，或直接使用最新行情价。',
          conceptDraft: {
            id: 'price-limit-board',
            term: '涨跌停板制度',
            category: '交易规则',
            oneLiner: 'A股限制单日最大涨跌幅（主板±10%、创业/科创板±20%、北交所±30%、ST股±5%），港美股无此限制。',
            explanation: 'A股通过涨跌停板给市场情绪降温；而港股和美股没有涨跌停板，业绩暴雷或利好时一天涨跌 30%~50% 都很常见。',
          },
        });
      }
    }
  }

  // 5. 港股整手规则
  if (market === 'HK') {
    const isFullClose = side === 'sell' && existingPosition && shares === existingPosition.shares;
    if (!isFullClose && lotSize > 1 && shares % lotSize !== 0) {
      alerts.push({
        id: 'rule-hk-lot-size',
        severity: 'block',
        title: `港股每手股数不固定：该标的 1 手 = ${lotSize} 股`,
        reason: `不同于 A 股统一 100 股/手，港股每家上市公司自己定每手股数（如腾讯 100 股/手、联想 2000 股/手）。你输入的 ${shares} 股不是 ${lotSize} 的整数倍，现实中只能走「碎股市场」挂单，流动性极差且往往要折价成交。`,
        suggestion: `请调整为 ${Math.max(lotSize, Math.round(shares / lotSize) * lotSize)} 股（${lotSize} 的整数倍）。`,
        conceptDraft: {
          id: 'hk-odd-lot',
          term: '港股每手股数与「碎股（Odd Lot）」',
          category: '交易规则',
          oneLiner: '港股各公司每手股数不统一，不足一手的「碎股」难以按市价成交。',
          explanation: '港股每手可能是 50、100、500、1000 甚至 2000 股。如果误持不足 1 手的碎股，卖出时通常要低于市价几个价位才能找到接盘方。',
        },
      });
    }
  }

  // 6. 现金 / 持仓充足校验（按扣减挂单冻结与场外基金赎回在途资金后的可用余额）
  if (side === 'buy') {
    const requiredCNY = grossCNY + fees.totalFeeCNY;
    if (requiredCNY > summary.availableCashCNY + 0.01) {
      const details: string[] = [];
      if (summary.frozenCashCNY > 0) details.push(`挂单冻结 ¥${summary.frozenCashCNY.toFixed(2)}`);
      if (summary.fundInTransitCashCNY > 0) {
        details.push(`场外基金赎回在途未到账 ¥${summary.fundInTransitCashCNY.toFixed(2)}`);
      }
      const frozenTip = details.length > 0 ? `（账户总现金 ¥${summary.cashCNY.toFixed(2)}，其中 ${details.join('、')}）` : '';
      alerts.push({
        id: 'rule-insufficient-cash',
        severity: 'block',
        title: '可用人民币现金不足',
        reason: `本次${isFund ? '申购' : '买入'}（含预估费用 ¥${fees.totalFeeCNY.toFixed(2)}）共需 ¥${requiredCNY.toFixed(2)}，当前可用现金为 ¥${summary.availableCashCNY.toFixed(2)}${frozenTip}。`,
        suggestion:
          summary.fundInTransitCashCNY > 0
            ? '场外基金赎回款需 T+3~T+5 到账后方可用于买股/申购；可减小金额或等待资金到账。'
            : summary.frozenCashCNY > 0
              ? '可减少数量，或在「委托挂单」中撤销不需要的挂单释放资金。'
              : '请减少买入数量，或先领取本月定投发薪入金。',
      });
    }
  } else {
    const held = existingPosition?.shares ?? 0;
    const sellableWithoutT1 = Math.max(0, held - (isBackfill ? 0 : existingPosition?.frozenSellShares ?? 0));
    if (shares > sellableWithoutT1 + 1e-6) {
      alerts.push({
        id: 'rule-insufficient-shares',
        severity: 'block',
        title: `卖出${isFund ? '份额' : '股数'}超过可用持仓`,
        reason:
          !isBackfill && existingPosition && existingPosition.frozenSellShares > 0
            ? `当前总持仓 ${held}，但已有 ${existingPosition.frozenSellShares} 冻结在卖单委托中，剩余可申报仅 ${sellableWithoutT1}。`
            : `当前仅持有 ${held}，无法卖出 ${shares}（新手长线模拟默认不允许无券裸卖空）。`,
        suggestion: `最多可卖出 ${sellableWithoutT1}。`,
      });
    } else if (isBackfill) {
      // 严防历史补录把卖出日期填在买入日期之前，导致 FIFO 重放“凭空变钱”
      const heldOnDate = getHeldSharesAsOfDate(ledger, ticker, tradeDate);
      if (shares > heldOnDate + 1e-6) {
        alerts.push({
          id: 'rule-backfill-sell-before-buy',
          severity: 'block',
          title: `历史补录日期（${tradeDate}）当日并无足够持仓`,
          reason: `截至 ${tradeDate}，账户中仅持有该标的 ${isFund ? heldOnDate.toFixed(2) : heldOnDate} ${isFund ? '份' : '股'}，无法补录卖出 ${shares} ${isFund ? '份' : '股'}（请确保卖出日期晚于对应的买入日期）。`,
          suggestion: existingPosition
            ? `该持仓最早买入日为 ${existingPosition.earliestBuyDate}，请将历史卖出日期调整至该日期之后。`
            : '请先补录对应的历史买入记录。',
        });
      }
    }
  }

  // =========================================================================
  // Tier 2: 黄牌教练预警（“有经验的投资者一般不会这么做”）
  // =========================================================================

  // 1. 市价单滑点风险（方案 B 核心教学；场外基金按未知收盘净值申赎，不适用市价/限价）
  if (!isBackfill && !isFund && orderType === 'market') {
    const spreadPct =
      quote?.ask1 && quote?.bid1 && quote.bid1 > 0 && quote.ask1 > quote.bid1
        ? ((quote.ask1 - quote.bid1) / quote.price) * 100
        : 0;
    alerts.push({
      id: 'warn-market-order-slippage',
      severity: 'warn',
      title: '正在使用「市价单」，注意成交滑点与跳空风险',
      reason: !session.isOpen
        ? '你当前在休市时段下市价单，次日开盘如果大幅高开（买）或低开（卖），市价单会无条件按开盘价扫货/砸盘，成交价可能远不如预期。'
        : spreadPct >= 0.3
          ? `当前买卖盘口价差约 ${spreadPct.toFixed(2)}%，市价单会直接吃掉对手盘价格，遇到流动性偏弱或盘口剧烈波动时容易买贵/卖贱。`
          : '有经验的投资者绝大多数时候都会使用「限价单（Limit）」，明确锁死最高买入价或最低卖出价，避免被瞬间波动或宽价差坑到。',
      suggestion: '推荐切回「限价单」，按当前价或你心理接受的区间设定明确价格上限/下限。',
      conceptDraft: {
        id: 'limit-vs-market-order',
        term: '限价单（Limit）vs 市价单（Market）与滑点',
        category: '交易规则',
        oneLiner: '限价单限定最高买价/最低卖价，市价单不计价格优先成交、容易产生滑点。',
        explanation: '实战中老手 90% 以上情况用限价单：买单限价设在可接受价位，即便盘口更便宜交易所也会按更优价成交；市价单在开盘集合竞价、盘前盘后或冷门港美股上极易遭遇大幅滑点。',
      },
    });
  }

  // 2. 休市 / 周末 / 节假日委托隔夜跳空提示（场外基金有专属 15:00 规则提示）
  if (!isBackfill && !isFund && !session.isOpen) {
    alerts.push({
      id: 'warn-off-hours-gap',
      severity: 'warn',
      title: '当前非常规交易时段，本单将进入「挂单队列」',
      reason: `${session.label}。真实世界中，休市提交的订单不会按上一交易日收盘价成交，而是等待开盘撮合；隔夜突发新闻或财报可能导致开盘「跳空缺口」。`,
      suggestion: '提交后会冻结对应资金/股数并显示在「委托挂单」中，你可以随时撤单；待开盘行情更新后自动按真实价格撮合。',
    });
  }

  // 3. A 股涨停封板买 / 跌停封板卖排队提示
  if (!isBackfill && !isFund && session.isOpen && market === 'CN') {
    const { atLimitUp, atLimitDown } = getCnLimitBoardStatus(quote);
    if (side === 'buy' && atLimitUp) {
      alerts.push({
        id: 'warn-cn-limit-board-queue',
        severity: 'warn',
        title: '该股当前处于「涨停封板」，现实中很难买进',
        reason: '涨停板前通常排着巨量买单，散户通道几乎排不到前面；就算突然开板成交，也常常意味着主力资金在借机出货（“炸板回落”）。',
        suggestion: '模拟盘会将此单放入涨停排队队列而非立即成交。经验丰富的长线投资者极少去“打板”追涨停。',
      });
    } else if (side === 'sell' && atLimitDown) {
      alerts.push({
        id: 'warn-cn-limit-board-queue',
        severity: 'warn',
        title: '该股当前处于「跌停封板」，现实中可能卖不出去',
        reason: '跌停封死时买盘几乎为零，卖单只能在跌停价排队等待翘板，这也是为什么重仓踩雷暴跌股极其危险的原因。',
        suggestion: '模拟盘会将此单放入跌停排队队列，开板或次日有承接时才能成交。',
      });
    }
  }

  // 4. 高危标的：A 股 ST / *ST / 退市整理股
  if (side === 'buy' && isCnRiskWarningStock(market, name)) {
    alerts.push({
      id: 'warn-cn-st-stock',
      severity: 'warn',
      title: '高危标的：ST / *ST 或退市整理风险警示股',
      reason: '股票名称带 ST/*ST 意味着公司存在连续亏损、财务造假、资不抵债或重大违法退市风险。现实中买入还须额外签署风险警示协议，且单日限幅 ±5%，一旦连续一字跌停根本跑不掉。',
      suggestion: '经验丰富的长线投资者几乎绝不碰 ST 股，把本金留给财务健康、有持续现金流的优质公司或宽基 ETF。',
      conceptDraft: {
        id: 'cn-st-risk-stock',
        term: 'ST / *ST 风险警示股与退市风险',
        category: '风险控制',
        oneLiner: 'ST 代表经营/财务异常，*ST 代表存在退市风险，普通投资者应直接回避。',
        explanation: 'A股退市制度趋严后，买错 ST 股可能面临连续跌停无法卖出直至退市归零。新手千万不要被“跌了很多、股价只要一两块钱”吸引去抄底。',
      },
    });
  }

  // 4b. 高危标的：A 股面值退市红线（< ¥1.5）与小微盘壳股（总市值 < 20 亿）
  if (side === 'buy' && market === 'CN' && assetType === 'stock' && !isCnRiskWarningStock(market, name)) {
    const capYi = quote?.marketCapBillion ?? cachedQuote?.marketCapBillion;
    if (price < 1.5) {
      alerts.push({
        id: 'warn-cn-microcap-delisting',
        severity: 'warn',
        title: `警惕 A 股「面值退市」红线：当前股价仅 ¥${price.toFixed(2)}`,
        reason: 'A 股退市新规明确：股票连续 20 个交易日收盘价低于 1 元将触发强制面值退市且无退市整理期！股价跌破 1.5 元的公司往往基本面已严重恶化，绝非“捡便宜”。',
        suggestion: '新手切忌只看“单股几毛一块好便宜”，优先选择财务健康的主流龙头或宽基 ETF。',
        conceptDraft: {
          id: 'cn-face-value-delisting',
          term: 'A 股面值退市与微盘股风险',
          category: '风险控制',
          oneLiner: '连续 20 个交易日收盘低于 1 元将强制退市，低价微盘股极易血本无归。',
          explanation: '新退市制度下，面值退市（<1元）和市值退市成为常态。很多低价股看似跌了 90% 很便宜，实则还能再跌 90% 直至退市。',
        },
      });
    } else if (typeof capYi === 'number' && capYi > 0 && capYi < 20) {
      alerts.push({
        id: 'warn-cn-microcap-delisting',
        severity: 'warn',
        title: `小微盘风险提示：总市值仅约 ¥${capYi.toFixed(1)} 亿`,
        reason: '市值低于 20 亿元的小微盘股抗风险能力弱、机构研报覆盖少、极易遭遇流动性枯竭或财务/市值退市风险，波动远大于大中盘龙头。',
        suggestion: '新手长线配置建议聚焦百亿以上行业龙头或宽基指数 ETF，即使参与小盘也务必极轻仓。',
      });
    }
  }

  // 5. 高危标的：港股「仙股」（< 1 HKD）
  if (side === 'buy' && market === 'HK' && assetType === 'stock' && price < 1) {
    alerts.push({
      id: 'warn-hk-penny-stock',
      severity: 'warn',
      title: `警惕港股「仙股」：当前股价仅 HK$${price.toFixed(3)}`,
      reason: '在港股市场，股价低于 1 港元的低价股俗称「仙股」，历来是散户绞肉机——不少公司缺乏主业，常年通过「合股 + 大折价供股」不断摊薄小股东权益（俗称老千股），且流动性枯竭。',
      suggestion: '有经验的港股投资者通常直接过滤掉股价低于 1 港元、市值过小的个股。',
      conceptDraft: {
        id: 'hk-penny-stock',
        term: '港股「仙股」与老千股陷阱',
        category: '风险控制',
        oneLiner: '港股低于 1 港元的低价股风险极高，常伴随流动性枯竭与合股供股收割。',
        explanation: '港股没有退市价格红线，很多问题公司跌到几分钱后通过“10合1”把股价拉回几毛钱再继续下跌供股，表面看便宜，实则是无底洞。',
      },
    });
  }

  // 6. 高危标的：美股低价毛票（< $5）
  if (side === 'buy' && market === 'US' && assetType === 'stock' && price < 5) {
    alerts.push({
      id: 'warn-us-penny-stock',
      severity: 'warn',
      title: `警惕美股低价毛票（Penny Stock）：当前仅 $${price.toFixed(2)}`,
      reason: '美股机构投资者通常回避 5 美元以下的低价股，这类标的往往盈利不稳定、波动极大，且持续低于 1 美元还面临纳斯达克/纽交所退市或反向合股风险。',
      suggestion: '不要因为“单股价格便宜、能买很多股”就下单；判断贵不贵看的是总市值和估值，而不是每股单价。',
    });
  }

  // 7. 高危标的：杠杆 / 反向 ETF（波动率损耗）
  if (side === 'buy' && isLeveragedOrInverseEtf(ticker, name)) {
    alerts.push({
      id: 'warn-leveraged-inverse-etf',
      severity: 'warn',
      title: '高危工具：杠杆 / 反向 ETF 不适合长线持有或定投',
      reason: '2 倍/3 倍杠杆及反向 ETF（如 TQQQ、SQQQ、SOXL、南方两倍等）按「单日涨跌幅」重新加杠杆，在震荡市会产生严重的「波动率损耗」——即使指数横盘一年，三倍杠杆 ETF 也可能净亏 15%~30%。',
      suggestion: '长线/定投请使用 1 倍原型宽基 ETF（如 QQQ、SPY、510300.SS、2800.HK），杠杆工具仅适合极少数专业短线交易者。',
      conceptDraft: {
        id: 'leveraged-etf-decay',
        term: '杠杆 ETF 的波动率损耗（Volatility Decay）',
        category: '基金与ETF',
        oneLiner: '杠杆 ETF 每日重设杠杆，震荡行情下净值会持续磨损，不适合长线定投。',
        explanation: '举例：指数第一天跌 10%、第二天涨 11.1% 回到原点（100→90→100）；但 3 倍杠杆 ETF 第一天跌 30% 到 70，第二天涨 33.3% 只到 93.3，白白亏掉 6.7%。长期震荡下来损耗惊人。',
      },
    });
  }

  // 8. 流动性过低 / 买卖价差过大 / 大单冲击成本预警（盘中亦参考昨日缓存日成交额，消除盘中盲区）
  if (side === 'buy' && !isBackfill && !isFund && (quote || cachedQuote)) {
    const spreadPct =
      quote?.ask1 && quote?.bid1 && quote.bid1 > 0 && quote.ask1 > quote.bid1
        ? ((quote.ask1 - quote.bid1) / quote.price) * 100
        : 0;
    const refTurnoverNative = !session.isOpen
      ? quote?.turnoverNative ?? cachedQuote?.turnoverNative
      : cachedQuote?.turnoverNative ?? quote?.turnoverNative;
    const turnoverCNY =
      refTurnoverNative !== undefined ? refTurnoverNative * fxRateToCNY : undefined;
    const lowTurnover = turnoverCNY !== undefined && turnoverCNY < 5_000_000;
    const wideSpread = spreadPct >= 0.8;
    const highImpact = turnoverCNY !== undefined && turnoverCNY > 0 && grossCNY > turnoverCNY * 0.01;

    if (lowTurnover || wideSpread || highImpact) {
      alerts.push({
        id: 'warn-low-liquidity',
        severity: 'warn',
        title: wideSpread
          ? `盘口买卖价差偏宽（${spreadPct.toFixed(2)}%），流动性偏弱`
          : highImpact
            ? `大单冲击提醒：本单占日成交额约 ${((grossCNY / (turnoverCNY || 1)) * 100).toFixed(1)}%`
            : `日成交额偏低（约 ¥${((turnoverCNY ?? 0) / 10000).toFixed(0)} 万），注意流动性风险`,
        reason: highImpact
          ? '模拟盘可以按现价全额成交，但在真实市场中，单笔下单超过全天成交额 1% 会直接把股价买高/砸低（冲击成本）。'
          : assetType === 'etf'
            ? '成交额极低的迷你 ETF 不仅买卖价差大（一买一卖隐性亏掉 0.5%~1%），而且规模长期低于 5,000 万元还可能触发基金清盘。'
            : '冷门低成交个股很难按理想价格进出，大盘下跌时可能出现“想卖没人接盘”的流动性陷阱。',
        suggestion:
          assetType === 'etf'
            ? '选 ETF 尽量挑同指数中规模最大、日成交额过亿的头部龙头 ETF。'
            : '尽量选择日成交额充裕的主流标的，并严格使用限价单。',
        conceptDraft: {
          id: 'liquidity-and-spread',
          term: '流动性陷阱与买卖价差（Bid-Ask Spread）',
          category: '交易规则',
          oneLiner: '成交冷清的标的买卖一档价差大，进出成本高，迷你 ETF 还有清盘风险。',
          explanation: '流动性就像二手房好不好卖。热门蓝筹和头部 ETF 买卖价差只有 0.01%~0.05%，而冷门小盘股或迷你 ETF 价差可能超过 1%，还没开始涨就先亏了价差。',
        },
      });
    }
  }

  // 8b. 财报窗口期防「赌财报」跳空预警（港美股无涨跌停，盘后 ±15%~30% 极常见）
  if (side === 'buy' && !isBackfill && assetType === 'stock') {
    const nextEd = quote?.nextEarningsDate ?? cachedQuote?.nextEarningsDate;
    if (nextEd && nextEd >= tradeDate) {
      const gapDays = daysBetween(tradeDate, nextEd);
      if (gapDays <= 4) {
        alerts.push({
          id: 'warn-earnings-window',
          severity: 'warn',
          title: `临近财报日（预计 ${nextEd}，距今 ${gapDays} 天），警惕「赌财报」跳空`,
          reason:
            market === 'CN'
              ? '业绩披露前夕股价波动剧烈，即便利润增长但略低于机构一致预期，次日也可能大幅低开。'
              : '港美股没有涨跌停板！财报公布后盘前/盘后直接暴涨或暴跌 ±15%~30% 是家常便饭，而且跳空会直接穿透你的心理止损线。',
          suggestion: '有经验的长线投资者很少在财报前 1~3 天重仓赌方向：更稳妥的做法是等财报落地、先在「小白看财报」读完业绩质量后再决定是否分批建仓。',
          conceptDraft: {
            id: 'earnings-gap-risk',
            term: '财报盲盒与盘后跳空风险（Earnings Gap）',
            category: '风险控制',
            oneLiner: '财报公布后股价常因「预期差」瞬间大幅跳空，港美股无涨跌停更易遭遇剧烈波动。',
            explanation: '好财报不等于股价一定涨——股市买的是“超预期”。财报前重仓本质是在猜硬币，长线投资完全可以等财报公布、看清基本面后再从容出手。',
          },
        });
      }
    }
  }

  // 8c. 报复性下单 & 高频短线过度交易冷却教练
  if (!isBackfill && ledger.transactions.length > 0) {
    const recent7dTxs = ledger.transactions.filter(
      (t) => t.tradeDate <= tradeDate && daysBetween(t.tradeDate, tradeDate) <= 7,
    );
    const lossSoldToday =
      side === 'buy' &&
      ledger.transactions.some(
        (t) => t.side === 'sell' && t.tradeDate === tradeDate && (t.realizedPnlCNY ?? 0) < -50,
      );
    const sameDayRoundTrip = ledger.transactions.some(
      (t) => t.ticker === ticker && t.tradeDate === tradeDate && t.side !== side,
    );

    if (lossSoldToday) {
      alerts.push({
        id: 'warn-revenge-or-overtrading',
        severity: 'warn',
        title: '情绪冷却提醒：今日刚亏损卖出，警惕「报复性立刻换仓」',
        reason: '割肉亏损后，大脑最容易产生“赶紧买一只新票把亏的赚回来”的冲动（报复性交易 Revenge Trading）。情绪主导下的仓促下单往往连环踩坑。',
        suggestion: '刚处理完亏损持仓时，先让现金在账户里静置至少 1~2 天，冷静复盘后再做新决策。',
        conceptDraft: {
          id: 'revenge-trading-bias',
          term: '报复性交易与过度交易（Overtrading）',
          category: '投资心理',
          oneLiner: '亏损后急于立刻回本或高频来回倒腾，是散户收益远跑输大盘的头号元凶。',
          explanation: '研究表明交易频率越高的散户长期平均收益越低：不仅手续费、印花税和买卖价差不断磨损本金，而且情绪化高频决策的胜率远不如冷静的长线配置。',
        },
      });
    } else if (sameDayRoundTrip || recent7dTxs.length >= 5) {
      alerts.push({
        id: 'warn-revenge-or-overtrading',
        severity: 'warn',
        title: sameDayRoundTrip
          ? '今日已在同一标的做 T+0 来回交易，警惕养成短线手痒习惯'
          : `近期交易偏频繁（7 天内已成交 ${recent7dTxs.length} 笔）`,
        reason: '虽然港美股和 A 股跨境 ETF 支持 T+0 当天买卖，但高频做 T 极易把收益白白送给手续费、点差和短期噪音，与你的长线/定投正收益目标背道而驰。',
        suggestion: '模拟盘练的是“少出手、出好手”的长线纪律，不妨把看盘频率降下来，把精力放在研究公司和定投计划上。',
        conceptDraft: {
          id: 'revenge-trading-bias',
          term: '报复性交易与过度交易（Overtrading）',
          category: '投资心理',
          oneLiner: '亏损后急于立刻回本或高频来回倒腾，是散户收益远跑输大盘的头号元凶。',
          explanation: '研究表明交易频率越高的散户长期平均收益越低：不仅手续费、印花税和买卖价差不断磨损本金，而且情绪化高频决策的胜率远不如冷静的长线配置。',
        },
      });
    }
  }

  // 8d. 同指数重复配置 ETF / 联接基金提醒（如同时买 513100 + 159941 + 270042 + QQQ）
  if (side === 'buy' && assetType !== 'stock') {
    const idxMeta = getUnderlyingIndexKey(ticker, name, assetType);
    if (idxMeta) {
      const sameIndexHeld = summary.positions.filter((p) => {
        if (p.ticker === ticker) return false;
        const pIdx = getUnderlyingIndexKey(p.ticker, p.name, p.assetType);
        return pIdx?.key === idxMeta.key;
      });
      if (sameIndexHeld.length > 0) {
        alerts.push({
          id: 'warn-duplicate-index-etf',
          severity: 'warn',
          title: `同指数重复配置：你已持有跟踪【${idxMeta.label}】的其他标的`,
          reason: `账户里已有 ${sameIndexHeld.map((p) => `${p.name}(${p.ticker})`).join('、')}，与本次准备买入的标的跟踪完全相同的指数！买多只同指数基金并不会分散任何风险，反而增加管理精力和多笔手续费。`,
          suggestion: '同一条宽基指数通常选 1 只费率最低（如 0.15% 管理费）、规模最大或 0 溢价的场外联接基金集中定投即可（若是为避开场内高溢价切换为场外联接则合理）。',
        });
      }
    }
  }

  // 9. 估值体检（打破“只看每股价格便宜”的幻觉：亏损股 PE < 0 / 极高估值 PE >= 80）
  if (side === 'buy' && assetType === 'stock' && quote?.pe !== undefined) {
    if (quote.pe < 0) {
      alerts.push({
        id: 'warn-valuation-negative-pe',
        severity: 'warn',
        title: `当前为亏损公司（市盈率 PE ${quote.pe.toFixed(1)}）`,
        reason: '市盈率为负说明公司近期净利润为亏损状态。亏损公司缺乏业绩底线保护，股价完全依赖市场情绪和融资预期，波动极大。',
        suggestion: '新手长线练手建议优先从盈利稳定、现金流充沛的龙头公司或宽基 ETF 起步；若仍要买亏损成长股，请严格控制小仓位。',
        conceptDraft: {
          id: 'pe-valuation-trap',
          term: '市盈率（PE）与亏损股风险',
          category: '财报与估值',
          oneLiner: 'PE = 总市值 ÷ 净利润，代表按当前盈利回本需几年；PE 为负说明公司在亏钱。',
          explanation: '股票贵不贵绝不能看“每股几块钱”，而要看总市值和市盈率（PE）。PE 为负意味着企业尚未盈利，PE 超过 80~100 倍往往透支了未来多年的高速增长预期。',
        },
      });
    } else if (quote.pe >= 80) {
      alerts.push({
        id: 'warn-valuation-high-pe',
        severity: 'warn',
        title: `估值偏高：当前市盈率 PE 达 ${quote.pe.toFixed(1)} 倍`,
        reason: '超过 80 倍市盈率意味着市场对公司未来增速给足了极高预期。经验丰富的投资者对高估值标的非常警惕——一旦某季财报增速稍慢，就可能遭遇“戴维斯双杀”（业绩降 + 估值腰斩）。',
        suggestion: '确认你理解它的高增长逻辑（或是否处于周期盈利低谷导致的表观高 PE），并采取小仓位分批策略。',
        conceptDraft: {
          id: 'pe-valuation-trap',
          term: '市盈率（PE）与高估值杀估值风险',
          category: '财报与估值',
          oneLiner: '高 PE 代表市场预期极满，一旦增速不及预期容易发生戴维斯双杀。',
          explanation: '买股票好比买一家小店：年赚 10 万的店卖 100 万是 10 倍 PE，卖 1000 万就是 100 倍 PE。再好的公司，买得太贵也可能几年不赚钱。',
        },
      });
    }
  }

  // 10. 手续费磨损过高（含 1,500 元定投场内最低 5 元佣金 vs 场外联接基金科普）
  if (fees.effectiveFeeRatePct >= 0.35) {
    const minTip =
      market === 'CN'
        ? assetType === 'etf' && grossCNY < 5000
          ? 'A 股多数券商有最低 ¥5 佣金，每月只买 ¥1,500 场内 ETF 会白白多交数倍费率！现实中有两个经典解法：① 攒够 3~4 个月（¥5,000+）再买场内 ETF；② 直接在支付宝/天天基金买对应的「场外 ETF 联接基金」（10 元起投、无最低 5 元佣金）。'
          : 'A 股券商默认最低佣金 ¥5，单笔低于 ¥20,000 时实际佣金率会被拉高（¥1,000 单笔就是 0.5%！），建议攒够再买。'
        : market === 'HK'
          ? '港股综合费率高（印花税 0.1% + 平台费/结算费 + 换汇点差），单笔建议至少 HK$15,000~20,000，或定投免印花税的 ETF。'
          : '美股单笔最低收费约 $1.99（叠加换汇点差），单笔低于 $600（约 ¥4,000）时费率偏高，建议攒够 2~3 个月定投钱再一次性买。';
    alerts.push({
      id: 'warn-high-fee-drag',
      severity: 'warn',
      title: `交易费用与点差占成交额的 ${fees.effectiveFeeRatePct.toFixed(2)}%`,
      reason: `这笔交易成交额约 ¥${grossCNY.toFixed(0)}，仅单边综合成本就达 ¥${fees.totalFeeCNY.toFixed(2)}（一买一卖摩擦成本可能超过 ${(fees.effectiveFeeRatePct * 2).toFixed(2)}%）。有经验的投资者不会用过小的单笔金额硬扛最低佣金或平台费。`,
      suggestion: minTip,
      conceptDraft: {
        id: 'min-commission-drag',
        term: '最低佣金门槛与「场内ETF vs 场外联接基金」',
        category: '基金与ETF',
        oneLiner: '小额定投买场内 ETF 容易被最低 5 元佣金吃掉收益，可攒钱买或改买场外联接基金。',
        explanation: 'A股万2.5佣金看似极低，但有最低 5 元门槛：买 1,500 元收 5 元实际费率是 0.33%（高出 13 倍）。小额月定投（如 1,500 元/月）在实盘中常选择无最低 5 元限制的场外指数联接基金，或隔月凑够 5,000~10,000 元再买场内 ETF。',
      },
    });
  }

  // 11. 暴跌个股「盲目向下摊平」预警（刻意区分宽基 ETF 与个股！）
  if (
    side === 'buy' &&
    assetType === 'stock' &&
    existingPosition &&
    existingPosition.unrealizedPnlPct <= -15
  ) {
    alerts.push({
      id: 'warn-averaging-down-stock',
      severity: 'warn',
      title: `该个股已浮亏 ${existingPosition.unrealizedPnlPct.toFixed(1)}%，警惕「向下摊平接飞刀」`,
      reason: '新手最容易犯的大错之一，就是单只股票套牢后不断补仓想“拉低成本快点回本”，结果把小亏补成重仓大亏。记住：宽基指数 ETF 下跌分批买是定投（大盘不会倒闭），但单只个股基本面恶化后可能腰斩再腰斩！',
      suggestion: '补仓前先核对最新财报和竞争格局：如果是公司业绩/护城河出了硬伤，绝不要盲目摊平。',
      conceptDraft: {
        id: 'averaging-down-trap',
        term: '向下摊平（Averaging Down）的陷阱',
        category: '风险控制',
        oneLiner: '定投宽基 ETF 越跌越买没问题，但盲目摊平暴跌个股可能把试错仓拖成重仓深套。',
        explanation: '彼得·林奇曾提醒：不要仅仅因为一只股票跌了就去补仓。只有在确认公司长期盈利能力毫发无损、纯粹是市场情绪错杀时，才考虑在预设仓位上限内分批加仓。',
      },
    });
  }

  // 12. 新个股首次买入直接重仓（未先建观察仓）
  if (side === 'buy' && assetType === 'stock' && !existingPosition && summary.totalAssetsCNY > 0) {
    const firstBuyWeight = (grossCNY / summary.totalAssetsCNY) * 100;
    if (firstBuyWeight >= 20 && firstBuyWeight <= 35) {
      alerts.push({
        id: 'warn-first-buy-heavy',
        severity: 'warn',
        title: `新个股首笔建仓即占总资产 ${firstBuyWeight.toFixed(1)}%`,
        reason: '有经验的投资者面对从未持有过的新个股，很少第一天就一把压上 20% 以上资金，因为很多公司风险只有真金白银买入、跟踪 1~2 份财报后才会真正体会到。',
        suggestion: '更稳妥的做法是先买 5%–10% 作为「观察底仓」，验证逻辑后再分 2~3 批逐步加仓。',
      });
    }
  }

  // 13. 单只标的仓位过重（梭哈风险）
  if (side === 'buy' && summary.totalAssetsCNY > 0) {
    const afterPosValue = (existingPosition?.marketValueCNY ?? 0) + grossCNY;
    const afterWeight = (afterPosValue / summary.totalAssetsCNY) * 100;
    const threshold = assetType === 'etf' || assetType === 'fund' ? 55 : 35;
    if (afterWeight > threshold) {
      alerts.push({
        id: 'warn-over-concentration',
        severity: 'warn',
        title: `买入后该标的占比将达 ${afterWeight.toFixed(1)}%`,
        reason:
          assetType === 'etf' || assetType === 'fund'
            ? '即使是宽基指数 ETF / 基金，单一市场/单一指数超过总资产一半也会让你完全暴露在单一宏观周期风险下。'
            : '再优秀的行业龙头也可能遇到黑天鹅（如反垄断、技术颠覆、财报暴雷导致腰斩）。普通投资者通常把单只个股仓位上限控制在 15%–25% 以内。',
        suggestion: '考虑分批建仓，或把部分资金分散到宽基 ETF 与不同行业的龙头。',
        conceptDraft: {
          id: 'position-sizing',
          term: '仓位管理与单一标的集中度',
          category: '风险控制',
          oneLiner: '控制单只股票占总资产的比例，防止一只股票暴雷毁掉整年收益。',
          explanation: '投资界常说「不要把鸡蛋放进同一个篮子」。哪怕你 90% 确定某公司很好，给个股设置 20%~30% 的仓位上限也能保证你永远留在牌桌上。',
        },
      });
    }
  }

  // 14. 隐性相关性「假分散」预警（穿透跨境 ETF 的真实地区暴露 + 观察池同赛道暴露）
  if (side === 'buy' && summary.totalAssetsCNY > 0) {
    const targetExp = getUnderlyingExposure(ticker, market, name, assetType);
    const sameRegionPositions = summary.positions.filter(
      (p) => p.underlyingRegion === targetExp.region && p.ticker !== ticker,
    );
    const regionValueAfter = (summary.exposureAllocation[targetExp.region] ?? 0) + grossCNY;
    const regionWeightAfter = (regionValueAfter / summary.totalAssetsCNY) * 100;

    if (sameRegionPositions.length >= 1 && regionWeightAfter >= 65) {
      const namesPreview = sameRegionPositions
        .slice(0, 3)
        .map((p) => p.name)
        .join('、');
      alerts.push({
        id: 'warn-correlated-exposure',
        severity: 'warn',
        title: `警惕「假分散」：底层【${REGION_LABELS[targetExp.region]}】暴露将达 ${regionWeightAfter.toFixed(1)}%`,
        reason: targetExp.isCrossBorder
          ? `虽然你用人民币在 A 股买这只跨境 ETF，但它的底层资产和汇率风险其实是【${targetExp.theme}】。叠加你已持有的 ${namesPreview}，超过三分之二资产其实压在了同一个市场周期上。`
          : `叠加你已持有的 ${namesPreview}，组合里超过 ${regionWeightAfter.toFixed(0)}% 的底层资产都暴露在【${REGION_LABELS[targetExp.region]}】市场，一旦该市场系统性回调，几只标的会齐跌。`,
        suggestion: '真正的分散是跨地区、跨行业、跨资产（如 A股红利 + 美股宽基 + 现金），而不是买 5 只涨跌高度同步的股票/ETF。',
        conceptDraft: {
          id: 'correlation-fake-diversification',
          term: '资产相关性与「假分散」',
          category: '风险控制',
          oneLiner: '同时买多只同一市场或同一赛道的股票/ETF，涨跌高度同步，并未真正分散风险。',
          explanation: '例如同时买英伟达、微软、QQQ 和 A 股纳指 ETF，表面看横跨了 A 股和美股且买了 4 只，实则底层高度绑死在美股科技与美元汇率上。',
        },
      });
    } else if (watchlist) {
      // 同赛道行业集中度检测（基于观察池 sector）
      const compMeta = watchlist.companies.find((c) => c.ticker === ticker);
      if (compMeta) {
        const isTechCluster = /(AI|芯片|晶圆|软件|云|广告|社交|消费电子|PC|服务器)/i.test(compMeta.sector);
        if (isTechCluster) {
          const techPeers = summary.positions.filter((p) => {
            if (p.ticker === ticker) return false;
            const m = watchlist.companies.find((c) => c.ticker === p.ticker);
            return (
              (m && /(AI|芯片|晶圆|软件|云|广告|社交|消费电子|PC|服务器)/i.test(m.sector)) ||
              ['QQQ', '513100.SS', '513180.SS'].includes(p.ticker)
            );
          });
          if (techPeers.length >= 1) {
            const techValAfter =
              techPeers.reduce((s, p) => s + p.marketValueCNY, 0) +
              (existingPosition?.marketValueCNY ?? 0) +
              grossCNY;
            const techWeight = (techValAfter / summary.totalAssetsCNY) * 100;
            if (techWeight >= 50) {
              alerts.push({
                id: 'warn-correlated-exposure',
                severity: 'warn',
                title: `科技/互联网赛道合计占比将达 ${techWeight.toFixed(1)}%`,
                reason: `你已持有 ${techPeers.map((p) => p.name).slice(0, 3).join('、')}，这些科技与互联网标的受美联储利率和 AI 资本开支周期高度联动，回撤时往往共振。`,
                suggestion: '可适度搭配消费、红利低波、能源、医药等低相关行业或保留现金缓冲。',
              });
            }
          }
        }
      }
    }
  }

  // 15. 满仓不留现金余粮
  if (side === 'buy' && summary.totalAssetsCNY > 0) {
    const remainingCash = summary.availableCashCNY - grossCNY - fees.totalFeeCNY;
    const cashRatioAfter = (remainingCash / summary.totalAssetsCNY) * 100;
    if (remainingCash >= 0 && cashRatioAfter < 5) {
      alerts.push({
        id: 'warn-all-in-no-cash',
        severity: 'warn',
        title: `买入后可用现金占比仅剩 ${cashRatioAfter.toFixed(1)}%`,
        reason: '一次性把现金打光后，如果接下来市场大跌 20% 出现黄金坑，你手里没有“子弹”可以低位补仓，心态极易崩溃。',
        suggestion: '长线/定投新手建议始终保留至少 10%–20% 的现金缓冲，分批建仓。',
      });
    }
  }

  // 16. 过度分散（买成股票超市）
  if (side === 'buy' && !existingPosition && summary.positions.length >= 12) {
    alerts.push({
      id: 'warn-over-diversified',
      severity: 'warn',
      title: `买入后将持有 ${summary.positions.length + 1} 只标的`,
      reason: '普通业余投资者精力有限，同时跟踪超过 10~12 只个股很容易顾此失彼，根本没时间读每家公司的财报，最后变成“盲买”。',
      suggestion: '如果想广泛分散，直接买 1~2 只宽基 ETF（如沪深300 / 标普500）比自己买 15 只个股省心且费率更低。',
    });
  }

  // 17. 追高 / 52周高点重仓（仅在非历史补录模式下触发！）
  if (side === 'buy' && !isBackfill && quote) {
    const isBigJumpToday = quote.changePct >= 5;
    const near52wHigh = quote.high52w && quote.high52w > 0 && price >= quote.high52w * 0.97;
    if (isBigJumpToday && grossCNY >= summary.totalAssetsCNY * 0.08) {
      alerts.push({
        id: 'warn-chasing-rally',
        severity: 'warn',
        title: `当日已涨 ${quote.changePct.toFixed(2)}%，注意追高风险`,
        reason: '看到大涨就忍不住一次性大额冲进去，是新手最常见的情绪陷阱（错失恐惧症 FOMO），往往买在短期情绪高点，随后回调就拿不住。',
        suggestion: '如果确实看好长期价值，可先把本次计划金额拆成 2~3 份，分周或分月定投进场。',
      });
    } else if (near52wHigh && grossCNY >= summary.totalAssetsCNY * 0.15) {
      alerts.push({
        id: 'warn-52w-high-lump-sum',
        severity: 'warn',
        title: '当前价格接近 52 周高点',
        reason: `当前价位已达到近一年最高价（${quote.high52w?.toFixed(2)}）的 97% 以上，单笔投入超过总资产 15% 时短期回撤心理压力会很大。`,
        suggestion: '创新高不代表不能买（强龙头常创新高），但更稳妥的做法是拆成小批次定投，而非一把梭。',
      });
    }
  }

  // 18. 卖出：持股未满 30 天（优先使用 FIFO 精确卖出批次持股天数）
  const effectiveSellDays = fifoSellHoldingDays ?? existingPosition?.holdingDaysAvg ?? 0;
  if (side === 'sell' && existingPosition && effectiveSellDays < 30) {
    alerts.push({
      id: 'warn-short-holding-sell',
      severity: 'warn',
      title: `卖出批次仅持有约 ${Math.round(effectiveSellDays)} 天，确认卖出理由`,
      reason:
        market === 'CN'
          ? '你的训练目标是长线/定投正收益。频繁短线进出不仅反复交印花税与佣金，而且 A 股按 FIFO 核算持股 ≤ 1 个月若遇分红要扣最高档 20% 红利税（超 1 年才免税）。'
          : '你的训练目标是长线/定投正收益。短期股价 80% 是情绪噪音，一般长线投资者除非公司基本面发生重大恶化，否则不会在买入不到 1 个月就卖出。',
      suggestion: '请对照上方你当初写下的买入理由：当初的逻辑被证伪了吗？如果只是看短期涨跌焦虑，建议按住手再观察。',
      conceptDraft: {
        id: 'cn-dividend-tax-tiers',
        term: 'A股差异化股息红利税',
        category: '税务与合规',
        oneLiner: '鼓励长线持有（按 FIFO 先进先出核算）：持股≤1月收20%，1月~1年收10%，超1年免税。',
        explanation: 'A股公司在分红派息当天并不扣税，而是在你「卖出股票」时由结算公司按先进先出（FIFO）核算持股期限倒查补扣。因此短线追高分红股往往得不偿失。',
      },
    });
  }

  // 19. 卖出：大幅浮亏恐慌割肉
  if (
    side === 'sell' &&
    existingPosition &&
    existingPosition.unrealizedPnlPct <= -15 &&
    effectiveSellDays < 120
  ) {
    alerts.push({
      id: 'warn-panic-sell',
      severity: 'warn',
      title: `当前浮亏 ${existingPosition.unrealizedPnlPct.toFixed(1)}%，警惕恐慌割肉`,
      reason: '在持有不到 4 个月、浮亏超过 15% 时卖出，很多新手事后回看都发现自己倒在了情绪最低点（卖在黎明前）。',
      suggestion: '请确认你是基于「公司基本面/竞争格局不可逆恶化」而理性止损，而不是单纯因为跌得难受才割肉。',
    });
  }

  // 20. 卖出：处置效应（卖掉小赚的赢家、留着大亏的输家） & 回本即卖锚定效应
  if (side === 'sell' && existingPosition) {
    const hasDeepLoserElsewhere = summary.positions.some(
      (p) => p.ticker !== ticker && p.unrealizedPnlPct <= -15,
    );
    if (
      existingPosition.unrealizedPnlPct >= 3 &&
      existingPosition.unrealizedPnlPct <= 15 &&
      effectiveSellDays < 180 &&
      hasDeepLoserElsewhere
    ) {
      alerts.push({
        id: 'warn-disposition-effect',
        severity: 'warn',
        title: '警惕「处置效应」：急着卖掉刚赚钱的票，却死扛深套持仓',
        reason: `你当前卖出的标的仅盈利 +${existingPosition.unrealizedPnlPct.toFixed(1)}%，但账户里还有浮亏超 15% 的持仓未处理。散户最常见的心理误区是“落袋为安卖赢家，鸵鸟心态扛输家”，长期必然变成「赚小钱、亏大钱」。`,
        suggestion: '彼得·林奇把这叫做“拔掉鲜花、浇灌杂草”。请确认卖出这只盈利标的确实是因为它贵了或基本面变差，而不是想“先锁一点小利润找安慰”。',
        conceptDraft: {
          id: 'disposition-effect',
          term: '处置效应（Disposition Effect）',
          category: '投资心理',
          oneLiner: '投资者倾向于过早卖出盈利股票、过久死扛亏损股票的心理偏差。',
          explanation: '盈利时怕回撤想尽快落袋为安，亏损时不愿承认看错而死扛等回本。克服方法是用“如果今天空仓，我还会按现价买它吗”来重新审视每只持仓。',
        },
      });
    } else if (
      effectiveSellDays >= 60 &&
      existingPosition.unrealizedPnlPct >= -2 &&
      existingPosition.unrealizedPnlPct <= 3 &&
      shares >= existingPosition.shares * 0.5
    ) {
      alerts.push({
        id: 'warn-breakeven-anchor',
        severity: 'warn',
        title: '警惕「回本就卖」的成本锚定心理',
        reason: `这笔持仓拿了约 ${Math.round(effectiveSellDays)} 天，目前盈亏刚好在成本线附近（${existingPosition.unrealizedPnlPct.toFixed(1)}%）。市场根本不知道也不在乎你的买入成本价是多少，很多人熬过漫长底部后刚回本就卖，错失后面整段主升浪。`,
        suggestion: '忘掉你的成本价，只问一个问题：站在今天的估值和公司前景看，它还值不值得继续持有？',
        conceptDraft: {
          id: 'cost-anchoring-bias',
          term: '成本锚定效应（回本就卖）',
          category: '投资心理',
          oneLiner: '把买入成本价当作决策锚点，套牢时死扛、一回到成本价就急着清仓。',
          explanation: '买入成本是沉没历史，和股票未来涨跌毫无关系。理性的卖出标准永远是“当前估值过高”或“基本面逻辑证伪”，而不是“我终于回本了”。',
        },
      });
    }
  }

  // 21. 美股资金交收与现金账户 GFV 违规科普
  if (side === 'buy' && !isBackfill && market === 'US' && summary.unsettledCashCNY > 0) {
    const spendingIntoUnsettled = grossCNY + fees.totalFeeCNY > summary.withdrawableCashCNY + 0.01;
    if (spendingIntoUnsettled) {
      alerts.push({
        id: 'warn-us-gfv-settlement',
        severity: 'warn',
        title: '资金交收科普：正在动用「未交收卖股资金」买美股（注意 GFV）',
        reason: `账户内有 ¥${summary.unsettledCashCNY.toFixed(2)} 来自近期卖出的在途资金（美股实行 T+1 交收）。真实美股现金账户允许你用未交收资金买入新股，但绝不能在原卖单交收完成前就把刚买的新股卖掉，否则触发违规（Good Faith Violation）。`,
        suggestion: '一年内触发 3 次 GFV 会导致美股现金账户被限制 90 天只能用已交收资金买入。长线持股完全不用担心，但千万别拿现金账户高频倒腾。',
        conceptDraft: {
          id: 'us-gfv-settlement',
          term: '美股 T+1 交收与 GFV（现金账户违规）',
          category: '交易规则',
          oneLiner: '美股卖出资金需 T+1 交收，现金账户用未交收资金买了新股后不可在交收前再卖。',
          explanation: '虽然美股支持 T+0，但对现金账户（Cash Account）而言，用尚未交收的卖股回款买入 B 股票后，必须等原卖单 T+1 交收完成才能卖 B 股票，否则构成 Good Faith Violation（GFV）。',
        },
      });
    }
  }

  // 22. 跨市场与现实准入门槛科普（含北交所 ±30%！）
  if (side === 'buy') {
    if (market === 'CN') {
      const board = getCnBoardType(ticker);
      if (board === 'star' || board === 'chinext' || board === 'bse') {
        const meta =
          board === 'star'
            ? { label: '科创板（50万+2年）', limit: '±20%', req: '前 20 个交易日日均资产 ≥ 50 万 + 2 年交易经验' }
            : board === 'bse'
              ? { label: '北交所（50万+2年）', limit: '±30%', req: '前 20 个交易日日均资产 ≥ 50 万 + 2 年交易经验' }
              : { label: '创业板（10万+2年）', limit: '±20%', req: '前 20 个交易日日均资产 ≥ 10 万 + 2 年交易经验' };
        alerts.push({
          id: 'warn-cn-board-threshold',
          severity: 'warn',
          title: `现实门槛提示：${meta.label}，单日涨跌幅 ${meta.limit}`,
          reason: `在真实 A 股中，开通该板块需要 ${meta.req}，且单日涨跌幅放宽至 ${meta.limit}，波动远比主板（±10%）剧烈。`,
          suggestion: '模拟盘允许你提前练习，但要清楚这类高波动板块仓位不宜过重。',
        });
      }
    } else if (market === 'HK' && hkChannel === 'connect') {
      const hasHkConnectBefore = ctx.ledger.transactions.some(
        (t) => t.market === 'HK' && t.hkChannel === 'connect',
      );
      if (!hasHkConnectBefore) {
        alerts.push({
          id: 'warn-hk-connect-threshold',
          severity: 'warn',
          title: '了解港股通的资产门槛、标的名单与休市规则',
          reason: '港股通对内地居民最大的好处是「合法合规 + 2027 年底前免资本利得税」，但现实中有 3 个限制：① 开通需前 20 日日均资产 ≥ 50 万元；② 只能买港股通名单内标的；③ 只要内地或香港任一方休市，港股通就暂停交易，且买入按参考汇率多冻结约 3% 晚上清算多退少补。',
          suggestion: '模拟盘允许无门槛体验；现实资金未满 50 万时，普通人常通过 A 股场内港股 ETF（如 513180）间接配置。',
        });
      }
    } else if (market === 'US' || (market === 'HK' && hkChannel === 'overseas')) {
      const hasOverseasBefore = ctx.ledger.transactions.some(
        (t) => t.market === 'US' || (t.market === 'HK' && t.hkChannel === 'overseas'),
      );
      if (!hasOverseasBefore) {
        alerts.push({
          id: 'warn-overseas-compliance',
          severity: 'warn',
          title: '留意跨境账户隔离、换汇点差、税费与购汇规定',
          reason: '现实中 A 股与境外券商账户完全隔离（卖 A 股的钱无法直接买美股），换汇存在点差与电汇成本，汇率波动也会直接影响人民币收益；个人年度便利化购汇额度不可用于境外证券投资。',
          suggestion: '模拟盘已纳入单边换汇点差和 20% 境外资本利得税年度台账，帮你建立真实的跨市场收益预期。',
          conceptDraft: {
            id: 'overseas-cgt-china',
            term: '中国居民境外股票 20% 资本利得税',
            category: '税务与合规',
            oneLiner: '通过境外券商炒美股/港股的净盈利，中国税务居民依法需按 20% 申报个税。',
            explanation: '模拟盘按自然年度合并美股与境外直投港股盈亏，以年内净盈利的 20% 估算个税，并在次年生成待汇算清缴账单。实际申报时需按个人情况核实。',
          },
        });
      }
    }
  }

  // 23. A 股场内跨境 QDII ETF 实时溢价率（IOPV）精准预警！
  if (side === 'buy' && market === 'CN' && assetType === 'etf') {
    const prem = quote?.premiumRatePct;
    const isQdii = quote?.isQdii ?? isQdiiSecurity(ticker, name, 'etf');
    if (typeof prem === 'number' && prem >= 5) {
      alerts.push({
        id: 'warn-qdii-etf-premium',
        severity: 'warn',
        title: `严重高溢价警告：场内溢价高达 +${prem.toFixed(2)}%（买贵了！）`,
        reason: `当前场内现价 ¥${price.toFixed(3)}，但基金实际参考净值（IOPV）仅约 ¥${(quote?.iopv ?? price / (1 + prem / 100)).toFixed(4)}——相当于你花 ¥${(100 + prem).toFixed(0)} 去买只值 ¥100 的海外资产！外管局额度一放开或情绪退潮，哪怕美股上涨你也照样巨亏。`,
        suggestion: '有经验的投资者绝不会在 +5% 以上高溢价硬追场内 QDII ETF！建议换买「场外 QDII 联接基金」（如 050025 博时标普500 / 270042 广发纳指100，按 1.0 倍净值 0 溢价申购），或换低溢价同指数 ETF。',
        conceptDraft: {
          id: 'qdii-etf-premium',
          term: 'QDII ETF 溢价率（IOPV）',
          category: '基金与ETF',
          oneLiner: '场内成交价高于基金实际参考净值（IOPV）的百分比，高溢价买入极易白白挨套。',
          explanation: 'A股场内跨境 ETF（如纳指/标普 ETF）受外汇额度限制，抢购火热时二级市场价格可能比实际资产净值贵出 10%~20%。一旦溢价回落，哪怕底层指数没跌，你也会直接亏掉溢价部分。',
        },
      });
    } else if (typeof prem === 'number' && prem >= 2) {
      alerts.push({
        id: 'warn-qdii-etf-premium',
        severity: 'warn',
        title: `场内溢价率偏高：当前溢价 +${prem.toFixed(2)}%`,
        reason: `当前现价高于基金参考净值（IOPV ¥${(quote?.iopv ?? price / (1 + prem / 100)).toFixed(4)}）约 ${prem.toFixed(2)}%，等于还没开始投资就先多付了 ${prem.toFixed(2)}% 的溢价成本。`,
        suggestion: '尽量挑选溢价率在 1%~2% 以内的同指数 ETF，或改用「场外 QDII 联接基金」按净值 0 溢价定投。',
        conceptDraft: {
          id: 'qdii-etf-premium',
          term: 'QDII ETF 溢价率（IOPV）',
          category: '基金与ETF',
          oneLiner: '场内成交价高于基金实际参考净值（IOPV）的百分比，高溢价买入极易白白挨套。',
          explanation: 'A股场内跨境 ETF 受外汇额度限制，溢价超过 2%~3% 时性价比明显下降，可优先对比对应场外联接基金。',
        },
      });
    } else if (isQdii) {
      const hasT0Before = ctx.ledger.transactions.some((t) => t.ticker === ticker);
      if (!hasT0Before) {
        alerts.push({
          id: 'warn-qdii-etf-premium',
          severity: 'warn',
          title: `跨境 QDII ETF 小提示：当前折溢价 ${typeof prem === 'number' ? `${prem >= 0 ? '+' : ''}${prem.toFixed(2)}%` : '正常'}`,
          reason: '用人民币在 A 股买纳指/标普/恒生科技 ETF 免印花税、免境外利得税且支持 T+0；但外汇额度紧张时场内可能出现高溢价，买前养成看 IOPV 溢价率的习惯非常重要。',
          suggestion: '当前溢价处于合理区间；今后若看到某跨境 ETF 溢价超 3%~5%，记得改买场外联接基金或等待回落。',
          conceptDraft: {
            id: 'qdii-etf-premium',
            term: 'QDII ETF 溢价率（IOPV）',
            category: '基金与ETF',
            oneLiner: '场内成交价高于基金实际参考净值（IOPV）的百分比，买在高溢价极易亏钱。',
            explanation: 'A股场内跨境 ETF 受外汇额度限制，抢购火热时二级市场价格可能大幅高于实际资产净值。一旦溢价回落，哪怕美股没跌，你也会亏钱。',
          },
        });
      }
    }
  }

  // 23b. 场外公募基金 / 场外 QDII 专属防坑教练
  if (isFund) {
    const shareClass = quote?.fundShareClass ?? detectFundShareClass(name);
    const isQdiiFund = quote?.isQdii ?? isQdiiSecurity(ticker, name, 'fund');

    // ① 赎回不满 7 天 1.50% 惩罚性赎回费（老手绝不踩的硬坑！）
    const minHoldDays = fifoSellMinHoldingDays ?? fifoSellHoldingDays ?? existingPosition?.holdingDaysAvg ?? 999;
    if (side === 'sell' && minHoldDays < 7) {
      alerts.push({
        id: 'warn-fund-7day-penalty',
        severity: 'warn',
        title: `将触发 1.50%「不满 7 天惩罚性赎回费」（最短仅持有 ${Math.round(minHoldDays)} 天）`,
        reason: '中国证监会硬性规定：持有开放式公募基金不满 7 个自然日赎回，必须收取不低于 1.50% 的惩罚性赎回费（买 ¥10,000 直接白白割掉 ¥150！）。有经验的投资者哪怕买完就后悔，也会忍到满第 7 天再赎回。',
        suggestion: `再耐心等 ${Math.max(1, 7 - Math.floor(minHoldDays))} 天满 7 个自然日后再赎回，立刻省下 1.50% 巨额冤枉钱！`,
        conceptDraft: {
          id: 'fund-7day-penalty-fee',
          term: '公募基金「7 天 1.5% 惩罚性赎回费」',
          category: '基金与ETF',
          oneLiner: '持有场外基金不满 7 个自然日赎回，将被强制扣除 1.5% 高额赎回费。',
          explanation: '这是监管为遏制基金短线炒作设立的硬规则（按自然日从份额确认日起算，FIFO 先进先出）。除了货币基金和少数短债外，股票/指数/QDII 基金几乎全部适用。',
        },
      });
    }

    // ② C 类 vs A 类长线费率提醒
    if (side === 'buy' && shareClass === 'C') {
      alerts.push({
        id: 'warn-fund-a-vs-c-class',
        severity: 'warn',
        title: '长线定投提示：你选的是「C 类」份额（持有超 2 年通常 A 类更省钱）',
        reason: 'C 类基金虽然 0 申购费、满 7 天 0 赎回费，但每年会从基金净值里悄悄扣掉 0.2%~0.4% 的销售服务费（拿 3 年就是 0.9%~1.2%！）；而 A 类只收一次约 0.12% 的一折申购费，后续不收销售服务费。',
        suggestion: '如果打算拿 1~2 年以内灵活波段，选 C 类很划算；如果是 3 年以上长期定投，建议优先选同款 A 类份额（如 270042 / 050025）。',
        conceptDraft: {
          id: 'fund-a-vs-c-class',
          term: '场外基金 A 类 vs C 类份额怎么选',
          category: '基金与ETF',
          oneLiner: '短拿（<1~2年）选 C 类免申购费；长拿（>2年）选 A 类免年度销售服务费。',
          explanation: '同一只基金的 A 类和 C 类投资完全相同的股票池，唯一区别在收费方式：A 类买时一次性交 ~0.12% 申购费，C 类不交申购费但每年暗扣 0.2%~0.4% 销售服务费。',
        },
      });
    }

    // ③ 场外 QDII 未知价“今晚 vs 昨晚”时间差必坑提醒（每次申购 QDII 均醒目提示）
    if (side === 'buy' && !isBackfill && isQdiiFund) {
      alerts.push({
        id: 'warn-fund-qdii-nav-timing',
        severity: 'warn',
        title: '场外 QDII 时间差避坑：今天 15:00 前买的是「今晚」净值，不是昨晚已涨完的行情',
        reason: '新手买纳指/标普场外 QDII 最常踩的坑：看到昨晚美股大涨 2%，今天下午 14:50 赶紧冲进去想吃这波涨幅——其实昨晚涨幅早已算进昨日净值里，你今天 15:00 前申购成交的是「今晚美股收盘」的未知净值（T+2 才公布确认），15:00 后则是明晚！',
        suggestion: '不要看着昨晚美股涨跌追买或恐慌赎回场外 QDII；把它当成 0 溢价、无 5 元门槛的长期定投工具最香。',
        conceptDraft: {
          id: 'otc-qdii-nav-timing',
          term: '场外 QDII 基金「未知价与今晚净值」规则',
          category: '基金与ETF',
          oneLiner: 'A 股交易日 15:00 前申购美股 QDII，按当晚美股收盘净值成交，而非前一晚行情。',
          explanation: '公募基金实行未知价法，以收盘后计算的净值为准。由于中美时差，北京时间今天 15:00 前提交的申购对应今天晚间开盘的美股收盘净值，通常在 T+2 日才能看到确认份额。',
        },
      });
    }

    // ④ 场外 QDII 未知价、T+2 确认、赎回慢与每日限购科普
    if (side === 'buy' && isQdiiFund) {
      const hasQdiiFundBefore = ctx.ledger.transactions.some(
        (t) => t.assetType === 'fund' && isQdiiSecurity(t.ticker, t.name, 'fund'),
      );
      if (!hasQdiiFundBefore) {
        alerts.push({
          id: 'warn-fund-qdii-quota-lag',
          severity: 'warn',
          title: '场外 QDII 基金实盘必知：0 溢价但确认/到账慢，且常有限购',
          reason: '场外 QDII 联接基金最大的优势是「按 1.0 倍真实净值 0 溢价申购、10 元起投、无最低 5 元佣金、免国内利得税」；但现实中有 3 个特点：① 15:00 前提交按当晚海外收盘净值成交（T+2 确认份额）；② 赎回资金需 T+4~T+7 个交易日才到账（在途期间既不可取也不能立刻买股）；③ 热门纳指/标普 QDII 经常每日限购 10~1,000 元。',
          suggestion: '非常适合用来放 3 年以上闲钱做“细水长流”定投，千万不要放短期可能急用的生活费。',
          conceptDraft: {
            id: 'otc-qdii-fund-rules',
            term: '场外 QDII 基金（联接基金）申赎规则',
            category: '基金与ETF',
            oneLiner: '0 溢价、10 元起投、免 20% 利得税，但未知价成交、T+2 确认、赎回慢且常有限购。',
            explanation: '相比场内 QDII ETF（可能存在 10%+ 高溢价），场外 QDII 按基金实际净值申购，不会买贵；且无最低 5 元佣金门槛，是普通人用人民币合规定投美股/港股指数的核心工具。',
          },
        });
      }
    }
  }

  // 24. 交易理由 & 个股退出/证伪条件提醒
  if (!thesis.trim()) {
    alerts.push({
      id: 'warn-missing-thesis',
      severity: 'warn',
      title: '尚未记录交易理由',
      reason: '如果不记录今天为什么买/卖，半年后股价波动 20% 时，你会完全忘记当初的判断依据，极易被情绪牵着鼻子走。',
      suggestion: '哪怕只写一句“定投大盘”或“看好 AI 算力需求，计划持有 3 年以上”，一年后回看价值连城。',
    });
  } else if (side === 'buy' && assetType === 'stock' && !(exitCondition ?? '').trim()) {
    alerts.push({
      id: 'warn-missing-exit-condition',
      severity: 'warn',
      title: '买个股前建议先写好「证伪 / 退出条件」',
      reason: '有经验的投资者在买入个股前就已经想好“什么情况下承认看错卖出”（例如：核心业务增速连续两季下滑、毛利率跌破阈值、估值透支等），而不是跌了之后临时靠情绪决定。',
      suggestion: '在「证伪/退出条件」栏写一句话，将来你准备卖出时系统会把这句话和买入理由一起亮给你看。',
    });
  }

  return alerts;
}
