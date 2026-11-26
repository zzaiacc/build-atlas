# Baba e outros herois com poucos jogadores: completa o Top 5 com builds da comunidade (menos confiaveis).
import json, subprocess, sys
from pathlib import Path

def trocar(caminho, antigo, novo):
    p = Path(caminho)
    s = p.read_text(encoding='utf-8')
    if novo in s:
        print('ja aplicado:', caminho, antigo[:50]); return
    if s.count(antigo) != 1:
        sys.exit('Trecho nao encontrado em ' + caminho + ': ' + antigo[:70])
    p.write_text(s.replace(antigo, novo), encoding='utf-8')
    print('ajustado:', caminho, antigo[:50])

A = 'scripts/atualizar-heroi.py'
trocar(A, 'def builds(raw,account,hero_id):', 'def builds(raw,account,hero_id,days=None):')
trocar(A, 'HERO_WINDOW.get(hero_id,WINDOW_DAYS)*86400:continue', '(days or HERO_WINDOW.get(hero_id,WINDOW_DAYS))*86400:continue')
FALLBACK = """    window=HERO_WINDOW.get(hid,WINDOW_DAYS)
    if len(pool)<TOP:
        try:
            raw_c=get(f'builds?hero_id={hid}&sort_by=favorites&only_latest=true&limit=200')
            have={q['id'] for q in pool}
            for days in (365,730,3650):
                if len(pool)>=TOP:break
                for e in (raw_c if isinstance(raw_c,list) else []):
                    if len(pool)>=TOP:break
                    a=(e.get('hero_build') or {}).get('author_account_id')
                    if not isinstance(a,int) or a<=0 or a in have:continue
                    try:found=builds(raw_c,a,hid,days)
                    except Exception:continue
                    have.add(a);window=max(window,days)
                    pool.append({'id':a,'name':old.get(a,{}).get('name') or 'Autor '+str(a),'region':'Comunidade','leaderboardRank':PER_REGION+1,'badge':0,'builds':found,'community':True})
        except Exception as exc:print('Fallback da comunidade falhou:',exc)
"""
RAISE = "    if not pool:raise RuntimeError(f'Nenhum jogador elegível de {hname} com build recente; snapshot anterior preservado')"
trocar(A, RAISE, FALLBACK + RAISE)
trocar(A, "    pool.sort(key=lambda s:(-s['score'],-s['badgeUsed'],s['leaderboardRank']))", "    pool.sort(key=lambda s:(bool(s.get('community')),-s['score'],-s['badgeUsed'],s['leaderboardRank']))")
UPD = "        p.update(id=account,name=s['name'],position=position,region=s['region'],leaderboardRank=s['leaderboardRank'],score=s['score'],scoreParts=s['parts'],builds=s['builds'],buildsAt=NOW,errors=[])"
trocar(A, UPD, UPD + "\n        p['lowConfidence']=bool(s.get('community'))\n        if p['lowConfidence']:p['position']=None")
trocar(A, "selection={'windowDays':HERO_WINDOW.get(hid,WINDOW_DAYS),", "selection={'windowDays':window,")
trocar(A, "'selectedAt':NOW}", "'selectedAt':NOW,'communityFallback':sum(1 for s in selected if s.get('community'))}")

H = 'hero-builds.js'
trocar(H, "root.append(summary);", "root.append(summary);if(player.lowConfidence){const w=document.createElement('p');w.className='source-note low-confidence';w.textContent='Atenção: esta é uma build de autor da comunidade, fora do ranking. Ela foi escolhida por favoritos e data, sem confirmação de que o autor joga bem com este herói. Use como ponto de partida; não é tão confiável quanto as builds do ranking.';root.append(w)}")
trocar(H, "(p.position?'#'+p.position+' ':'')+p.name", "(p.position?'#'+p.position+' ':'')+p.name+(p.lowConfidence?' · comunidade':'')")
trocar(H, "E(player.position?'TOP '+player.position", "E(player.lowConfidence?'COMUNIDADE · MENOS CONFIÁVEL':player.position?'TOP '+player.position")

# traducao para o ingles
p = Path('i18n/en.json'); d = json.loads(p.read_text(encoding='utf-8'))
d.setdefault('exact', {})
d['exact']['Atenção: esta é uma build de autor da comunidade, fora do ranking. Ela foi escolhida por favoritos e data, sem confirmação de que o autor joga bem com este herói. Use como ponto de partida; não é tão confiável quanto as builds do ranking.'] = 'Heads up: this is a build by a community author, not a ranked player. It was picked by favorites and date, with no confirmation that the author plays this hero well. Use it as a starting point; it is not as reliable as the ranked builds.'
d['exact']['COMUNIDADE · MENOS CONFIÁVEL'] = 'COMMUNITY · LESS RELIABLE'
d.setdefault('patterns', [])
pat = ['^(.*) · comunidade$', '$1 · community']
if pat not in d['patterns']:
    d['patterns'].append(pat)
p.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print('traducoes adicionadas')
