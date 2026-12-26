"""
MacroPulse - 周末真实财报结构化抓取与金融小白解读 Prompt 生成器

功能：
1. 使用开源 yfinance（覆盖美股/港股/A股 全部 13 家观察池龙头）+ edgartools（美股 SEC EDGAR 官方申报信息补充）
   拉取最近 4~5 个季度的真实营收、成本、毛利润、研发费用、净利润、经营现金流、资本开支与自由现金流
2. 自动计算毛利率、净利率、同比/环比增速及「每卖 100 元钱流去哪儿了」的直观拆解
3. 自动抓取财报发布日前后的真实股价涨跌反应与关联新闻
4. 生成面向金融小白的深度财报解读 Prompt -> data/raw/{week}-{ticker}-prompt.md
5. 加 --generate 参数可直接调用可配置 AI（OpenAI / Gemini）自动生成并落盘 data/weekly/{week}-{ticker}.json

用法：
  python pipeline/fetch_weekly_earnings.py NVDA
  python pipeline/fetch_weekly_earnings.py --auto
  python pipeline/fetch_weekly_earnings.py NVDA --generate
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

try:
    import yfinance as yf
except ImportError:
    yf = None  # type: ignore[assignment]

from generate_brief_ai import generate_json_with_ai
from import_json import import_weekly_payload

ROOT_DIR = Path(__file__).resolve().parent.parent
WATCHLIST_PATH = ROOT_DIR / "config" / "watchlist.json"
CONCEPTS_PATH = ROOT_DIR / "data" / "concepts.json"
WEEKLY_DIR = ROOT_DIR / "data" / "weekly"
RAW_DIR = ROOT_DIR / "data" / "raw"


def load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def safe_float(val: Any) -> float | None:
    if val is None:
        return None
    try:
        f = float(val)
        return None if math.isnan(f) or math.isinf(f) else f
    except Exception:
        return None


def pick_row(df: Any, candidates: list[str]) -> Any:
    if df is None or getattr(df, "empty", True):
        return None
    idx_lower = {str(k).strip().lower(): k for k in df.index}
    for name in candidates:
        key = idx_lower.get(name.lower())
        if key is not None:
            return df.loc[key]
    return None


def get_scale_info(currency: str) -> tuple[float, str, str]:
    cur = (currency or "USD").upper()
    if cur in ("CNY", "RMB"):
        return 1e8, "亿元人民币", "¥"
    if cur == "HKD":
        return 1e9, "十亿港元 (HK$B)", "HK$"
    if cur == "TWD":
        return 1e9, "十亿新台币 (NT$B)", "NT$"
    if cur == "EUR":
        return 1e9, "十亿欧元 (€B)", "€"
    if cur == "GBP":
        return 1e9, "十亿英镑 (£B)", "£"
    if cur == "JPY":
        return 1e8, "亿日元 (¥亿)", "¥"
    if cur == "USD":
        return 1e9, "十亿美元 ($B)", "$"
    return 1e9, f"十亿 {cur} ({cur} B)", f"{cur} "


def format_scaled(val: float | None, scale: float, symbol: str) -> str:
    if val is None:
        return "N/A"
    v = val / scale
    if scale == 1e8:
        return f"{symbol}{v:.1f}亿"
    return f"{symbol}{v:.2f}B"


def fetch_sec_filing_meta(ticker: str) -> dict[str, str] | None:
    """尝试用 edgartools 获取美股及在美上市 ADR（如 TSM）最新 SEC EDGAR 官方申报信息"""
    if "." in ticker:
        return None
    try:
        from edgar import Company, set_identity  # type: ignore

        set_identity("MacroPulse LearningTool research@macropulse.local")
        comp = Company(ticker)
        filings = comp.get_filings(form=["10-Q", "10-K", "20-F", "6-K"])
        if filings and len(filings) > 0:
            latest = filings[0]
            return {
                "form": str(getattr(latest, "form", "")),
                "filingDate": str(getattr(latest, "filing_date", "")),
                "reportDate": str(getattr(latest, "report_date", "")),
                "url": str(getattr(latest, "homepage_url", "") or ""),
            }
    except Exception as exc:
        print(f"[INFO] edgartools SEC 元数据补充跳过 ({ticker}): {exc}", file=sys.stderr)
    return None


def parse_iso_days(d1: str, d2: str) -> int:
    try:
        dt1 = datetime.strptime(d1[:10], "%Y-%m-%d")
        dt2 = datetime.strptime(d2[:10], "%Y-%m-%d")
        return abs((dt2 - dt1).days)
    except Exception:
        return 9999


def fetch_real_earnings_data(ticker: str, company_cfg: dict[str, Any]) -> dict[str, Any]:
    if yf is None:
        raise RuntimeError("未安装 yfinance，请先运行 pip install -r pipeline/requirements.txt")

    t = yf.Ticker(ticker)
    info = {}
    try:
        info = t.info or {}
    except Exception:
        info = {}

    # 严格区分「财报记账币种」与「股票交易/市值币种」（解决 TSM=TWD/USD、0700.HK=CNY/HKD、0992.HK=USD/HKD 错配）
    fin_currency = (info.get("financialCurrency") or info.get("currency") or "USD").upper()
    trade_currency = (info.get("currency") or fin_currency or "USD").upper()
    scale, unit_label, cur_symbol = get_scale_info(fin_currency)
    trade_scale, _, trade_symbol = get_scale_info(trade_currency)

    inc = t.quarterly_income_stmt
    cf = t.quarterly_cashflow

    if inc is None or inc.empty:
        raise RuntimeError(f"未能从 yfinance 获取 {ticker} 的季度利润表数据")

    # 按时间从旧到新排列，最多取最近 7 个季度以便过滤掉 Yahoo 尚未填全的半成品最新季
    cols = sorted(list(inc.columns))[-7:]

    rev_row = pick_row(inc, ["Total Revenue", "Operating Revenue", "Revenue"])
    cost_row = pick_row(inc, ["Cost Of Revenue", "Reconciled Cost Of Revenue"])
    gp_row = pick_row(inc, ["Gross Profit"])
    rd_row = pick_row(inc, ["Research And Development"])
    op_row = pick_row(inc, ["Operating Income", "Total Operating Income As Reported"])
    ni_row = pick_row(inc, ["Net Income", "Net Income Common Stockholders"])

    ocf_row = pick_row(
        cf,
        [
            "Operating Cash Flow",
            "Cash Flow From Continuing Operating Activities",
            "Cash Flowsfromusedin Operating Activities Direct",
            "Cash Flows From Used In Operating Activities Direct",
        ],
    )
    capex_row = pick_row(cf, ["Capital Expenditure", "Purchase Of PPE"])
    fcf_row = pick_row(cf, ["Free Cash Flow"])

    quarters: list[dict[str, Any]] = []
    for col in cols:
        dt_str = str(col)[:10]
        yr = dt_str[:4]
        month = int(dt_str[5:7])
        q_num = (month - 1) // 3 + 1
        label = f"{yr} Q{q_num}"

        rev = safe_float(rev_row[col]) if rev_row is not None and col in rev_row.index else None
        cost = safe_float(cost_row[col]) if cost_row is not None and col in cost_row.index else None
        gp = safe_float(gp_row[col]) if gp_row is not None and col in gp_row.index else None
        if gp is None and rev is not None and cost is not None:
            gp = rev - cost
        rd = safe_float(rd_row[col]) if rd_row is not None and col in rd_row.index else None
        op_inc = safe_float(op_row[col]) if op_row is not None and col in op_row.index else None
        ni = safe_float(ni_row[col]) if ni_row is not None and col in ni_row.index else None

        ocf = safe_float(ocf_row[col]) if ocf_row is not None and col in ocf_row.index else None
        capex = safe_float(capex_row[col]) if capex_row is not None and col in capex_row.index else None
        fcf = safe_float(fcf_row[col]) if fcf_row is not None and col in fcf_row.index else None
        if fcf is None and ocf is not None and capex is not None:
            fcf = ocf - abs(capex)

        gm_pct = round((gp / rev) * 100.0, 1) if (gp is not None and rev and rev > 0) else None
        nm_pct = round((ni / rev) * 100.0, 1) if (ni is not None and rev and rev > 0) else None

        quarters.append(
            {
                "quarterEnd": dt_str,
                "label": label,
                "revenue": round(rev / scale, 2) if rev is not None else None,
                "costOfRevenue": round(cost / scale, 2) if cost is not None else None,
                "grossProfit": round(gp / scale, 2) if gp is not None else None,
                "rdExpense": round(rd / scale, 2) if rd is not None else None,
                "operatingIncome": round(op_inc / scale, 2) if op_inc is not None else None,
                "netIncome": round(ni / scale, 2) if ni is not None else None,
                "operatingCashFlow": round(ocf / scale, 2) if ocf is not None else None,
                "capex": round(abs(capex) / scale, 2) if capex is not None else None,
                "freeCashFlow": round(fcf / scale, 2) if fcf is not None else None,
                "grossMarginPct": gm_pct,
                "netMarginPct": nm_pct,
                "revenueRaw": rev,
                "netIncomeRaw": ni,
                "ocfRaw": ocf,
            }
        )

    complete_quarters = [
        q for q in quarters if q["revenue"] is not None and q["netIncome"] is not None
    ]
    preliminary_quarters = [
        q for q in quarters if q["revenue"] is not None and q["netIncome"] is None
    ]
    usable = complete_quarters if complete_quarters else quarters

    latest = usable[-1]
    # 按实际 quarterEnd 日期差精准匹配环比（~90天）与同比（~365天），避免港股半年/年度稀疏表误把同比当环比
    prev_q = None
    yoy_q = None
    for cand in reversed(usable[:-1]):
        diff_days = parse_iso_days(cand["quarterEnd"], latest["quarterEnd"])
        if prev_q is None and 60 <= diff_days <= 130:
            prev_q = cand
        if yoy_q is None and 330 <= diff_days <= 400:
            yoy_q = cand

    def calc_pct(curr: float | None, base: float | None) -> str:
        if curr is None or base is None or base == 0:
            return "N/A"
        pct = (curr - base) / abs(base) * 100.0
        sign = "+" if pct > 0 else ""
        return f"{sign}{pct:.1f}%"

    # 每卖 100 元流向拆解（处理缺营业成本/毛利、亏损公司及非经常性收益溢出等边界）
    per_100: dict[str, float] = {}
    if latest["revenue"] and latest["revenue"] > 0:
        rev_v = latest["revenue"]
        raw_cost = latest["costOfRevenue"]
        if raw_cost is None and latest["grossProfit"] is not None:
            raw_cost = max(rev_v - latest["grossProfit"], 0.0)
        if raw_cost is not None:
            rd_v = max(latest["rdExpense"] or 0.0, 0.0)
            ni_v = latest["netIncome"] if latest["netIncome"] is not None else 0.0
            if ni_v >= 0 and raw_cost + rd_v + ni_v <= rev_v * 1.05:
                other_v = max(rev_v - raw_cost - rd_v - ni_v, 0.0)
                per_100 = {
                    "costOfRevenue": round(raw_cost / rev_v * 100, 1),
                    "rdExpense": round(rd_v / rev_v * 100, 1),
                    "otherOpsAndTax": round(other_v / rev_v * 100, 1),
                    "netIncome": round(ni_v / rev_v * 100, 1),
                }
            else:
                per_100 = {
                    "costOfRevenue": round(raw_cost / rev_v * 100, 1),
                    "rdExpense": round(rd_v / rev_v * 100, 1),
                    "netIncome": round(ni_v / rev_v * 100, 1),
                }

    # 近期股价表现（严格使用交易币种 trade_currency / trade_symbol）
    price_context: dict[str, Any] = {}
    try:
        hist = t.history(period="3mo")
        if hist is not None and not hist.empty and len(hist) >= 2:
            last_p = float(hist["Close"].iloc[-1])
            m1_p = float(hist["Close"].iloc[-min(21, len(hist))])
            m3_p = float(hist["Close"].iloc[0])
            price_context = {
                "tradingCurrency": trade_currency,
                "latestPrice": f"{trade_symbol}{last_p:.2f}",
                "change1M": calc_pct(last_p, m1_p),
                "change3M": calc_pct(last_p, m3_p),
                "marketCap": format_scaled(safe_float(info.get("marketCap")), trade_scale, trade_symbol),
                "trailingPE": round(float(info["trailingPE"]), 1) if safe_float(info.get("trailingPE")) else None,
                "forwardPE": round(float(info["forwardPE"]), 1) if safe_float(info.get("forwardPE")) else None,
            }
    except Exception:
        pass

    # 近期财报相关新闻
    news_items: list[dict[str, str]] = []
    try:
        for item in (t.news or [])[:5]:
            content = item.get("content") if isinstance(item.get("content"), dict) else item
            title = str(content.get("title", "")).strip()
            summary = str(content.get("summary", content.get("description", ""))).strip()[:200]
            if title:
                news_items.append({"title": title, "summary": summary})
    except Exception:
        pass

    sec_meta = fetch_sec_filing_meta(ticker)

    return {
        "ticker": ticker,
        "company": company_cfg.get("name", info.get("shortName", ticker)),
        "sector": company_cfg.get("sector", info.get("sector", "")),
        "businessModel": company_cfg.get("businessModel", ""),
        "focusMetrics": company_cfg.get("focusMetrics", []),
        "currency": fin_currency,
        "tradingCurrency": trade_currency,
        "unit": unit_label,
        "currencySymbol": cur_symbol,
        "latestQuarter": latest,
        "yoyComparison": {
            "revenueYoY": calc_pct(latest["revenue"], yoy_q["revenue"]) if yoy_q else "N/A",
            "netIncomeYoY": calc_pct(latest["netIncome"], yoy_q["netIncome"]) if yoy_q else "N/A",
            "revenueQoQ": calc_pct(latest["revenue"], prev_q["revenue"]) if prev_q else "N/A",
            "netIncomeQoQ": calc_pct(latest["netIncome"], prev_q["netIncome"]) if prev_q else "N/A",
            "grossMarginYoYPct": (
                f"{(latest['grossMarginPct'] - yoy_q['grossMarginPct']):+.1f}pct"
                if (yoy_q and latest["grossMarginPct"] is not None and yoy_q["grossMarginPct"] is not None)
                else "N/A"
            ),
        },
        "per100Breakdown": per_100,
        "quartersLast4": usable[-4:],
        "preliminaryQuarter": preliminary_quarters[-1] if preliminary_quarters else None,
        "priceContext": price_context,
        "secFiling": sec_meta,
        "recentNews": news_items,
    }


def build_weekly_beginner_prompt(
    week_str: str,
    today_str: str,
    raw: dict[str, Any],
    mastered_terms: list[str],
) -> str:
    mastered_str = "、".join(mastered_terms) if mastered_terms else "（暂无）"
    q4_md = "\n".join(
        f"- {q['label']} (截至 {q['quarterEnd']}): 营收={q['revenue']} | 营业成本={q['costOfRevenue']} | "
        f"毛利={q['grossProfit']} (毛利率 {q['grossMarginPct']}%) | 研发={q['rdExpense']} | "
        f"净利润={q['netIncome']} (净利率 {q['netMarginPct']}%) | 经营现金流={q['operatingCashFlow']} | 自由现金流={q['freeCashFlow']}"
        for q in raw["quartersLast4"]
    )
    news_md = "\n".join(f"- {n['title']}: {n['summary']}" for n in raw.get("recentNews", []))

    return f"""你是专门面向**金融小白**的商业与财报解剖导师。今天是 {today_str}（{week_str}）。

