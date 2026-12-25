"""
MacroPulse - 可配置多厂商 AI 自动蒸馏脚本（支持 OpenAI / OpenAI 兼容接口 & Gemini）

无需改代码，全部通过环境变量（或 GitHub Secrets / Variables）动态控制：
- AI_PROVIDER     : openai | gemini | auto（默认 auto：优先使用有 Key 的厂商，失败可自动兜底）
- AI_MODEL        : 通用模型覆盖（可选，最高优先级，方便 GitHub Actions 手动触发时临时指定）
- OPENAI_API_KEY  : OpenAI（或兼容接口）API Key
- OPENAI_MODEL    : OpenAI 模型名（默认 gpt-4o-mini，可改为 gpt-4.1-mini / gpt-5-mini 等）
- OPENAI_BASE_URL : OpenAI 接口地址（默认 https://api.openai.com/v1，可填中转/DeepSeek/OpenRouter）
- GEMINI_API_KEY  : Google Gemini API Key
- GEMINI_MODEL    : Gemini 模型名（默认 gemini-3.5-flash-lite，遇 404/429/超时自动回退）
"""

from __future__ import annotations

import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import requests

from fetch_daily_candidates import main as fetch_candidates
from import_json import import_daily_payload

ROOT_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT_DIR / "data" / "raw"

DEFAULT_OPENAI_MODEL = "gpt-4o-mini"
DEFAULT_OPENAI_BASE_URL = "https://api.openai.com/v1"

DEFAULT_GEMINI_CANDIDATES = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-flash-latest",
]


def extract_json_block(text: str) -> dict[str, Any]:
    raw = (text or "").strip()
    if not raw:
        raise ValueError("AI 返回空内容")
    # 1. 优先尝试直接解析纯 JSON
    if raw.startswith("{"):
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            pass
    # 2. 尝试匹配代码块（优先 ```json），非贪婪逐块尝试
    for match in re.finditer(r"```(?:json)?\s*([\s\S]*?)```", raw, re.I):
        candidate = match.group(1).strip()
        if candidate.startswith("{"):
            try:
                return json.loads(candidate)
            except json.JSONDecodeError:
                continue
    # 3. 兜底提取最外层大括号区间
    start = raw.find("{")
    end = raw.rfind("}")
    if start != -1 and end > start:
        return json.loads(raw[start : end + 1])
    return json.loads(raw)


def call_openai(
    prompt: str,
    api_key: str,
    model: str,
    base_url: str = DEFAULT_OPENAI_BASE_URL,
) -> dict[str, Any]:
    endpoint = f"{base_url.rstrip('/')}/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    # 兼容传统 chat 模型与推理模型（如 o1/o3/gpt-5 需 max_completion_tokens 且不接受 temperature）
    base_payload: dict[str, Any] = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are a clear, beginner-friendly global stock market & macroeconomics mentor. "
                    "Always ground every case in the real stock moves and news provided. "
                    "Return strictly valid, complete JSON matching the requested schema. "
                    "Write natural Simplified Chinese without mixing Japanese or stray foreign words."
                ),
            },
            {"role": "user", "content": prompt},
        ],
        "response_format": {"type": "json_object"},
        "max_tokens": 8192,
    }

    attempts = [
        {**base_payload, "temperature": 0.3},
        {
            **{k: v for k, v in base_payload.items() if k != "max_tokens"},
            "max_completion_tokens": 8192,
        },
    ]

    last_error = ""
    for payload in attempts:
        print(f"[INFO] 正在调用 OpenAI 协议接口 (model={model}, base={base_url}) ...")
        try:
            resp = requests.post(endpoint, headers=headers, json=payload, timeout=180)
        except requests.exceptions.Timeout as exc:
            last_error = f"OpenAI 请求超时: {exc}"
            print(f"[WARN] {last_error}", file=sys.stderr)
            break

        if resp.ok:
            data = resp.json()
            choice = (data.get("choices") or [{}])[0]
            if choice.get("finish_reason") == "length":
                raise RuntimeError(f"OpenAI ({model}) 输出被 max_tokens 截断")
            raw_text = (choice.get("message") or {}).get("content")
            if not raw_text:
                raise RuntimeError(f"OpenAI ({model}) 返回空 message.content")
            print(f"[OK] OpenAI ({model}) 调用成功！")
            return extract_json_block(raw_text)

        err_snippet = resp.text[:350].replace("\n", " ")
        last_error = f"HTTP {resp.status_code} ({model}): {err_snippet}"
        if resp.status_code == 400 and (
            "temperature" in err_snippet.lower()
            or "max_tokens" in err_snippet.lower()
            or "max_completion_tokens" in err_snippet.lower()
        ):
            print("[WARN] 当前模型参数不兼容，自动调整请求参数重试...", file=sys.stderr)
            continue
        raise RuntimeError(last_error)

    raise RuntimeError(f"OpenAI 调用失败：{last_error}")


