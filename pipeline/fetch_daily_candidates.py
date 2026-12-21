"""
MacroPulse - 0-Token 每日多源新闻抓取与加权初筛漏斗

功能：
1. 从多源公开 RSS 拉取最新政经与科技财经资讯（无任何大模型 Token 消耗）
2. 结合 config/watchlist.json 中的龙头观察池与宏观关键词进行规则打分
3. 标题相似度去重，筛出 Top 5 候选事件 -> data/raw/YYYY-MM-DD-candidates.json
4. 自动读取 data/concepts.json 中已掌握 (mastery >= 2) 的概念列表，拼装出可直接喂给
   Gemini Pro / GPT Plus / Antigravity 的完整 Prompt -> data/raw/YYYY-MM-DD-prompt.md
"""

from __future__ import annotations

import json
import re
import sys
from datetime import datetime, timezone, timedelta
from difflib import SequenceMatcher
from pathlib import Path
from typing import Any

import feedparser
import requests

ROOT_DIR = Path(__file__).resolve().parent.parent
WATCHLIST_PATH = ROOT_DIR / "config" / "watchlist.json"
CONCEPTS_PATH = ROOT_DIR / "data" / "concepts.json"
RAW_DIR = ROOT_DIR / "data" / "raw"

# 精选多视角公开 RSS 源（可按个人习惯增删，或替换为自建 RSSHub 地址）
RSS_FEEDS = [
    {"name": "BBC Business", "region": "western", "url": "https://feeds.bbci.co.uk/news/business/rss.xml"},
    {"name": "BBC World", "region": "western", "url": "https://feeds.bbci.co.uk/news/world/rss.xml"},
    {"name": "CNBC Top News", "region": "market", "url": "https://www.cnbc.com/id/100003114/device/rss/rss.html"},
    {"name": "CNBC Finance", "region": "market", "url": "https://www.cnbc.com/id/10000664/device/rss/rss.html"},
    {"name": "TechCrunch", "region": "tech", "url": "https://techcrunch.com/feed/"},
    {"name": "FT World", "region": "western", "url": "https://www.ft.com/world?format=rss"},
    {"name": "联合早报财经", "region": "chinese", "url": "https://plink.anyfeeder.com/zaobao/realtime/finance"},
    {"name": "36Kr 财经科技", "region": "chinese", "url": "https://36kr.com/feed"},
]

HEADERS = {
    "User-Agent": "MacroPulse/1.0 (+https://github.com/local/macro-pulse)"
}


def load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def strip_html(text: str) -> str:
    clean = re.sub(r"<[^>]+>", " ", text or "")
    return re.sub(r"\s+", " ", clean).strip()


def fetch_feed_entries(feed_cfg: dict[str, str], timeout: int = 12) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    try:
        resp = requests.get(feed_cfg["url"], headers=HEADERS, timeout=timeout)
        resp.raise_for_status()
        parsed = feedparser.parse(resp.content)
        for entry in parsed.entries[:20]:
            title = strip_html(entry.get("title", ""))
            summary = strip_html(entry.get("summary", entry.get("description", "")))[:400]
            link = entry.get("link", "")
            published = entry.get("published", entry.get("updated", ""))
            if not title or not link:
                continue
            items.append(
                {
                    "source": feed_cfg["name"],
                    "region": feed_cfg["region"],
                    "title": title,
                    "summary": summary,
                    "url": link,
                    "published": published,
                }
            )
    except Exception as exc:
        print(f"[WARN] 拉取信源失败 ({feed_cfg['name']}): {exc}", file=sys.stderr)
    return items


