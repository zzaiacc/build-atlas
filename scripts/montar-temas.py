import json,re
from pathlib import Path
ROOT=Path('.')
perfis=[json.loads(f.read_text(encoding='utf-8')) for f in sorted((ROOT/'scripts'/'perfis').glob('h*.json'))]
ov=ROOT/'scripts'/'perfis'/'temas.json'
if ov.exists():
    for k,v in json.loads(ov.read_text(encoding='utf-8')).items():
        for p in perfis:
            if str(p['id'])==str(k):p['tema'].update(v)
css=ROOT/'css/hero-theme.css';s=css.read_text(encoding='utf-8')
s=re.sub(r'/\* temas-heroi:inicio \*/.*?/\* temas-heroi:fim \*/\n','',s,flags=re.S)
rows=[]
for p in perfis:
    t=p['tema']
    rows.append('html[data-hero="%d"]{--hp:%s;--ha:%s;--hbg:%s;--hs1:%s;--hs2:%s;--hsel:%s;--hl:%s40;--hl2:%s85;--hwash:%s26;--hwash2:%s24;--muted:%s;--line:%s}'%(p['id'],t['hp'],t['ha'],t['hbg'],t['hs1'],t['hs2'],t['hsel'],t['hp'],t['hp'],t['hp'],t['ha'],t['muted'],t['line']))
block='/* temas-heroi:inicio */\n'+'\n'.join(rows)+'\n/* temas-heroi:fim */\n'
anchor='html[data-hero]{--gold:var(--hp);color-scheme:dark}'
if anchor not in s:raise SystemExit('ancora do CSS nao encontrada')
css.write_text(s.replace(anchor,block+anchor,1),encoding='utf-8')
js=ROOT/'js/hero-theme.js';j=js.read_text(encoding='utf-8')
m=re.search(r"const T=\{[^}]*\};(window\.__readyHeroes=[^;]*;)?",j)
if not m:raise SystemExit('mapa de cores do JS nao encontrado')
cores=dict((int(a),b) for a,b in re.findall(r"(\d+):'(#[0-9a-fA-F]{6})'",m.group(0)))
for p in perfis:cores[p['id']]=p['tema']['hbg']
novo="const T={"+','.join("%d:'%s'"%(k,v) for k,v in cores.items())+"};window.__readyHeroes=Object.keys(T).map(Number);"
js.write_text(j.replace(m.group(0),novo,1),encoding='utf-8')
lista=ROOT/'scripts'/'herois-ativos.json';ativos=json.loads(lista.read_text(encoding='utf-8'))
ids={h['id'] for h in ativos}
for p in perfis:
    if p['id'] not in ids:ativos.append({'id':p['id'],'name':p['name']})
lista.write_text(json.dumps(ativos,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print('temas:',sorted(cores),'ativos:',[h['id'] for h in ativos])
