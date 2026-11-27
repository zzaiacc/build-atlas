#!/usr/bin/env python3
"""Links the hand-written English item texts to the English guide generator and to data/item-guides.en.json."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from guias_manuais_en import aplicar_manuais


def trocar(texto, antigo, novo, rotulo, ja):
    if ja in texto:
        return texto
    n = texto.count(antigo)
    if n != 1:
        sys.exit(f"Trecho nao encontrado ({rotulo}): {n} ocorrencias")
    return texto.replace(antigo, novo)


gen = ROOT / "scripts" / "gerar-guias-en.py"
s = gen.read_text(encoding="utf-8")
s = trocar(s, "import guias_en\n", "import guias_en\nfrom guias_manuais_en import aplicar_manuais\n",
           "import do gerador", "from guias_manuais_en import aplicar_manuais")
s = trocar(s, "heroes=guias_en.aplicar(items)", "heroes=aplicar_manuais(guias_en.aplicar(items))",
           "chamada do gerador", "aplicar_manuais(guias_en.aplicar(")

gf = ROOT / "data" / "item-guides.en.json"
G = json.loads(gf.read_text(encoding="utf-8"))
G["heroes"] = aplicar_manuais(G.get("heroes", {}))

gen.write_text(s, encoding="utf-8")
gf.write_text(json.dumps(G, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("English hand-written texts linked.")
