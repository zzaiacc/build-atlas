#!/usr/bin/env python3
"""Troca a divisao Early/Mid/Late das builds por tres categorias de valor.
Core = grupos centrais da build; Pode ser bom = alternativas; Depende do jogo = situacionais.
Tudo sai do papel que cada grupo ja tem na build (roleOf), sem numeros novos.
"""
import re
import sys
from pathlib import Path

P = Path(__file__).resolve().parent.parent / "hero-builds.js"
s = P.read_text(encoding="utf-8")
if "Depende do jogo" in s:
    print("Ja aplicado.")
    sys.exit(0)


def sub(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        sys.exit(f"Trecho nao encontrado ({label}): {n} ocorrencias")
    s = s.replace(old, new)


a = s.find("function layoutFor(b){")
b = s.find("function render(){")
if a < 0 or b < 0 or b < a:
    sys.exit("layoutFor nao encontrado")

NEW_LAYOUT = r'''function layoutFor(b){const EN=!!(window.I18N&&window.I18N.lang==='en');const tiers={core:[],alternatives:[],situational:[]};for(const g of b.groups)tiers[roleOf(g)].push(...g.items);
const seen=new Set();const take=ids=>orderItems(ids).filter(id=>{if(seen.has(id))return false;seen.add(id);return true});
const core=take(tiers.core),good=take(tiers.alternatives),sit=take(tiers.situational);
return {sections:[
{kind:'core',stage:0,title:'Core',subtitle:EN?'The items this build leans on':'Os itens em que a build se apoia',items:core},
{kind:'alternatives',stage:1,title:EN?'Can be good':'Pode ser bom',subtitle:EN?'Strong options, pick what fits':'Boas opções, escolha o que encaixa',items:good},
{kind:'situational',stage:2,title:EN?'Depends on the game':'Depende do jogo',subtitle:EN?'Buy it when the match calls for it':'Entra quando a partida pede',items:sit}]}}
'''
s = s[:a] + NEW_LAYOUT + s[b:]

sub("Rota recomendada · Early → Mid → Late",
    r'''Rota recomendada · '+(window.I18N&&window.I18N.lang==='en'?'Items by value: Core, Can be good, Depends on the game':'Itens por valor: Core, Pode ser bom, Depende do jogo')+' ''', "cabecalho") if False else None

sub("Rota recomendada · Early → Mid → Late",
    r'''Itens por valor: Core, Pode ser bom, Depende do jogo''', "cabecalho")

sub(r'''pick('FASE',[['all','Todas as fases'],['0','Early Game'],['1','Mid Game'],['2','Late Game'],['situational','Situacionais'],['alternatives','Alternativas']],phaseFilter,v=>{phaseFilter=v;render()})''',
    r'''pick(ENB?'CATEGORY':'CATEGORIA',[['all',ENB?'All':'Todas'],['core','Core'],['alternatives',ENB?'Can be good':'Pode ser bom'],['situational',ENB?'Depends on the game':'Depende do jogo']],phaseFilter,v=>{phaseFilter=v;render()})''',
    "filtro de fase")

sub(r'''const phase=phaseFilter==='all'||(group.stages||[group.stage]).includes(Number(phaseFilter))||phaseFilter===group.kind;''',
    r'''const phase=phaseFilter==='all'||phaseFilter===group.kind;''', "filtro no desenho")

sub(r'''if(group.kind!==lastKind&&group.kind!=='core'){const title=document.createElement('h2');title.className='route-separator';title.textContent=group.kind==='situational'?'Situacionais':'Alternativas';host.append(title)}lastKind=group.kind;''',
    r'''lastKind=group.kind;''', "separador")

sub("step:group.kind==='core'?++number:null", "step:null", "numeros de prioridade")

s, n = re.subn(r'''\+\(group\.kind==='core'\?'':'<span class="route-tag">'\+\(group\.kind==='alternatives'\?'Alternativa':'Situacional'\)\+'</span>'\)''', "", s)
if n != 1:
    print("Aviso: etiqueta route-tag nao removida (" + str(n) + ")")

P.write_text(s, encoding="utf-8")
print("hero-builds.js atualizado.")
