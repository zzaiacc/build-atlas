#!/usr/bin/env python3
"""Segundo passe no visual dos cartoes de item: halo no icone, nome centralizado, brilho na moldura."""
import sys
from pathlib import Path

CSS = Path(__file__).resolve().parent.parent / "hero-theme.css"
css = CSS.read_text(encoding="utf-8")
if "itens-valor-2:inicio" in css:
    print("Ja aplicado.")
    sys.exit(0)
if "itens-valor:inicio" not in css:
    sys.exit("Falta o primeiro passe do visual dos itens (itens-valor:inicio).")

BLOCK = r'''/* itens-valor-2:inicio */
html body .multi-pocket .tile{border-top-width:1px;border-radius:18px;box-shadow:0 1px 0 #ffffff12 inset,0 0 0 1px color-mix(in srgb,var(--cat) 14%,transparent),0 10px 26px #0006,0 0 28px color-mix(in srgb,var(--cat) 10%,transparent)}
html body .multi-pocket .tile:hover,html body .multi-pocket .tile:focus-visible{box-shadow:0 1px 0 #ffffff14 inset,0 0 0 1px var(--cat),0 18px 36px #0008,0 0 36px color-mix(in srgb,var(--cat) 30%,transparent)}
.multi-pocket .tile .tile-art{position:relative;height:132px}
.multi-pocket .tile .tile-art::before{content:'';grid-area:1/1;width:108px;height:108px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--cat) 36%,transparent),transparent 70%);border:1px solid color-mix(in srgb,var(--cat) 40%,transparent)}
.multi-pocket .tile .tile-art img{grid-area:1/1;position:relative;width:88px;height:88px}
.multi-pocket .tile strong{display:flex;align-items:center;justify-content:center;margin:10px 14px 12px;min-height:34px;text-align:center;text-transform:uppercase;letter-spacing:.06em;font-size:12px}
.multi-pocket .tile .tile-foot{margin:auto 14px 0}
.multi-pocket .tile .tile-foot .souls{font-size:13px}
@media(max-width:480px){.multi-pocket .tile .tile-art{height:108px}.multi-pocket .tile .tile-art::before{width:88px;height:88px}.multi-pocket .tile .tile-art img{width:70px;height:70px}.multi-pocket .tile strong{font-size:11px;margin:8px 10px 10px}.multi-pocket .tile .tile-foot{margin:auto 10px 0}}
/* itens-valor-2:fim */
'''
CSS.write_text(css.rstrip("\n") + "\n" + BLOCK, encoding="utf-8")
print("hero-theme.css atualizado.")