请严格基于下方通过开源数据工具（Yahoo Finance / SEC EDGAR）拉取的 **{raw['company']}（{raw['ticker']}）真实季度财报数据**，输出一份**让零基础小白也能完全看懂**的周末财报精读 JSON（不要包裹寒暄文字）。

## 真实财报数据底板（财报单位：{raw['unit']}，财报币种：{raw['currency']}，股票交易币种：{raw.get('tradingCurrency', raw['currency'])}，严禁编造数字！）
- 所属行业：{raw['sector']}
- 商业模式标签：{raw['businessModel']}
- 重点盯盘指标：{", ".join(raw.get('focusMetrics', []))}
- 最新季度同比/环比：营收同比 {raw['yoyComparison']['revenueYoY']}（环比 {raw['yoyComparison']['revenueQoQ']}），净利润同比 {raw['yoyComparison']['netIncomeYoY']}，毛利率同比变化 {raw['yoyComparison']['grossMarginYoYPct']}
- 每卖 100 元钱流向估算：{json.dumps(raw['per100Breakdown'], ensure_ascii=False)}
- 近期股价与估值上下文：{json.dumps(raw['priceContext'], ensure_ascii=False)}
- SEC 官方申报信息：{json.dumps(raw.get('secFiling') or '非美股或未拉取', ensure_ascii=False)}
- 单位换算铁律：下方财务表数值均已按「{raw['unit']}」缩放！若单位为「十亿 (B)」，1 十亿 = 10 亿（例如 96.22 十亿美元 = 962.2 亿美元，989.9 十亿新台币 = 9,899 亿新台币），严禁把「十亿」误写成「亿」；并严格区分财报币种（{raw['currency']}）与股价交易币种（{raw.get('tradingCurrency', raw['currency'])}）。
- 季度命名注意：`period` 与 `quarterlyTrend.quarters` 请保持同一套财季或自然季口径（例如统一写 `截至 2026-07` 或统一写公司官方财季 `FY27 Q2`），切勿标题写 `FY27 Q2` 而图表横轴写 `2026 Q3`！

