"""
MacroPulse - 可选自动蒸馏脚本（适配 Gemini API / Google AI Pro 附带额度）

用法：
  set GEMINI_API_KEY=你的Key
  python generate_brief_ai.py

功能：
1. 读取今日 data/raw/YYYY-MM-DD-prompt.md（若不存在则自动先跑 fetch_daily_candidates.py）
2. 调用 Gemini API（默认 gemini-2.5-flash，极省额度且支持严格 JSON 输出）
3. 校验并保存到 data/daily/YYYY-MM-DD.json
4. 自动把新提炼的 newConcepts 增量合并进 data/concepts.json（绝不覆盖已有掌握度）
"""

from __future__ import annotations

import json
import os
import re
import sys
from datetime import datetime, timezone, timedelta
from pathlib import Path

import requests

from fetch_daily_candidates import main as fetch_candidates
from import_json import import_daily_payload

ROOT_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT_DIR / "data" / "raw"


def extract_json_block(text: str) -> dict:
    text = text.strip()
    fence = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, re.S)
    if fence:
        text = fence.group(1)
    return json.loads(text)


def call_gemini(prompt: str, api_key: str, model: str = "gemini-2.5-flash") -> dict:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.3,
            "responseMimeType": "application/json",
        },
    }
    resp = requests.post(url, json=payload, timeout=90)
    resp.raise_for_status()
    data = resp.json()
    raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
    return extract_json_block(raw_text)


def main() -> None:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("[SKIP] 未检测到环境变量 GEMINI_API_KEY，跳过自动蒸馏（可使用手动 Prompt 导入模式）。")
        sys.exit(0)

    model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash").strip()
    tz_cn = timezone(timedelta(hours=8))
    today_str = datetime.now(tz_cn).strftime("%Y-%m-%d")

    prompt_path = RAW_DIR / f"{today_str}-prompt.md"
    if not prompt_path.exists():
        fetch_candidates()

    prompt = prompt_path.read_text(encoding="utf-8")
    print(f"[INFO] 正在调用 {model} 蒸馏今日 5 分钟简报 ({today_str})...")
    result = call_gemini(prompt, api_key=api_key, model=model)
    result.setdefault("date", today_str)
    result.setdefault("id", today_str)

    saved_path = import_daily_payload(result)
    print(f"[OK] 自动蒸馏完成并落盘: {saved_path}")


if __name__ == "__main__":
    main()
