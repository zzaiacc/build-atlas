import glob
import json
import os
import sys
import urllib.error
import urllib.request

CHANNEL = "1577616445955641515"
SITE = "https://deadlove.app"
STATE = "data/discord-state.json"
DRY = os.environ.get("DRY_RUN", "true").lower() == "true"
TOKEN = os.environ.get("DISCORD_BOT_TOKEN", "")
VIEW_ORDER = ["80-30", "90-30", "100-30", "80-7"]
MIN_MATCHES = 100


def fmt(n):
    return f"{n:,}".replace(",", ".")


def pct(w, m):
    return f"{100 * w / m:.1f}".replace(".", ",") + "%"


def load_heroes():
    out = {}
    for p in glob.glob("data/top-builds/*.json"):
        try:
            with open(p, encoding="utf-8") as f:
                d = json.load(f)
        except Exception:
            continue
        if isinstance(d, dict) and d.get("heroId") is not None and d.get("views") and d.get("builds"):
            out[int(d["heroId"])] = d
    return out


def pick(d):
    for v in VIEW_ORDER:
        view = d["views"].get(v)
        if not view or not view.get("rows"):
            continue
        rows = [r for r in view["rows"] if str(r["id"]) in d["builds"] and r["matches"] >= MIN_MATCHES]
        if rows:
            return view, max(rows, key=lambda x: x["matches"])
    return None, None


def items_of(d, bid):
    b = d["builds"][str(bid)]
    it = d.get("items", {})
    seq = []
    seen = set()
    for g in b.get("groups", []):
        if g.get("optional"):
            continue
        for i in g.get("items", []):
            x = it.get(str(i))
            if x and x["name"] not in seen:
                seen.add(x["name"])
                seq.append(x)
    early = seq[:4]
    core = [x for x in seq[4:] if x.get("cost", 0) >= 3200][:4]
    return early, core


def load_state():
    try:
        with open(STATE, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def main():
    heroes = load_heroes()
    if not heroes:
        print("Nenhum heroi com dados de build.")
        sys.exit(1)
    ids = sorted(heroes)
    last = load_state().get("last")
    if last in ids:
        i = ids.index(last)
        order = ids[i + 1:] + ids[:i + 1]
    else:
        order = ids
    chosen = None
    for hid in order:
        view, row = pick(heroes[hid])
        if view:
            chosen = (hid, heroes[hid], view, row)
            break
    if not chosen:
        print("Nenhum heroi com build valida.")
        sys.exit(1)
    hid, d, view, row = chosen
    early, core = items_of(d, row["id"])
    name = d["heroName"]
    link = f"{SITE}/hero.html?hero={hid}#aba=builds"
    lines = [
        f"A build mais jogada entre os jogadores {view['tier']} nos \u00faltimos {view['days']} dias.",
        "",
        f"\U0001F4CA **{fmt(row['matches'])} partidas** \u00b7 **{fmt(row['players'])} jogadores**",
        f"\U0001F3C6 **{pct(row['wins'], row['matches'])} de vit\u00f3rias** ({fmt(row['wins'])} vit\u00f3rias)",
        "",
    ]
    if early:
        lines.append("\U0001F6E1\uFE0F **In\u00edcio:** " + ", ".join(x["name"] for x in early))
    if core:
        lines.append("\u2694\uFE0F **Itens principais:** " + ", ".join(x["name"] for x in core))
    lines += ["", "\U0001F449 Veja a build completa e filtre por rank no site:", f"**{link}**"]
    day = str(d.get("at", ""))[:10]
    try:
        y, m, dd = day.split("-")
        foot_day = f"{dd}/{m}/{y}"
    except Exception:
        foot_day = day
    embed = {
        "title": f"\U0001F525 {name.upper()}: a build mais jogada do {view['tier']}",
        "url": link,
        "color": 15158332,
        "description": "\n".join(lines),
        "footer": {"text": f"Dados de {foot_day} \u00b7 Deadlove, projeto independente"},
    }
    payload = {"embeds": [embed], "allowed_mentions": {"parse": []}}
    if DRY:
        print("MODO TESTE: nada foi postado.")
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return
    if not TOKEN:
        print("Faltou o secret DISCORD_BOT_TOKEN.")
        sys.exit(1)
    req = urllib.request.Request(
        f"https://discord.com/api/v10/channels/{CHANNEL}/messages",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": "Bot " + TOKEN,
            "Content-Type": "application/json",
            "User-Agent": "DiscordBot (https://deadlove.app, 1.0)",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print("Postado. HTTP", r.status, "-", name)
    except urllib.error.HTTPError as e:
        print("Erro do Discord:", e.code, e.read().decode("utf-8", "replace")[:300])
        sys.exit(1)
    with open(STATE, "w", encoding="utf-8") as f:
        json.dump({"last": hid}, f)


main()