### 最近 4 个季度真实财务表（单位：{raw['unit']}）
{q4_md}

### 近期公司财报与市场新闻
{news_md or "（无）"}

## 我已掌握的概念（请避开这些词，挑一个新财务知识点）
{mastered_str}

## 金融小白友好写作原则（核心！）
1. **绝不丢冷冰冰的数字和缩写**：`keyMetrics` 请固定输出 **4 张**核心指标体检卡（如单季总营收、毛利率、单季净利润、经营性现金流/自由现金流或行业关键指标，组成 2×2 网格），每张卡片都必须写清楚 `plainExplanation`（大白话：这是啥意思）和 `benchmark`（行业对照尺：这个数字算牛还是差？对比普通公司是多少？）。
2. **先讲人话商业模式**：`beginnerIntro` 先用完全不带专业术语的 2~3 句话讲明白这家公司怎么赚钱、这份财报体检结果是好是坏。
3. **两张图必须配「小白读图指南」**：
   - `chartGuides.trendGuide` 教小白怎么看柱状图和毛利率折线，并总结 2~3 条核心结论；
   - `chartGuides.sankeyGuide` 用「每卖 100 元，钱流向哪儿了」的 `per100Breakdown`（3~4 项，加起来约 100 元）把桑基图翻译成小学生都能秒懂的账本！
