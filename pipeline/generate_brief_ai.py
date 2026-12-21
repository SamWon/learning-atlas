"""
MacroPulse - 可选自动蒸馏脚本（适配 Gemini API / Google AI Studio / Google AI Pro 额度）

用法：
  set GEMINI_API_KEY=你的Key
  python generate_brief_ai.py

功能：
1. 读取今日 data/raw/YYYY-MM-DD-prompt.md（若不存在则自动先跑 fetch_daily_candidates.py）
2. 自动选择当前账号可用的最新 Gemini Flash 模型（遇到 404/旧模型下线自动回退到可用模型）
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

DEFAULT_MODEL_CANDIDATES = [
    "gemini-3.8-flash",
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest",
]


def extract_json_block(text: str) -> dict:
    text = text.strip()
    fence = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, re.S)
    if fence:
        text = fence.group(1)
    return json.loads(text)


def discover_available_flash_models(api_key: str) -> list[str]:
    """查询当前 API Key 实际支持的 generateContent Flash 模型列表，作为自动兜底。"""
    url = "https://generativelanguage.googleapis.com/v1beta/models"
    try:
        resp = requests.get(url, params={"key": api_key, "pageSize": 100}, timeout=20)
        if not resp.ok:
            return []
        models = resp.json().get("models", [])
        discovered: list[str] = []
        skip_tokens = ("tts", "image", "audio", "embedding", "vision", "live", "computer-use")
        for m in models:
            methods = m.get("supportedGenerationMethods", [])
            if "generateContent" not in methods:
                continue
            name = str(m.get("name", "")).replace("models/", "")
            lower = name.lower()
            if "gemini" in lower and "flash" in lower and not any(t in lower for t in skip_tokens):
                discovered.append(name)
        # 优先尝试版本号更高的模型
        discovered.sort(reverse=True)
        return discovered
    except Exception as exc:
        print(f"[WARN] 动态获取可用模型列表失败: {exc}", file=sys.stderr)
        return []


def call_gemini(prompt: str, api_key: str, preferred_model: str | None = None) -> dict:
    candidates: list[str] = []
    if preferred_model:
        candidates.append(preferred_model)
    for m in DEFAULT_MODEL_CANDIDATES:
        if m not in candidates:
            candidates.append(m)
    for m in discover_available_flash_models(api_key):
        if m not in candidates:
            candidates.append(m)

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.3,
            "responseMimeType": "application/json",
        },
    }

    last_error = "No available Gemini models succeeded."
    for model in candidates:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        print(f"[INFO] 尝试调用模型: {model} ...")
        resp = requests.post(url, params={"key": api_key}, json=payload, timeout=90)
        if resp.ok:
            data = resp.json()
            raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
            print(f"[OK] 模型 {model} 调用成功！")
            return extract_json_block(raw_text)

        err_snippet = resp.text[:300].replace("\n", " ")
        last_error = f"HTTP {resp.status_code} ({model}): {err_snippet}"
        if resp.status_code in (404, 429):
            print(f"[WARN] 模型 {model} 不可用 (HTTP {resp.status_code})，自动切换下一个模型...", file=sys.stderr)
            continue
        # 400 / 401 / 403 等鉴权或参数错误直接报出明确原因
        raise RuntimeError(last_error)

    raise RuntimeError(f"所有候选 Gemini Flash 模型均调用失败。最后一次错误：{last_error}")


def main() -> None:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("[SKIP] 未检测到环境变量 GEMINI_API_KEY，跳过自动蒸馏（可使用手动 Prompt 导入模式）。")
        sys.exit(0)

    preferred_model = os.environ.get("GEMINI_MODEL", "").strip() or None
    tz_cn = timezone(timedelta(hours=8))
    today_str = datetime.now(tz_cn).strftime("%Y-%m-%d")

    prompt_path = RAW_DIR / f"{today_str}-prompt.md"
    if not prompt_path.exists():
        fetch_candidates()

    prompt = prompt_path.read_text(encoding="utf-8")
    print(f"[INFO] 开始蒸馏今日 5 分钟简报 ({today_str})...")
    result = call_gemini(prompt, api_key=api_key, preferred_model=preferred_model)
    result.setdefault("date", today_str)
    result.setdefault("id", today_str)

    saved_path = import_daily_payload(result)
    print(f"[OK] 自动蒸馏完成并落盘: {saved_path}")


if __name__ == "__main__":
    main()
