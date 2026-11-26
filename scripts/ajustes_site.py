# Ajustes do site: tipografia com extensao errada, seletor de idioma e janela de builds da Baba.
import subprocess, sys
from pathlib import Path

def trocar(caminho, antigo, novo):
    p = Path(caminho)
    s = p.read_text(encoding='utf-8')
    if novo in s:
        print('ja aplicado:', caminho, antigo[:40]); return
    if s.count(antigo) != 1:
        sys.exit('Trecho nao encontrado em ' + caminho + ': ' + antigo[:60])
    p.write_text(s.replace(antigo, novo), encoding='utf-8')
    print('ajustado:', caminho, antigo[:40])

# 1) PNG salvo com extensao .svg vira .png (o banner tenta .svg e depois .png)
for f in sorted(Path('assets/typography').glob('*.svg')):
    if f.read_bytes()[:4] == b'\x89PNG':
        destino = f.with_suffix('.png')
        subprocess.run(['git', 'mv', '-f', str(f), str(destino)], check=True)
        print('renomeado:', f, '->', destino)

# 2) Seletor de idioma novo
p = Path('i18n.js'); s = p.read_text(encoding='utf-8')
a = s.index('function selector(){'); b = s.index('\nasync function load(){')
if 'lang-btn' not in s[a:b]:
    novo = Path('scripts/seletor-idioma.js').read_text(encoding='utf-8').strip()
    p.write_text(s[:a] + novo + s[b:], encoding='utf-8')
    print('seletor de idioma trocado')

# 3) Baba: janela de 365 dias para achar mais jogadores com build
trocar('scripts/atualizar-heroi.py', 'WINDOW_DAYS=60\n', 'WINDOW_DAYS=60\nHERO_WINDOW={88:365}\n')
trocar('scripts/atualizar-heroi.py', 'or updated<CUTOFF:continue', 'or updated<int(time.time())-HERO_WINDOW.get(hero_id,WINDOW_DAYS)*86400:continue')
trocar('scripts/atualizar-heroi.py', "selection={'windowDays':WINDOW_DAYS,", "selection={'windowDays':HERO_WINDOW.get(hid,WINDOW_DAYS),")
trocar('hero-builds.js', 'const cutoff=Date.now()/1000-60*86400;', 'const cutoff=Date.now()/1000-(Number(snapshot.selection&&snapshot.selection.windowDays)||60)*86400;')