def discover_available_gemini_flash_models(api_key: str) -> list[str]:
    url = "https://generativelanguage.googleapis.com/v1beta/models"
    try:
        resp = requests.get(url, headers={"x-goog-api-key": api_key}, params={"pageSize": 100}, timeout=20)
        if not resp.ok:
            return []
        models = resp.json().get("models", [])
        discovered: list[str] = []
        skip_tokens = ("tts", "image", "audio", "embedding", "vision", "live", "computer-use")
        for m in models:
            if "generateContent" not in m.get("supportedGenerationMethods", []):
                continue
            name = str(m.get("name", "")).replace("models/", "")
            lower = name.lower()
            if "gemini" in lower and "flash" in lower and not any(t in lower for t in skip_tokens):
                discovered.append(name)
        discovered.sort(key=lambda n: ("lite" in n.lower(), n), reverse=True)
        return discovered
    except Exception as exc:
        print(f"[WARN] 动态查询 Gemini 可用模型失败: {exc}", file=sys.stderr)
        return []


def call_gemini(
    prompt: str,
    api_key: str,
    preferred_model: str | None = None,
) -> dict[str, Any]:
    candidates: list[str] = []
    if preferred_model:
        candidates.append(preferred_model)
    for m in DEFAULT_GEMINI_CANDIDATES:
        if m not in candidates:
            candidates.append(m)
    for m in discover_available_gemini_flash_models(api_key):
        if m not in candidates:
            candidates.append(m)

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.3,
            "maxOutputTokens": 8192,
            "responseMimeType": "application/json",
        },
    }

    last_error = "No available Gemini models succeeded."
    for model in candidates[:3]:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        print(f"[INFO] 正在调用 Gemini 模型: {model} ...")
        try:
            resp = requests.post(url, headers={"x-goog-api-key": api_key}, json=payload, timeout=180)
        except requests.exceptions.Timeout:
            last_error = f"Timeout ({model})"
            print(f"[WARN] 模型 {model} 响应超时 (180s)，自动切换下一个更轻快模型...", file=sys.stderr)
            continue

        if resp.ok:
            try:
                data = resp.json()
                cands = data.get("candidates") or []
                if not cands:
                    raise ValueError(f"candidates 为空（可能触发安全过滤：{data.get('promptFeedback')}）")
                finish_reason = cands[0].get("finishReason")
                if finish_reason == "MAX_TOKENS":
                    raise ValueError("输出被 MAX_TOKENS 截断")
                parts = (cands[0].get("content") or {}).get("parts") or []
                raw_text = "".join(str(pt.get("text", "")) for pt in parts if isinstance(pt, dict))
                parsed = extract_json_block(raw_text)
                print(f"[OK] Gemini ({model}) 调用成功！")
                return parsed
            except Exception as exc:
                last_error = f"Parse/Response error ({model}): {exc}"
                print(f"[WARN] 模型 {model} 响应解析失败，自动切换下一个模型: {exc}", file=sys.stderr)
                continue

        err_snippet = resp.text[:350].replace("\n", " ")
        last_error = f"HTTP {resp.status_code} ({model}): {err_snippet}"
        if resp.status_code in (404, 429, 500, 503):
            print(f"[WARN] 模型 {model} 暂不可用 (HTTP {resp.status_code})，自动切换下一个模型...", file=sys.stderr)
            continue
        raise RuntimeError(last_error)

    raise RuntimeError(f"所有候选 Gemini 模型均调用失败。最后一次错误：{last_error}")


def resolve_execution_plan() -> list[str]:
    provider = os.environ.get("AI_PROVIDER", "auto").strip().lower() or "auto"
    has_openai = bool(os.environ.get("OPENAI_API_KEY", "").strip())
    has_gemini = bool(os.environ.get("GEMINI_API_KEY", "").strip())

    if provider == "openai":
        if not has_openai:
            raise RuntimeError("已指定 AI_PROVIDER=openai，但未配置 OPENAI_API_KEY。")
        return ["openai"]
    if provider == "gemini":
        if not has_gemini:
            raise RuntimeError("已指定 AI_PROVIDER=gemini，但未配置 GEMINI_API_KEY。")
        return ["gemini"]

    plan: list[str] = []
    if has_openai:
        plan.append("openai")
    if has_gemini:
        plan.append("gemini")
    return plan


