#!/usr/bin/env python3
"""Le o feed de noticias da Steam do Deadlock e registra quais herois aparecem em cada patch.
Nao interpreta nem reescreve guias: so grava data/patches.json e data/auditoria/patches.log.
"""
import html
import json
import re
import sys
import urllib.request
from pathlib import Path

APP = 1422450
URL = (
    "https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/"
    f"?appid={APP}&count=30&maxlength=0&feeds=steam_community_announcements"
)
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "patches.json"
LOG = ROOT / "data" / "auditoria" / "patches.log"
HEROES = ROOT / "heroes.json"
KEEP = 30
MAXLINE = 300
SECTIONS = {"general", "items", "heroes", "hero", "map", "misc", "bug fixes", "fixes",
            "mid-boss", "midboss", "ranked", "ui", "audio", "neutrals", "troopers"}


def norm(s):
    s = s.lower().replace("&", " and ")
    s = re.sub(r"^the\s+", "", s.strip())
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def load_heroes():
    data = json.loads(HEROES.read_text(encoding="utf-8"))
    return {norm(h["name"]): h["name"] for h in data["heroes"]}


def fetch():
    req = urllib.request.Request(URL, headers={"User-Agent": "deadlove-patch-bot/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))["appnews"]["newsitems"]


def clean_lines(text):
    text = html.unescape(text or "")
    text = text.replace("[*]", "\n").replace("\r", "")
    text = re.sub(r"\[/?[A-Za-z0-9_]+(=[^\]]*)?\]", "\n", text)
    out = []
    for raw in text.split("\n"):
        s = re.sub(r"^[\s\-\u2022\*]+", "", raw).strip()
        if s:
            out.append(s)
    return out


def parse(lines, heroes):
    found = {}
    current = None
    for s in lines:
        key = norm(s.rstrip(":"))
        if key in heroes and len(s) <= 40:
            current = heroes[key]
            continue
        if (key in SECTIONS) or re.match(r"^\[.*\]$", s):
            current = None
            continue
        m = re.match(r"^([^:]{2,30}):\s*(.+)$", s)
        if m and norm(m.group(1)) in heroes:
            found.setdefault(heroes[norm(m.group(1))], []).append(s[:MAXLINE])
            continue
        if current:
            found.setdefault(current, []).append(s[:MAXLINE])
    return found


def main():
    heroes = load_heroes()
    try:
        items = fetch()
    except Exception as e:
        print(f"Feed indisponivel, nada alterado: {e}")
        return 0

    old = {}
    if OUT.exists():
        for p in json.loads(OUT.read_text(encoding="utf-8")).get("patches", []):
            old[p["id"]] = p

    for it in items:
        title = it.get("title", "")
        if not re.search(r"update|patch|hotfix", title, re.I):
            continue
        pid = str(it["gid"])
        old[pid] = {
            "id": pid,
            "title": title,
            "date": int(it["date"]),
            "url": it.get("url", ""),
            "heroes": parse(clean_lines(it.get("contents", "")), heroes),
        }

    patches = sorted(old.values(), key=lambda p: p["date"], reverse=True)[:KEEP]
    last = {}
    for p in reversed(patches):
        for h in p["heroes"]:
            last[h] = {"patchId": p["id"], "title": p["title"], "date": p["date"]}

    result = {"schema": 1, "source": "steam-news-1422450", "lastChange": last, "patches": patches}
    new_text = json.dumps(result, ensure_ascii=False, indent=1, sort_keys=True) + "\n"
    old_text = OUT.read_text(encoding="utf-8") if OUT.exists() else ""
    if new_text != old_text:
        OUT.parent.mkdir(parents=True, exist_ok=True)
        OUT.write_text(new_text, encoding="utf-8")

    log = [f"Patches guardados: {len(patches)}"]
    for p in patches:
        names = ", ".join(sorted(p["heroes"])) or "nenhum heroi detectado"
        log.append(f"{p['id']} | {p['title']} | {names}")
    LOG.parent.mkdir(parents=True, exist_ok=True)
    LOG.write_text("\n".join(log) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
