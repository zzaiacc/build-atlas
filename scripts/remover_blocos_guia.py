#!/usr/bin/env python3
"""Tira 'SEGURA SE...' e 'PENSA EM TROCAR SE...' da aba Guia dos itens."""
import sys
from pathlib import Path

P = Path(__file__).resolve().parent.parent / "hero-builds.js"
s = P.read_text(encoding="utf-8")
old = "return ['what','why','when','keep','swap','options'].map(k=>"
new = "return ['what','why','when','options'].map(k=>"
if new in s and old not in s:
    print("Ja aplicado.")
    sys.exit(0)
if s.count(old) != 1:
    sys.exit(f"Trecho nao encontrado: {s.count(old)} ocorrencias")
P.write_text(s.replace(old, new), encoding="utf-8")
print("hero-builds.js atualizado.")
