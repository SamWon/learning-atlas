"""
MacroPulse - 命令行 JSON 校验与导入工具（兼容 V1 历史简报 & V2 每日 5 板块异动 & 周末小白财报）

用法：
  python import_json.py daily path/to/brief.json
  python import_json.py weekly path/to/earning.json
"""

from __future__ import annotations

import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DAILY_DIR = ROOT_DIR / "data" / "daily"
WEEKLY_DIR = ROOT_DIR / "data" / "weekly"
CONCEPTS_PATH = ROOT_DIR / "data" / "concepts.json"

ISO_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
SAFE_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,80}$")


def sanitize_daily_date(raw: Any) -> str:
    val = str(raw or "").strip()
    if not ISO_DATE_RE.match(val):
        raise ValueError(f"每日简报 date 格式非法（需 YYYY-MM-DD）：{val!r}")
    return val


def sanitize_weekly_id(raw: Any) -> str:
    val = str(raw or "").strip()
    if not SAFE_ID_RE.match(val) or ".." in val:
        raise ValueError(f"周报 id 格式非法：{val!r}")
    return val


def normalize_daily_payload(payload: dict[str, Any]) -> dict[str, Any]:
    """校正 AI 偶发字段漂移，确保每日简报 JSON 严格匹配前端 schema。"""
    if isinstance(payload.get("sectorCases"), list):
        for sc in payload["sectorCases"]:
            if not isinstance(sc, dict):
                continue
            pct = sc.get("sectorChangePct")
            if isinstance(pct, (int, float)):
                cur_dir = sc.get("direction")
                if pct > 0.05 and cur_dir == "down":
                    sc["direction"] = "up"
                elif pct < -0.05 and cur_dir == "up":
                    sc["direction"] = "mixed" if any(
                        isinstance(m, dict) and float(m.get("changePct") or 0) > 0
                        for m in (sc.get("movers") or [])
                    ) else "down"
                elif cur_dir not in ("up", "down", "mixed"):
                    sc["direction"] = "up" if pct > 0.05 else ("down" if pct < -0.05 else "mixed")
            sc.setdefault("movers", [])
            sc.setdefault("triggerNews", [])
            sc.setdefault("causalChain", [])

    if isinstance(payload.get("watchlistImpacts"), list):
        for imp in payload["watchlistImpacts"]:
            if not isinstance(imp, dict):
                continue
            if "magnitude" not in imp:
                for alias in ("medium", "impact", "level", "severity"):
                    if alias in imp:
                        val = imp.pop(alias)
                        if val in ("high", "medium", "low"):
                            imp["magnitude"] = val
                        break
                imp.setdefault("magnitude", "medium")
            if imp.get("direction") not in ("positive", "negative", "mixed", "neutral"):
                imp["direction"] = "neutral"

    payload.setdefault("newConcepts", [])
    return payload


def merge_concepts(new_concepts: list[dict[str, Any]], event_ref: dict[str, str]) -> int:
    if not new_concepts:
        return 0
    if CONCEPTS_PATH.exists():
        store = json.loads(CONCEPTS_PATH.read_text(encoding="utf-8"))
    else:
        store = {"updatedAt": "", "concepts": []}

    existing_map = {c["id"]: c for c in store.get("concepts", []) if isinstance(c, dict) and c.get("id")}
    added = 0
    tz_cn = timezone(timedelta(hours=8))
    today_str = datetime.now(tz_cn).strftime("%Y-%m-%d")

    for nc in new_concepts:
        if not isinstance(nc, dict):
            continue
        cid = str(nc.get("id") or "").strip()
        term = str(nc.get("term") or "").strip()
        if not cid or not term:
            continue
        if cid in existing_map:
            links = existing_map[cid].setdefault("linkedEvents", [])
            matched = next((l for l in links if l.get("id") == event_ref["id"] and l.get("type") == event_ref["type"]), None)
            if matched is not None:
                matched["title"] = event_ref["title"]
            else:
                links.insert(0, dict(event_ref))
        else:
            entry = {
                "id": cid,
                "term": term,
                "category": nc.get("category", "宏观金融"),
                "oneLiner": nc.get("oneLiner", ""),
                "explanation": nc.get("explanation", ""),
                "analogy": nc.get("analogy", ""),
                "mastery": 0,
                "firstSeenDate": today_str,
                "linkedEvents": [dict(event_ref)],
                "personalNote": "",
            }
            store.setdefault("concepts", []).insert(0, entry)
            existing_map[cid] = entry
            added += 1

    store["updatedAt"] = today_str
    CONCEPTS_PATH.write_text(json.dumps(store, ensure_ascii=False, indent=2), encoding="utf-8")
    return added


