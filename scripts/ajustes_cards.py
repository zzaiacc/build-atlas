# Cards da pagina inicial: visual por heroi, botao proprio e grupos (disponiveis / em preparacao).
import json, sys
from pathlib import Path

draw = Path('scripts/cards/draw.js').read_text(encoding='utf-8').strip()
css = Path('scripts/cards/cards.css').read_text(encoding='utf-8').strip()

# 1) js/hero-portal.js
p = Path('js/hero-portal.js'); s = p.read_text(encoding='utf-8')
if 'function heroCard' not in s:
    a = s.index('function draw(){'); b = s.index('\nfunction use(rows){')
    s = s[:a] + draw + s[b:]
    old = 'use(data.heroes);enrich()'
    if s.count(old) != 1:
        sys.exit('Trecho nao encontrado em js/hero-portal.js: ' + old)
    s = s.replace(old, 'await loadPalettes();use(data.heroes);enrich()')
    p.write_text(s, encoding='utf-8'); print('js/hero-portal.js ajustado')
else:
    print('js/hero-portal.js ja ajustado')

# 2) css/hero-portal.css (bloco entre marcadores, pode ser reaplicado)
p = Path('css/hero-portal.css'); s = p.read_text(encoding='utf-8')
ini, fim = '/* cards:inicio */', '/* cards:fim */'
if ini in s and fim in s:
    a = s.index(ini); b = s.index(fim) + len(fim)
    s = s[:a] + css + s[b:]
else:
    s = s.rstrip('\n') + '\n' + css + '\n'
p.write_text(s, encoding='utf-8'); print('css/hero-portal.css ajustado')

# 3) traducoes
p = Path('i18n/en.json'); d = json.loads(p.read_text(encoding='utf-8'))
ex = d.setdefault('exact', {})
for k, v in {'Builds disponíveis': 'Builds available', 'Em preparação': 'In preparation', 'Guia disponível': 'Guide available', 'Ver builds': 'View builds'}.items():
    ex.setdefault(k, v)
p.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), encoding='utf-8'); print('traducoes conferidas')
