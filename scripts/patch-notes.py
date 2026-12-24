#!/usr/bin/env python3
"""Le o feed de noticias da Steam do Deadlock e registra o que mudou em cada patch (por heroi, geral e itens).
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
LIMIT = 60
SECTIONS = {"general", "items", "item", "heroes", "hero", "map", "misc", "bug fixes", "fixes",
            "mid-boss", "midboss", "ranked", "ui", "audio", "neutrals", "troopers"}
AREAS = {"general": "general", "items": "items", "item": "items",
         "map": "general", "misc": "general", "bug fixes": "general", "fixes": "general",
         "mid-boss": "general", "midboss": "general", "ranked": "general", "ui": "general",
         "audio": "general", "neutrals": "general", "troopers": "general"}
# Linhas antes de qualquer cabecalho: so entram como gerais se parecem uma mudanca
# (numero, "Algo: texto" ou verbo de mudanca). Isso deixa de fora texto de abertura/evento.
CHANGE = re.compile(
    r"\d|:|\b(reduced|increased|changed|now|no longer|added|removed|fixed|moved|replaced|disabled|enabled)\b",
    re.I,
)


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


IMG = re.compile(r"\{STEAM_CLAN(?:_LOC)?_IMAGE\}/(\d+/[0-9a-f]+\.(?:png|jpe?g|gif|webp))", re.I)


def cover(text):
    """Primeira imagem do post (a arte do evento/patch), ou "" se não tiver."""
    m = IMG.search(text or "")
    return "https://clan.akamai.steamstatic.com/images/" + m.group(1) if m else ""


def body(text):
    """Post de evento completo, na ordem: títulos, parágrafos e imagens."""
    text = html.unescape(text or "")
    text = re.sub(r"\[/?p\]", "\n\n", text)
    text = re.sub(r"\[/?(i|u|strike|h[1-6]|list|olist|\*)\]", " ", text)
    text = re.sub(r'\[url="?([^"\]]+)"?\](.*?)\[/url\]', lambda m: " \u27e6" + m.group(1) + "\u27e7 ", text, flags=re.S)
    out = []
    for m in re.finditer(r'\[img src="\{STEAM_CLAN_LOC_IMAGE\}/([^"\]]+)"\]\[/img\]|\[b\](.*?)\[/b\]|([^\[]+)|\[[^\]]*\]', text, re.S):
        img, head, plain = m.group(1), m.group(2), m.group(3)
        if img:
            out.append({"img": "https://clan.akamai.steamstatic.com/images/" + img})
        elif head and head.strip():
            out.append({"h": re.sub(r"\s+", " ", head).strip()[:120]})
        elif plain:
            for para in re.split(r"\n\s*\n", plain):
                links = re.findall(r"\u27e6(https://[^\u27e7]+)\u27e7", para)
                t = re.sub(r"\s+", " ", re.sub(r"\u27e6[^\u27e7]*\u27e7", "", para)).strip()
                if len(t) >= 2:
                    b = {"p": t[:MAXLINE * 3]}
                    if links:
                        b["links"] = links[:3]
                    out.append(b)
    # a primeira imagem já é o banner
    if out and "img" in out[0]:
        out = out[1:]
    return out[:40]


def intro(lines):
    """Primeiro parágrafo de texto corrido do post (posts de evento). Corta numa frase, até ~300 letras."""
    for s in lines[:3]:
        if len(s) < 60 or s.isupper() or re.match(r"^\[.*\]$", s):
            continue
        if len(s) <= 300:
            return s
        cut = s[:300]
        i = max(cut.rfind(". "), cut.rfind("! "), cut.rfind("? "))
        return cut[: i + 1] if i > 80 else cut.rsplit(" ", 1)[0] + "…"
    return ""


def clean_lines(text):
    text = html.unescape(text or "")
    text = re.sub(r"\{STEAM_CLAN_[A-Z_]*\}\S*", "", text)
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
    general = []
    items = []
    current = None
    area = "implicit"
    for s in lines:
        key = norm(s.rstrip(":"))
        if key in heroes and len(s) <= 40:
            current = heroes[key]
            area = None
            continue
        if (key in SECTIONS) or re.match(r"^\[.*\]$", s):
            current = None
            area = AREAS.get(key)
            continue
        m = re.match(r"^([^:]{2,30}):\s*(.+)$", s)
        if m and norm(m.group(1)) in heroes:
            found.setdefault(heroes[norm(m.group(1))], []).append(s[:MAXLINE])
            continue
        if current:
            found.setdefault(current, []).append(s[:MAXLINE])
        elif area == "general" and len(general) < LIMIT:
            general.append(s[:MAXLINE])
        elif area == "items" and len(items) < LIMIT:
            items.append(s[:MAXLINE])
        elif area == "implicit" and CHANGE.search(s) and len(general) < LIMIT:
            general.append(s[:MAXLINE])
    return found, general, items


def main():
    heroes = load_heroes()
    try:
        news = fetch()
    except Exception as e:
        print(f"Feed indisponivel, nada alterado: {e}")
        return 0

    old = {}
    if OUT.exists():
        for p in json.loads(OUT.read_text(encoding="utf-8")).get("patches", []):
            old[p["id"]] = p

    for it in news:
        title = it.get("title", "")
        if not re.search(r"update|patch|hotfix|holiday|greetings|event|season|winter", title, re.I):
            continue
        pid = str(it["gid"])
        lines = clean_lines(it.get("contents", ""))
        found, general, items = parse(lines, heroes)
        is_update = re.search(r"update|patch|hotfix", title, re.I)
        if not is_update:
            found, general, items = {}, [], []
        entry = {
            "id": pid,
            "title": title,
            "date": int(it["date"]),
            "url": it.get("url", ""),
            "heroes": found,
        }
        img = cover(it.get("contents", ""))
        if img:
            entry["image"] = img
        if not is_update:
            txt = intro(lines)
            if txt:
                entry["intro"] = txt
            blocks = body(it.get("contents", ""))
            if blocks:
                entry["body"] = blocks
        if general:
            entry["general"] = general
        if items:
            entry["items"] = items
        old[pid] = entry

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
        extra = f" | geral {len(p.get('general', []))} linhas, itens {len(p.get('items', []))} linhas"
        log.append(f"{p['id']} | {p['title']} | {names}{extra}")
    LOG.parent.mkdir(parents=True, exist_ok=True)
    LOG.write_text("\n".join(log) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
