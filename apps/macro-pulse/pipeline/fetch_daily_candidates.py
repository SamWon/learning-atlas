"""
MacroPulse V2 - 0-Token 全球股市异动雷达 + 精准原因新闻聚合漏斗

功能：
1. 通过开源 yfinance 批量抓取昨日（最近完成交易日）全球主要指数、核心宏观指标（美债/汇率/原油/黄金）、
   14 个全球核心板块 ETF 及 ~75 家行业头部公司的真实收盘涨跌幅（0 Token，单次批量请求）
2. 计算各板块昨日波动异动得分，筛出波动最剧烈的 Top 7 候选板块及各板块领涨/领跌龙头
3. 针对异动板块与头部公司，通过 yfinance 个股新闻 + Google News RSS 定向检索 + 主流财经 RSS
   精准抓取「引起波动的原因新闻」，彻底杜绝空洞宏观套话
4. 自动读取 data/concepts.json 中已掌握 (mastery >= 2) 的概念列表，拼装出强制输出
   「至少 5 个板块波动案例 + 原因简报 + 因果传导链 + 世界经济运转规则」的完整 Prompt
"""

from __future__ import annotations

import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any
from urllib.parse import quote_plus

import feedparser
import requests

try:
    import yfinance as yf
except ImportError:
    yf = None  # type: ignore[assignment]

ROOT_DIR = Path(__file__).resolve().parent.parent
WATCHLIST_PATH = ROOT_DIR / "config" / "watchlist.json"
CONCEPTS_PATH = ROOT_DIR / "data" / "concepts.json"
RAW_DIR = ROOT_DIR / "data" / "raw"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; MacroPulse/2.0; +https://github.com/SamWon/macro-pulse)"
}

# 全球核心大盘与宏观锚（用于顶部速览条 + 宏观背景）
BENCHMARK_ASSETS: list[dict[str, Any]] = [
    {"symbol": "^GSPC", "name": "标普500", "region": "US", "kind": "index"},
    {"symbol": "^NDX", "name": "纳斯达克100", "region": "US", "kind": "index"},
    {"symbol": "^N225", "name": "日经225", "region": "JP", "kind": "index"},
    {"symbol": "^HSI", "name": "恒生指数", "region": "HK", "kind": "index"},
    {"symbol": "000300.SS", "name": "沪深300", "region": "CN", "kind": "index"},
    {"symbol": "^STOXX50E", "name": "欧洲斯托克50", "region": "EU", "kind": "index"},
    {"symbol": "^TNX", "name": "10年美债收益率", "region": "MACRO", "kind": "yield"},
    {"symbol": "JPY=X", "name": "美元/日元", "region": "MACRO", "kind": "fx"},
    {"symbol": "CL=F", "name": "WTI原油", "region": "MACRO", "kind": "commodity"},
    {"symbol": "GC=F", "name": "COMEX黄金", "region": "MACRO", "kind": "commodity"},
]

