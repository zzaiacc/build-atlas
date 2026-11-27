#!/usr/bin/env python3
"""Grava num arquivo as linhas de itens, gerais e do Yamato do patch mais recente de data/patches.json."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
d = json.loads((ROOT / "data" / "patches.json").read_text(encoding="utf-8"))
p = sorted(d["patches"], key=lambda x: x["date"], reverse=True)[0]
out = [f"# {p['title']} ({p['id']})", "", "## Itens"] + p.get("items", [])
out += ["", "## Geral"] + p.get("general", [])
out += ["", "## Yamato"] + p.get("heroes", {}).get("Yamato", [])
dest = ROOT / "data" / "auditoria" / "patch-atual.txt"
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_text("\n".join(out) + "\n", encoding="utf-8")
print(f"{len(out)} linhas em {dest.name}")
