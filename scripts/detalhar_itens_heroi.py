#!/usr/bin/env python3
"""Relatorio com o texto oficial do catalogo (efeitos, componentes, evolucoes) dos itens de um heroi.
Sem argumento extra: os itens mais usados. Com 'resto': os demais itens que aparecem nas builds."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
hid = sys.argv[1] if len(sys.argv) > 1 else "6"
resto = len(sys.argv) > 2 and sys.argv[2] == "resto"
d = json.loads((ROOT / "data" / "heroes" / f"{hid}.json").read_text(encoding="utf-8"))
items = d.get("items", {})
players = d.get("players", [])
uso = {}
for p in players:
    for b in p.get("builds", []):
        for g in b.get("groups", []):
            for i in g.get("items", []):
                u = uso.setdefault(str(i), [set(), set()])
                u[1 if g.get("optional") else 0].add(p["name"])


def nome(i):
    return items.get(str(i), {}).get("name", "?")


linhas = []
for k, (nuc, opt) in sorted(uso.items(), key=lambda kv: (-len(kv[1][0]), -len(kv[1][1]))):
    it = items.get(k)
    if not it:
        continue
    pouco = len(nuc) < 2 and len(nuc) + len(opt) < 3
    if pouco != resto:
        continue
    linhas.append(f"## {it['name']} ({it.get('cost')}, {it.get('category')}, nucleo {len(nuc)}/{len(players)}, opcional {len(opt)}/{len(players)})")
    comp = ", ".join(nome(c) for c in it.get("components", [])) or "-"
    up = ", ".join(nome(c) for c in it.get("upgrades", [])) or "-"
    linhas.append(f"componentes: {comp} | evolui para: {up} | ativo: {it.get('active')}")
    for s in it.get("sections", []):
        st = "; ".join(f"{v['label']}={v['value']}" for v in s.get("stats", []))
        tx = " ".join(s.get("texts", []))
        linhas.append(f"- {s.get('kind')}: {st} | {tx}")
nome_arq = f"itens-h{hid}-resto.txt" if resto else f"itens-h{hid}-detalhe.txt"
out = ROOT / "data" / "auditoria" / nome_arq
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text("\n".join(linhas) + "\n", encoding="utf-8")
print(f"{len(linhas)} linhas em {out.name}")
