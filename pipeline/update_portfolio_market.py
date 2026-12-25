#!/usr/bin/env python3
"""
MacroPulse 模拟实战 · 每日行情缓存、汇率历史、挂单自动撮合、除权除息回放与净值快照更新脚本（0-Token）

功能：
1. 读取 `config/watchlist.json`、`data/portfolio/ledger.json` 和内置热门宽基 ETF 池；
2. 拉取全部相关标的的最新价、开高低、买一/卖一、成交额、PE、总市值、52周高低、涨跌停价、港股真实每手股数；
3. 拉取实时外汇汇率（USD/CNY, HKD/CNY）以及近 2 年历史汇率日线（供影子大盘人民币同口径对比）；
4. 拉取三大影子大盘基准（510300.SS / SPY / QQQ）近 2 年日线收盘历史；
5. 自动扫描 `ledger.json` 中 `pending` 状态的委托单，按最新交易日行情自动撮合成交或过期撤单；
6. 自动通过 `yfinance` 检测持仓标的的真实分红与拆股事件，按市场税制入账至 `ledger.json`；
7. 严格按时间顺序重放资金流、拆股与成交流水，计算当日总资产、现金、持仓市值与 TWR 净值指数，写入 `snapshots.json`。
"""

from __future__ import annotations

import json
import math
import re
import secrets
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

try:
    from zoneinfo import ZoneInfo
except Exception:
    ZoneInfo = None  # type: ignore[assignment]

import requests

try:
    import yfinance as yf
except Exception:
    yf = None

TZ_CN = timezone(timedelta(hours=8))

KNOWN_CN_CROSSBORDER_159 = {
    "159941", "159920", "159501", "159502", "159509", "159513", "159518", "159529",
    "159561", "159570", "159605", "159612", "159632", "159655", "159659", "159660",
    "159696", "159740", "159741", "159742", "159792", "159892", "159934", "159937",
}
KNOWN_CN_QDII_LOF = {"161125", "161126", "161127", "161128", "161130", "162411", "501018"}
QDII_NAME_RE = re.compile(
    r"(QDII|纳斯达克|纳指|标普|恒生|港股|中概|海外|全球|亚太|美股|道琼斯|日经|德国|法国|印度|沙特|东南亚|美国)",
    re.I,
)
DOMESTIC_GOLD_RE = re.compile(r"(黄金|金ETF)", re.I)
SHARE_CLASS_C_RE = re.compile(r"(C类|C$|C人民币|人民币C|\)C|（C）|\(C\))", re.I)


def get_market_today_iso(market: str, now_utc: datetime | None = None) -> str:
    now = now_utc or datetime.now(timezone.utc)
    if market == "US":
        if ZoneInfo is not None:
            try:
                return now.astimezone(ZoneInfo("America/New_York")).strftime("%Y-%m-%d")
            except Exception:
                pass
        return now.astimezone(timezone(timedelta(hours=-5))).strftime("%Y-%m-%d")
    return now.astimezone(TZ_CN).strftime("%Y-%m-%d")


def is_cn_t0_etf(ticker: str, name: str, asset_type: str) -> bool:
    if asset_type != "etf":
        return False
    digits = "".join(ch for ch in ticker if ch.isdigit())
    if digits.startswith(("513", "518", "520")) or digits in KNOWN_CN_CROSSBORDER_159:
        return True
    return bool(QDII_NAME_RE.search(name or "") or DOMESTIC_GOLD_RE.search(name or ""))


def is_qdii_security(ticker: str, name: str, asset_type: str) -> bool:
    if asset_type == "stock":
        return False
    digits = "".join(ch for ch in ticker if ch.isdigit())
    if asset_type == "etf":
        if digits.startswith("518") or digits in ("159934", "159937"):
            return False
        if digits.startswith(("513", "520")) or digits in KNOWN_CN_QDII_LOF:
            return True
        if digits in KNOWN_CN_CROSSBORDER_159 and not DOMESTIC_GOLD_RE.search(name or ""):
            return True
    return bool(QDII_NAME_RE.search(name or ""))


def days_between_iso(start_iso: str, end_iso: str) -> int:
    try:
        s = datetime.strptime(start_iso[:10], "%Y-%m-%d")
        e = datetime.strptime(end_iso[:10], "%Y-%m-%d")
        return max(0, (e - s).days)
    except Exception:
        return 0

ROOT = Path(__file__).resolve().parent.parent
WATCHLIST_PATH = ROOT / "config" / "watchlist.json"
PORTFOLIO_DIR = ROOT / "data" / "portfolio"
LEDGER_PATH = PORTFOLIO_DIR / "ledger.json"
CACHE_PATH = PORTFOLIO_DIR / "market-cache.json"
SNAPSHOTS_PATH = PORTFOLIO_DIR / "snapshots.json"

POPULAR_ETFS: list[dict[str, Any]] = [
    {"ticker": "510300.SS", "tencentCode": "sh510300", "name": "沪深300ETF", "market": "CN", "assetType": "etf"},
    {"ticker": "512890.SS", "tencentCode": "sh512890", "name": "红利低波ETF", "market": "CN", "assetType": "etf"},
    {"ticker": "513100.SS", "tencentCode": "sh513100", "name": "纳指ETF国泰", "market": "CN", "assetType": "etf"},
    {"ticker": "513500.SS", "tencentCode": "sh513500", "name": "标普500ETF博时", "market": "CN", "assetType": "etf"},
    {"ticker": "159941.SZ", "tencentCode": "sz159941", "name": "纳指ETF广发", "market": "CN", "assetType": "etf"},
    {"ticker": "513180.SS", "tencentCode": "sh513180", "name": "恒生科技指数ETF", "market": "CN", "assetType": "etf"},
    {"ticker": "2800.HK", "tencentCode": "hk02800", "name": "盈富基金", "market": "HK", "assetType": "etf"},
    {"ticker": "SPY", "tencentCode": "usSPY", "name": "SPDR 标普500 ETF", "market": "US", "assetType": "etf"},
    {"ticker": "QQQ", "tencentCode": "usQQQ", "name": "Invesco 纳斯达克100 ETF", "market": "US", "assetType": "etf"},
]

POPULAR_OTC_FUNDS: list[dict[str, Any]] = [
    {"ticker": "050025.OF", "tencentCode": "jj050025", "name": "博时标普500ETF联接A", "market": "CN", "assetType": "fund"},
    {"ticker": "270042.OF", "tencentCode": "jj270042", "name": "广发纳斯达克100ETF联接(QDII)A", "market": "CN", "assetType": "fund"},
    {"ticker": "006479.OF", "tencentCode": "jj006479", "name": "广发纳斯达克100ETF联接(QDII)C", "market": "CN", "assetType": "fund"},
    {"ticker": "012349.OF", "tencentCode": "jj012349", "name": "天弘恒生科技ETF联接C", "market": "CN", "assetType": "fund"},
    {"ticker": "110020.OF", "tencentCode": "jj110020", "name": "易方达沪深300ETF联接A", "market": "CN", "assetType": "fund"},
]

BENCHMARKS = ["510300.SS", "SPY", "QQQ"]
FX_HISTORY_SYMBOLS = {"USD": "CNY=X", "HKD": "HKDCNY=X"}


def r2(val: float) -> float:
    return round(float(val) + 1e-12, 2)


def ticker_to_tencent(ticker: str, market: str, asset_type: str = "stock") -> str:
    clean = ticker.strip().upper()
    if clean.endswith(".OF") or asset_type == "fund":
        digits = "".join(ch for ch in clean if ch.isdigit())[:6]
        if len(digits) == 6:
            return f"jj{digits}"
    if clean.endswith(".SS"):
        return f"sh{clean[:-3]}"
    if clean.endswith(".SZ"):
        return f"sz{clean[:-3]}"
    if clean.endswith(".BJ"):
        return f"bj{clean[:-3]}"
    if clean.endswith(".HK"):
        digits = "".join(ch for ch in clean[:-3] if ch.isdigit()).zfill(5)
        return f"hk{digits}"
    if market == "CN":
        if clean.startswith(("4", "8", "92")):
            return f"bj{clean[:6]}"
        return f"{'sh' if clean.startswith(('6', '5')) else 'sz'}{clean[:6]}"
    if market == "HK":
        digits = "".join(ch for ch in clean if ch.isdigit()).zfill(5)
        return f"hk{digits}"
    return f"us{clean.replace('-', '.')}"


def ticker_to_yfinance(ticker: str, market: str) -> str:
    clean = ticker.strip().upper()
    if market == "HK" and clean.endswith(".HK"):
        digits = "".join(ch for ch in clean[:-3] if ch.isdigit()).zfill(4)
        return f"{digits}.HK"
    if market == "US":
        return clean.replace(".", "-")
    return clean


