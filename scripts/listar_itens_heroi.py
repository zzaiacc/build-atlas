#!/usr/bin/env python3
"""Lista os itens das builds de um heroi com nome, preco, categoria e quantos jogadores do topo usam."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
hid = sys.argv[1] if len(sys.argv) > 1 else "6"
d = json.loads((ROOT / "data" / "heroes" / f"{hid}.json").read_text(encoding="utf-8"))
items = d.get("items", {})
players = d.get("players", [])
rows = {}
for p in players:
    for b in p.get("builds", []):
        for g in b.get("groups", []):
            for i in g.get("items", []):
                r = rows.setdefault(str(i), {"core": set(), "opt": set(), "notes": set()})
                r["opt" if g.get("optional") else "core"].add(p["name"])
                name = g.get("name") or ""
                if name and not name.startswith("#"):
                    r["notes"].add(name)


def key(k):
    it = items.get(k, {})
    return (-len(rows[k]["core"]), -len(rows[k]["opt"]), it.get("cost") or 0, k)


lines = [
    f"Heroi {d.get('heroName')} | jogadores: {len(players)}",
    "id | nome | preco | categoria | nucleo | opcional | notas dos autores",
]
for k in sorted(rows, key=key):
    it = items.get(k, {})
    lines.append(" | ".join([
        k,
        it.get("name", "(fora do catalogo)"),
        str(it.get("cost", "?")),
        it.get("category", "?"),
        f"{len(rows[k]['core'])}/{len(players)}",
        f"{len(rows[k]['opt'])}/{len(players)}",
        "; ".join(sorted(rows[k]["notes"]))[:120],
    ]))
out = ROOT / "data" / "auditoria" / f"itens-h{hid}.txt"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text("\n".join(lines) + "\n", encoding="utf-8")
print(f"{len(rows)} itens listados em {out.name}")
