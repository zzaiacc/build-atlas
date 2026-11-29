#!/usr/bin/env python3
"""Liga os textos a mao dos itens ao gerador, ao arquivo de guias atual e a ficha do item."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from guias_manuais import aplicar_manuais


def trocar(texto, antigo, novo, rotulo, ja):
    if ja in texto:
        return texto
    n = texto.count(antigo)
    if n != 1:
        sys.exit(f"Trecho nao encontrado ({rotulo}): {n} ocorrencias")
    return texto.replace(antigo, novo)


gen = ROOT / "scripts" / "atualizar-heroi.py"
s = gen.read_text(encoding="utf-8")
s = trocar(s, "from guias_heroes import aplicar_novos",
           "from guias_heroes import aplicar_novos\nfrom guias_manuais import aplicar_manuais",
           "import do gerador", "from guias_manuais import aplicar_manuais")
s = trocar(s, "aplicar_novos(hero_guides(items),items,PT)",
           "aplicar_manuais(aplicar_novos(hero_guides(items),items,PT))",
           "chamada do gerador", "aplicar_manuais(aplicar_novos(")

jsf = ROOT / "js/hero-builds.js"
j = jsf.read_text(encoding="utf-8")
j = trocar(j,
    "const h=window.__itemGuides?.heroes?.[String(heroId)]?.[String(id)];return BLOCKS(g,h)",
    r'''const hh=window.__itemGuides?.heroes?.[String(heroId)];const h=hh?.[String(id)];const EN=!!(window.I18N&&window.I18N.lang==='en');const heroManual=!!hh&&Object.values(hh).some(v=>v&&v.manual);if(heroManual&&!(h&&h.manual))return '<p class="effect">'+(EN?'The hand-written analysis for this item is not ready yet.':'A análise à mão deste item ainda não foi escrita.')+'</p>';return BLOCKS(g,h)''',
    "guia do item", "const heroManual=")
j = trocar(j,
    r""".join('')+'<p class="source-note">Quando o herói""",
    r""".join('')+(h&&h.manual?'<p class="source-note">'+(EN?'Deadlove analysis, written by hand. It may age with each patch.':'Análise do Deadlove, escrita à mão. Pode envelhecer a cada patch.')+'</p>':'')+(h&&h.manual?'':'<p class="source-note">Quando o herói""",
    "nota de rodape", "Deadlove analysis, written by hand")
j = trocar(j, "não considera o patch atual.</p>'}", "não considera o patch atual.</p>')}",
    "fim da nota", "não considera o patch atual.</p>')}")

gf = ROOT / "data" / "item-guides.json"
G = json.loads(gf.read_text(encoding="utf-8"))
G["heroes"] = aplicar_manuais(G.get("heroes", {}))

gen.write_text(s, encoding="utf-8")
jsf.write_text(j, encoding="utf-8")
gf.write_text(json.dumps(G, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("Textos a mao ligados.")
