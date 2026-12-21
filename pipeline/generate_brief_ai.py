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
from datetime import datetime, timezone, timedelta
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
    text = text.strip()
    fence = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, re.S)
    if fence:
        text = fence.group(1)
    return json.loads(text)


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

    # 兼容传统 chat 模型与部分不接受 temperature 的推理模型（如 o1/o3/gpt-5）
    base_payload: dict[str, Any] = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": "You are a concise macroeconomics, finance, and business analyst. Always return strictly valid JSON matching the requested schema.",
            },
            {"role": "user", "content": prompt},
        ],
        "response_format": {"type": "json_object"},
    }

    attempts = [
        {**base_payload, "temperature": 0.3},
        base_payload,
    ]

    last_error = ""
    for idx, payload in enumerate(attempts):
        print(f"[INFO] 正在调用 OpenAI 协议接口 (model={model}, base={base_url}) ...")
        try:
            resp = requests.post(endpoint, headers=headers, json=payload, timeout=120)
        except requests.exceptions.Timeout as exc:
            last_error = f"OpenAI 请求超时: {exc}"
            print(f"[WARN] {last_error}", file=sys.stderr)
            continue

        if resp.ok:
            data = resp.json()
            raw_text = data["choices"][0]["message"]["content"]
            print(f"[OK] OpenAI ({model}) 调用成功！")
            return extract_json_block(raw_text)

        err_snippet = resp.text[:350].replace("\n", " ")
        last_error = f"HTTP {resp.status_code} ({model}): {err_snippet}"
        # 若首次带 temperature 返回 400 且提示不支持 temperature，则自动去掉 temperature 重试
        if idx == 0 and resp.status_code == 400 and "temperature" in err_snippet.lower():
            print("[WARN] 当前模型不支持自定义 temperature，自动去掉该参数重试...", file=sys.stderr)
            continue
        raise RuntimeError(last_error)

    raise RuntimeError(f"OpenAI 调用失败：{last_error}")


def discover_available_gemini_flash_models(api_key: str) -> list[str]:
    url = "https://generativelanguage.googleapis.com/v1beta/models"
    try:
        resp = requests.get(url, params={"key": api_key, "pageSize": 100}, timeout=20)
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
        # 优先尝试更轻快不易超时的 lite，再按版本倒序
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
            "responseMimeType": "application/json",
        },
    }

    last_error = "No available Gemini models succeeded."
    for model in candidates:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        print(f"[INFO] 正在调用 Gemini 模型: {model} ...")
        try:
            resp = requests.post(url, params={"key": api_key}, json=payload, timeout=150)
        except requests.exceptions.Timeout:
            last_error = f"Timeout ({model})"
            print(f"[WARN] 模型 {model} 响应超时 (150s)，自动切换下一个更轻快模型...", file=sys.stderr)
            continue

        if resp.ok:
            data = resp.json()
            raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
            print(f"[OK] Gemini ({model}) 调用成功！")
            return extract_json_block(raw_text)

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

    # auto 模式：优先 OpenAI（若已配置），失败时若同时有 Gemini Key 则自动兜底
    plan: list[str] = []
    if has_openai:
        plan.append("openai")
    if has_gemini:
        plan.append("gemini")
    return plan


def main() -> None:
    plan = resolve_execution_plan()
    if not plan:
        print("[SKIP] 未检测到 OPENAI_API_KEY 或 GEMINI_API_KEY，跳过自动蒸馏（可使用手动 Prompt 导入模式）。")
        sys.exit(0)

    override_model = os.environ.get("AI_MODEL", "").strip() or None
    openai_key = os.environ.get("OPENAI_API_KEY", "").strip()
    openai_model = override_model or os.environ.get("OPENAI_MODEL", "").strip() or DEFAULT_OPENAI_MODEL
    openai_base_url = os.environ.get("OPENAI_BASE_URL", "").strip() or DEFAULT_OPENAI_BASE_URL

    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    gemini_model = override_model or os.environ.get("GEMINI_MODEL", "").strip() or None

    tz_cn = timezone(timedelta(hours=8))
    today_str = datetime.now(tz_cn).strftime("%Y-%m-%d")

    prompt_path = RAW_DIR / f"{today_str}-prompt.md"
    if not prompt_path.exists():
        fetch_candidates()

    prompt = prompt_path.read_text(encoding="utf-8")
    print(f"[INFO] 开始蒸馏今日 5 分钟简报 ({today_str}) | 执行顺序: {' -> '.join(plan)}")

    result: dict[str, Any] | None = None
    errors: list[str] = []
    for provider in plan:
        try:
            if provider == "openai":
                result = call_openai(
                    prompt,
                    api_key=openai_key,
                    model=openai_model,
                    base_url=openai_base_url,
                )
            else:
                result = call_gemini(
                    prompt,
                    api_key=gemini_key,
                    preferred_model=gemini_model,
                )
            break
        except Exception as exc:
            errors.append(f"[{provider}] {exc}")
            print(f"[WARN] {provider} 执行失败: {exc}", file=sys.stderr)

    if result is None:
        raise RuntimeError("所有配置的 AI 厂商均执行失败：\n" + "\n".join(errors))

    result.setdefault("date", today_str)
    result.setdefault("id", today_str)

    saved_path = import_daily_payload(result)
    print(f"[OK] 自动蒸馏完成并落盘: {saved_path}")


if __name__ == "__main__":
    main()