def market_to_currency(market: str) -> str:
    return {"CN": "CNY", "HK": "HKD", "US": "USD"}.get(market, "USD")


def extract_quote_date(quote_time: str) -> str | None:
    digits = re.sub(r"\D", "", quote_time or "")
    if len(digits) >= 8:
        return f"{digits[:4]}-{digits[4:6]}-{digits[6:8]}"
    return None


def find_closest_series(series: list[dict[str, Any]], date_iso: str) -> float | None:
    if not series:
        return None
    chosen = None
    for pt in series:
        if pt.get("date", "") <= date_iso:
            chosen = pt.get("close")
        else:
            break
    return float(chosen) if chosen is not None else float(series[0].get("close", 0))


def fetch_fx_rates(fallback: dict[str, float]) -> dict[str, float]:
    try:
        r = requests.get("https://open.er-api.com/v6/latest/USD", timeout=10)
        if r.ok:
            rates = r.json().get("rates", {})
            usd_cny = float(rates.get("CNY", 0))
            usd_hkd = float(rates.get("HKD", 0))
            if usd_cny > 0 and usd_hkd > 0:
                return {
                    "CNY": 1.0,
                    "USD": round(usd_cny, 4),
                    "HKD": round(usd_cny / usd_hkd, 4),
                }
    except Exception as e:
        print(f"[warn] FX fetch failed: {e}")
    return fallback


def fetch_fx_history(existing: dict[str, list[dict[str, Any]]]) -> dict[str, list[dict[str, Any]]]:
    history = dict(existing or {})
    if yf is None:
        return history
    for code, sym in FX_HISTORY_SYMBOLS.items():
        try:
            df = yf.Ticker(sym).history(period="2y")
            if df is not None and not df.empty:
                pts = []
                for ts, row in df.iterrows():
                    close = float(row["Close"])
                    if close > 0:
                        pts.append({"date": ts.strftime("%Y-%m-%d"), "close": round(close, 4)})
                if pts:
                    history[code] = pts
        except Exception as e:
            print(f"[warn] FX history fetch failed for {sym}: {e}")
    return history


def parse_pos_float(parts: list[str], idx: int) -> float | None:
    if len(parts) <= idx or not parts[idx]:
        return None
    try:
        v = float(parts[idx])
        return v if v > 0 else None
    except ValueError:
        return None


