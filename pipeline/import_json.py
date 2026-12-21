"""
MacroPulse - 命令行 JSON 校验与导入工具（兼容 V1 历史简报 & V2 每日 5 板块异动 & 周末小白财报）

用法：
  python import_json.py daily path/to/brief.json
  python import_json.py weekly path/to/earning.json
"""

from __future__ import annotations

import json
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DAILY_DIR = ROOT_DIR / "data" / "daily"
WEEKLY_DIR = ROOT_DIR / "data" / "weekly"
CONCEPTS_PATH = ROOT_DIR / "data" / "concepts.json"


def merge_concepts(new_concepts: list[dict[str, Any]], event_ref: dict[str, str]) -> int:
    if not new_concepts:
        return 0
    if CONCEPTS_PATH.exists():
        store = json.loads(CONCEPTS_PATH.read_text(encoding="utf-8"))
    else:
        store = {"updatedAt": "", "concepts": []}

    existing_map = {c["id"]: c for c in store.get("concepts", [])}
    added = 0
    tz_cn = timezone(timedelta(hours=8))
    today_str = datetime.now(tz_cn).strftime("%Y-%m-%d")

    for nc in new_concepts:
        cid = nc.get("id")
        if not cid or not nc.get("term"):
            continue
        if cid in existing_map:
            links = existing_map[cid].setdefault("linkedEvents", [])
            if not any(l.get("id") == event_ref["id"] for l in links):
                links.insert(0, event_ref)
        else:
            store.setdefault("concepts", []).insert(
                0,
                {
                    "id": cid,
                    "term": nc["term"],
                    "category": nc.get("category", "宏观金融"),
                    "oneLiner": nc.get("oneLiner", ""),
                    "explanation": nc.get("explanation", ""),
                    "analogy": nc.get("analogy", ""),
                    "mastery": 0,
                    "firstSeenDate": today_str,
                    "linkedEvents": [event_ref],
                    "personalNote": "",
                },
            )
            added += 1

    store["updatedAt"] = today_str
    CONCEPTS_PATH.write_text(json.dumps(store, ensure_ascii=False, indent=2), encoding="utf-8")
    return added


def import_daily_payload(payload: dict[str, Any]) -> Path:
    if "date" not in payload or "title" not in payload:
        raise ValueError("每日简报 JSON 缺少必填字段: date 或 title")

    is_v2 = isinstance(payload.get("sectorCases"), list) and len(payload["sectorCases"]) > 0
    is_v1 = isinstance(payload.get("facts"), list) and isinstance(payload.get("perspectives"), dict)
    if not (is_v2 or is_v1):
        raise ValueError("每日简报 JSON 需包含 V2 的 sectorCases 数组，或 V1 的 facts + perspectives")

    if is_v2 and len(payload["sectorCases"]) < 5:
        print(
            f"[WARN] 当前 sectorCases 仅包含 {len(payload['sectorCases'])} 个案例（目标 >= 5 个）",
            file=sys.stderr,
        )

    DAILY_DIR.mkdir(parents=True, exist_ok=True)
    date_str = payload["date"]
    payload.setdefault("id", date_str)
    if is_v2:
        payload.setdefault("schemaVersion", 2)

    out_path = DAILY_DIR / f"{date_str}.json"
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    added = merge_concepts(
        payload.get("newConcepts", []),
        {"type": "daily", "id": date_str, "title": payload["title"]},
    )
    print(f"[INFO] 概念词典已同步（新增 {added} 条概念）")
    return out_path


def import_weekly_payload(payload: dict[str, Any]) -> Path:
    required = ["week", "ticker", "company", "executiveSummary", "keyMetrics"]
    missing = [k for k in required if k not in payload]
    if missing:
        raise ValueError(f"每周专题 JSON 缺少必填字段: {', '.join(missing)}")

    WEEKLY_DIR.mkdir(parents=True, exist_ok=True)
    item_id = payload.get("id") or f"{payload['week']}-{payload['ticker']}"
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
