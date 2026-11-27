"""Aplica os textos escritos a mao (scripts/textos_itens/hN.json) por cima dos guias gerados."""
import json
from pathlib import Path

DIR = Path(__file__).resolve().parent / "textos_itens"


def _chave(d, k):
    for x in d:
        if str(x) == str(k):
            return x
    return str(k)


def aplicar_manuais(heroes):
    if not DIR.exists():
        return heroes
    for arq in sorted(DIR.glob("h*.json")):
        dados = json.loads(arq.read_text(encoding="utf-8"))
        alvo = heroes.setdefault(_chave(heroes, str(dados["hero"])), {})
        for item_id, t in dados.get("itens", {}).items():
            k = _chave(alvo, item_id)
            atual = dict(alvo.get(k, {}))
            for campo in ("what", "why", "when", "inferencia"):
                if t.get(campo):
                    atual[campo] = t[campo]
            for campo in ("dados", "fontes"):
                if isinstance(t.get(campo), list) and t[campo]:
                    atual[campo] = t[campo]
            for campo in ("keep", "swap", "options"):
                atual.pop(campo, None)
            atual["manual"] = True
            alvo[k] = atual
    return heroes
