#!/usr/bin/env python3
"""Save a versioned, downloadable snapshot after every change.

Usage:
  npm run snapshot            # build + verify + snapshot
  npm run snapshot:fast       # snapshot only (no rebuild/verify)
"""

from __future__ import annotations

import datetime as dt
import html
import json
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SNAP_DIR = ROOT / "snapshots"
SKIP_BUILD = "--skip-build" in sys.argv
SKIP_VERIFY = "--skip-verify" in sys.argv

LANG = {
    ".ts": "typescript",
    ".tsx": "tsx",
    ".js": "javascript",
    ".mjs": "javascript",
    ".json": "json",
    ".css": "css",
    ".md": "markdown",
    ".txt": "text",
    ".py": "python",
    ".sh": "bash",
    ".html": "html",
    ".yml": "yaml",
    ".yaml": "yaml",
}


def run(cmd: list[str], cwd: Path = ROOT) -> None:
    print("+ " + " ".join(str(c) for c in cmd), flush=True)
    subprocess.run([str(c) for c in cmd], cwd=cwd, check=True)


def current_app_url() -> str:
    p = Path("/tmp/opencode/current-url.txt")
    if p.exists():
        value = p.read_text(encoding="utf-8").strip()
        if value:
            return value
    link = ROOT / "LINK.txt"
    if link.exists():
        match = re.search(r"https?://\S+/app-next/?", link.read_text(encoding="utf-8"))
        if match:
            return match.group(0)
    return ""


def base_of(url: str) -> str:
    return re.sub(r"/app-next/?$", "/", url) if url else ""


def collect_files() -> dict[str, Path]:
    files: dict[str, Path] = {}

    for rel_root in ("web/src", "web/scripts", "scripts"):
        root = ROOT / rel_root
        if not root.exists():
            continue
        for path in root.rglob("*"):
            if not path.is_file():
                continue
            rel = path.relative_to(ROOT).as_posix()
            parts = rel.split("/")
            if any(part in {"node_modules", ".next", "out", "app-next", "snapshots"} for part in parts):
                continue
            if path.suffix.lower() in {".log", ".pyc", ".pyo"}:
                continue
            files[rel] = path

    extras = [
        "package.json",
        "package-lock.json",
        "README.md",
        "LINK.txt",
        "web/package.json",
        "web/package-lock.json",
        "web/next.config.mjs",
        "web/tsconfig.json",
        "web/postcss.config.mjs",
        "web/eslint.config.mjs",
        "web/public/manifest.webmanifest",
        "web/public/sw.js",
        "web/public/icons/icon-192.png",
        "web/public/icons/icon-512.png",
        "web/public/icons/icon-512-maskable.png",
        "screenshot-next-mobile.png",
        "screenshot-sol-cycle-fix.png",
        "screenshots/upgrade-exact-badges.png",
        "screenshots/upgrade-gpl-modes.png",
        "screenshots/upgrade-orderflow-badges.png",
        "screenshots/upgrade-flow-focus.png",
        "screenshots/upgrade-mobile-strategies.png",
        "screenshots/advanced-elliott-harmonics.png",
        "screenshots/advanced-ai-path.png",
        "screenshots/advanced-ai-analyzer.png",
        "screenshots/advanced-mobile-analysis.png",
        "screenshots/portal-obsidian-home.png",
        "screenshots/portal-auth-modal.png",
        "screenshots/portal-autoscan-terminal.png",
        "screenshots/portal-mobile-home.png",
        "screenshots/4d-terminal-clean-dock.png",
        "screenshots/4d-analysis-dashboard.png",
        "screenshots/4d-account-hub.png",
        "screenshots/4d-account-mobile.png",
        "screenshots/portal-4d-home.png",
        "screenshots/portal-4d-mobile.png",
        "screenshots/4d-more-menu.png",
        "screenshots/4d-ai-fusion.png",
        "screenshots/4d-ai-independent.png",
        "screenshots/4d-stacked-settings.png",
        "screenshots/4d-watchlist-drag.png",
    ]
    for rel in extras:
        path = ROOT / rel
        if path.exists():
            files[rel] = path

    ops = [
        ("/tmp/opencode/cloudflared-supervisor.sh", "ops/cloudflared-supervisor.sh"),
        ("/tmp/opencode/threaded_static_server.py", "ops/threaded_static_server.py"),
    ]
    for src, rel in ops:
        path = Path(src)
        if path.exists():
            files[rel] = path

    return dict(sorted(files.items()))


def is_text(path: Path) -> bool:
    try:
        path.read_text(encoding="utf-8")
        return True
    except (UnicodeDecodeError, OSError):
        return False