def fetch_tencent_quotes(items: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    if not items:
        return {}
    codes = list({it["tencentCode"] for it in items})
    raw_map: dict[str, str] = {}

    for idx in range(0, len(codes), 40):
        chunk = codes[idx : idx + 40]
        url = f"https://qt.gtimg.cn/q={','.join(chunk)}"
        try:
            r = requests.get(url, timeout=12)
            r.encoding = "gbk"
            if not r.ok:
                continue
            for line in r.text.strip().splitlines():
                if '="' not in line:
                    continue
                lhs, rhs = line.split('="', 1)
                var_name = lhs.strip()
                payload = rhs.rstrip('";').strip()
                if var_name.startswith("v_"):
                    raw_map[var_name[2:]] = payload
        except Exception as e:
            print(f"[warn] Tencent quote batch failed: {e}")

    quotes: dict[str, dict[str, Any]] = {}
    for it in items:
        tcode = it["tencentCode"]
        raw = raw_map.get(tcode)
        if not raw:
            continue
        p = raw.split("~")

        # 场外公募基金 / 场外 QDII（jj 开头，10 字段）
        if tcode.startswith("jj") or it.get("assetType") == "fund":
            if len(p) < 9:
                continue
            try:
                nav = float(p[5])
                chg_pct = float(p[7]) if p[7] else 0.0
            except ValueError:
                continue
            if nav <= 0:
                continue
            name = p[1].strip() or it.get("name") or it["ticker"]
            nav_date = p[8].strip() if len(p) > 8 and re.match(r"^\d{4}-\d{2}-\d{2}$", p[8].strip()) else ""
            is_c = bool(SHARE_CLASS_C_RE.search(name))
            is_qdii = is_qdii_security(it["ticker"], name, "fund")
            prev_close = round(nav / (1.0 + chg_pct / 100.0), 4) if chg_pct > -99 else nav
            quotes[it["ticker"]] = {
                "ticker": it["ticker"],
                "tencentCode": tcode,
                "name": name,
                "market": "CN",
                "assetType": "fund",
                "currency": "CNY",
                "price": nav,
                "prevClose": prev_close,
                "changePct": chg_pct,
                "lotSize": 1,
                "securityKind": "QDII-FUND" if is_qdii else "OTC-FUND",
                "isQdii": is_qdii,
                "fundShareClass": "C" if is_c else "A",
                "navDate": nav_date,
                "quoteTime": nav_date,
            }
            continue

        if len(p) < 35:
            continue
        try:
            price = float(p[3])
            prev_close = float(p[4]) if p[4] else price
            chg_pct = float(p[32]) if p[32] else 0.0
        except ValueError:
            continue
        if price <= 0:
            continue

        market = it["market"]
        display_name = p[1].strip() or it.get("name") or it["ticker"]
        asset_type = it.get("assetType", "stock")
        if market == "CN":
            cn_kind = p[61].strip().upper() if len(p) > 61 else ""
            digits = "".join(ch for ch in it["ticker"] if ch.isdigit())
            if (
                "ETF" in cn_kind
                or "LOF" in cn_kind
                or digits.startswith(("51", "52", "58", "159"))
            ):
                asset_type = "etf"
        elif market == "HK":
            hk_kind = p[63].strip().upper() if len(p) > 63 else ""
            num_str = "".join(ch for ch in it["ticker"] if ch.isdigit())
            hk_num = int(num_str) if num_str else 0
            if (
                "FUND" in hk_kind
                or "ETF" in hk_kind
                or "ETF" in display_name.upper()
                or (2800 <= hk_num <= 3499)
                or (7200 <= hk_num <= 7599)
            ):
                asset_type = "etf"
        elif market == "US":
            us_kind = p[56].strip().upper() if len(p) > 56 else ""
            if "ETF" in us_kind or "ETF" in display_name.upper():
                asset_type = "etf"

        lot_size = 1 if market == "US" else (200 if market == "CN" and it["ticker"].startswith("688") else 100)
        if market == "HK" and len(p) > 60 and p[60]:
            try:
                hk_lot = int(float(p[60]))
                if 1 <= hk_lot <= 100000:
                    lot_size = hk_lot
            except ValueError:
                pass

        currency = (
            p[75]
            if market == "HK" and len(p) > 75 and p[75] in ("CNY", "USD")
            else market_to_currency(market)
        )

        entry: dict[str, Any] = {
            "ticker": it["ticker"],
            "tencentCode": tcode,
            "name": display_name,
            "market": market,
            "assetType": asset_type,
            "currency": currency,
            "price": price,
            "prevClose": prev_close if prev_close > 0 else price,
            "changePct": chg_pct,
            "lotSize": lot_size,
            "quoteTime": p[30] if len(p) > 30 else "",
        }

        for idx_num, key in [(5, "open"), (33, "high"), (34, "low"), (45, "marketCapBillion")]:
            val = parse_pos_float(p, idx_num)
            if val is not None:
                entry[key] = val

        for idx_num, key in [(9, "bid1"), (19, "ask1")]:
            if len(p) > idx_num and p[idx_num]:
                try:
                    v = float(p[idx_num])
                    if v >= 0:
                        entry[key] = v
                except ValueError:
                    pass

        raw_turnover = parse_pos_float(p, 37)
        if raw_turnover is not None:
            entry["turnoverNative"] = round(raw_turnover * 10000) if market == "CN" else round(raw_turnover)

        if asset_type == "stock" and len(p) > 39 and p[39]:
            try:
                pe_val = float(p[39])
                if pe_val != 0:
                    entry["pe"] = pe_val
            except ValueError:
                pass

        if market == "CN":
            if len(p) > 61 and p[61].strip():
                entry["securityKind"] = p[61].strip().upper()
            for idx_num, key in [(47, "limitUp"), (48, "limitDown"), (67, "high52w"), (68, "low52w")]:
                val = parse_pos_float(p, idx_num)
                if val is not None:
                    entry[key] = val
            if asset_type == "etf":
                iopv = parse_pos_float(p, 78) or parse_pos_float(p, 81)
                if iopv is not None:
                    entry["iopv"] = iopv
                parsed_prem: float | None = None
                if len(p) > 77 and p[77]:
                    try:
                        parsed_prem = float(p[77])
                    except ValueError:
                        parsed_prem = None
                if parsed_prem is not None:
                    entry["premiumRatePct"] = parsed_prem
                elif iopv:
                    entry["premiumRatePct"] = r2(((price - iopv) / iopv) * 100.0)
                entry["isQdii"] = is_qdii_security(it["ticker"], entry["name"], "etf")
        else:
            kind_idx = 63 if market == "HK" else 56
            if len(p) > kind_idx and p[kind_idx].strip():
                entry["securityKind"] = p[kind_idx].strip().upper()
            for idx_num, key in [(48, "high52w"), (49, "low52w")]:
                val = parse_pos_float(p, idx_num)
                if val is not None:
                    entry[key] = val
        quotes[it["ticker"]] = entry

    return quotes


def fetch_benchmark_history(existing: dict[str, list[dict[str, Any]]]) -> dict[str, list[dict[str, Any]]]:
    history = dict(existing or {})
    if yf is None:
        return history

    for sym in BENCHMARKS:
        try:
            df = yf.Ticker(sym).history(period="2y", auto_adjust=True)
            if df is not None and not df.empty:
                points = []
                for ts, row in df.iterrows():
                    close = float(row["Close"])
                    if close > 0:
                        points.append({"date": ts.strftime("%Y-%m-%d"), "close": round(close, 4)})
                if points:
                    history[sym] = points
        except Exception as e:
            print(f"[warn] Benchmark history fetch failed for {sym}: {e}")
    return history


def calc_fees_py(
    side: str,
    market: str,
    asset_type: str,
    currency: str,
    hk_channel: str | None,
    shares: int,
    price: float,
    fx_rate: float,
    config: dict[str, Any],
) -> dict[str, Any]:
    rates = config.get("commissionRates", {})
    gross_native = shares * price
    items: list[dict[str, Any]] = []
    cur_sym = "¥" if currency == "CNY" else ("HK$" if currency == "HKD" else "$")

    if market == "CN":
        comm = max(float(rates.get("cnMinCNY", 5)), gross_native * float(rates.get("cnRate", 0.00025)))
        items.append({"label": "券商佣金", "amountNative": r2(comm), "amountCNY": r2(comm), "rateDesc": "A股佣金", "explanation": "A股佣金"})
        if side == "sell" and asset_type == "stock":
            stamp = gross_native * 0.0005
            items.append({"label": "证券交易印花税", "amountNative": r2(stamp), "amountCNY": r2(stamp), "rateDesc": "0.05%", "explanation": "卖出股票印花税"})
        transfer = gross_native * 0.00001
        items.append({"label": "过户费", "amountNative": r2(transfer), "amountCNY": r2(transfer), "rateDesc": "0.001%", "explanation": "过户费"})
    elif market == "HK":
        if (hk_channel or config.get("defaultHkChannel", "connect")) == "connect":
            comm = max(float(rates.get("hkConnectMinHKD", 5)), gross_native * float(rates.get("hkConnectRate", 0.00025)))
            items.append({"label": "券商佣金（港股通）", "amountNative": r2(comm), "amountCNY": r2(comm * fx_rate), "rateDesc": "港股通佣金", "explanation": "港股通佣金"})
        else:
            comm = max(3.0, gross_native * 0.0003)
            plat = float(rates.get("hkOverseasPlatformHKD", 15))
            items.append({"label": "境外券商佣金", "amountNative": r2(comm), "amountCNY": r2(comm * fx_rate), "rateDesc": "0.03%", "explanation": "境外佣金"})
            items.append({"label": "平台使用费", "amountNative": r2(plat), "amountCNY": r2(plat * fx_rate), "rateDesc": f"{cur_sym}{plat}/笔", "explanation": "平台使用费"})
        if asset_type == "stock":
            stamp = float(math.ceil(gross_native * 0.001))
            items.append({"label": "香港印花税", "amountNative": r2(stamp), "amountCNY": r2(stamp * fx_rate), "rateDesc": "0.1%", "explanation": "香港印花税"})
        levies = gross_native * (0.0000565 + 0.000027 + 0.0000015) + min(100.0, max(2.0, gross_native * 0.00002))
        items.append({"label": "联交所与证监会杂费", "amountNative": r2(levies), "amountCNY": r2(levies * fx_rate), "rateDesc": "交易所杂费", "explanation": "港股杂费"})
    else:
        broker = max(float(rates.get("usMinUSD", 1.99)), shares * float(rates.get("usPerShareUSD", 0.0049)))
        items.append({"label": "佣金与平台费", "amountNative": r2(broker), "amountCNY": r2(broker * fx_rate), "rateDesc": "美股佣金/平台费", "explanation": "美股费用"})
        if side == "sell":
            # SEC Section 31 规费自 2025-05-14 起降至 $0/百万；仅计 FINRA TAF（约 $0.000166/股，上限 $8.30）
            taf = min(8.3, max(0.01, shares * 0.000166))
            items.append({"label": "FINRA 活动费（SEC 规费当前 $0）", "amountNative": r2(taf), "amountCNY": r2(taf * fx_rate), "rateDesc": "美股卖出监管规费", "explanation": "美股卖出规费"})

    fx_spread_rate = float(config.get("fxSpreadRate", 0.002))
    fx_spread_cny = 0.0
    if currency != "CNY" and fx_spread_rate > 0 and gross_native > 0:
        spread_native = r2(gross_native * fx_spread_rate)
        fx_spread_cny = r2(gross_native * fx_rate * fx_spread_rate)
        items.append({
            "label": "模拟换汇点差",
            "amountNative": spread_native,
            "amountCNY": fx_spread_cny,
            "rateDesc": f"单边 {fx_spread_rate * 100:.2f}%",
            "explanation": "跨币种换汇模拟点差",
        })

    total_native = r2(sum(i["amountNative"] for i in items))
    total_cny = r2(sum(i["amountCNY"] for i in items))
    eff_pct = r2((total_native / gross_native) * 100) if gross_native > 0 else 0.0
    return {
        "currency": currency,
        "items": items,
        "totalFeeNative": total_native,
        "totalFeeCNY": total_cny,
        "effectiveFeeRatePct": eff_pct,
        "fxSpreadCostCNY": fx_spread_cny,
        "estimatedOverseasCgtCNY": 0.0,
        "overseasTaxNote": "每日自动撮合生成，详情见模拟盘页面税务汇总表。",
        "dividendTaxHint": "",
    }


def fetch_next_earnings_dates(
    quotes: dict[str, dict[str, Any]],
    old_quotes: dict[str, dict[str, Any]],
    today_str: str,
) -> None:
    """为观察池及持仓个股补充下一期财报日 nextEarningsDate（供财报窗口防踩坑教练与持仓角标展示）。"""
    if yf is None:
        return
    for ticker, entry in quotes.items():
        if entry.get("assetType") != "stock":
            continue
        old_ed = (old_quotes.get(ticker) or {}).get("nextEarningsDate")
        if old_ed and old_ed >= today_str:
            entry["nextEarningsDate"] = old_ed
            continue
        yf_sym = ticker_to_yfinance(ticker, entry.get("market", "US"))
        try:
            cal = yf.Ticker(yf_sym).calendar
            ed_val = None
            if isinstance(cal, dict):
                ed_list = cal.get("Earnings Date")
                if isinstance(ed_list, list) and ed_list:
                    ed_val = ed_list[0]
                elif ed_list is not None:
                    ed_val = ed_list
            if ed_val is not None:
                iso = ed_val.strftime("%Y-%m-%d") if hasattr(ed_val, "strftime") else str(ed_val)[:10]
                if re.match(r"^\d{4}-\d{2}-\d{2}$", iso) and iso >= today_str:
                    entry["nextEarningsDate"] = iso
        except Exception:
            continue


def replay_fifo_state_py(
    ledger: dict[str, Any],
    as_of_date: str,
    exclude_order_id: str | None = None,
) -> dict[str, Any]:
    """严格按 FIFO 重放当前现金、其他挂单冻结、持仓批次、不可卖/未确认份额及年度境外盈亏。"""
    cash_cny = 0.0
    for cf in ledger.get("cashFlows") or []:
        cash_cny += float(cf.get("amountCNY", 0))

    events: list[tuple[str, int, str, dict[str, Any]]] = []
    for act in ledger.get("corporateActions") or []:
        if act.get("type") == "split" and float(act.get("value", 1)) > 0 and float(act.get("value", 1)) != 1.0:
            events.append((act.get("exDate", ""), 0, act.get("id", ""), act))
    for tx in ledger.get("transactions") or []:
        events.append((tx.get("tradeDate", ""), 1, tx.get("timestamp", ""), tx))
    events.sort(key=lambda e: (e[0], e[1], e[2]))

    positions: dict[str, dict[str, Any]] = {}
    ytd_overseas_by_year: dict[str, float] = {}
    config = ledger.get("config", {})

    for _, kind, _, ev in events:
        if kind == 0:
            st = positions.get(ev["ticker"])
            ratio = float(ev.get("value", 1))
            if st and ratio > 0:
                is_fund = st["assetType"] == "fund"
                for lot in st["lots"]:
                    lot["shares"] = r2(lot["shares"] * ratio) if is_fund else round(lot["shares"] * ratio)
                    lot["costNativePerShare"] = lot["costNativePerShare"] / ratio
                    lot["costCNYPerShare"] = lot["costCNYPerShare"] / ratio
            continue

        tx = ev
        cash_cny += float(tx.get("netCashImpactCNY", 0))
        tk = tx["ticker"]
        shares = float(tx["shares"])
        if tx["side"] == "buy":
            st = positions.setdefault(
                tk,
                {
                    "ticker": tk,
                    "name": tx.get("name", tk),
                    "market": tx.get("market", "US"),
                    "assetType": tx.get("assetType", "stock"),
                    "currency": tx.get("currency", "CNY"),
                    "hkChannel": tx.get("hkChannel"),
                    "lots": [],
                },
            )
            gross_native = float(tx.get("grossAmountNative", shares * float(tx["price"])))
            gross_cny = float(tx.get("grossAmountCNY", gross_native * float(tx.get("fxRateToCNY", 1.0))))
            fees = tx.get("fees") or {}
            fee_native = float(fees.get("totalFeeNative", 0.0))
            fee_cny = float(fees.get("totalFeeCNY", 0.0))
            st["lots"].append({
                "tradeDate": tx["tradeDate"],
                "shares": shares,
                "costNativePerShare": (gross_native + fee_native) / shares if shares > 0 else float(tx["price"]),
                "costCNYPerShare": (gross_cny + fee_cny) / shares if shares > 0 else float(tx["price"]),
                "fxRateToCNY": float(tx.get("fxRateToCNY", 1.0)),
                "hkChannel": tx.get("hkChannel"),
            })
            if tx.get("hkChannel"):
                st["hkChannel"] = tx["hkChannel"]
        else:
            st = positions.get(tk)
            if not st:
                continue
            remain = shares
            sold_cost_cny = 0.0
            is_fund = st["assetType"] == "fund"
            while remain > 1e-6 and st["lots"]:
                lot = st["lots"][0]
                take = min(lot["shares"], remain)
                sold_cost_cny += take * lot["costCNYPerShare"]
                lot["shares"] = r2(lot["shares"] - take) if is_fund else lot["shares"] - take
                remain = r2(remain - take) if is_fund else remain - take
                if lot["shares"] <= 1e-6:
                    st["lots"].pop(0)
            tx_realized_cny = r2(float(tx.get("netCashImpactCNY", 0)) - sold_cost_cny)
            eff_ch = tx.get("hkChannel") or st.get("hkChannel") or config.get("defaultHkChannel", "connect")
            if tx.get("market") == "US" or (tx.get("market") == "HK" and eff_ch == "overseas"):
                yr = str(tx.get("tradeDate", ""))[:4]
                ytd_overseas_by_year[yr] = r2(ytd_overseas_by_year.get(yr, 0.0) + tx_realized_cny)
            if not st["lots"]:
                del positions[tk]

    other_frozen_cash = 0.0
    other_frozen_sell: dict[str, float] = {}
    for ord_item in ledger.get("pendingOrders") or []:
        if ord_item.get("status") != "pending":
            continue
        if exclude_order_id and ord_item.get("id") == exclude_order_id:
            continue
        if ord_item.get("side") == "buy":
            other_frozen_cash += max(0.0, float(ord_item.get("reservedCashCNY", 0.0)))
        else:
            tk = ord_item["ticker"]
            other_frozen_sell[tk] = other_frozen_sell.get(tk, 0.0) + float(ord_item.get("shares", 0.0))

    return {
        "cashCNY": r2(cash_cny),
        "otherFrozenCashCNY": r2(other_frozen_cash),
        "positions": positions,
        "otherFrozenSell": other_frozen_sell,
        "ytdOverseasByYear": ytd_overseas_by_year,
        "asOfDate": as_of_date,
    }


def compute_fifo_sell_details_py(
    lots: list[dict[str, Any]],
    shares: float,
    sell_price: float,
    fx_rate: float,
    trade_date: str,
    market: str,
    asset_type: str,
    currency: str,
    hk_channel: str | None,
    share_class: str,
    ytd_overseas_before: float,
    config: dict[str, Any],
) -> dict[str, Any]:
    remain = shares
    sold_cost_native = 0.0
    sold_cost_cny = 0.0
    sold_weighted_fx = 0.0
    lot_breakdown: list[dict[str, Any]] = []

    for lot in lots:
        if remain <= 1e-6:
            break
        take = min(lot["shares"], remain)
        if take <= 0:
            continue
        hold_days = days_between_iso(lot["tradeDate"], trade_date)
        sold_cost_native += take * lot["costNativePerShare"]
        sold_cost_cny += take * lot["costCNYPerShare"]
        sold_weighted_fx += take * lot["fxRateToCNY"]
        lot_breakdown.append({
            "buyDate": lot["tradeDate"],
            "shares": r2(take) if asset_type == "fund" else int(round(take)),
            "holdingDays": hold_days,
            "costNativePerShare": lot["costNativePerShare"],
            "costCNYPerShare": lot["costCNYPerShare"],
            "fxRateToCNY": lot["fxRateToCNY"],
        })
        remain = r2(remain - take) if asset_type == "fund" else remain - take

    gross_native = r2(shares * sell_price)
    gross_cny = r2(gross_native * fx_rate)

    if asset_type == "fund":
        penalty_fee = 0.0
        regular_fee = 0.0
        penalty_shares = 0.0
        for lb in lot_breakdown:
            lot_gross = lb["shares"] * sell_price
            if lb["holdingDays"] < 7:
                penalty_fee += lot_gross * 0.015
                penalty_shares += lb["shares"]
            elif share_class == "A" and lb["holdingDays"] < 365:
                regular_fee += lot_gross * 0.001
        items: list[dict[str, Any]] = []
        if penalty_fee > 0:
            items.append({
                "label": "短期惩罚性赎回费（< 7天）",
                "amountNative": r2(penalty_fee),
                "amountCNY": r2(penalty_fee),
                "rateDesc": f"1.50%（涉及 {penalty_shares:.2f} 份）",
                "explanation": "公募基金持有不满 7 个自然日强制收取 1.5% 惩罚性赎回费。",
            })
        if regular_fee > 0 or penalty_fee == 0:
            items.append({
                "label": f"基金赎回费（{share_class}类）",
                "amountNative": r2(regular_fee),
                "amountCNY": r2(regular_fee),
                "rateDesc": "0%" if regular_fee == 0 else "0.10%",
                "explanation": "场外基金赎回费",
            })
        total_fee = r2(sum(it["amountCNY"] for it in items))
        fees = {
            "currency": "CNY",
            "items": items,
            "totalFeeNative": total_fee,
            "totalFeeCNY": total_fee,
            "effectiveFeeRatePct": r2((total_fee / gross_cny) * 100) if gross_cny > 0 else 0.0,
            "estimatedOverseasCgtCNY": 0.0,
            "overseasTaxNote": "境内公募/QDII基金差价免个税。",
            "dividendTaxHint": "",
        }
    else:
        fees = calc_fees_py(
            "sell",
            market,
            asset_type,
            currency,
            hk_channel,
            int(round(shares)),
            sell_price,
            fx_rate,
            config,
        )

    proceeds_native = r2(gross_native - fees["totalFeeNative"])
    proceeds_cny = r2(gross_cny - fees["totalFeeCNY"])
    realized_native = r2(proceeds_native - r2(sold_cost_native))
    realized_cny = r2(proceeds_cny - r2(sold_cost_cny))
    matched = shares - remain
    avg_buy_fx = (sold_weighted_fx / matched) if matched > 0 else fx_rate
    avg_cost_native = (sold_cost_native / matched) if matched > 0 else sell_price
    price_pnl_cny = r2((sell_price - avg_cost_native) * matched * avg_buy_fx - fees["totalFeeCNY"])
    fx_pnl_cny = r2(realized_cny - price_pnl_cny)

    eff_ch = hk_channel or config.get("defaultHkChannel", "connect")
    is_overseas_taxable = market == "US" or (market == "HK" and eff_ch == "overseas")
    inc_tax = 0.0
    if is_overseas_taxable and config.get("applyOverseasCgt", True):
        tax_before = max(0.0, ytd_overseas_before) * 0.2
        tax_after = max(0.0, ytd_overseas_before + realized_cny) * 0.2
        inc_tax = r2(max(0.0, tax_after - tax_before))
    fees["estimatedOverseasCgtCNY"] = inc_tax

    return {
        "grossNative": gross_native,
        "grossCNY": gross_cny,
        "fees": fees,
        "proceedsCNY": proceeds_cny,
        "realizedNative": realized_native,
        "realizedCNY": realized_cny,
        "fxPnlCNY": fx_pnl_cny,
        "estimatedTaxCNY": inc_tax,
        "lotBreakdown": lot_breakdown,
    }


def match_pending_orders_py(
    ledger: dict[str, Any],
    quotes: dict[str, dict[str, Any]],
    fx_rates: dict[str, float],
    today_str: str,
) -> bool:
    pending_orders: list[dict[str, Any]] = ledger.get("pendingOrders") or []
    if not any(o.get("status") == "pending" for o in pending_orders):
        return False

    changed = False
    now_utc = datetime.now(timezone.utc)
    now_iso = now_utc.isoformat()
    config = ledger.get("config", {})
    fill_seq = 0

    for order in pending_orders:
        if order.get("status") != "pending":
            continue
        ticker = order["ticker"]
        market = order.get("market", "US")
        market_today_str = get_market_today_iso(market, now_utc)
        q = quotes.get(ticker)
        eligible_date = order.get("eligibleFromDate") or order.get("submittedDate") or market_today_str
        expires_date = order.get("expiresDate")

        # 场外公募基金 / 场外 QDII：按最新已公布净值日 >= eligible_date 自动确认
        if order.get("assetType") == "fund":
            nav_date = (q.get("navDate") or extract_quote_date(q.get("quoteTime", ""))) if q else None
            if q and nav_date and nav_date >= eligible_date and float(q.get("price", 0)) > 0:
                nav = float(q["price"])
                share_class = q.get("fundShareClass") or ("C" if SHARE_CLASS_C_RE.search(order["name"]) else "A")
                state = replay_fifo_state_py(ledger, nav_date, exclude_order_id=order["id"])

                if order["side"] == "buy":
                    total_pay = r2(float(order.get("orderAmountCNY") or order.get("reservedCashCNY") or 0))
                    spendable = r2(state["cashCNY"] - state["otherFrozenCashCNY"])
                    if total_pay > spendable + 0.01:
                        order["status"] = "cancelled"
                        order["resolvedAt"] = now_iso
                        order["resolvedReason"] = f"可用现金不足 ¥{total_pay:.2f}，基金申购自动撤单"
                        changed = True
                        continue
                    sub_rate = 0.0 if share_class == "C" else 0.0012
                    net_sub = r2(total_pay / (1.0 + sub_rate))
                    sub_fee = r2(total_pay - net_sub)
                    shares_f = r2(net_sub / nav)
                    fees = {
                        "currency": "CNY",
                        "items": [{"label": f"基金申购费（{share_class}类）", "amountNative": sub_fee, "amountCNY": sub_fee, "rateDesc": "0%" if share_class == "C" else "0.12%", "explanation": "场外基金申购费"}],
                        "totalFeeNative": sub_fee,
                        "totalFeeCNY": sub_fee,
                        "effectiveFeeRatePct": r2((sub_fee / total_pay) * 100) if total_pay > 0 else 0.0,
                        "estimatedOverseasCgtCNY": 0.0,
                        "overseasTaxNote": "境内公募/QDII基金差价免个税。",
                        "dividendTaxHint": "",
                    }
                    fill_seq += 1
                    tx_id = f"tx-auto-{int(now_utc.timestamp() * 1000)}-{fill_seq}-{secrets.token_hex(2)}"
                    tx = {
                        "id": tx_id,
                        "timestamp": now_iso,
                        "tradeDate": nav_date,
                        "side": "buy",
                        "orderType": "market",
                        "ticker": ticker,
                        "tencentCode": order.get("tencentCode") or ticker_to_tencent(ticker, "CN", "fund"),
                        "name": q.get("name") or order["name"],
                        "market": "CN",
                        "assetType": "fund",
                        "currency": "CNY",
                        "lotSize": 1,
                        "shares": shares_f,
                        "price": nav,
                        "fxRateToCNY": 1.0,
                        "grossAmountNative": net_sub,
                        "grossAmountCNY": net_sub,
                        "fees": fees,
                        "netCashImpactCNY": -total_pay,
                        "thesis": order.get("thesis") or "场外基金自动净值确认",
                        "exitCondition": order.get("exitCondition"),
                        "linkedBriefId": order.get("linkedBriefId"),
                        "linkedBriefType": order.get("linkedBriefType"),
                        "linkedBriefTitle": order.get("linkedBriefTitle"),
                        "coachWarningsAck": order.get("coachWarningsAck") or [],
                        "fromPendingOrderId": order["id"],
                    }
                    ledger.setdefault("transactions", []).append(tx)
                    order["status"] = "filled"
                    order["resolvedAt"] = now_iso
                    order["resolvedReason"] = f"每日流水线按 {nav_date} 净值 ¥{nav:.4f} 确认申购 {shares_f:.2f} 份"
                    order["filledTransactionId"] = tx_id
                    changed = True
                    print(f"[ok] Confirmed OTC fund sub {order['id']} ({ticker} {shares_f}@{nav})")
                else:
                    pos = state["positions"].get(ticker)
                    shares_f = r2(float(order["shares"]))
                    total_held = r2(sum(l["shares"] for l in pos["lots"])) if pos else 0.0
                    other_frozen = state["otherFrozenSell"].get(ticker, 0.0)
                    qdii_fund = is_qdii_security(ticker, q.get("name") or order["name"], "fund")
                    min_confirm_days = 2 if qdii_fund else 1
                    unconfirmed = sum(
                        l["shares"] for l in (pos["lots"] if pos else [])
                        if days_between_iso(l["tradeDate"], nav_date) < min_confirm_days
                    )
                    avail_shares = r2(total_held - unconfirmed - other_frozen)
                    if not pos or shares_f > avail_shares + 0.01:
                        order["status"] = "cancelled"
                        order["resolvedAt"] = now_iso
                        order["resolvedReason"] = "当前可赎回份额不足，场外基金赎回自动撤单"
                        changed = True
                        continue

                    sell_info = compute_fifo_sell_details_py(
                        lots=pos["lots"],
                        shares=shares_f,
                        sell_price=nav,
                        fx_rate=1.0,
                        trade_date=nav_date,
                        market="CN",
                        asset_type="fund",
                        currency="CNY",
                        hk_channel=None,
                        share_class=share_class,
                        ytd_overseas_before=0.0,
                        config=config,
                    )
                    fill_seq += 1
                    tx_id = f"tx-auto-{int(now_utc.timestamp() * 1000)}-{fill_seq}-{secrets.token_hex(2)}"
                    tx = {
                        "id": tx_id,
                        "timestamp": now_iso,
                        "tradeDate": nav_date,
                        "side": "sell",
                        "orderType": "market",
                        "ticker": ticker,
                        "tencentCode": order.get("tencentCode") or ticker_to_tencent(ticker, "CN", "fund"),
                        "name": q.get("name") or order["name"],
                        "market": "CN",
                        "assetType": "fund",
                        "currency": "CNY",
                        "lotSize": 1,
                        "shares": shares_f,
                        "price": nav,
                        "fxRateToCNY": 1.0,
                        "grossAmountNative": sell_info["grossNative"],
                        "grossAmountCNY": sell_info["grossCNY"],
                        "fees": sell_info["fees"],
                        "netCashImpactCNY": sell_info["proceedsCNY"],
                        "realizedPnlNative": sell_info["realizedNative"],
                        "realizedPnlCNY": sell_info["realizedCNY"],
                        "fxPnlCNY": 0.0,
                        "estimatedChinaTaxCNY": 0.0,
                        "lotBreakdown": sell_info["lotBreakdown"],
                        "thesis": order.get("thesis") or "场外基金自动净值赎回确认",
                        "exitCondition": order.get("exitCondition"),
                        "linkedBriefId": order.get("linkedBriefId"),
                        "linkedBriefType": order.get("linkedBriefType"),
                        "linkedBriefTitle": order.get("linkedBriefTitle"),
                        "coachWarningsAck": order.get("coachWarningsAck") or [],
                        "fromPendingOrderId": order["id"],
                    }
                    ledger.setdefault("transactions", []).append(tx)
                    order["status"] = "filled"
                    order["resolvedAt"] = now_iso
                    order["resolvedReason"] = f"每日流水线按 {nav_date} 净值 ¥{nav:.4f} 确认赎回，实得 ¥{sell_info['proceedsCNY']:.2f}"
                    order["filledTransactionId"] = tx_id
                    changed = True
                    print(f"[ok] Confirmed OTC fund redeem {order['id']} ({ticker} {shares_f}@{nav})")
                continue
            if expires_date and market_today_str > expires_date:
                order["status"] = "expired"
                order["resolvedAt"] = now_iso
                order["resolvedReason"] = f"超过 {expires_date} 未获取到净值，委托自动撤单"
                changed = True
            continue

        q_date = extract_quote_date(q.get("quoteTime", "")) if q else None
        same_day_created = bool(q_date and q_date == order.get("submittedDate"))

        fill_price: float | None = None
        if q and q_date and q_date >= eligible_date and (not expires_date or q_date <= expires_date):
            day_open = float(q.get("open") or q["price"])
            day_high = float(q.get("high") or q["price"])
            day_low = float(q.get("low") or q["price"])
            cur_px = float(q["price"])
            limit_up = q.get("limitUp")
            limit_down = q.get("limitDown")

            if order["side"] == "buy":
                sealed_up = bool(limit_up and day_low >= float(limit_up) * 0.9995)
                if not sealed_up:
                    if order.get("orderType") == "market":
                        if not same_day_created:
                            fill_price = day_open
                    elif order.get("limitPrice"):
                        lp = float(order["limitPrice"])
                        ask1 = float(q.get("ask1") or cur_px)
                        if not same_day_created and day_open <= lp:
                            fill_price = day_open
                        elif ask1 <= lp or cur_px <= lp:
                            fill_price = min(lp, cur_px)
                        elif not same_day_created and day_low <= lp:
                            fill_price = lp
            else:
                sealed_down = bool(limit_down and day_high <= float(limit_down) * 1.0005)
                if not sealed_down:
                    if order.get("orderType") == "market":
                        if not same_day_created:
                            fill_price = day_open
                    elif order.get("limitPrice"):
                        lp = float(order["limitPrice"])
                        bid1 = float(q.get("bid1") or cur_px)
                        if not same_day_created and day_open >= lp:
                            fill_price = day_open
                        elif bid1 >= lp or cur_px >= lp:
                            fill_price = max(lp, cur_px)
                        elif not same_day_created and day_high >= lp:
                            fill_price = lp

        if fill_price is not None and fill_price > 0:
            fill_date = q_date or market_today_str
            shares = int(order["shares"])
            currency = order.get("currency", "CNY")
            fx_rate = float(fx_rates.get(currency, order.get("fxRateAtOrder", 1.0)))
            state = replay_fifo_state_py(ledger, fill_date, exclude_order_id=order["id"])

            if order["side"] == "buy":
                gross_native = r2(shares * fill_price)
                gross_cny = r2(gross_native * fx_rate)
                fees = calc_fees_py(
                    "buy",
                    market,
                    order.get("assetType", "stock"),
                    currency,
                    order.get("hkChannel"),
                    shares,
                    fill_price,
                    fx_rate,
                    config,
                )
                total_cost = r2(gross_cny + fees["totalFeeCNY"])
                spendable = r2(state["cashCNY"] - state["otherFrozenCashCNY"])
                if total_cost > spendable + 0.01:
                    order["status"] = "cancelled"
                    order["resolvedAt"] = now_iso
                    order["resolvedReason"] = f"开盘跳空或汇率变动导致所需资金 ¥{total_cost:.2f} 超出可用现金，自动撤单"
                    changed = True
                    continue

                fill_seq += 1
                tx_id = f"tx-auto-{int(now_utc.timestamp() * 1000)}-{fill_seq}-{secrets.token_hex(2)}"
                tx: dict[str, Any] = {
                    "id": tx_id,
                    "timestamp": now_iso,
                    "tradeDate": fill_date,
                    "side": "buy",
                    "orderType": order.get("orderType", "limit"),
                    "limitPrice": order.get("limitPrice"),
                    "ticker": ticker,
                    "tencentCode": order.get("tencentCode") or ticker_to_tencent(ticker, market),
                    "name": q.get("name") or order["name"],
                    "market": market,
                    "assetType": order.get("assetType", "stock"),
                    "currency": currency,
                    "hkChannel": order.get("hkChannel"),
                    "lotSize": int(order.get("lotSize", 1)),
                    "shares": shares,
                    "price": fill_price,
                    "fxRateToCNY": fx_rate,
                    "fxSpreadCostCNY": fees.get("fxSpreadCostCNY", 0.0),
                    "grossAmountNative": gross_native,
                    "grossAmountCNY": gross_cny,
                    "fees": fees,
                    "netCashImpactCNY": -total_cost,
                    "thesis": order.get("thesis") or "挂单自动撮合成交",
                    "exitCondition": order.get("exitCondition"),
                    "linkedBriefId": order.get("linkedBriefId"),
                    "linkedBriefType": order.get("linkedBriefType"),
                    "linkedBriefTitle": order.get("linkedBriefTitle"),
                    "coachWarningsAck": order.get("coachWarningsAck") or [],
                    "fromPendingOrderId": order["id"],
                }
            else:
                pos = state["positions"].get(ticker)
                total_held = sum(l["shares"] for l in pos["lots"]) if pos else 0.0
                other_frozen = state["otherFrozenSell"].get(ticker, 0.0)
                t1_locked = 0.0
                if pos and market == "CN" and not is_cn_t0_etf(ticker, q.get("name") or order["name"], order.get("assetType", "stock")):
                    t1_locked = sum(l["shares"] for l in pos["lots"] if l["tradeDate"] >= fill_date)
                avail_shares = total_held - t1_locked - other_frozen
                if not pos or shares > avail_shares + 1e-6:
                    order["status"] = "cancelled"
                    order["resolvedAt"] = now_iso
                    order["resolvedReason"] = "当前可卖持仓不足，卖出委托自动撤销"
                    changed = True
                    continue

                fill_year = fill_date[:4]
                ytd_before = state["ytdOverseasByYear"].get(fill_year, 0.0)
                sell_info = compute_fifo_sell_details_py(
                    lots=pos["lots"],
                    shares=float(shares),
                    sell_price=fill_price,
                    fx_rate=fx_rate,
                    trade_date=fill_date,
                    market=market,
                    asset_type=order.get("assetType", "stock"),
                    currency=currency,
                    hk_channel=order.get("hkChannel") or pos.get("hkChannel"),
                    share_class="A",
                    ytd_overseas_before=ytd_before,
                    config=config,
                )
                fill_seq += 1
                tx_id = f"tx-auto-{int(now_utc.timestamp() * 1000)}-{fill_seq}-{secrets.token_hex(2)}"
                tx = {
                    "id": tx_id,
                    "timestamp": now_iso,
                    "tradeDate": fill_date,
                    "side": "sell",
                    "orderType": order.get("orderType", "limit"),
                    "limitPrice": order.get("limitPrice"),
                    "ticker": ticker,
                    "tencentCode": order.get("tencentCode") or ticker_to_tencent(ticker, market),
                    "name": q.get("name") or order["name"],
                    "market": market,
                    "assetType": order.get("assetType", "stock"),
                    "currency": currency,
                    "hkChannel": order.get("hkChannel") or pos.get("hkChannel"),
                    "lotSize": int(order.get("lotSize", 1)),
                    "shares": shares,
                    "price": fill_price,
                    "fxRateToCNY": fx_rate,
                    "fxSpreadCostCNY": sell_info["fees"].get("fxSpreadCostCNY", 0.0),
                    "grossAmountNative": sell_info["grossNative"],
                    "grossAmountCNY": sell_info["grossCNY"],
                    "fees": sell_info["fees"],
                    "netCashImpactCNY": sell_info["proceedsCNY"],
                    "realizedPnlNative": sell_info["realizedNative"],
                    "realizedPnlCNY": sell_info["realizedCNY"],
                    "fxPnlCNY": sell_info["fxPnlCNY"],
                    "estimatedChinaTaxCNY": sell_info["estimatedTaxCNY"],
                    "lotBreakdown": sell_info["lotBreakdown"],
                    "thesis": order.get("thesis") or "挂单自动撮合成交",
                    "exitCondition": order.get("exitCondition"),
                    "linkedBriefId": order.get("linkedBriefId"),
                    "linkedBriefType": order.get("linkedBriefType"),
                    "linkedBriefTitle": order.get("linkedBriefTitle"),
                    "coachWarningsAck": order.get("coachWarningsAck") or [],
                    "fromPendingOrderId": order["id"],
                }

            ledger.setdefault("transactions", []).append(tx)
            order["status"] = "filled"
            order["resolvedAt"] = now_iso
            order["resolvedReason"] = f"每日流水线按 {fill_price} 撮合成交（{fill_date}）"
            order["filledTransactionId"] = tx_id
            changed = True
            print(f"[ok] Auto-matched pending order {order['id']} ({order['side']} {ticker} @{fill_price})")
            continue

        if expires_date and market_today_str > expires_date:
            order["status"] = "expired"
            order["resolvedAt"] = now_iso
            order["resolvedReason"] = f"委托已过 {expires_date} 有效期未成交，自动撤单"
            changed = True
            print(f"[ok] Expired pending order {order['id']} ({ticker})")

    if changed:
        ledger["updatedAt"] = now_iso
    return changed


def replay_holdings_before_date(ledger: dict[str, Any], ticker: str, ex_date: str) -> tuple[float, dict[str, Any] | None]:
    """计算在除权除息日 ex_date 开盘前，用户持有的某标的有效股数/份额与元信息。"""
    shares = 0.0
    meta: dict[str, Any] | None = None
    events: list[tuple[str, int, dict[str, Any]]] = []
    for act in ledger.get("corporateActions") or []:
        if act.get("ticker") == ticker and act.get("type") == "split" and act.get("exDate", "") < ex_date:
            events.append((act["exDate"], 0, act))
    for tx in ledger.get("transactions") or []:
        if tx.get("ticker") == ticker and tx.get("tradeDate", "") < ex_date:
            events.append((tx["tradeDate"], 1, tx))
    events.sort(key=lambda x: (x[0], x[1]))

    for _, kind, ev in events:
        if kind == 0:
            ratio = float(ev.get("value", 1))
            if ratio > 0:
                shares = round(shares * ratio, 4)
        else:
            meta = ev
            if ev["side"] == "buy":
                shares += float(ev["shares"])
            else:
                shares = max(0.0, shares - float(ev["shares"]))
    return shares, meta


def sync_corporate_actions_py(
    ledger: dict[str, Any],
    fx_rates: dict[str, float],
    fx_history: dict[str, list[dict[str, Any]]],
    today_str: str,
) -> bool:
    """自动检测当前曾买入标的的真实分红与拆股事件，幂等入账至 ledger.json。"""
    if yf is None:
        return False
    txs = ledger.get("transactions") or []
    if not txs:
        return False

    earliest_buy: dict[str, tuple[str, dict[str, Any]]] = {}
    for tx in txs:
        if tx.get("side") != "buy":
            continue
        tk = tx["ticker"]
        dt = tx.get("tradeDate", "")
        if tk not in earliest_buy or dt < earliest_buy[tk][0]:
            earliest_buy[tk] = (dt, tx)

    existing_ids = {a.get("id") for a in (ledger.get("corporateActions") or [])}
    config = ledger.get("config", {})
    has_w8ben = bool(config.get("hasW8Ben", True))
    changed = False

    for ticker, (first_buy_date, sample_tx) in earliest_buy.items():
        if sample_tx.get("assetType") == "fund":
            continue
        market = sample_tx.get("market", "US")
        yf_sym = ticker_to_yfinance(ticker, market)
        try:
            actions = yf.Ticker(yf_sym).actions
            if actions is None or actions.empty:
                continue
        except Exception as e:
            print(f"[warn] Corporate actions fetch failed for {yf_sym}: {e}")
            continue

        # 预收集该标的的全部历史拆股事件，用于把 yfinance 复权后的历史每股分红还原为除息日当天的真实每股派息
        future_splits: list[tuple[str, float]] = []
        for ts, row in actions.iterrows():
            sp = float(row.get("Stock Splits", 0) or 0)
            if sp > 0 and sp != 1.0:
                future_splits.append((ts.strftime("%Y-%m-%d"), sp))

        for ts, row in actions.iterrows():
            ex_date = ts.strftime("%Y-%m-%d")
            if ex_date <= first_buy_date or ex_date > today_str:
                continue

            split_ratio = float(row.get("Stock Splits", 0) or 0)
            if split_ratio > 0 and split_ratio != 1.0:
                act_id = f"split-{ticker}-{ex_date}"
                if act_id not in existing_ids:
                    eligible_shares, meta = replay_holdings_before_date(ledger, ticker, ex_date)
                    if eligible_shares > 0 and meta:
                        action_ev = {
                            "id": act_id,
                            "type": "split",
                            "exDate": ex_date,
                            "ticker": ticker,
                            "name": meta.get("name", ticker),
                            "market": market,
                            "currency": meta.get("currency", market_to_currency(market)),
                            "value": round(split_ratio, 6),
                            "sharesEligible": eligible_shares,
                            "fxRateToCNY": float(fx_rates.get(meta.get("currency", "CNY"), 1.0)),
                            "note": f"{meta.get('name', ticker)} 除权拆股（比例 {split_ratio:g}:1），持仓股数与成本已自动复权",
                        }
                        ledger.setdefault("corporateActions", []).append(action_ev)
                        existing_ids.add(act_id)
                        changed = True
                        print(f"[ok] Recorded split {act_id} (ratio={split_ratio})")

            raw_div_adj = float(row.get("Dividends", 0) or 0)
            if raw_div_adj > 0:
                # 若除息日之后发生过拆股，将复权分红乘回后续累计拆股倍数，还原除息日实际每股现金分红
                post_split_factor = 1.0
                for sp_date, sp_ratio in future_splits:
                    if sp_date > ex_date:
                        post_split_factor *= sp_ratio
                div_per_share = raw_div_adj * post_split_factor
                act_id = f"div-{ticker}-{ex_date}"
                if act_id not in existing_ids:
                    eligible_shares, meta = replay_holdings_before_date(ledger, ticker, ex_date)
                    if eligible_shares > 0 and meta:
                        currency = meta.get("currency", market_to_currency(market))
                        fx = (
                            1.0
                            if currency == "CNY"
                            else (find_closest_series(fx_history.get(currency, []), ex_date) or float(fx_rates.get(currency, 1.0)))
                        )
                        gross_native = r2(eligible_shares * div_per_share)
                        gross_cny = r2(gross_native * fx)
                        withholding_cny = 0.0
                        domestic_due_cny = 0.0
                        hk_ch = meta.get("hkChannel") or config.get("defaultHkChannel", "connect")

                        if market == "HK" and hk_ch == "connect":
                            withholding_cny = r2(gross_cny * 0.2)
                        elif market == "HK" and hk_ch == "overseas":
                            domestic_due_cny = r2(gross_cny * 0.2)
                        elif market == "US":
                            if ticker.upper() == "TSM":
                                # 台积电 ADR 属台湾注册发行人，台湾源头预扣 21%（可全额抵免国内 20% 股息税）
                                withholding_cny = r2(gross_cny * 0.21)
                            elif has_w8ben:
                                withholding_cny = r2(gross_cny * 0.1)
                                domestic_due_cny = r2(gross_cny * 0.1)
                            else:
                                withholding_cny = r2(gross_cny * 0.3)

                        net_cash_cny = r2(max(0.0, gross_cny - withholding_cny))
                        sym = "¥" if currency == "CNY" else ("HK$" if currency == "HKD" else "$")
                        note = f"{meta.get('name', ticker)} 自动除息分红（{sym}{div_per_share:g}/股 × {eligible_shares}股）"
                        action_ev = {
                            "id": act_id,
                            "type": "dividend",
                            "exDate": ex_date,
                            "ticker": ticker,
                            "name": meta.get("name", ticker),
                            "market": market,
                            "currency": currency,
                            "value": round(div_per_share, 6),
                            "sharesEligible": eligible_shares,
                            "fxRateToCNY": round(fx, 4),
                            "grossAmountNative": gross_native,
                            "grossAmountCNY": gross_cny,
                            "withholdingTaxCNY": withholding_cny,
                            "domesticDividendTaxDueCNY": domestic_due_cny,
                            "netCashCNY": net_cash_cny,
                            "note": note,
                        }
                        ledger.setdefault("corporateActions", []).append(action_ev)
                        ledger.setdefault("cashFlows", []).append({
                            "id": f"cf-{act_id}",
                            "date": ex_date,
                            "type": "dividend",
                            "amountCNY": net_cash_cny,
                            "note": note,
                            "ticker": ticker,
                        })
                        existing_ids.add(act_id)
                        changed = True
                        print(f"[ok] Recorded dividend {act_id} (+{net_cash_cny} CNY)")

    if changed:
        ledger["updatedAt"] = datetime.now(timezone.utc).isoformat()
    return changed


def compute_today_snapshot(
    ledger: dict[str, Any],
    quotes: dict[str, dict[str, Any]],
    fx_rates: dict[str, float],
    existing_snapshots: list[dict[str, Any]],
    today_str: str,
) -> dict[str, Any]:
    cash_cny = 0.0
    net_invested_cny = 0.0
    for cf in ledger.get("cashFlows", []):
        if cf.get("date", "") > today_str:
            continue
        amt = float(cf.get("amountCNY", 0))
        cash_cny += amt
        if cf.get("type") not in ("dividend", "tax_payment"):
            net_invested_cny += amt

    # 按时间顺序交错重放拆股事件与交易流水（仅统计 <= today_str）
    events: list[tuple[str, int, str, dict[str, Any]]] = []
    for act in ledger.get("corporateActions") or []:
        if act.get("type") == "split" and float(act.get("value", 1)) > 0 and act.get("exDate", "") <= today_str:
            events.append((act.get("exDate", ""), 0, act.get("id", ""), act))
    for tx in ledger.get("transactions") or []:
        if tx.get("tradeDate", "") <= today_str:
            events.append((tx.get("tradeDate", ""), 1, tx.get("timestamp", ""), tx))
    events.sort(key=lambda e: (e[0], e[1], e[2]))

    holdings: dict[str, dict[str, Any]] = {}
    for _, kind, _, ev in events:
        if kind == 0:
            pos = holdings.get(ev["ticker"])
            ratio = float(ev.get("value", 1))
            if pos and ratio > 0:
                pos["shares"] = r2(pos["shares"] * ratio) if pos.get("assetType") == "fund" else round(pos["shares"] * ratio)
                pos["lastPrice"] = pos["lastPrice"] / ratio
            continue

        tx = ev
        cash_cny += float(tx.get("netCashImpactCNY", 0))
        ticker = tx["ticker"]
        shares = float(tx["shares"])
        if tx["side"] == "buy":
            pos = holdings.setdefault(
                ticker,
                {
                    "shares": 0.0,
                    "currency": tx.get("currency", "CNY"),
                    "assetType": tx.get("assetType", "stock"),
                    "lastPrice": float(tx["price"]),
                },
            )
            pos["shares"] += shares
            pos["lastPrice"] = float(tx["price"])
        else:
            pos = holdings.get(ticker)
            if pos:
                pos["shares"] = max(0.0, pos["shares"] - shares)
                if pos["shares"] <= 1e-6:
                    del holdings[ticker]

    holdings_value_cny = 0.0
    for ticker, pos in holdings.items():
        q = quotes.get(ticker)
        price = float(q["price"]) if q else pos["lastPrice"]
        fx = float(fx_rates.get(pos["currency"], 1.0))
        holdings_value_cny += pos["shares"] * price * fx

    total_assets_cny = round(cash_cny + holdings_value_cny, 2)
    cash_cny = round(cash_cny, 2)
    holdings_value_cny = round(holdings_value_cny, 2)
    net_invested_cny = round(net_invested_cny, 2)

    prev_snaps = [s for s in existing_snapshots if s.get("date", "") < today_str]
    prev_snaps.sort(key=lambda s: s["date"])
    if prev_snaps and float(prev_snaps[-1].get("totalAssetsCNY", 0)) > 0:
        prev = prev_snaps[-1]
        prev_assets = float(prev["totalAssetsCNY"])
        prev_invested = float(prev.get("netInvestedCNY", prev_assets))
        prev_twr = float(prev.get("twrIndex", 1.0))
        cf_today = net_invested_cny - prev_invested
        denom = prev_assets + max(0.0, cf_today)
        period_ret = (total_assets_cny - (prev_assets + cf_today)) / denom if denom > 0 else 0.0
        twr_index = round(prev_twr * (1.0 + period_ret), 6)
    else:
        twr_index = round(total_assets_cny / net_invested_cny, 6) if net_invested_cny > 0 else 1.0

    return {
        "date": today_str,
        "totalAssetsCNY": total_assets_cny,
        "cashCNY": cash_cny,
        "holdingsValueCNY": holdings_value_cny,
        "netInvestedCNY": net_invested_cny,
        "twrIndex": twr_index,
    }


def main() -> None:
    PORTFOLIO_DIR.mkdir(parents=True, exist_ok=True)
    # 统一使用北京时间（UTC+8）记录快照日期，与每日/每周流水线口径保持一致
    today_str = datetime.now(TZ_CN).strftime("%Y-%m-%d")

    watchlist = json.loads(WATCHLIST_PATH.read_text(encoding="utf-8")) if WATCHLIST_PATH.exists() else {"companies": []}
    ledger = json.loads(LEDGER_PATH.read_text(encoding="utf-8")) if LEDGER_PATH.exists() else {"cashFlows": [], "transactions": []}
    old_cache = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {}
    old_snaps_store = json.loads(SNAPSHOTS_PATH.read_text(encoding="utf-8")) if SNAPSHOTS_PATH.exists() else {"snapshots": []}

    targets_by_ticker: dict[str, dict[str, Any]] = {}
    for etf in POPULAR_ETFS + POPULAR_OTC_FUNDS:
        targets_by_ticker[etf["ticker"]] = etf

    for comp in watchlist.get("companies", []):
        ticker = comp["ticker"]
        market = comp.get("market", "US")
        if market not in ("CN", "HK", "US"):
            continue
        targets_by_ticker[ticker] = {
            "ticker": ticker,
            "tencentCode": ticker_to_tencent(ticker, market),
            "name": comp.get("name", ticker),
            "market": market,
            "assetType": "stock",
        }

    for tx in ledger.get("transactions", []):
        ticker = tx["ticker"]
        market = tx.get("market", "US")
        atype = tx.get("assetType", "stock")
        targets_by_ticker[ticker] = {
            "ticker": ticker,
            "tencentCode": tx.get("tencentCode") or ticker_to_tencent(ticker, market, atype),
            "name": tx.get("name", ticker),
            "market": market,
            "assetType": atype,
        }

    for ord_item in ledger.get("pendingOrders") or []:
        if ord_item.get("status") != "pending":
            continue
        ticker = ord_item["ticker"]
        market = ord_item.get("market", "US")
        atype = ord_item.get("assetType", "stock")
        targets_by_ticker[ticker] = {
            "ticker": ticker,
            "tencentCode": ord_item.get("tencentCode") or ticker_to_tencent(ticker, market, atype),
            "name": ord_item.get("name", ticker),
            "market": market,
            "assetType": atype,
        }

    fx_fallback = old_cache.get("fxRates", {"CNY": 1.0, "USD": 7.0, "HKD": 0.9})
    fx_rates = fetch_fx_rates(fx_fallback)
    fx_history = fetch_fx_history(old_cache.get("fxHistory", {}))
    fresh_quotes = fetch_tencent_quotes(list(targets_by_ticker.values()))

    merged_quotes = dict(old_cache.get("quotes", {}))
    merged_quotes.update(fresh_quotes)
    fetch_next_earnings_dates(merged_quotes, old_cache.get("quotes", {}), today_str)

    benchmark_history = fetch_benchmark_history(old_cache.get("benchmarkHistory", {}))

    # 自动撮合 pending 委托单 & 同步持仓除权除息/拆股事件
    ledger_changed = False
    if match_pending_orders_py(ledger, merged_quotes, fx_rates, today_str):
        ledger_changed = True
    if sync_corporate_actions_py(ledger, fx_rates, fx_history, today_str):
        ledger_changed = True
    if ledger_changed and LEDGER_PATH.exists():
        LEDGER_PATH.write_text(json.dumps(ledger, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"[ok] Updated {LEDGER_PATH} with matched orders / corporate actions")

    cache_payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "fxRates": fx_rates,
        "quotes": merged_quotes,
        "benchmarkHistory": benchmark_history,
        "fxHistory": fx_history,
    }
    CACHE_PATH.write_text(json.dumps(cache_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[ok] Updated {CACHE_PATH} with {len(merged_quotes)} quotes, FX={fx_rates}, fxHistory={ {k: len(v) for k, v in fx_history.items()} }")

    existing_snaps: list[dict[str, Any]] = list(old_snaps_store.get("snapshots", []))
    today_snap = compute_today_snapshot(ledger, merged_quotes, fx_rates, existing_snaps, today_str)
    snap_by_date = {s["date"]: s for s in existing_snaps if s.get("date")}
    snap_by_date[today_str] = today_snap
    sorted_snaps = [snap_by_date[d] for d in sorted(snap_by_date.keys())]

    SNAPSHOTS_PATH.write_text(
        json.dumps({"updatedAt": today_str, "snapshots": sorted_snaps}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"[ok] Updated {SNAPSHOTS_PATH} ({len(sorted_snaps)} daily points, latest total={today_snap['totalAssetsCNY']})")


if __name__ == "__main__":
    main()