4. **把财报和股价连起来**：`marketReaction` 讲明白财报公布前后市场资金怎么反应、华尔街在意的「预期差」是什么。
5. **行话白话词典**：`jargonBuster` 挑出本份财报里出现的 5~7 个专业术语/缩写（如 GAAP、毛利率、YoY、pct、经营性现金流、CapEx、市盈率等），每个给 1 句大白话 + 简短例子。
6. 严格遵守以下 JSON Schema：

```json
{{
  "id": "{week_str}-{raw['ticker']}",
  "week": "{week_str}",
  "publishedDate": "{today_str}",
  "ticker": "{raw['ticker']}",
  "company": "{raw['company']}",
  "period": "最新季度标识，如 {raw['latestQuarter']['label']}（截至 {raw['latestQuarter']['quarterEnd']}）",
  "businessModelTag": "{raw['businessModel'] or raw['sector']}",
  "readingMinutes": 15,
  "dataSourceNote": "真实财务数据来源：Yahoo Finance / SEC EDGAR（截至 {raw['latestQuarter']['quarterEnd']}）",
  "beginnerIntro": {{
    "howItMakesMoney": "2~3 句完全大白话，讲清楚这家公司到底卖什么、赚谁的钱、为什么别人抢不走。",
    "oneLineVerdict": "一句话给这份财报打体检结论（例如：赚钱能力依然恐怖，但高基数下增速放缓需要盯紧）。",
    "keyTakeaway": "金融小白看完这份财报，脑子里最该留下的 1 个核心认知。"
  }},
  "executiveSummary": "3 句话高度提炼本季最核心的商业变化，兼顾通俗与深度。",
  "marketReaction": {{
    "priceMove": "近期股价与财报反应概况（结合真实涨跌幅，如近1月/财报后走势）",
    "whyMarketReacted": "用大白话解释：为什么这份财报出来后股价这样走？",
    "expectationGap": "华尔街机构真正在盯着或担心的「预期差」是什么？"
  }},
  "keyMetrics": [
    {{
      "label": "单季总营收",
      "value": "使用真实数值",
      "yoy": "同比或环比",
      "trend": "up | down | flat",
      "note": "一句话看点",
      "plainExplanation": "大白话解释这个指标到底衡量什么",
      "benchmark": "行业对照尺：对比普通公司或同行，这个数字是什么水平",
      "verdict": "great | good | watch | warn"
    }}
  ],
  "quarterlyTrend": {{
    "quarters": ["Q1", "Q2", "Q3", "Q4"],
    "revenue": [10, 12, 14, 16],
    "netIncome": [3, 4, 4.5, 5.2],
    "grossMarginPct": [50, 51, 52, 53],
    "unit": "{raw['unit']}"
  }},
  "revenueFlow": {{
    "unit": "{raw['unit']}",
    "nodes": [
      {{ "name": "总营收" }},
      {{ "name": "营业成本" }},
      {{ "name": "毛利润" }},
      {{ "name": "研发费用 (R&D)" }},
      {{ "name": "运营管理与税费" }},
      {{ "name": "净利润" }}
    ],
    "links": [
      {{ "source": "总营收", "target": "营业成本", "value": 8.9 }},
      {{ "source": "总营收", "target": "毛利润", "value": 26.2 }},
      {{ "source": "毛利润", "target": "研发费用 (R&D)", "value": 3.4 }},
      {{ "source": "毛利润", "target": "运营管理与税费", "value": 3.5 }},
      {{ "source": "毛利润", "target": "净利润", "value": 19.3 }}
    ]
  }},
  "chartGuides": {{
    "trendGuide": {{
      "howToRead": "1~2 句教小白怎么看左图（深蓝柱=总收入，浅蓝柱=最终赚到的纯利润，折线=每卖100块扣成本后剩多少）。",
      "takeaways": ["读图结论1（带真实数字）", "读图结论2（带真实数字）"]
    }},
    "sankeyGuide": {{
      "howToRead": "1~2 句教小白怎么看桑基图：线越粗代表钱越多，从左到右就是「收入进门 → 扣掉各项开销 → 最后落袋为安」。",
      "per100Breakdown": [
        {{ "label": "直接生产/进货成本", "amount": "约 25 元", "desc": "付给上游代工厂和原料商的钱" }},
        {{ "label": "技术研发投入", "amount": "约 10 元", "desc": "花在科学家和下一代产品上的钱" }},
        {{ "label": "销售管理与交税", "amount": "约 10 元", "desc": "员工薪酬、营销和缴税" }},
        {{ "label": "最终纯落袋利润", "amount": "约 55 元", "desc": "真正属于公司和股东的净赚" }}
      ],
      "takeaways": ["桑基图核心洞察1", "桑基图核心洞察2"]
    }}
  }},
  "jargonBuster": [
    {{
      "term": "毛利率",
      "plain": "每卖出 100 块钱商品，扣掉最直接的原料和生产成本后，还剩多少钱。它直接反映这家公司有没有定价权。",
      "example": "普通卖电脑的毛利率只有 16%，而这家公司能做到 XX%。"
    }}
  ],
  "managementSignals": [
    {{
      "signal": "管理层或资本开支的核心动作",
      "interpretation": "翻译成大白话：这意味着什么利好或隐患？",
      "sentiment": "bullish | bearish | neutral"
    }}
  ],
  "moatAndRisks": {{
    "moatCheck": ["本季印证的护城河1（用大白话写清）", "护城河2"],
    "riskWatch": ["需要盯防的隐患1（用大白话写清）", "隐患2"]
  }},
  "financialLesson": {{
    "id": "english-kebab-id",
    "term": "本份财报最值得学的 1 个财务概念",
    "category": "财务分析",
    "oneLiner": "一句话精准大白话定义",
    "explanation": "结合本份财报拆解这个指标怎么看、怎么避坑",
    "analogy": "一句生活化类比"
  }}
}}
```
"""


WEEK_ID_RE = re.compile(r"^(\d{4})-W(\d{1,2})(?:-(.+))?$", re.IGNORECASE)


def _parse_week_key(week_str: str) -> tuple[int, int]:
    m = WEEK_ID_RE.match((week_str or "").strip())
    if not m:
        return (0, 0)
    return (int(m.group(1)), int(m.group(2)))


def choose_auto_ticker(watchlist: list[dict[str, Any]], week_str: str) -> str:
    """按「最近最少覆盖 + 观察池顺序」轮换公司，跨年或手动插队都不会连续重复同一家。"""
    if not watchlist:
        return "NVDA"

    target_week_key = _parse_week_key(week_str)
    this_week_tickers: set[str] = set()
    last_seen: dict[str, tuple[tuple[int, int], str]] = {}

    if WEEKLY_DIR.exists():
        for path in sorted(WEEKLY_DIR.glob("*.json")):
            file_week = ""
            file_date = ""
            file_ticker = ""
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
                if isinstance(data, dict):
                    file_week = str(data.get("week") or "").strip()
                    file_date = str(data.get("publishedDate") or "").strip()
                    file_ticker = str(data.get("ticker") or "").strip()
            except Exception:
                pass

            m = WEEK_ID_RE.match(path.stem)
            if m:
                if not file_week:
                    file_week = f"{m.group(1)}-W{int(m.group(2)):02d}"
                if not file_ticker and m.group(3):
                    file_ticker = m.group(3).strip()

            if not file_ticker:
                continue

            norm_ticker = file_ticker.upper()
            wk_key = _parse_week_key(file_week)
            if wk_key == target_week_key and target_week_key != (0, 0):
                this_week_tickers.add(norm_ticker)

            rec = (wk_key, file_date)
            if norm_ticker not in last_seen or rec > last_seen[norm_ticker]:
                last_seen[norm_ticker] = rec

    indexed = list(enumerate(watchlist))
    candidates = [
        (idx, comp)
        for idx, comp in indexed
        if str(comp.get("ticker", "")).upper() not in this_week_tickers
    ]
    if not candidates:
        candidates = indexed

    _, chosen = min(
        candidates,
        key=lambda item: (
            last_seen.get(str(item[1].get("ticker", "")).upper(), ((0, 0), "")),
            item[0],
        ),
    )
    return str(chosen["ticker"])


def main() -> None:
    parser = argparse.ArgumentParser(description="MacroPulse 真实财报抓取与小白解读生成器")
    parser.add_argument("ticker", nargs="?", help="股票代码（如 NVDA / AAPL / 0700.HK / 002594.SZ）")
    parser.add_argument("--auto", action="store_true", help="自动按周轮换选取观察池中一家公司")
    parser.add_argument("--generate", action="store_true", help="同时调用已配置的 AI 自动生成并落盘周报 JSON")
    args = parser.parse_args()

    tz_cn = timezone(timedelta(hours=8))
    now = datetime.now(tz_cn)
    today_str = now.strftime("%Y-%m-%d")
    iso_year, iso_week, _ = now.isocalendar()
    week_str = f"{iso_year}-W{iso_week:02d}"

    watchlist_data = load_json(WATCHLIST_PATH, {"companies": []})
    companies = watchlist_data.get("companies", [])
    concepts_data = load_json(CONCEPTS_PATH, {"concepts": []})
    mastered_terms = [
        c["term"] for c in concepts_data.get("concepts", []) if c.get("mastery", 0) >= 2
    ]

    if args.ticker:
        ticker = args.ticker.strip()
    elif args.auto and companies:
        ticker = choose_auto_ticker(companies, week_str)
    else:
        ticker = companies[0]["ticker"] if companies else "NVDA"

    company_cfg = next((c for c in companies if c["ticker"].upper() == ticker.upper()), {"ticker": ticker})

    print(f"[INFO] 正在拉取 {ticker} 真实季度财报数据 (yfinance + edgartools)...")
    raw = fetch_real_earnings_data(ticker, company_cfg)

    RAW_DIR.mkdir(parents=True, exist_ok=True)
    raw_out = RAW_DIR / f"{week_str}-{ticker}-earnings-raw.json"
    raw_out.write_text(json.dumps(raw, ensure_ascii=False, indent=2), encoding="utf-8")

    prompt_text = build_weekly_beginner_prompt(week_str, today_str, raw, mastered_terms)
    prompt_out = RAW_DIR / f"{week_str}-{ticker}-prompt.md"
    prompt_out.write_text(prompt_text, encoding="utf-8")

    latest = raw["latestQuarter"]
    print(
        f"[OK] {raw['company']} ({ticker}) 真实财报拉取完成！最新季度 {latest['label']} "
        f"营收={latest['revenue']} {raw['unit']} | 净利润={latest['netIncome']} | 毛利率={latest['grossMarginPct']}%"
    )
    print(f"[OK] 原始财报数据: {raw_out}")
    print(f"[OK] 小白财报 Prompt: {prompt_out}")

    if args.generate:
        print(f"[INFO] 正在调用 AI 生成 {ticker} 小白友好版财报解剖...")
        result = generate_json_with_ai(prompt_text)
        if result is None:
            print("[SKIP] 未配置 AI API Key，已保留 Prompt 供手动导入。")
            return
        result.setdefault("id", f"{week_str}-{ticker}")
        result.setdefault("week", week_str)
        result.setdefault("publishedDate", today_str)
        result.setdefault("ticker", ticker)
        saved = import_weekly_payload(result)
        print(f"[OK] 财报专题已自动生成并落盘: {saved}")


if __name__ == "__main__":
    main()