def main() -> None:
    if not SKIP_BUILD:
        run(["npm", "--prefix", str(ROOT / "web"), "run", "export"])
    if not SKIP_VERIFY:
        run(["npm", "run", "verify"])

    SNAP_DIR.mkdir(exist_ok=True)
    now = dt.datetime.now(dt.timezone.utc)
    stamp = now.strftime("%Y%m%d-%H%M%S")
    version = stamp
    counter = 1
    while (SNAP_DIR / f"az-{version}.zip").exists():
        version = f"{stamp}-{counter}"
        counter += 1

    app_url = current_app_url()
    terminal_url = app_url.rstrip("/") + "/terminal/" if app_url else ""
    account_url = app_url.rstrip("/") + "/account/" if app_url else ""
    base_url = base_of(app_url)
    zip_url = f"{base_url}snapshots/az-{version}.zip" if base_url else f"snapshots/az-{version}.zip"
    md_url = f"{base_url}snapshots/az-{version}.md" if base_url else f"snapshots/az-{version}.md"
    latest_zip_url = f"{base_url}snapshots/latest.zip" if base_url else "snapshots/latest.zip"
    latest_md_url = f"{base_url}snapshots/latest.md" if base_url else "snapshots/latest.md"
    index_url = f"{base_url}snapshots/" if base_url else "snapshots/"
    created_at = now.isoformat(timespec="seconds")

    files = collect_files()

    latest_link = ROOT / "LATEST_LINK.txt"
    latest_link.write_text(
        "\n".join(
            [
                "AZ Chart.ai — أحدث نسخة محفوظة",
                f"النسخة: {version}",
                f"التاريخ: {created_at}",
                f"رابط البوابة الرئيسية: {app_url}",
                f"رابط الشارت المباشر: {terminal_url}",
                f"رابط الحساب والتحليلات: {account_url}",
                f"رابط هذه النسخة (ZIP): {zip_url}",
                f"رابط هذه النسخة (MD): {md_url}",
                f"رابط أحدث نسخة (ZIP): {latest_zip_url}",
                f"رابط أحدث نسخة (MD): {latest_md_url}",
                f"رابط كل النسخ: {index_url}",
                "",
            ]
        ),
        encoding="utf-8",
    )
    files["LATEST_LINK.txt"] = latest_link

    md_parts = [
        "# AZ Chart.ai — حزمة الكود الكاملة",
        "",
        f"- النسخة: `{version}`",
        f"- التاريخ: `{created_at}`",
        f"- رابط البوابة: {app_url}",
        f"- رابط الشارت: {terminal_url}",
        f"- رابط الحساب والتحليلات: {account_url}",
        f"- رابط هذه النسخة (ZIP): {zip_url}",
        f"- رابط أحدث نسخة (ZIP): {latest_zip_url}",
        f"- رابط كل النسخ: {index_url}",
        "",
        "كل الملفات أدناه مكتوبة كما هي في المشروع، بالترتيب.",
        "",
    ]
    for rel, path in files.items():
        if not is_text(path):
            continue
        content = path.read_text(encoding="utf-8")
        lang = LANG.get(path.suffix.lower(), "")
        md_parts.append(f"## {rel}")
        md_parts.append("")
        md_parts.append(f"````{lang}")
        md_parts.append(content.rstrip())
        md_parts.append("````")
        md_parts.append("")

    version_md = SNAP_DIR / f"az-{version}.md"
    version_md.write_text("\n".join(md_parts), encoding="utf-8")
    shutil.copy2(version_md, SNAP_DIR / "latest.md")

    version_zip = SNAP_DIR / f"az-{version}.zip"
    with zipfile.ZipFile(version_zip, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for rel, path in files.items():
            archive.write(path, rel)
    shutil.copy2(version_zip, SNAP_DIR / "latest.zip")

    record = {
        "version": version,
        "created_at": created_at,
        "app_url": app_url,
        "zip_url": zip_url,
        "md_url": md_url,
        "latest_zip_url": latest_zip_url,
        "latest_md_url": latest_md_url,
        "index_url": index_url,
        "files": len(files),
    }
    (SNAP_DIR / "latest.json").write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf-8")

    history_path = SNAP_DIR / "history.json"
    history = []
    if history_path.exists():
        try:
            history = json.loads(history_path.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            history = []
    history.append(record)
    history_path.write_text(json.dumps(history, ensure_ascii=False, indent=2), encoding="utf-8")

    rows = []
    for item in reversed(history):
        rows.append(
            "<tr>"
            f"<td><code>{html.escape(str(item.get('version', '')))}</code></td>"
            f"<td>{html.escape(str(item.get('created_at', '')))}</td>"
            f"<td><a href=\"{html.escape(str(item.get('zip_url', '#')))}\">ZIP</a></td>"
            f"<td><a href=\"{html.escape(str(item.get('md_url', '#')))}\">MD</a></td>"
            f"<td><a href=\"{html.escape(str(item.get('app_url', '#')))}\">الشارت</a></td>"
            "</tr>"
        )
    index_html = f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AZ Chart.ai — النسخ المحفوظة</title>
<style>
body{{background:#0b1020;color:#e5e7eb;font-family:system-ui,sans-serif;margin:0;padding:24px}}
h1{{color:#f0b930;font-size:20px}}
a{{color:#7dd3fc}} table{{border-collapse:collapse;width:100%;font-size:13px}}
th,td{{border-bottom:1px solid #1f2937;text-align:right;padding:10px 8px}}
code{{color:#fbbf24}}
</style>
</head>
<body>
<h1>AZ Chart.ai — كل النسخ المحفوظة</h1>
<p>أحدث نسخة جاهزة دائمًا على <a href="latest.zip">latest.zip</a> و <a href="latest.md">latest.md</a>.</p>
<table><thead><tr><th>النسخة</th><th>التاريخ</th><th>الكود</th><th>ملف MD</th><th>الشارت</th></tr></thead>
<tbody>{''.join(rows)}</tbody></table>
</body>
</html>
"""
    (SNAP_DIR / "index.html").write_text(index_html, encoding="utf-8")

    print(
        json.dumps(
            {
                "version": version,
                "app_url": app_url,
                "zip_url": zip_url,
                "md_url": md_url,
                "latest_zip_url": latest_zip_url,
                "index_url": index_url,
                "files": len(files),
                "zip_bytes": version_zip.stat().st_size,
                "md_bytes": version_md.stat().st_size,
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
