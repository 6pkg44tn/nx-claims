#!/usr/bin/env python3
"""Builds solo/, the copy of Slip without splitting, from the main files.

Run from the repository root after changing index.html, sw.js, icons.html or the manifests:
    python3 tools/build-solo.py
The copy keeps its own data (storage names start with "solo."), its own offline store,
and reuses the reader and icons from the main folder.
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "solo"

def swap(text, old, new, count=1):
    found = text.count(old)
    if found != count:
        sys.exit(f"build-solo: expected {count} of {old!r}, found {found}")
    return text.replace(old, new)

def build():
    OUT.mkdir(exist_ok=True)
    page = (ROOT / "index.html").read_text(encoding="utf-8")
    page = swap(page, 'window.SLIP = { edition: "full", assets: ".", keys: "" };', 'window.SLIP = { edition: "solo", assets: "..", keys: "solo." };')
    page = swap(page, '<link rel="apple-touch-icon" href="icon-180.png" id="touchIcon">', '<link rel="apple-touch-icon" href="../icon-180.png" id="touchIcon">')
    page = swap(page, '<link rel="icon" type="image/png" href="icon-180.png">', '<link rel="icon" type="image/png" href="../icon-180.png">')
    page = swap(page, 'url("fonts/', 'url("../fonts/', 3)
    (OUT / "index.html").write_text(page, encoding="utf-8")

    worker = (ROOT / "sw.js").read_text(encoding="utf-8")
    worker = re.sub(r'const CACHE = "nxc-(v\d+)";', r'const CACHE = "solo-\1";', worker, count=1)
    worker = swap(worker, 'const ASSETS = "./", OWN = (key) => !key.startsWith("solo-"), OTHER_COPY = "solo/";',
                  'const ASSETS = "../", OWN = (key) => key.startsWith("solo-"), OTHER_COPY = "";')
    if 'const CACHE = "solo-' not in worker: sys.exit("build-solo: cache name not changed")
    (OUT / "sw.js").write_text(worker, encoding="utf-8")

    for src in sorted(ROOT.glob("manifest*.webmanifest")):
        m = json.loads(src.read_text(encoding="utf-8"))
        start = m.get("start_url", "./")
        m["start_url"], m["scope"] = "./" + (start[start.index("?"):] if "?" in start else ""), "./"
        for icon in m.get("icons", []): icon["src"] = "../" + icon["src"]
        (OUT / src.name).write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    icons = (ROOT / "icons.html").read_text(encoding="utf-8")
    icons = swap(icons, 'href="icon-180.png"', 'href="../icon-180.png"')
    icons = swap(icons, 'img.src = "icon-" + k + "-180.png"', 'img.src = "../icon-" + k + "-180.png"')
    (OUT / "icons.html").write_text(icons, encoding="utf-8")
    # the guide only links back to "./", so a straight copy returns to this copy of the app
    (OUT / "send-shortcut.html").write_text((ROOT / "send-shortcut.html").read_text(encoding="utf-8"), encoding="utf-8")
    print("built", ", ".join(sorted(p.name for p in OUT.iterdir())))

if __name__ == "__main__":
    build()
