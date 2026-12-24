#!/usr/bin/env python3
"""
MacroPulse 模拟实战 · 每日行情缓存、汇率、基准历史与净值快照更新脚本（0-Token）

功能：
1. 读取 `config/watchlist.json`、`data/portfolio/ledger.json` 和内置热门宽基 ETF 池；
2. 拉取全部相关标的的最新收盘价/实时价、52周高低、涨跌停价、港股真实每手股数（腾讯行情源 + yfinance 兜底）；
3. 拉取实时外汇汇率（USD/CNY, HKD/CNY）；
4. 拉取三大影子大盘基准（510300.SS / SPY / QQQ）近 2 年日线收盘历史，用于精确对比定投超额收益；
5. 重放 `data/portfolio/ledger.json` 计算当日总资产、现金、持仓市值与 TWR 净值指数，增量写入 `data/portfolio/snapshots.json`。
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import requests

try:
    import yfinance as yf
except Exception:
    yf = None

ROOT = Path(__file__).resolve().parent.parent
WATCHLIST_PATH = ROOT / "config" / "watchlist.json"
PORTFOLIO_DIR = ROOT / "data" / "portfolio"
LEDGER_PATH = PORTFOLIO_DIR / "ledger.json"
CACHE_PATH = PORTFOLIO_DIR / "market-cache.json"
SNAPSHOTS_PATH = PORTFOLIO_DIR / "snapshots.json"

POPULAR_ETFS: list[dict[str, Any]] = [
    {"ticker": "510300.SS", "tencentCode": "sh510300", "name": "沪深300ETF", "market": "CN", "assetType": "etf"},
    {"ticker": "512890.SS", "tencentCode": "sh512890", "name": "红利低波ETF", "market": "CN", "assetType": "etf"},
    {"ticker": "513100.SS", "tencentCode": "sh513100", "name": "纳指ETF", "market": "CN", "assetType": "etf"},
    {"ticker": "513180.SS", "tencentCode": "sh513180", "name": "恒生科技指数ETF", "market": "CN", "assetType": "etf"},
    {"ticker": "2800.HK", "tencentCode": "hk02800", "name": "盈富基金", "market": "HK", "assetType": "etf"},
    {"ticker": "SPY", "tencentCode": "usSPY", "name": "SPDR 标普500 ETF", "market": "US", "assetType": "etf"},
    {"ticker": "QQQ", "tencentCode": "usQQQ", "name": "Invesco 纳斯达克100 ETF", "market": "US", "assetType": "etf"},
]

BENCHMARKS = ["510300.SS", "SPY", "QQQ"]


def ticker_to_tencent(ticker: str, market: str) -> str:
    clean = ticker.strip().upper()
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


def market_to_currency(market: str) -> str:
    return {"CN": "CNY", "HK": "HKD", "US": "USD"}.get(market, "USD")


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


def fetch_tencent_quotes(items: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    if not items:
        return {}
    codes = list({it["tencentCode"] for it in items})
    raw_map: dict[str, str] = {}

    # 每批最多 40 个代码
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
        lot_size = 1 if market == "US" else (200 if market == "CN" and it["ticker"].startswith("688") else 100)
        if market == "HK" and len(p) > 60 and p[60]:
            try:
                hk_lot = int(float(p[60]))
                if 1 <= hk_lot <= 100000:
                    lot_size = hk_lot
            except ValueError:
                pass

        entry: dict[str, Any] = {
            "ticker": it["ticker"],
            "tencentCode": tcode,
            "name": p[1].strip() or it.get("name") or it["ticker"],
            "market": market,
            "assetType": it.get("assetType", "stock"),
            "currency": p[75] if market == "HK" and len(p) > 75 and p[75] in ("CNY", "USD") else market_to_currency(market),
            "price": price,
            "prevClose": prev_close if prev_close > 0 else price,
            "changePct": chg_pct,
            "lotSize": lot_size,
            "quoteTime": p[30] if len(p) > 30 else "",
        }
        if market == "CN":
            for idx_num, key in [(47, "limitUp"), (48, "limitDown"), (67, "high52w"), (68, "low52w")]:
                if len(p) > idx_num and p[idx_num]:
                    try:
                        val = float(p[idx_num])
                        if val > 0:
                            entry[key] = val
                    except ValueError:
                        pass
        else:
            for idx_num, key in [(48, "high52w"), (49, "low52w")]:
                if len(p) > idx_num and p[idx_num]:
                    try:
                        val = float(p[idx_num])
                        if val > 0:
                            entry[key] = val
                    except ValueError:
                        pass
        quotes[it["ticker"]] = entry

    return quotes


def fetch_benchmark_history(existing: dict[str, list[dict[str, Any]]]) -> dict[str, list[dict[str, Any]]]:
    history = dict(existing)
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
        amt = float(cf.get("amountCNY", 0))
        cash_cny += amt
        if cf.get("type") != "dividend":
            net_invested_cny += amt

    # FIFO 持仓重放
    holdings: dict[str, dict[str, Any]] = {}
    txs = sorted(
        ledger.get("transactions", []),
        key=lambda t: (t.get("tradeDate", ""), t.get("timestamp", "")),
    )
    for tx in txs:
        cash_cny += float(tx.get("netCashImpactCNY", 0))
        ticker = tx["ticker"]
        shares = int(tx["shares"])
        if tx["side"] == "buy":
            pos = holdings.setdefault(
                ticker,
                {
                    "shares": 0,
                    "currency": tx.get("currency", "CNY"),
                    "lastPrice": float(tx["price"]),
                },
            )
            pos["shares"] += shares
            pos["lastPrice"] = float(tx["price"])
        else:
            pos = holdings.get(ticker)
            if pos:
                pos["shares"] = max(0, pos["shares"] - shares)
                if pos["shares"] == 0:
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

    # 计算 TWR 净值指数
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
    today_str = datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d")

    watchlist = json.loads(WATCHLIST_PATH.read_text(encoding="utf-8")) if WATCHLIST_PATH.exists() else {"companies": []}
    ledger = json.loads(LEDGER_PATH.read_text(encoding="utf-8")) if LEDGER_PATH.exists() else {"cashFlows": [], "transactions": []}
    old_cache = json.loads(CACHE_PATH.read_text(encoding="utf-8")) if CACHE_PATH.exists() else {}
    old_snaps_store = json.loads(SNAPSHOTS_PATH.read_text(encoding="utf-8")) if SNAPSHOTS_PATH.exists() else {"snapshots": []}

    # 汇总需拉取行情的全部标的：观察池 + 热门 ETF + 历史交易涉及标的
    targets_by_ticker: dict[str, dict[str, Any]] = {}
    for etf in POPULAR_ETFS:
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
        targets_by_ticker[ticker] = {
            "ticker": ticker,
            "tencentCode": tx.get("tencentCode") or ticker_to_tencent(ticker, market),
            "name": tx.get("name", ticker),
            "market": market,
            "assetType": tx.get("assetType", "stock"),
        }

    fx_fallback = old_cache.get("fxRates", {"CNY": 1.0, "USD": 7.0, "HKD": 0.9})
    fx_rates = fetch_fx_rates(fx_fallback)
    fresh_quotes = fetch_tencent_quotes(list(targets_by_ticker.values()))

    merged_quotes = dict(old_cache.get("quotes", {}))
    merged_quotes.update(fresh_quotes)

    benchmark_history = fetch_benchmark_history(old_cache.get("benchmarkHistory", {}))

    cache_payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "fxRates": fx_rates,
        "quotes": merged_quotes,
        "benchmarkHistory": benchmark_history,
    }
    CACHE_PATH.write_text(json.dumps(cache_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[ok] Updated {CACHE_PATH} with {len(merged_quotes)} quotes, FX={fx_rates}")

    # 更新每日净值快照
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
