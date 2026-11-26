#!/usr/bin/env python3
"""Visual novo dos itens: cores por categoria, itens em ordem de preco e nota do Core."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JS = ROOT / "hero-builds.js"
CSS = ROOT / "hero-theme.css"
js = JS.read_text(encoding="utf-8")
css = CSS.read_text(encoding="utf-8")

if "tile-foot" in js and "itens-valor:inicio" in css:
    print("Ja aplicado.")
    sys.exit(0)


def sub(old, new, label):
    global js
    n = js.count(old)
    if n != 1:
        sys.exit(f"Trecho nao encontrado ({label}): {n} ocorrencias")
    js = js.replace(old, new)


sub(r'''const core=take(tiers.core),good=take(tiers.alternatives),sit=take(tiers.situational);''',
    r'''const byCost=ids=>take(ids).sort((a,c)=>(item(a).cost??1e9)-(item(c).cost??1e9));const core=byCost(tiers.core),good=byCost(tiers.alternatives),sit=byCost(tiers.situational);''',
    "ordem por preco")

sub(r'''items:core}''',
    r'''note:EN?'Core does not mean buying everything in order. Check what your game needs: usually 1 or 2 items at 800, then the rest as the match goes.':'Core não significa comprar tudo na ordem. Veja o que o seu jogo pede: normalmente 1 ou 2 itens de 800, depois o resto conforme a partida.',items:core}''',
    "nota do Core")

sub(r'''section.append(grid);host.append(section)''',
    r'''section.append(grid);if(group.kind==='core'&&group.note){const nt=document.createElement('p');nt.className='core-note';nt.textContent=group.note;section.append(nt)}host.append(section)''',
    "nota no desenho")

sub(r'''<strong>'+E(i.name)+'</strong>'+cost(i)''',
    r'''<strong>'+E(i.name)+'</strong><span class="tile-foot">'+cost(i)+'<span class="tile-cat">'+((((window.I18N&&window.I18N.lang==='en')?{weapon:'Weapon',vitality:'Vitality',spirit:'Spirit'}:{weapon:'Arma',vitality:'Vitalidade',spirit:'Espírito'})[i.category])||'')+'</span></span>' ''',
    "rodape do cartao")

CSS_BLOCK = r'''/* itens-valor:inicio */
.multi-pocket .tile,dialog{--cat:#f4b92e;--cat-bg:#4a3606}
.multi-pocket .tile.weapon,dialog.weapon{--cat:#f4b92e;--cat-bg:#4a3606;--accent:#f4b92e;--wash:#4a3606}
.multi-pocket .tile.vitality,dialog.vitality{--cat:#5ed06b;--cat-bg:#0f3d1c;--accent:#5ed06b;--wash:#0f3d1c}
.multi-pocket .tile.spirit,dialog.spirit{--cat:#a566ff;--cat-bg:#2b1555;--accent:#a566ff;--wash:#2b1555}
html body .multi-pocket .tile{position:relative;display:flex;flex-direction:column;padding:0;border-radius:16px;border:1px solid color-mix(in srgb,var(--cat) 45%,transparent);border-top:3px solid var(--cat);background:linear-gradient(165deg,color-mix(in srgb,var(--cat) 22%,var(--hs2,#1a2a20)),var(--hs1,#17211c) 72%);box-shadow:0 1px 0 #ffffff0d inset,0 8px 20px #0005;transition:transform .22s cubic-bezier(.2,.7,.2,1),box-shadow .22s,border-color .2s}
html body .multi-pocket .tile:hover,html body .multi-pocket .tile:focus-visible{transform:translateY(-4px);border-color:var(--cat);box-shadow:0 16px 32px color-mix(in srgb,var(--cat) 28%,#0009)}
.multi-pocket .tile .tile-art{height:104px;background:radial-gradient(ellipse at 50% 58%,color-mix(in srgb,var(--cat) 38%,transparent),transparent 72%)}
.multi-pocket .tile .tile-art img{filter:drop-shadow(0 0 14px color-mix(in srgb,var(--cat) 55%,transparent)) drop-shadow(0 6px 9px #0007)}
.multi-pocket .tile strong{margin:8px 12px;min-height:36px;color:#fff;font-size:13px;font-weight:700;line-height:1.35}
.multi-pocket .tile .tile-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:auto 12px 0;padding:10px 0 12px;border-top:1px solid color-mix(in srgb,var(--cat) 28%,transparent)}
.multi-pocket .tile .tile-foot .souls{margin:0;color:#e9f5ef}
.multi-pocket .tile-cat{padding:3px 8px;border-radius:999px;border:1px solid color-mix(in srgb,var(--cat) 55%,transparent);background:color-mix(in srgb,var(--cat) 14%,transparent);color:var(--cat);font-size:9.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.multi-pocket .route-panel>h3{margin:0 0 4px;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--hp,#d6bf81)}
.multi-pocket .core-note{margin:16px 0 0;padding-left:12px;border-left:2px solid var(--ha,#d6bf81);font-size:11px;line-height:1.6;color:var(--muted,#aeb9a6)}
@media(prefers-reduced-motion:reduce){html body .multi-pocket .tile{transition:none}html body .multi-pocket .tile:hover{transform:none}}
/* itens-valor:fim */
'''
if "itens-valor:inicio" not in css:
    css = css.rstrip("\n") + "\n" + CSS_BLOCK

JS.write_text(js, encoding="utf-8")
CSS.write_text(css, encoding="utf-8")
print("hero-builds.js e hero-theme.css atualizados.")
