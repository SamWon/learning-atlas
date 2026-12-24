import type {
  AssetType,
  CoachAlert,
  ComputedPosition,
  FeeBreakdown,
  HkChannel,
  MarketCode,
  PortfolioLedger,
  PortfolioSummary,
  QuoteSnapshot,
} from '../types/portfolio';
import { getCnBoardType, isCnT0Etf } from './marketApi';

export type OrderCheckContext = {
  side: 'buy' | 'sell';
  ticker: string;
  name: string;
  market: MarketCode;
  assetType: AssetType;
  hkChannel?: HkChannel;
  lotSize: number;
  shares: number;
  price: number;
  fxRateToCNY: number;
  tradeDate: string;
  thesis: string;
  quote?: QuoteSnapshot | null;
  fees: FeeBreakdown;
  summary: PortfolioSummary;
  ledger: PortfolioLedger;
  existingPosition?: ComputedPosition | null;
};

/**
 * 两级「新手防坑教练」引擎：
 * - block（红牌）：真实市场硬性交易规则，无法成交，阻止提交并科普原因
 * - warn（黄牌）：一般理性的长线投资者不会这么做，提示原因与建议，并支持一键收录进「概念词典」
 */
export function evaluateTradeCoach(ctx: OrderCheckContext): CoachAlert[] {
  const alerts: CoachAlert[] = [];
  const {
    side,
    ticker,
    market,
    assetType,
    hkChannel,
    lotSize,
    shares,
    price,
    fxRateToCNY,
    tradeDate,
    thesis,
    quote,
    fees,
    summary,
    existingPosition,
  } = ctx;

  if (!Number.isFinite(shares) || shares <= 0 || !Number.isFinite(price) || price <= 0) {
    return alerts;
  }

  const grossCNY = shares * price * fxRateToCNY;

  // =========================================================================
  // Tier 1: 红牌硬拦截（真实世界交易规则）
  // =========================================================================

  // 1. 股数必须为正整数（长线模拟默认整股）
  if (!Number.isInteger(shares)) {
    alerts.push({
      id: 'rule-integer-shares',
      severity: 'block',
      title: '股数必须为整数',
      reason: 'A 股与港股不支持小数股，美股虽然部分境外券商支持碎股，但主流成交与教学仍以整股计价。',
      suggestion: '请输入正整数股数。',
    });
  }

  // 2. A 股整手规则（主板/创业板/ETF 100 股整数倍；科创板 688 开头最低 200 股起）
  if (market === 'CN') {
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
              term: 'A股「1手」与科创板申报规则',
              category: '交易规则',
              oneLiner: 'A股主板/创业板买入须 100 股整数倍，科创板 200 股起买。',
              explanation: 'A股普通股票和 ETF 最小买入单位为 1 手（100 股），只能买 100、200、300 股；科创板（688开头）起步门槛为 200 股，超过后可按 1 股递增。卖出时若有不足 100 股的零股必须一次性全部卖出。',
            },
          });
        }
      } else if (shares % 100 !== 0) {
        alerts.push({
          id: 'rule-cn-lot-100',
          severity: 'block',
          title: 'A 股买入必须是 100 股（1手）的整数倍',
          reason: `你填写了 ${shares} 股。在真实 A 股市场，买入只能以「手」为单位（1 手 = 100 股），买不了 50 股或 150 股。`,
          suggestion: `请调整为 ${Math.max(100, Math.round(shares / 100) * 100)} 股。`,
          conceptDraft: {
            id: 'cn-lot-rule',
            term: 'A股「1手」交易单位',
            category: '交易规则',
            oneLiner: 'A股买入必须为 100 股整数倍（1手=100股）。',
            explanation: 'A股（除科创板200股起外）最小买入单位是 100 股。这也是为什么贵州茅台 1500 元/股时，买 1 手就需要 15 万元起步的原因。',
          },
        });
      }
    } else if (side === 'sell' && existingPosition) {
      const isFullClose = shares === existingPosition.shares;
      if (!isFullClose && board !== 'star' && shares % 100 !== 0) {
        alerts.push({
          id: 'rule-cn-sell-odd-lot',
          severity: 'block',
          title: 'A 股部分卖出也须为 100 股整数倍',
          reason: 'A 股卖出时，只有清仓（把零股一次性全卖掉）才允许非 100 股整数倍，部分卖出仍须按 100 股整数倍申报。',
          suggestion: `可卖出 ${Math.floor(shares / 100) * 100} 股，或一次性全部卖出 ${existingPosition.shares} 股。`,
        });
      }
    }

    // 3. A 股 T+1 限制
    if (side === 'sell' && existingPosition && !isCnT0Etf(ticker, assetType)) {
      const boughtToday = existingPosition.lots
        .filter((l) => l.tradeDate >= tradeDate)
        .reduce((acc, l) => acc + l.shares, 0);
      const sellable = Math.max(0, existingPosition.shares - boughtToday);
      if (shares > sellable) {
        alerts.push({
          id: 'rule-cn-t1',
          severity: 'block',
          title: '触发 A 股「T+1」制度：今天买的不能今天卖',
          reason: `你今日（${tradeDate}）新买入了 ${boughtToday} 股，当前可卖仓位仅 ${sellable} 股。A 股股票和绝大多数国内 ETF 实行 T+1 交收，今天买进必须等到下一个交易日才能卖出。`,
          suggestion: sellable > 0 ? `今日最多可卖出昨日及之前持有的 ${sellable} 股。` : '请等到下一个交易日再卖出（顺便也防止了冲动短线交易）。',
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

    // 4. A 股涨跌停校验
    if (quote?.limitUp && quote?.limitDown) {
      if (price > quote.limitUp * 1.002 || price < quote.limitDown * 0.998) {
        alerts.push({
          id: 'rule-cn-price-limit',
          severity: 'block',
          title: '委托价格超出 A 股当日涨跌停板限制',
          reason: `该标的当日跌停价 ¥${quote.limitDown.toFixed(2)}、涨停价 ¥${quote.limitUp.toFixed(2)}，你输入的价格 ¥${price.toFixed(2)} 在真实交易所会被直接废单。`,
          suggestion: '请将成交价调整回涨跌停板区间内，或直接使用最新行情价。',
          conceptDraft: {
            id: 'price-limit-board',
            term: '涨跌停板制度',
            category: '交易规则',
            oneLiner: 'A股限制单日最大涨跌幅（主板±10%、创业/科创板±20%），港美股无此限制。',
            explanation: 'A股通过涨跌停板给市场情绪降温；而港股和美股没有涨跌停板，业绩暴雷或利好时一天涨跌 30%~50% 都很常见。',
          },
        });
      }
    }
  }

  // 5. 港股整手规则（每家公司每手股数不同！）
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

  // 6. 现金 / 持仓充足校验
  if (side === 'buy') {
    const requiredCNY = grossCNY + fees.totalFeeCNY;
    if (requiredCNY > summary.cashCNY + 0.01) {
      alerts.push({
        id: 'rule-insufficient-cash',
        severity: 'block',
        title: '人民币现金池余额不足',
        reason: `本次买入（含预估手续费 ¥${fees.totalFeeCNY.toFixed(2)}）共需 ¥${requiredCNY.toFixed(2)}，当前可用现金为 ¥${summary.cashCNY.toFixed(2)}。`,
        suggestion: '请减少买入股数，或先领取本月定投发薪入金（¥1,500）。',
      });
    }
  } else {
    const held = existingPosition?.shares ?? 0;
    if (shares > held) {
      alerts.push({
        id: 'rule-insufficient-shares',
        severity: 'block',
        title: '卖出股数超过当前持仓',
        reason: `当前仅持有 ${held} 股，无法卖出 ${shares} 股（新手长线模拟默认不允许无券裸卖空）。`,
        suggestion: `最多可卖出 ${held} 股。`,
      });
    }
  }

  // =========================================================================
  // Tier 2: 黄牌教练预警（“一般理性的长线投资者不会这么做”）
  // =========================================================================

  // 1. 手续费磨损过高（最低佣金 / 平台费陷阱）
  if (fees.effectiveFeeRatePct >= 0.35) {
    const minTip =
      market === 'CN'
        ? 'A 股券商最低佣金 ¥5，单笔低于 ¥20,000 时佣金率会被强行拉高（¥1,000 单笔就是 0.5%！）。'
        : market === 'HK'
          ? '港股综合费率高（印花税 0.1% + 平台费/结算费），单笔建议至少 HK$15,000~20,000，或定投免印花税的 ETF。'
          : '美股单笔最低收费约 $1.99，单笔低于 $600（约 ¥4,000）时费率偏高，建议攒够 2~3 个月定投钱再一次性买。';
    alerts.push({
      id: 'warn-high-fee-drag',
      severity: 'warn',
      title: `交易费用占成交额的 ${fees.effectiveFeeRatePct.toFixed(2)}%`,
      reason: `这笔交易成交额约 ¥${grossCNY.toFixed(0)}，但仅单边交易费用就高达 ¥${fees.totalFeeCNY.toFixed(2)}（一买一卖摩擦成本可能超过 ${(fees.effectiveFeeRatePct * 2).toFixed(2)}%）。经验丰富的投资者不会用太小的单笔金额去硬扛最低佣金/平台费。`,
      suggestion: minTip,
      conceptDraft: {
        id: 'min-commission-drag',
        term: '最低佣金门槛与交易磨损',
        category: '交易规则',
        oneLiner: '单笔金额过小时，固定最低佣金/平台费会吃掉数个百分点的收益。',
        explanation: '比如 A 股万2.5佣金看似很低，但每笔最低收 5 元：买 20,000 元正好收 5 元（0.025%），而只买 1,000 元也要收 5 元（0.5%，贵了 20 倍！）。定投资金较小时可选择免 5 券商、场外低费率指数基金，或隔月攒够再买。',
      },
    });
  }

  // 2. 违背长线目标：持股未满 30 天就卖出
  if (side === 'sell' && existingPosition && existingPosition.holdingDaysAvg < 30) {
    alerts.push({
      id: 'warn-short-holding-sell',
      severity: 'warn',
      title: `平均持有 ${Math.round(existingPosition.holdingDaysAvg)} 天，确认卖出理由`,
      reason:
        market === 'CN'
          ? '你的训练目标是长线/定投正收益。频繁短线进出不仅反复交印花税与佣金，而且 A 股持股 ≤ 1 个月若遇分红要扣最高档 20% 红利税（超 1 年才免税）。'
          : '你的训练目标是长线/定投正收益。短期股价 80% 是情绪噪音，一般长线投资者除非公司基本面发生重大恶化，否则不会在买入不到 1 个月就卖出。',
      suggestion: '先问自己：当初买入的逻辑被证伪了吗？如果只是看短期涨跌心痒或焦虑，建议按住手再观察。',
      conceptDraft: {
        id: 'cn-dividend-tax-tiers',
        term: 'A股差异化股息红利税',
        category: '税务与合规',
        oneLiner: '鼓励长线持有：持股≤1月收20%，1月~1年收10%，超1年免税。',
        explanation: 'A股公司在分红派息当天并不扣税，而是在你「卖出股票」时由结算公司按持股期限倒查补扣。因此短线追高分红股往往得不偿失。',
      },
    });
  }

  // 3. 单只标的仓位过重（梭哈风险）
  if (side === 'buy' && summary.totalAssetsCNY > 0) {
    const afterPosValue = (existingPosition?.marketValueCNY ?? 0) + grossCNY;
    const afterWeight = (afterPosValue / summary.totalAssetsCNY) * 100;
    const threshold = assetType === 'etf' ? 55 : 35;
    if (afterWeight > threshold) {
      alerts.push({
        id: 'warn-over-concentration',
        severity: 'warn',
        title: `买入后该标的占比将达 ${afterWeight.toFixed(1)}%`,
        reason:
          assetType === 'etf'
            ? '即使是宽基 ETF，单一市场/单一指数超过总资产一半也会让你完全暴露在单一宏观周期风险下。'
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

  // 4. 满仓不留现金余粮
  if (side === 'buy' && summary.totalAssetsCNY > 0) {
    const remainingCash = summary.cashCNY - grossCNY - fees.totalFeeCNY;
    const cashRatioAfter = (remainingCash / summary.totalAssetsCNY) * 100;
    if (remainingCash >= 0 && cashRatioAfter < 5) {
      alerts.push({
        id: 'warn-all-in-no-cash',
        severity: 'warn',
        title: `买入后现金占比仅剩 ${cashRatioAfter.toFixed(1)}%`,
        reason: '一次性把现金打光后，如果接下来市场大跌 20% 出现黄金坑，你手里没有“子弹”可以低位补仓，心态极易崩溃。',
        suggestion: '长线/定投新手建议始终保留至少 10%–20% 的现金缓冲，分批建仓（例如把大资金拆成 6~12 个月逐步投入）。',
      });
    }
  }

  // 5. 过度分散（买成股票超市）
  if (side === 'buy' && !existingPosition && summary.positions.length >= 12) {
    alerts.push({
      id: 'warn-over-diversified',
      severity: 'warn',
      title: `买入后将持有 ${summary.positions.length + 1} 只标的`,
      reason: '普通业余投资者精力有限，同时跟踪超过 10~12 只个股很容易顾此失彼，根本没时间读每家公司的财报，最后变成“盲买”。',
      suggestion: '如果想广泛分散，直接买 1~2 只宽基 ETF（如沪深300 / 标普500）比自己买 15 只个股省心且费率更低。',
    });
  }

  // 6. 追高 / 恐慌割肉行为预警
  if (side === 'buy' && quote) {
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

  if (
    side === 'sell' &&
    existingPosition &&
    existingPosition.unrealizedPnlPct <= -15 &&
    existingPosition.holdingDaysAvg < 120
  ) {
    alerts.push({
      id: 'warn-panic-sell',
      severity: 'warn',
      title: `当前浮亏 ${existingPosition.unrealizedPnlPct.toFixed(1)}%，警惕恐慌割肉`,
      reason: '在持有不到 4 个月、浮亏超过 15% 时卖出，很多新手事后回看都发现自己倒在了情绪最低点（卖在黎明前）。',
      suggestion: '请确认你是基于「公司基本面/竞争格局不可逆恶化」而理性止损，而不是单纯因为跌得难受才割肉。',
    });
  }

  // 7. 跨市场与现实准入门槛科普（新手第一次涉足该市场/通道时提醒）
  if (side === 'buy') {
    if (market === 'CN') {
      const board = getCnBoardType(ticker);
      if (board === 'star' || board === 'chinext') {
        alerts.push({
          id: 'warn-cn-board-threshold',
          severity: 'warn',
          title: `现实门槛提示：${board === 'star' ? '科创板（50万+2年）' : '创业板（10万+2年）'}且涨跌幅 ±20%`,
          reason: `在真实 A 股中，开通${board === 'star' ? '科创板需要前 20 个交易日日均资产 ≥ 50 万 + 2 年交易经验' : '创业板需要前 20 个交易日日均资产 ≥ 10 万 + 2 年交易经验'}，且单日涨跌幅放宽到 ±20%，波动比主板剧烈得多。`,
          suggestion: '模拟盘允许你提前练习，但要清楚这类板块波动更大，仓位不宜过重。',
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
          title: '了解港股通的资产门槛',
          reason: '港股通对内地居民最大的好处是「合法合规 + 2027 年底前免资本利得税」，但现实中开通需前 20 个交易日证券账户日均资产 ≥ 50 万元人民币，且仅能买港股通名单内标的。',
          suggestion: '模拟盘允许无门槛体验；如果现实资金未满 50 万，普通人通常通过 A 股场内港股 ETF（如 513180）间接配置港股。',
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
          title: '留意汇率、税费和购汇限制',
          reason: '汇率变化会影响人民币收益。个人年度便利化购汇额度不可用于境外证券投资。',
          suggestion: '模拟盘按参考汇率折算人民币，卖出时可展开查看境外个税估算。实际税务处理需按个人情况核实。',
          conceptDraft: {
            id: 'overseas-cgt-china',
            term: '中国居民境外股票 20% 资本利得税',
            category: '税务与合规',
            oneLiner: '通过境外券商炒美股/港股的净盈利，中国税务居民依法需按 20% 申报个税。',
            explanation: '模拟盘将同一自然年度内的美股和境外直投港股盈亏合并，以净盈利的 20% 估算个税。实际申报时需核实所得来源、适用规则和境外税收抵免。',
          },
        });
      }
    }
  }

  // 8. 卖出时若为 A 股跨境 T+0 ETF，顺手做个小科普（非阻断）
  if (side === 'buy' && market === 'CN' && isCnT0Etf(ticker, assetType)) {
    const hasT0Before = ctx.ledger.transactions.some((t) => t.ticker === ticker);
    if (!hasT0Before) {
      alerts.push({
        id: 'warn-qdii-etf-premium',
        severity: 'warn',
        title: '跨境 QDII ETF 小提示：注意「场内溢价率」',
        reason: '用人民币在 A 股买纳指/恒生科技 ETF 免印花税、免境外利得税且支持 T+0，非常方便；但外管局额度紧张时，场内价格可能比真实净值贵出 5%~15%（高溢价），买贵了容易白白挨套。',
        suggestion: '真实世界买 QDII ETF 前，务必顺手看一眼基金的 IOPV 溢价率，溢价超过 2%~3% 尽量别追。',
        conceptDraft: {
          id: 'qdii-etf-premium',
          term: 'QDII ETF 溢价率',
          category: '基金与ETF',
          oneLiner: '场内成交价高于基金实际净值（IOPV）的百分比，买在高溢价极易亏钱。',
          explanation: 'A股场内跨境 ETF（如纳指 ETF）受外汇额度限制，抢购火热时二级市场价格可能大幅高于实际资产净值。一旦溢价回落，哪怕美股没跌，你也会亏钱。',
        },
      });
    }
  }

  // 9. 投资理由为空提醒
  if (!thesis.trim()) {
    alerts.push({
      id: 'warn-missing-thesis',
      severity: 'warn',
      title: '尚未记录交易理由',
      reason: '如果不记录今天为什么买/卖，半年后股价波动 20% 时，你会完全忘记当初的判断依据，极易被情绪牵着鼻子走。',
      suggestion: '哪怕只写一句“定投大盘”或“看好 AI 算力需求，计划持有 3 年以上”，一年后回看价值连城。',
    });
  }

  return alerts;
}