def score_article(
    item: dict[str, Any],
    companies: list[dict[str, Any]],
    macro_keywords: list[str],
) -> dict[str, Any]:
    haystack = f"{item['title']} {item['summary']}".lower()
    score = 1.0
    matched_tickers: list[str] = []
    matched_macro: list[str] = []

    for comp in companies:
        for kw in comp.get("keywords", []):
            if kw.lower() in haystack:
                score += 5.0
                if comp["ticker"] not in matched_tickers:
                    matched_tickers.append(comp["ticker"])
                break

    for kw in macro_keywords:
        if kw.lower() in haystack:
            score += 3.0
            if kw not in matched_macro:
                matched_macro.append(kw)

    # 财经市场与主流国际信源小幅加权
    if item["region"] in ("market", "western"):
        score += 1.0

    item["score"] = round(score, 2)
    item["matchedTickers"] = matched_tickers
    item["matchedMacro"] = matched_macro[:6]
    return item


def deduplicate(items: list[dict[str, Any]], threshold: float = 0.62) -> list[dict[str, Any]]:
    kept: list[dict[str, Any]] = []
    for item in items:
        is_dup = False
        for existing in kept:
            ratio = SequenceMatcher(None, item["title"].lower(), existing["title"].lower()).ratio()
            if ratio >= threshold:
                # 跨信源共现：提升原条目得分并记录多源佐证
                existing["score"] = round(existing["score"] + 2.5, 2)
                existing.setdefault("corroboratingSources", []).append(
                    {"source": item["source"], "title": item["title"], "url": item["url"]}
                )
                is_dup = True
                break
        if not is_dup:
            kept.append(item)
    return kept


def build_daily_prompt(
    today_str: str,
    top_candidates: list[dict[str, Any]],
    companies: list[dict[str, Any]],
    mastered_terms: list[str],
) -> str:
    watchlist_summary = ", ".join(f"{c['name']}({c['ticker']})" for c in companies)
    mastered_str = "、".join(mastered_terms) if mastered_terms else "（暂无已掌握概念，可自由提炼最核心的 1~2 个基础概念）"

    candidates_block = []
    for idx, c in enumerate(top_candidates, 1):
        tags = []
        if c["matchedTickers"]:
            tags.append(f"命中龙头: {', '.join(c['matchedTickers'])}")
        if c["matchedMacro"]:
            tags.append(f"宏观词: {', '.join(c['matchedMacro'])}")
        tag_line = f" | {' / '.join(tags)}" if tags else ""
        candidates_block.append(
            f"### 候选 {idx}（得分 {c['score']} | 来源: {c['source']}{tag_line}）\n"
            f"- 标题: {c['title']}\n"
            f"- 摘要: {c['summary']}\n"
            f"- 链接: {c['url']}"
        )

    candidates_md = "\n\n".join(candidates_block) if candidates_block else "（未能联网抓到候选，请结合今日全球头号政经大事联网核验后生成）"

    return f"""你是我的私人政经与商业知识蒸馏助手。今天是 {today_str}。

请从以下经过 0-Token 漏斗筛出的 Top 5 候选新闻中，选出 **1 条** 跨国/跨行业影响最深远、最适合学习底层政经或金融规律的头号事件（如果你开启了联网搜索，请交叉核验该事件的多方最新信源），并严格输出 **纯 JSON**（不要包裹额外寒暄文字）。

## 我的龙头观察池（用于判断传导影响）
{watchlist_summary}

## 我已经掌握的概念（严格禁止重复科普，请优先提炼新概念）
{mastered_str}

## 今日候选素材
{candidates_md}

## 输出约束
1. 客观事实 `facts` 严格 3 条，去情绪化，总计不超过 180 字。
2. `perspectives` 必须拆解 `western`（西方主流）、`chinese`（中文主流/产业视角）、`market`（金融市场真实定价与资金预期差）三栏。
3. `newConcepts` 提炼 1~2 个可迁移的金融/宏观/地缘/商业概念，避开上方“已掌握列表”，每个 `id` 使用英文 kebab-case。
4. `watchlistImpacts` 只写真正存在传导逻辑的 1~3 家观察池公司，没有强关联宁缺毋滥。
5. 严格遵守以下 JSON 结构：

```json
{{
  "date": "{today_str}",
  "id": "{today_str}",
  "title": "克制、客观的中文事件标题（<= 28 字）",
  "category": "宏观央行 | 地缘贸易 | 科技产业 | 金融市场 | 监管政策",
  "readingMinutes": 5,
  "facts": ["事实1", "事实2", "事实3"],
  "perspectives": {{
    "western": {{
      "stance": "1 句话概括西方视角",
      "points": ["论点1", "论点2"],
      "underlyingInterest": "核心利益或担忧"
    }},
    "chinese": {{
      "stance": "1 句话概括中文视角",
      "points": ["论点1", "论点2"],
      "underlyingInterest": "核心利益或应对逻辑"
    }},
    "market": {{
      "stance": "1 句话概括市场资金定价信号",
      "points": ["关键资产价格反应", "机构共识与分歧"],
      "underlyingInterest": "资金真正在交易的预期差"
    }}
  }},
  "newConcepts": [
    {{
      "id": "english-kebab-id",
      "term": "中文概念名（English Term）",
      "category": "宏观金融 | 地缘贸易 | 财务分析 | 商业模式 | 科技产业",
      "oneLiner": "一句话精准定义",
      "explanation": "120~180 字通俗解释，结合今日事件说明为什么重要",
      "analogy": "一句生活化类比"
    }}
  ],
  "watchlistImpacts": [
    {{
      "ticker": "观察池中的代码",
      "company": "公司名",
      "direction": "positive | negative | mixed | neutral",
      "magnitude": "high | medium | low",
      "transmission": "具体传导链"
    }}
  ],
  "followUpQuestion": "留给我的 1 个 30 秒思考题",
  "sources": [
    {{ "name": "媒体名", "title": "标题", "url": "https://..." }}
  ]
}}
```
"""