def import_daily_payload(payload: dict[str, Any]) -> Path:
    if not isinstance(payload, dict) or "date" not in payload or not str(payload.get("title") or "").strip():
        raise ValueError("每日简报 JSON 缺少必填字段: date 或 title")

    date_str = sanitize_daily_date(payload["date"])
    is_v2 = isinstance(payload.get("sectorCases"), list) and len(payload["sectorCases"]) > 0
    is_v1 = isinstance(payload.get("facts"), list) and isinstance(payload.get("perspectives"), dict)
    if not (is_v2 or is_v1):
        raise ValueError("每日简报 JSON 需包含 V2 的 sectorCases 数组，或 V1 的 facts + perspectives")

    normalize_daily_payload(payload)
    if is_v2 and len(payload["sectorCases"]) < 5:
        print(
            f"[WARN] 当前 sectorCases 仅包含 {len(payload['sectorCases'])} 个案例（目标 >= 5 个）",
            file=sys.stderr,
        )

    DAILY_DIR.mkdir(parents=True, exist_ok=True)
    payload["date"] = date_str
    payload["id"] = date_str
    if is_v2:
        payload.setdefault("schemaVersion", 2)

    out_path = DAILY_DIR / f"{date_str}.json"
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    added = merge_concepts(
        payload.get("newConcepts", []),
        {"type": "daily", "id": date_str, "title": str(payload["title"]).strip()},
    )
    print(f"[INFO] 概念词典已同步（新增 {added} 条概念）")
    return out_path


def import_weekly_payload(payload: dict[str, Any]) -> Path:
    if not isinstance(payload, dict):
        raise ValueError("每周专题 JSON 必须为对象")
    required = ["week", "ticker", "company", "executiveSummary", "keyMetrics"]
    missing = [k for k in required if not payload.get(k)]
    if missing:
        raise ValueError(f"每周专题 JSON 缺少必填字段: {', '.join(missing)}")
    if not isinstance(payload.get("keyMetrics"), list) or len(payload["keyMetrics"]) == 0:
        raise ValueError("每周专题 JSON 的 keyMetrics 必须为非空数组")

    tz_cn = timezone(timedelta(hours=8))
    today_str = datetime.now(tz_cn).strftime("%Y-%m-%d")
    pub_date = str(payload.get("publishedDate") or today_str).strip()
    if not ISO_DATE_RE.match(pub_date):
        pub_date = today_str
    payload["publishedDate"] = pub_date
    payload.setdefault("managementSignals", [])
    moat = payload.get("moatAndRisks")
    if not isinstance(moat, dict):
        payload["moatAndRisks"] = {"moatCheck": [], "riskWatch": []}
    else:
        moat.setdefault("moatCheck", [])
        moat.setdefault("riskWatch", [])

    # 校验桑基图节点完整性（避免前端 ECharts 渲染报错）
    flow = payload.get("revenueFlow")
    if isinstance(flow, dict):
        nodes = flow.get("nodes") or []
        links = flow.get("links") or []
        node_names = {n.get("name") for n in nodes if isinstance(n, dict) and n.get("name")}
        for lk in links:
            if not isinstance(lk, dict):
                continue
            for end in ("source", "target"):
                nm = lk.get(end)
                if nm and nm not in node_names:
                    nodes.append({"name": nm})
                    node_names.add(nm)
        flow["nodes"] = nodes

    WEEKLY_DIR.mkdir(parents=True, exist_ok=True)
    item_id = sanitize_weekly_id(payload.get("id") or f"{payload['week']}-{payload['ticker']}")
    payload["id"] = item_id
    out_path = WEEKLY_DIR / f"{item_id}.json"
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    lesson = payload.get("financialLesson")
    if lesson:
        added = merge_concepts(
            [lesson],
            {
                "type": "weekly",
                "id": item_id,
                "title": f"{payload['company']} {payload.get('period', '')} 财报解剖".strip(),
            },
        )
        print(f"[INFO] 财务概念已同步（新增 {added} 条概念）")
    return out_path


def main() -> None:
    if len(sys.argv) < 3 or sys.argv[1] not in ("daily", "weekly"):
        print("用法: python import_json.py <daily|weekly> <json_file_path>")
        sys.exit(1)

    kind, file_path = sys.argv[1], Path(sys.argv[2])
    payload = json.loads(file_path.read_text(encoding="utf-8"))
    out = import_daily_payload(payload) if kind == "daily" else import_weekly_payload(payload)
    print(f"[OK] 导入成功: {out}")


if __name__ == "__main__":
    main()
