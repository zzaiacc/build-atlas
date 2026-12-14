"""Gera data/hero-quiz.json para o Herói do Dia: vida no nível 1, dano da arma, tags e falas de cada herói.
Vida, arma e tags vêm da deadlock-api; as falas (seleção do herói) vêm da Deadlock Wiki (CC BY-NC-SA)."""
import json, re, time, urllib.request, urllib.parse
from pathlib import Path

UA = {'User-Agent': 'deadlove-site (deadlove.app)'}

def get(url, as_json=True):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        data = r.read().decode('utf-8')
    return json.loads(data) if as_json else data

site = {h['id']: h['name'] for h in json.loads(Path('heroes.json').read_text(encoding='utf-8'))['heroes'] if isinstance(h.get('id'), int)}
en = {h['id']: h for h in get('https://api.deadlock-api.com/v1/assets/heroes?language=english')}
pt = {h['id']: h for h in get('https://api.deadlock-api.com/v1/assets/heroes?language=brazilian')}
weapons = {it['class_name']: it for it in get('https://api.deadlock-api.com/v1/assets/items?language=english')
           if isinstance(it, dict) and it.get('type') == 'weapon'}

LINK = re.compile(r'\{\{Audio link\|[^|}]*\|([^}]*)\}\}')
def falas(nome):
    url = 'https://deadlock.wiki/' + urllib.parse.quote(nome.replace(' ', '_')) + '/Voice_lines?action=raw'
    try:
        raw = get(url, as_json=False)
    except Exception as e:
        print('sem falas', nome, e)
        return []
    out = []
    for sec in ('Select', 'Unselect'):
        m = re.search(r'==\s*' + sec + r'\s*==(.*?)(?:\n==[^=]|\Z)', raw, re.S)
        if not m:
            continue
        for t in LINK.findall(m.group(1)):
            t = re.sub(r"''+", '', t).replace('&nbsp;', ' ').strip()
            t = re.sub(r'\s*\[[^\]]*\]\s*', ' ', t).strip()  # tira [Risos] e afins
            if 8 <= len(t) <= 140 and t not in out:
                out.append(t)
    return out

heroes = {}
for hid, nome in sorted(site.items()):
    h = en.get(hid)
    if not h:
        continue
    st = h.get('starting_stats') or {}
    hp = (st.get('max_health') or {}).get('value')
    w = weapons.get((h.get('items') or {}).get('weapon_primary') or '') or {}
    wi = w.get('weapon_info') or {}
    heroes[str(hid)] = {
        'hp': round(hp) if hp else None,
        'bullet': round(wi['bullet_damage'], 2) if wi.get('bullet_damage') else None,
        'pellets': wi.get('bullets') or 1,
        'tags': {'en': h.get('tags') or [], 'pt': (pt.get(hid) or {}).get('tags') or h.get('tags') or []},
        'lines': falas(nome),
    }
    time.sleep(0.4)

ok = sum(1 for v in heroes.values() if v['hp'] and v['bullet'])
com_falas = sum(1 for v in heroes.values() if v['lines'])
print('heróis', len(heroes), 'com vida e arma', ok, 'com falas', com_falas)
if ok < 20:
    raise SystemExit('dados incompletos, mantendo o arquivo anterior')
Path('data/hero-quiz.json').write_text(json.dumps({'schema': 1, 'heroes': heroes}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