def main() -> None:
    tz_cn = timezone(timedelta(hours=8))
    today_str = datetime.now(tz_cn).strftime("%Y-%m-%d")
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    watchlist_data = load_json(WATCHLIST_PATH, {"companies": [], "macroKeywords": []})
    concepts_data = load_json(CONCEPTS_PATH, {"concepts": []})
    companies = watchlist_data.get("companies", [])
    macro_keywords = watchlist_data.get("macroKeywords", [])
    mastered_terms = [
        c["term"] for c in concepts_data.get("concepts", []) if c.get("mastery", 0) >= 2
    ]

    print(f"[INFO] MacroPulse 0-Token 漏斗启动 ({today_str})...")
    all_entries: list[dict[str, Any]] = []
    for feed_cfg in RSS_FEEDS:
        entries = fetch_feed_entries(feed_cfg)
        print(f"  - {feed_cfg['name']}: 拉取 {len(entries)} 条")
        all_entries.extend(entries)

    scored = [score_article(item, companies, macro_keywords) for item in all_entries]
    scored.sort(key=lambda x: x["score"], reverse=True)
    deduped = deduplicate(scored)
    deduped.sort(key=lambda x: x["score"], reverse=True)
    top5 = deduped[:5]

    candidates_out = RAW_DIR / f"{today_str}-candidates.json"
    candidates_out.write_text(
        json.dumps(
            {
                "date": today_str,
                "totalFetched": len(all_entries),
                "topCandidates": top5,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    prompt_text = build_daily_prompt(today_str, top5, companies, mastered_terms)
    prompt_out = RAW_DIR / f"{today_str}-prompt.md"
    prompt_out.write_text(prompt_text, encoding="utf-8")

    print(f"[OK] 已从 {len(all_entries)} 条原始资讯中筛出 Top {len(top5)} 候选：")
    for idx, item in enumerate(top5, 1):
        print(f"  {idx}. [{item['score']}] ({item['source']}) {item['title']}")
    print(f"[OK] 候选数据已写入: {candidates_out}")
    print(f"[OK] 完整 Prompt 已写入: {prompt_out}")


if __name__ == "__main__":
    main()