def generate_json_with_ai(prompt: str) -> dict[str, Any] | None:
    """通用的可配置 AI JSON 生成入口（供每日异动与周末财报脚本复用）"""
    if len(prompt) > 120_000:
        raise ValueError("Input exceeds the generation budget")
    plan = resolve_execution_plan()
    if not plan:
        return None

    override_model = os.environ.get("AI_MODEL", "").strip() or None
    openai_key = os.environ.get("OPENAI_API_KEY", "").strip()
    openai_model = override_model or os.environ.get("OPENAI_MODEL", "").strip() or DEFAULT_OPENAI_MODEL
    openai_base_url = os.environ.get("OPENAI_BASE_URL", "").strip() or DEFAULT_OPENAI_BASE_URL

    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    gemini_model = override_model or os.environ.get("GEMINI_MODEL", "").strip() or None

    print(f"[INFO] AI 执行顺序: {' -> '.join(plan)}")
    errors: list[str] = []
    for provider in plan:
        try:
            if provider == "openai":
                return call_openai(
                    prompt,
                    api_key=openai_key,
                    model=openai_model,
                    base_url=openai_base_url,
                )
            return call_gemini(
                prompt,
                api_key=gemini_key,
                preferred_model=gemini_model,
            )
        except Exception as exc:
            errors.append(f"[{provider}] {exc}")
            print(f"[WARN] {provider} 执行失败: {exc}", file=sys.stderr)

    raise RuntimeError("所有配置的 AI 厂商均执行失败：\n" + "\n".join(errors))


def main() -> None:
    plan = resolve_execution_plan()
    if not plan:
        print("[SKIP] 未检测到 OPENAI_API_KEY 或 GEMINI_API_KEY，跳过自动蒸馏（可使用手动 Prompt 导入模式）。")
        sys.exit(0)

    tz_cn = timezone(timedelta(hours=8))
    today_str = datetime.now(tz_cn).strftime("%Y-%m-%d")

    prompt_path = RAW_DIR / f"{today_str}-prompt.md"
    if not prompt_path.exists():
        fetch_candidates()

    candidates_path = RAW_DIR / f"{today_str}-candidates.json"
    radar = json.loads(candidates_path.read_text(encoding="utf-8")) if candidates_path.exists() else {}
    force_run = "--force" in sys.argv or os.environ.get("FORCE_DAILY_BRIEF", "").lower() in ("1", "true")

    # 节假日/重复交易日保护：若前一份最新日报已是同一 tradingDate，避免重复消费 AI Token
    daily_dir = ROOT_DIR / "data" / "daily"
    if not force_run and radar.get("tradingDate") and daily_dir.exists():
        existing_daily = sorted(daily_dir.glob("*.json"), reverse=True)
        for p in existing_daily:
            if p.stem == today_str:
                continue
            try:
                prev = json.loads(p.read_text(encoding="utf-8"))
                if prev.get("tradingDate") == radar["tradingDate"]:
                    print(
                        f"[SKIP] 最新交易日 {radar['tradingDate']} 已被 {p.name} 覆盖（可能为海外节假日休市），跳过重复生成。"
                    )
                    sys.exit(0)
            except Exception:
                pass
            break

    prompt = prompt_path.read_text(encoding="utf-8")
    print(f"[INFO] 开始蒸馏每日 5 大板块异动简报 ({today_str}) ...")

    result = generate_json_with_ai(prompt)
    if result is None:
        sys.exit(0)

    result["date"] = today_str
    result["id"] = today_str
    if "sectorCases" in result:
        result["schemaVersion"] = 2

    # 强制使用 0-Token 原始雷达的精确 marketSnapshot 与 tradingDate（杜绝 AI 截断、丢项或误改 region）
    if radar.get("marketSnapshot"):
        result["marketSnapshot"] = radar["marketSnapshot"]
    if radar.get("tradingDate"):
        result["tradingDate"] = radar["tradingDate"]

    saved_path = import_daily_payload(result)
    cases_cnt = len(result.get("sectorCases", []))
    print(f"[OK] 自动蒸馏完成并落盘: {saved_path}（包含 {cases_cnt} 个板块异动案例）")


if __name__ == "__main__":
    main()
