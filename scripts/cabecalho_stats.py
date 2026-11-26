#!/usr/bin/env python3
"""Cabecalho da build: tira o nome da build e a linha 'Itens por valor' e poe vitorias, partidas e dias dentro do retangulo."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JS = ROOT / "hero-builds.js"
CSS = ROOT / "hero-theme.css"
js = JS.read_text(encoding="utf-8")
css = CSS.read_text(encoding="utf-8")

if "statsMarkup" in js:
    print("Ja aplicado.")
    sys.exit(0)


def sub(old, new, label):
    global js
    n = js.count(old)
    if n != 1:
        sys.exit(f"Trecho nao encontrado ({label}): {n} ocorrencias")
    js = js.replace(old, new)


END = "root.append(summary);"
a = js.find("const st=player.stats;const summary=")
b = js.find(END, a)
if a < 0 or b < 0 or b - a > 700:
    sys.exit("Linha de estatisticas fora do cabecalho nao encontrada")
js = js[:a] + js[b + len(END):]

sub("<p>'+E(build.name)+'</p><small>Itens por valor: Core, Pode ser bom, Depende do jogo</small></div>",
    "'+statsMarkup()+'</div>", "cabecalho")

FUNC = r'''function statsMarkup(){const EN=!!(window.I18N&&window.I18N.lang==='en');const st=player.stats;if(!st||!st.matches)return '<p class="head-stats-empty">'+(EN?'Stats not available':'Estatísticas não disponíveis')+'</p>';const loc=((window.I18N&&window.I18N.locale)||'pt-BR');const wr=((st.wins/st.matches)*100).toLocaleString(loc,{minimumFractionDigits:2,maximumFractionDigits:2})+'%';const days=Number(data.selection&&(data.selection.statsDays||data.selection.windowDays))||60;const cell=(v,l)=>'<div class="head-stat"><b>'+E(v)+'</b><span>'+E(l)+'</span></div>';return '<div class="head-stats">'+cell(wr,EN?'win rate':'vitórias')+cell(String(st.matches),EN?'matches':'partidas')+cell(String(days),EN?'recent days':'últimos dias')+'</div>'}
function render(){'''
sub("function render(){", FUNC, "funcao de estatisticas")

BLOCK = r'''/* head-stats:inicio */
.multi-pocket .head-stats{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
.multi-pocket .head-stat{min-width:96px;padding:10px 14px;border-radius:12px;background:color-mix(in srgb,var(--hbg,#101614) 55%,transparent);border:1px solid var(--hl,#ffffff22)}
.multi-pocket .head-stat b{display:block;font-size:20px;line-height:1.1;color:#fff;font-variant-numeric:tabular-nums}
.multi-pocket .head-stat span{display:block;margin-top:4px;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--ha,#d6bf81)}
.multi-pocket .head-stats-empty{margin:14px 0 0;font-size:12px;color:var(--muted,#aeb9a6)}
@media(max-width:480px){.multi-pocket .head-stat{flex:1 1 0;min-width:0;padding:9px 10px}.multi-pocket .head-stat b{font-size:17px}}
/* head-stats:fim */
'''
if "head-stats:inicio" not in css:
    css = css.rstrip("\n") + "\n" + BLOCK

JS.write_text(js, encoding="utf-8")
CSS.write_text(css, encoding="utf-8")
print("hero-builds.js e hero-theme.css atualizados.")