# 14 个全球核心板块雷达（覆盖科技、金融、能源、医药、消费、工业、新能源、中概、日欧等）
SECTOR_UNIVERSE: list[dict[str, Any]] = [
    {
        "id": "semiconductors-ai",
        "sector": "AI 算力与半导体",
        "etf": "SMH",
        "searchHint": "semiconductor OR chip stocks OR Nvidia",
        "keywords": ["chip", "semiconductor", "nvidia", "tsmc", "asml", "amd", "broadcom", "gpu", "ai chip", "芯片", "半导体"],
        "leaders": [
            {"ticker": "NVDA", "name": "英伟达", "role": "AI 算力芯片霸主"},
            {"ticker": "TSM", "name": "台积电", "role": "全球先进晶圆代工龙头"},
            {"ticker": "AVGO", "name": "博通", "role": "定制 AI 芯片与网络巨头"},
            {"ticker": "AMD", "name": "AMD", "role": "GPU 与服务器 CPU 第二极"},
            {"ticker": "ASML", "name": "阿斯麦", "role": "光刻机唯一垄断设备商"},
            {"ticker": "MU", "name": "美光科技", "role": "AI 高带宽内存 HBM 龙头"},
        ],
    },
    {
        "id": "big-tech-cloud",
        "sector": "科技巨头与云计算",
        "etf": "XLK",
        "searchHint": "big tech cloud stocks Microsoft Apple Oracle",
        "keywords": ["microsoft", "apple", "google", "alphabet", "amazon", "meta", "oracle", "cloud", "software", "saas", "云计算", "软件"],
        "leaders": [
            {"ticker": "MSFT", "name": "微软", "role": "企业软件与 Azure 云巨头"},
            {"ticker": "AAPL", "name": "苹果", "role": "消费电子与服务生态霸主"},
            {"ticker": "GOOGL", "name": "谷歌", "role": "搜索广告与云巨头"},
            {"ticker": "AMZN", "name": "亚马逊", "role": "电商与 AWS 云霸主"},
            {"ticker": "META", "name": "Meta", "role": "全球社交广告巨头"},
            {"ticker": "ORCL", "name": "甲骨文", "role": "企业数据库与 AI 云新贵"},
        ],
    },
    {
        "id": "ev-auto-mobility",
        "sector": "新能源车与全球汽车",
        "etf": "CARZ",
        "searchHint": "Tesla OR EV OR automaker stocks",
        "keywords": ["tesla", "ev", "electric vehicle", "byd", "toyota", "auto", "tariff", "新能源", "汽车", "比亚迪", "特斯拉"],
        "leaders": [
            {"ticker": "TSLA", "name": "特斯拉", "role": "全球电动车与自动驾驶标杆"},
            {"ticker": "002594.SZ", "name": "比亚迪", "role": "中国新能源车垂直整合龙头"},
            {"ticker": "TM", "name": "丰田汽车", "role": "全球销量第一传统车企"},
            {"ticker": "GM", "name": "通用汽车", "role": "美国传统汽车巨头"},
            {"ticker": "RIVN", "name": "Rivian", "role": "美国新势力电动车代表"},
        ],
    },
    {
        "id": "china-tech-hk",
        "sector": "中概互联与港股科技",
        "etf": "KWEB",
        "searchHint": "China tech stocks Tencent Alibaba Hong Kong",
        "keywords": ["china", "tencent", "alibaba", "pdd", "hong kong", "hang seng", "baidu", "jd", "meituan", "中概", "港股", "腾讯", "阿里", "联想"],
        "leaders": [
            {"ticker": "0700.HK", "name": "腾讯控股", "role": "中国社交与游戏超级平台"},
            {"ticker": "BABA", "name": "阿里巴巴", "role": "中国电商与云计算龙头"},
            {"ticker": "PDD", "name": "拼多多", "role": "性价比电商与跨境 Temu"},
            {"ticker": "0992.HK", "name": "联想集团", "role": "全球 PC 第一与 AI 服务器"},
            {"ticker": "JD", "name": "京东", "role": "中国自营物流电商代表"},
        ],
    },
    {
        "id": "global-financials-banks",
        "sector": "全球银行与支付金融",
        "etf": "XLF",
        "searchHint": "bank stocks JPMorgan interest rate financial sector",
        "keywords": ["bank", "fed", "rate", "boj", "jpmorgan", "goldman", "visa", "payment", "credit", "treasury", "银行", "加息", "降息", "金融"],
        "leaders": [
            {"ticker": "JPM", "name": "摩根大通", "role": "美国第一大商业与投资银行"},
            {"ticker": "GS", "name": "高盛", "role": "华尔街投行与交易风向标"},
            {"ticker": "BAC", "name": "美国银行", "role": "美国本土息差敏感大行"},
            {"ticker": "V", "name": "Visa", "role": "全球刷卡支付清算收费站"},
            {"ticker": "MA", "name": "万事达 Mastercard", "role": "全球第二大跨境支付清算网络"},
        ],
    },
    {
        "id": "energy-oil-gas",
        "sector": "全球能源与原油周期",
        "etf": "XLE",
        "searchHint": "oil price energy stocks Exxon Chevron OPEC",
        "keywords": ["oil", "crude", "opec", "exxon", "chevron", "energy", "gas", "brent", "wti", "原油", "油价", "能源"],
        "leaders": [
            {"ticker": "XOM", "name": "埃克森美孚", "role": "西方最大一体化油气巨头"},
            {"ticker": "CVX", "name": "雪佛龙", "role": "美国第二大石油公司"},
            {"ticker": "SHEL", "name": "壳牌", "role": "欧洲能源与液化天然气巨头"},
            {"ticker": "COP", "name": "康菲石油", "role": "纯上游油气开采龙头"},
            {"ticker": "SLB", "name": "斯伦贝谢", "role": "全球油田技术服务龙头"},
        ],
    },
    {
        "id": "healthcare-pharma",
        "sector": "创新药与医疗健康",
        "etf": "XLV",
        "searchHint": "pharma biotech stocks Eli Lilly Novo Nordisk healthcare",
        "keywords": ["pharma", "drug", "fda", "lilly", "novo", "glp-1", "obesity", "biotech", "healthcare", "unitedhealth", "医药", "减肥药", "创新药"],
        "leaders": [
            {"ticker": "LLY", "name": "礼来", "role": "全球市值最高 GLP-1 创新药巨头"},
            {"ticker": "NVO", "name": "诺和诺德", "role": "欧洲减肥药双雄之一"},
            {"ticker": "UNH", "name": "联合健康", "role": "美国最大医保与医疗服务巨头"},
            {"ticker": "JNJ", "name": "强生", "role": "医疗器械与综合制药巨头"},
            {"ticker": "PFE", "name": "辉瑞", "role": "老牌跨国制药大厂"},
        ],
    },
    {
        "id": "consumer-retail",
        "sector": "全球消费与零售",
        "etf": "XLY",
        "searchHint": "retail consumer stocks Costco Walmart Nike",
        "keywords": ["retail", "consumer", "costco", "walmart", "nike", "starbucks", "spending", "inflation", "零售", "消费", "通胀"],
        "leaders": [
            {"ticker": "COST", "name": "Costco 开市客", "role": "会员制仓储零售标杆"},
            {"ticker": "WMT", "name": "沃尔玛", "role": "美国大众消费晴雨表"},
            {"ticker": "NKE", "name": "耐克", "role": "全球运动鞋服品牌龙头"},
            {"ticker": "MCD", "name": "麦当劳", "role": "全球快餐消费风向标"},
            {"ticker": "PG", "name": "宝洁", "role": "必需日用消费品巨头"},
        ],
    },
    {
        "id": "industrials-aerospace-defense",
        "sector": "工业制造与航空军工",
        "etf": "XLI",
        "searchHint": "industrial defense aerospace stocks Boeing Caterpillar Lockheed",
        "keywords": ["boeing", "defense", "aerospace", "caterpillar", "industrial", "manufacturing", "airline", "军工", "航空", "波音", "制造业"],
        "leaders": [
            {"ticker": "CAT", "name": "卡特彼勒", "role": "全球工程机械与基建晴雨表"},
            {"ticker": "BA", "name": "波音", "role": "全球民航客机与防务巨头"},
            {"ticker": "GE", "name": "GE 航空航天", "role": "全球飞机发动机霸主"},
            {"ticker": "LMT", "name": "洛克希德·马丁", "role": "全球头号国防军工承包商"},
            {"ticker": "RTX", "name": "雷神技术", "role": "防空导弹与航空系统巨头"},
        ],
    },
    {
        "id": "metals-gold-mining",
        "sector": "黄金贵金属与矿产资源",
        "etf": "GDX",
        "searchHint": "gold price copper mining stocks Newmont Freeport",
        "keywords": ["gold", "silver", "copper", "mining", "metal", "commodity", "黄金", "铜", "有色", "矿业"],
        "leaders": [
            {"ticker": "NEM", "name": "纽蒙特矿业", "role": "全球最大黄金开采商"},
            {"ticker": "FCX", "name": "自由港麦克莫兰", "role": "全球铜矿周期风向标"},
            {"ticker": "BHP", "name": "必和必拓", "role": "全球铁矿石与大宗矿业巨头"},
            {"ticker": "RIO", "name": "力拓", "role": "全球铁矿与铝业巨头"},
        ],
    },
    {
        "id": "utilities-ai-power",
        "sector": "公用事业与 AI 电力核电",
        "etf": "XLU",
        "searchHint": "utility nuclear power stocks data center electricity",
        "keywords": ["utility", "power", "nuclear", "electricity", "grid", "constellation", "vistra", "电力", "核电", "数据中心用电"],
        "leaders": [
            {"ticker": "CEG", "name": "Constellation Energy", "role": "美国最大核电与 AI 数据中心供电商"},
            {"ticker": "VST", "name": "Vistra", "role": "美国独立发电与电力弹性龙头"},
            {"ticker": "NEE", "name": "NextEra Energy", "role": "北美最大新能源与公用电力巨头"},
            {"ticker": "SO", "name": "南方公司", "role": "美国传统防御型电力龙头"},
        ],
    },
    {
        "id": "real-estate-reits",
        "sector": "房地产与利率敏感板块",
        "etf": "XLRE",
        "searchHint": "real estate REITs mortgage rate housing stocks",
        "keywords": ["real estate", "reit", "housing", "mortgage", "property", "地产", "房贷利率", "房地产"],
        "leaders": [
            {"ticker": "PLD", "name": "安博物流地产", "role": "全球最大物流仓储 REIT"},
            {"ticker": "EQIX", "name": "Equinix", "role": "全球数据中心机房地产龙头"},
            {"ticker": "AMT", "name": "美国电塔", "role": "全球通信铁塔 REIT"},
            {"ticker": "O", "name": "Realty Income", "role": "美国商业零售收租 REIT 代表"},
        ],
    },
    {
        "id": "media-telecom-streaming",
        "sector": "流媒体与通信娱乐",
        "etf": "XLC",
        "searchHint": "streaming media telecom stocks Netflix Disney Spotify",
        "keywords": ["netflix", "disney", "spotify", "streaming", "media", "telecom", "流媒体", "传媒", "通信"],
        "leaders": [
            {"ticker": "NFLX", "name": "奈飞 Netflix", "role": "全球流媒体订阅霸主"},
            {"ticker": "DIS", "name": "迪士尼", "role": "IP 内容与主题乐园巨头"},
            {"ticker": "SPOT", "name": "Spotify", "role": "全球音频流媒体龙头"},
            {"ticker": "TMUS", "name": "T-Mobile", "role": "美国高增长电信运营商"},
        ],
    },
    {
        "id": "japan-europe-leaders",
        "sector": "日本与欧洲核心资产",
        "etf": "EWJ",
        "searchHint": "Japan Bank of Japan Nikkei OR Europe ECB stocks",
        "keywords": ["japan", "boj", "yen", "nikkei", "sony", "europe", "ecb", "lvmh", "sap", "日本", "日元", "欧洲", "欧元"],
        "leaders": [
            {"ticker": "SONY", "name": "索尼", "role": "日本游戏影像与芯片出口巨头"},
            {"ticker": "MUFG", "name": "三菱日联", "role": "日本金融龙头（利率风向标）"},
            {"ticker": "SAP", "name": "SAP", "role": "欧洲最大企业软件与云巨头"},
            {"ticker": "LVMUY", "name": "LVMH 路威酩轩", "role": "全球奢侈品消费晴雨表"},
        ],
    },
]

