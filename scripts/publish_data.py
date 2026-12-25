"""Hand off only validated public JSON from read-only generation to a fresh checkout."""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "apps/macro-pulse/data"
BUNDLE = ROOT / "pending-data/updates.json"
LIMIT = 12_000_000


def validate(kind, name, body):
    if not isinstance(body, dict):
        raise ValueError("Expected JSON object")
    if name == "concepts.json":
        valid = isinstance(body.get("concepts"), list) and all(
            isinstance(item.get("id"), str) and isinstance(item.get("term"), str)
            and isinstance(item.get("linkedEvents"), list) for item in body["concepts"]
        )
    elif kind == "daily" and re.fullmatch(r"daily/\d{4}-\d\d-\d\d\.json", name):
        valid = name == f"daily/{body.get('date')}.json" and isinstance(body.get("title"), str) and (
            isinstance(body.get("sectorCases"), list) or isinstance(body.get("facts"), list)
        )
    elif kind == "weekly" and re.fullmatch(r"weekly/[A-Za-z0-9][A-Za-z0-9._-]{0,80}\.json", name):
        valid = isinstance(body.get("keyMetrics"), list) and all(
            body.get(field) for field in ("week", "ticker", "company", "executiveSummary", "keyMetrics")
        )
    elif kind == "daily" and name in {
        "portfolio/market-cache.json", "portfolio/snapshots.json", "portfolio/ledger.json"
    }:
        valid = bool(body)
    else:
        raise ValueError("Unexpected output path")
    if not valid:
        raise ValueError("Invalid public data: " + name)
    json.dumps(body, allow_nan=False)


def run(mode, kind):
    if kind not in ("daily", "weekly") or mode not in ("stage", "apply"):
        raise ValueError("Unknown job")
    if mode == "stage":
        names = subprocess.check_output(
            ["git", "ls-files", "--modified", "--others", "--exclude-standard", "-z", "--", "."],
            cwd=BASE, text=True,
        ).strip("\0").split("\0")
        updates = {}
        for name in filter(None, names):
            path = BASE / name
            if path.is_symlink() or path.stat().st_size > LIMIT:
                raise ValueError("Invalid file")
            updates[name] = json.loads(path.read_text(encoding="utf-8"))
    else:
        if BUNDLE.stat().st_size > LIMIT:
            raise ValueError("Data bundle exceeds size limit")
        updates = json.loads(BUNDLE.read_text(encoding="utf-8"))
    for name, body in updates.items():
        validate(kind, name, body)
    if mode == "stage":
        BUNDLE.parent.mkdir(exist_ok=True)
        BUNDLE.write_text(json.dumps(updates, ensure_ascii=False), encoding="utf-8")
    else:
        for name, body in updates.items():
            (BASE / name).write_text(json.dumps(body, ensure_ascii=False, indent=2), encoding="utf-8")
    print(len(updates), "data files checked")


if __name__ == "__main__":
    run(*sys.argv[1:])