# 主流财经 RSS（作为全市场新闻池补充）
RSS_FEEDS = [
    {"name": "CNBC Top News", "url": "https://www.cnbc.com/id/100003114/device/rss/rss.html"},
    {"name": "CNBC Finance", "url": "https://www.cnbc.com/id/10000664/device/rss/rss.html"},
    {"name": "CNBC Markets", "url": "https://www.cnbc.com/id/20910258/device/rss/rss.html"},
    {"name": "CNBC Tech", "url": "https://www.cnbc.com/id/19854910/device/rss/rss.html"},
    {"name": "MarketWatch Top", "url": "https://feeds.content.dowjones.io/public/rss/mw_topstories"},
    {"name": "FT World", "url": "https://www.ft.com/world?format=rss"},
]


def load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def strip_html(text: str) -> str:
    clean = re.sub(r"<[^>]+>", " ", text or "")
    return re.sub(r"\s+", " ", clean).strip()


def format_pct(val: float) -> str:
    sign = "+" if val > 0 else ""
    return f"{sign}{val:.2f}%"


def format_price(val: float, kind: str = "stock", symbol: str = "") -> str:
    if kind == "yield":
        return f"{val:.2f}%"
    if kind == "fx":
        return f"{val:.2f}"
    if kind == "index":
        return f"{val:,.1f}"
    if symbol.endswith(".HK"):
        return f"HK${val:.2f}"
    if symbol.endswith(".SZ") or symbol.endswith(".SS"):
        return f"¥{val:.2f}"
    return f"${val:.2f}"


def fetch_tencent_cn_index_fallback() -> dict[str, Any] | None:
    """当 yfinance 的 000300.SS 仅返回 1 根 K 线时，用腾讯 sh000300 实时收盘数据兜底沪深300。"""
    try:
        r = requests.get("https://qt.gtimg.cn/q=sh000300", headers=HEADERS, timeout=10)
        r.encoding = "gbk"
        if not r.ok or '="' not in r.text:
            return None
        payload = r.text.split('="', 1)[1].rstrip('"; \r\n')
        p = payload.split("~")
        if len(p) < 35:
            return None
        close = float(p[3])
        prev_close = float(p[4])
        chg_pct = float(p[32]) if p[32] else round((close - prev_close) / prev_close * 100.0, 2)
        digits = re.sub(r"\D", "", p[30] if len(p) > 30 else "")
        td = f"{digits[:4]}-{digits[4:6]}-{digits[6:8]}" if len(digits) >= 8 else ""
        if close > 0 and prev_close > 0:
            return {
                "symbol": "000300.SS",
                "close": round(close, 4),
                "prevClose": round(prev_close, 4),
                "changePct": round(chg_pct, 2),
                "diffAbs": round(close - prev_close, 4),
                "tradingDate": td,
                "volumeRatio": None,
            }
    except Exception:
        return None
    return None


def fetch_batch_quotes(symbols: list[str], today_str: str = "") -> dict[str, dict[str, Any]]:
    """通过 yfinance 一次性批量拉取所有标的最近 2 个完整交易日涨跌幅"""
    if yf is None:
        print("[WARN] 未安装 yfinance，跳过实时行情抓取。", file=sys.stderr)
        return {}

    unique_syms = sorted(set(symbols))
    quotes: dict[str, dict[str, Any]] = {}
    try:
        df = yf.download(
            tickers=unique_syms,
            period="10d",
            interval="1d",
            group_by="ticker",
            auto_adjust=False,
            progress=False,
            threads=True,
        )
    except Exception as exc:
        print(f"[WARN] yfinance 批量行情拉取失败: {exc}", file=sys.stderr)
        return {}

    if df is None or df.empty:
        return {}

    is_multi = hasattr(df.columns, "levels") and len(df.columns.levels) > 1

    for sym in unique_syms:
        try:
            sub = df[sym] if is_multi else df
            if "Close" not in sub.columns:
                continue
            closes = sub["Close"].dropna()
            if len(closes) < 2:
                continue
            # 24 小时外汇（如 JPY=X）在次日早盘容易带入尚未走完的当日半根 K 线，回退到上一完整交易日
            if sym.endswith("=X") and today_str and str(closes.index[-1])[:10] >= today_str and len(closes) >= 3:
                closes = closes.iloc[:-1]
            prev_close = float(closes.iloc[-2])
            last_close = float(closes.iloc[-1])
            if prev_close == 0:
                continue
            change_pct = round((last_close - prev_close) / prev_close * 100.0, 2)
            diff_abs = round(last_close - prev_close, 4)
            trading_date = str(closes.index[-1])[:10]

            vol_ratio = None
            if "Volume" in sub.columns:
                aligned_vol = sub["Volume"].reindex(closes.index).dropna()
                nonzero_prev = [float(v) for v in aligned_vol.iloc[:-1] if float(v) > 0]
                last_v = float(aligned_vol.iloc[-1]) if len(aligned_vol) > 0 else 0.0
                if len(nonzero_prev) >= 2 and last_v > 0:
                    avg_v = sum(nonzero_prev) / len(nonzero_prev)
                    if avg_v > 0:
                        vol_ratio = round(last_v / avg_v, 2)

            quotes[sym] = {
                "symbol": sym,
                "close": round(last_close, 4),
                "prevClose": round(prev_close, 4),
                "changePct": change_pct,
                "diffAbs": diff_abs,
                "tradingDate": trading_date,
                "volumeRatio": vol_ratio,
            }
        except Exception:
            continue

    if "000300.SS" in unique_syms and "000300.SS" not in quotes:
        cn_fb = fetch_tencent_cn_index_fallback()
        if cn_fb:
            quotes["000300.SS"] = cn_fb
            print("[INFO] 使用腾讯 sh000300 成功兜底沪深300收盘数据。")

    return quotes


def fetch_ticker_news_yf(symbol: str, limit: int = 3) -> list[dict[str, str]]:
    if yf is None:
        return []
    out: list[dict[str, str]] = []
    try:
        raw_news = yf.Ticker(symbol).news or []
        for item in raw_news[:limit]:
            # 兼容 yfinance 新旧版本数据结构
            content = item.get("content") if isinstance(item.get("content"), dict) else item
            title = strip_html(content.get("title", ""))
            summary = strip_html(content.get("summary", content.get("description", "")))[:260]
            provider = content.get("provider", {})
            source = (
                provider.get("displayName")
                if isinstance(provider, dict)
                else content.get("publisher", "Yahoo Finance")
            ) or "Yahoo Finance"
            canon = content.get("canonicalUrl", {})
            url = (
                canon.get("url")
                if isinstance(canon, dict)
                else content.get("link", "")
            ) or ""
            if title:
                out.append(
                    {
                        "source": source,
                        "title": title,
                        "summary": summary,
                        "url": url,
                        "ticker": symbol,
                    }
                )
    except Exception:
        pass
    return out


def fetch_google_news_rss(query: str, limit: int = 3, timeout: int = 8) -> list[dict[str, str]]:
    url = f"https://news.google.com/rss/search?q={quote_plus(query + ' when:2d')}&hl=en-US&gl=US&ceid=US:en"
    out: list[dict[str, str]] = []
    try:
        resp = requests.get(url, headers=HEADERS, timeout=timeout)
        resp.raise_for_status()
        parsed = feedparser.parse(resp.content)
        for entry in parsed.entries[:limit]:
            title = strip_html(entry.get("title", ""))
            link = entry.get("link", "")
            source_obj = entry.get("source")
            source_name = (
                source_obj.get("title", "Google News")
                if isinstance(source_obj, dict)
                else "Google News"
            )
            if title and link:
                out.append(
                    {
                        "source": source_name,
                        "title": title,
                        "summary": strip_html(entry.get("summary", ""))[:220],
                        "url": link,
                    }
                )
    except Exception:
        pass
    return out


def fetch_general_rss(timeout: int = 10) -> list[dict[str, str]]:
    """按信源轮询交错合并主流财经 RSS，避免顶部头条被单一来源（CNBC Top News）霸屏。"""
    per_feed: list[list[dict[str, str]]] = []
    for feed_cfg in RSS_FEEDS:
        bucket: list[dict[str, str]] = []
        try:
            resp = requests.get(feed_cfg["url"], headers=HEADERS, timeout=timeout)
            resp.raise_for_status()
            parsed = feedparser.parse(resp.content)
            for entry in parsed.entries[:18]:
                title = strip_html(entry.get("title", ""))
                summary = strip_html(entry.get("summary", entry.get("description", "")))[:280]
                link = entry.get("link", "")
                if title and link:
                    bucket.append(
                        {
                            "source": feed_cfg["name"],
                            "title": title,
                            "summary": summary,
                            "url": link,
                        }
                    )
        except Exception as exc:
            print(f"[WARN] 拉取 RSS 失败 ({feed_cfg['name']}): {exc}", file=sys.stderr)
        if bucket:
            per_feed.append(bucket)

    interleaved: list[dict[str, str]] = []
    seen: set[str] = set()
    max_len = max((len(b) for b in per_feed), default=0)
    for idx in range(max_len):
        for bucket in per_feed:
            if idx < len(bucket):
                it = bucket[idx]
                key = it["title"].lower()[:60]
                if key not in seen:
                    seen.add(key)
                    interleaved.append(it)
    return interleaved


def build_daily_prompt(
    today_str: str,
    trading_date: str,
    market_snapshot: list[dict[str, Any]],
    ranked_sectors: list[dict[str, Any]],
    macro_headlines: list[dict[str, str]],
    watchlist_companies: list[dict[str, Any]],
    mastered_terms: list[str],
) -> str:
    watchlist_summary = ", ".join(f"{c['name']}({c['ticker']})" for c in watchlist_companies)
    mastered_str = (
        "、".join(mastered_terms)
        if mastered_terms
        else "（暂无已掌握概念，请提炼 2~3 个最核心的入门金融/经济概念）"
    )

    snapshot_lines = [
        f"- {m['name']} ({m['symbol']}): 收盘 {m['close']}，涨跌 {m['changeDisplay']}（交易日 {m.get('tradingDate', trading_date)}）"
        for m in market_snapshot
    ]
    snapshot_md = "\n".join(snapshot_lines) if snapshot_lines else "（行情接口暂不可用，请联网核验最新交易日数据）"

    sector_blocks: list[str] = []
    for idx, sec in enumerate(ranked_sectors, 1):
        movers_lines = []
        for mv in sec["movers"][:5]:
            vol_note = f" | 成交量 {mv['volumeRatio']}x" if mv.get("volumeRatio") and mv["volumeRatio"] >= 1.3 else ""
            movers_lines.append(
                f"  - {mv['name']} ({mv['ticker']}, {mv['role']}): {mv['price']} ({mv['changeDisplay']}{vol_note})"
            )
        news_lines = []
        for nw in sec["news"][:5]:
            news_lines.append(
                f"  - [{nw['source']}] {nw['title']} | 摘要: {nw.get('summary', '')[:160]} | 链接: {nw.get('url', '')}"
            )
        news_md = "\n".join(news_lines) if news_lines else "  - （未命中个股专属 RSS，请结合下方全局宏观新闻与该板块真实涨跌分析原因）"
        sector_blocks.append(
            f"### 候选板块 {idx}：{sec['sector']}（ETF {sec['etf']} 涨跌 {sec['etfChangeDisplay']} | 异动分 {sec['swingScore']}）\n"
            f"- 头部公司实盘表现：\n" + "\n".join(movers_lines) + "\n"
            f"- 关联原因新闻素材：\n{news_md}"
        )

    macro_md = "\n".join(
        f"- [{h['source']}] {h['title']} ({h.get('url', '')})" for h in macro_headlines[:12]
    )

    return f"""你是我的私人全球股市复盘与世界经济规律导师，专门面向**金融小白**，用**真实股市涨跌案例**讲透世界经济运转的底层规则。
今天是 {today_str}，对应最近完整交易日为 {trading_date}。

## 核心任务（严禁空洞套话！）
请基于下方 0-Token 行情雷达抓出的**真实大盘数据、Top 7 剧烈波动板块、头部公司真实涨跌幅以及关联新闻素材**，挑选其中**原因最清晰、最能体现世界经济运转逻辑的 5 个不同板块/领域**（严格要求：`sectorCases` 数组必须包含 **至少 5 个** 案例！），严格输出 **纯 JSON**（不要包裹额外寒暄文字）。

## 昨日全球大盘与核心宏观锚（实盘数据）
{snapshot_md}

## 昨日异动最剧烈的 Top 7 候选板块与新闻素材
{chr(10).join(sector_blocks)}

## 当日全局财经热点补充
{macro_md or "（无）"}

## 我的 13 家行业龙头观察池
{watchlist_summary}

## 我已经掌握的概念（严格禁止重复科普，请优先提炼新概念）
{mastered_str}

## 严格写作与输出约束（非常重要！）
1. **必须满 5 个板块案例**：`sectorCases` 必须包含 **5 个**（不可少于 5 个）不同领域/板块的真实波动分析，按波动剧烈程度或逻辑清晰度排序。
2. **严禁编造数字**：`marketSnapshot` 和每个案例里的 `sectorChangePct` / `movers` 涨跌幅，必须严格使用上方提供的真实收盘数据！
3. **拒绝空洞宏大叙事**：不要写“全球流动性边际变化”“多视角结构性博弈”这类让小白云里雾里的废话！每一个案例必须讲清楚：
   - **哪些头部公司股票涨/跌了多少**（`movers` 选 2~4 家真实波动最典型的公司，给每家配一句小白秒懂的 `role` 定位）；
   - **具体发生了什么新闻引起这次波动**（`triggerNews` 写 1~2 条直白具体的新闻简报，尽量保留素材中的真实 `sourceName` 和 `url`）；
   - **因果传导链**（`causalChain` 写 3~4 步清晰的逻辑链：第1步新闻发生什么 → 第2步影响公司哪块生意/成本/资金流 → 第3步为什么投资者集体买入或抛售 → 第4步体现在股价涨跌）；
   - **背后的世界经济运转规则**（`economicRule` 提炼 1 条普通人能记住的底层规律，例如“为什么美债利率一涨，高估值科技股就跌？”、“为什么原油大涨利好石油巨头却利空航空股？”，配一句超生活化的 `analogy` 类比）。
4. **顶部总览**：`summary` 用 2~3 句大白话总结昨日全球股市的主线（资金在怕什么、在炒什么）。
5. **新概念去重**：`newConcepts` 提炼 2~3 个今日案例中反复出现、但不在“已掌握列表”里的金融/经济概念，全部用大白话+生活类比解释。
6. 严格遵守以下 JSON 结构（`schemaVersion` 必须为 `2`）：

```json
{{
  "schemaVersion": 2,
  "date": "{today_str}",
  "id": "{today_str}",
  "tradingDate": "{trading_date}",
  "title": "概括昨日全球股市核心主线的中文标题（<= 28 字）",
  "summary": "2~3 句大白话概括昨日全球市场大势：哪类资产大涨、哪类大跌，背后最核心的宏观或产业驱动力是什么。",
  "category": "全球市场异动",
  "readingMinutes": 8,
  "marketSnapshot": [
    {{
      "symbol": "^GSPC",
      "name": "标普500",
      "region": "US",
      "close": "5,921.4",
      "changePct": -1.42,
      "changeDisplay": "-1.42%",
      "tradingDate": "{trading_date}"
    }}
  ],
  "sectorCases": [
    {{
      "id": "semiconductors-ai",
      "sector": "AI 算力与半导体",
      "etfSymbol": "SMH",
      "sectorChangePct": -3.12,
      "sectorChangeDisplay": "-3.12%",
      "direction": "down",
      "headline": "一句话点明该板块大涨/大跌的直接诱因（<= 32 字）",
      "movers": [
        {{
          "ticker": "NVDA",
          "company": "英伟达",
          "changePct": -4.25,
          "changeDisplay": "-4.25%",
          "price": "$132.40",
          "role": "AI 算力芯片绝对霸主"
        }}
      ],
      "triggerNews": [
        {{
          "summary": "具体发生了什么新闻（时间+主体+关键事件，60~100 字大白话简报）",
          "sourceName": "CNBC",
          "title": "原始新闻标题",
          "url": "https://..."
        }}
      ],
      "causalChain": [
        "【触发事件】具体新闻/数据公布了什么超出市场预期的内容",
        "【商业/资金传导】这如何直接改变该行业公司的营收、成本或全球资金借贷成本",
        "【股价结果】机构资金因此做出什么动作，导致上述头部公司股价集体大涨/大跌"
      ],
      "economicRule": {{
        "title": "一句话规律标题（如：利率与成长股的跷跷板效应）",
        "principle": "100~150 字大白话解释这条世界经济运转规则，让金融小白举一反三。",
        "analogy": "一句一看就懂的生活化类比"
      }},
      "marketDivergence": "一句话点明市场上看多派和看空派的分歧在哪里（可选）",
      "watchlistLink": "如果关联到你的 13 家观察池公司，用一句话说明传导影响（可选）"
    }}
  ],
  "newConcepts": [
    {{
      "id": "english-kebab-id",
      "term": "中文概念名（English Term）",
      "category": "宏观金融 | 股市机制 | 产业周期 | 财务分析 | 地缘贸易",
      "oneLiner": "一句话精准大白话定义",
      "explanation": "100~160 字通俗解释，必须结合今天的真实涨跌案例说明为什么重要",
      "analogy": "一句生活化类比"
    }}
  ],
  "watchlistImpacts": [
    {{
      "ticker": "观察池代码",
      "company": "公司名",
      "direction": "positive | negative | mixed | neutral",
      "magnitude": "high | medium | low",
      "transmission": "结合昨日真实涨跌的传导说明"
    }}
  ],
  "sources": [
    {{ "name": "媒体名", "title": "报道标题", "url": "https://..." }}
  ]
}}
```
"""


def run_market_radar() -> dict[str, Any]:
    tz_cn = timezone(timedelta(hours=8))
    today_str = datetime.now(tz_cn).strftime("%Y-%m-%d")
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    watchlist_data = load_json(WATCHLIST_PATH, {"companies": [], "macroKeywords": []})
    concepts_data = load_json(CONCEPTS_PATH, {"concepts": []})
    watchlist_companies = watchlist_data.get("companies", [])
    watchlist_tickers = {c["ticker"] for c in watchlist_companies}
    mastered_terms = [
        c["term"] for c in concepts_data.get("concepts", []) if c.get("mastery", 0) >= 2
    ]

    print(f"[INFO] MacroPulse V2 全球股市异动雷达启动 ({today_str})...")

    # 1. 收集所有需要拉取行情的代码（1次批量下载，附带 SPY 作为 ^GSPC 延迟时的参考校对）
    all_symbols: list[str] = [a["symbol"] for a in BENCHMARK_ASSETS] + ["SPY"]
    for sec in SECTOR_UNIVERSE:
        all_symbols.append(sec["etf"])
        for ld in sec["leaders"]:
            all_symbols.append(ld["ticker"])

    quotes = fetch_batch_quotes(all_symbols, today_str=today_str)
    print(f"[INFO] 批量拉取行情完成：成功获取 {len(quotes)}/{len(set(all_symbols))} 个标的真实涨跌幅")

    # 确定最近完整美股交易日：综合核心美股指数与 ETF 最新日期，避免 ^GSPC 偶发滞后污染全局 tradingDate
    us_anchor_dates = [
        quotes[sym]["tradingDate"]
        for sym in ("^GSPC", "^NDX", "SPY", "SMH", "XLK")
        if sym in quotes and quotes[sym].get("tradingDate")
    ]
    any_date = next((q["tradingDate"] for q in quotes.values() if q.get("tradingDate")), today_str)
    trading_date = max(us_anchor_dates) if us_anchor_dates else any_date

    # 若 ^GSPC 明显滞后于当日已出炉的 SPY，则以 SPY 的涨跌幅校对标普500 避免把两天涨跌混排
    if "^GSPC" in quotes and "SPY" in quotes and quotes["^GSPC"]["tradingDate"] < quotes["SPY"]["tradingDate"]:
        spy_q = quotes["SPY"]
        print(
            f"[WARN] ^GSPC 滞后在 {quotes['^GSPC']['tradingDate']}，已同步 SPY ({spy_q['tradingDate']} {spy_q['changePct']:+.2f}%) 的最新交易日表现。",
            file=sys.stderr,
        )
        quotes["^GSPC"] = {
            **quotes["^GSPC"],
            "close": round(quotes["^GSPC"]["close"] * (1.0 + spy_q["changePct"] / 100.0), 1),
            "changePct": spy_q["changePct"],
            "tradingDate": spy_q["tradingDate"],
        }

    # 2. 组装全球大盘与宏观锚快照
    market_snapshot: list[dict[str, Any]] = []
    for asset in BENCHMARK_ASSETS:
        q = quotes.get(asset["symbol"])
        if not q:
            continue
        if asset["kind"] == "yield":
            bp = round(q["diffAbs"] * 100)
            bp_sign = "+" if bp > 0 else ""
            change_display = f"{bp_sign}{bp}bp ({format_pct(q['changePct'])})"
        else:
            change_display = format_pct(q["changePct"])

        market_snapshot.append(
            {
                "symbol": asset["symbol"],
                "name": asset["name"],
                "region": asset["region"],
                "close": format_price(q["close"], asset["kind"], asset["symbol"]),
                "changePct": q["changePct"],
                "changeDisplay": change_display,
                "tradingDate": q["tradingDate"],
            }
        )

    # 3. 拉取通用财经 RSS 并结合 watchlist.macroKeywords 优先挑出高相关宏观头条
    general_rss = fetch_general_rss()
    macro_keywords = [str(k).lower() for k in watchlist_data.get("macroKeywords", []) if k]
    if macro_keywords:
        macro_ranked = sorted(
            general_rss,
            key=lambda h: sum(1 for kw in macro_keywords if kw in f"{h['title']} {h['summary']}".lower()),
            reverse=True,
        )
    else:
        macro_ranked = general_rss
    macro_headlines_top = macro_ranked[:15]
    print(f"[INFO] 通用财经 RSS 抓取完成：共 {len(general_rss)} 条（跨 {len({h['source'] for h in macro_headlines_top})} 个信源）")

    # 4. 计算 14 个板块的昨日波动得分，排序取 Top 7
    sector_results: list[dict[str, Any]] = []
    for sec in SECTOR_UNIVERSE:
        etf_q = quotes.get(sec["etf"])
        etf_pct = etf_q["changePct"] if etf_q else 0.0

        movers: list[dict[str, Any]] = []
        watchlist_boost = 0.0
        for ld in sec["leaders"]:
            q = quotes.get(ld["ticker"])
            if not q:
                continue
            if ld["ticker"] in watchlist_tickers and abs(q["changePct"]) >= 2.0:
                watchlist_boost += 0.6
            movers.append(
                {
                    "ticker": ld["ticker"],
                    "name": ld["name"],
                    "role": ld["role"],
                    "price": format_price(q["close"], "stock", ld["ticker"]),
                    "changePct": q["changePct"],
                    "changeDisplay": format_pct(q["changePct"]),
                    "volumeRatio": q.get("volumeRatio"),
                    "tradingDate": q["tradingDate"],
                }
            )

        if not movers and not etf_q:
            continue

        movers.sort(key=lambda m: abs(m["changePct"]), reverse=True)
        top1_abs = abs(movers[0]["changePct"]) if movers else 0.0
        top2_abs = abs(movers[1]["changePct"]) if len(movers) > 1 else 0.0
        swing_score = round(abs(etf_pct) * 1.8 + top1_abs * 0.75 + top2_abs * 0.4 + watchlist_boost, 2)

        # 若板块 ETF 缺失，用头部股均值补位
        effective_sector_pct = (
            etf_pct
            if etf_q
            else round(sum(m["changePct"] for m in movers) / max(len(movers), 1), 2)
        )

        sector_results.append(
            {
                "id": sec["id"],
                "sector": sec["sector"],
                "etf": sec["etf"],
                "etfChangePct": effective_sector_pct,
                "etfChangeDisplay": format_pct(effective_sector_pct),
                "swingScore": swing_score,
                "searchHint": sec["searchHint"],
                "keywords": sec["keywords"],
                "movers": movers,
                "news": [],
            }
        )

    sector_results.sort(key=lambda s: s["swingScore"], reverse=True)
    top7_sectors = sector_results[:7]

    # 5. 只为 Top 7 异动板块定向抓取精准原因新闻（yfinance 个股新闻 + Google News RSS + 通用 RSS 关键词匹配）
    print("[INFO] 正在为昨日波动最大的 Top 7 板块定向匹配原因新闻...")
    for sec in top7_sectors:
        collected: list[dict[str, str]] = []
        seen_titles: set[str] = set()

        def add_news(entry: dict[str, str]) -> None:
            key = entry["title"].lower()[:60]
            if key and key not in seen_titles:
                seen_titles.add(key)
                collected.append(entry)

        # (a) 波动最大的前 2 只头部公司 yfinance 实时新闻
        for mv in sec["movers"][:2]:
            for item in fetch_ticker_news_yf(mv["ticker"], limit=2):
                add_news(item)

        # (b) Google News RSS 按领涨/领跌股 + 板块定向搜索
        if sec["movers"]:
            top_mv = sec["movers"][0]
            q_str = f"{top_mv['ticker']} stock OR {sec['searchHint']}"
            for item in fetch_google_news_rss(q_str, limit=3):
                add_news(item)

        # (c) 通用财经 RSS 关键词匹配
        for item in general_rss:
            hay = f"{item['title']} {item['summary']}".lower()
            if any(kw.lower() in hay for kw in sec["keywords"]):
                add_news(item)
                if len(collected) >= 7:
                    break

        sec["news"] = collected[:6]
        top_mv_str = (
            f"{sec['movers'][0]['name']}({sec['movers'][0]['changeDisplay']})"
            if sec["movers"]
            else ""
        )
        print(
            f"  - {sec['sector']} ({sec['etf']} {sec['etfChangeDisplay']}, 领动 {top_mv_str}): "
            f"匹配到 {len(sec['news'])} 条原因新闻"
        )

    # 6. 保存原始雷达数据与完整 Prompt
    radar_payload = {
        "date": today_str,
        "tradingDate": trading_date,
        "marketSnapshot": market_snapshot,
        "topSectors": top7_sectors,
        "macroHeadlines": macro_headlines_top,
    }

    candidates_out = RAW_DIR / f"{today_str}-candidates.json"
    candidates_out.write_text(json.dumps(radar_payload, ensure_ascii=False, indent=2), encoding="utf-8")

    prompt_text = build_daily_prompt(
        today_str=today_str,
        trading_date=trading_date,
        market_snapshot=market_snapshot,
        ranked_sectors=top7_sectors,
        macro_headlines=macro_headlines_top,
        watchlist_companies=watchlist_companies,
        mastered_terms=mastered_terms,
    )
    prompt_out = RAW_DIR / f"{today_str}-prompt.md"
    prompt_out.write_text(prompt_text, encoding="utf-8")

    print(f"[OK] 行情雷达原始数据已写入: {candidates_out}")
    print(f"[OK] 5 大板块异动分析 Prompt 已写入: {prompt_out}")
    return radar_payload


def main() -> None:
    run_market_radar()


if __name__ == "__main__":
    main()
