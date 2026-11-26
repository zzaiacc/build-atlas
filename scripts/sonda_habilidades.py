# Sonda: grava amostras reais da API (sem cortes) para desenhar o recurso de habilidades e ordem de upgrade.
import json, time, urllib.request, urllib.error
from pathlib import Path
BASE = 'https://api.deadlock-api.com/v1/'
HERO = 15
NOW = int(time.time())

def get(path):
    for attempt in range(3):
        try:
            req = urllib.request.Request(BASE + path, headers={'Accept': 'application/json', 'User-Agent': 'BuildAtlasDaily/1.0'})
            with urllib.request.urlopen(req, timeout=60) as r:
                return {'ok': True, 'status': r.status, 'data': json.loads(r.read(30_000_000))}
        except urllib.error.HTTPError as e:
            wait = int(e.headers.get('Retry-After') or 5) if e.code in (503, 504) else 0
            if e.code in (503, 504) and attempt < 2:
                time.sleep(min(wait, 30)); continue
            return {'ok': False, 'status': e.code, 'error': str(e)[:200]}
        except Exception as e:
            if attempt < 2:
                time.sleep(3); continue
            return {'ok': False, 'status': None, 'error': str(e)[:200]}

def top(r, n=5):
    if not r['ok'] or not isinstance(r['data'], list):
        return {'status': r.get('status'), 'error': r.get('error')}
    rows = sorted(r['data'], key=lambda x: -(x.get('matches') or 0))[:n]
    return {'status': r['status'], 'total': len(r['data']), 'top': rows}

out = {'generatedAt': NOW, 'note': 'sem cortes; ordens ordenadas por partidas'}
h = get('assets/heroes?language=english')
hero = None
if h['ok']:
    hero = next((x for x in h['data'] if isinstance(x, dict) and x.get('id') == HERO), None)
out['hero_items'] = (hero or {}).get('items')
out['hero_colors'] = (hero or {}).get('colors')
it = get('assets/items?language=english')
abil = []
if it['ok'] and hero:
    classes = [v for k, v in (hero.get('items') or {}).items() if k.startswith('signature')]
    by = {x.get('class_name'): x for x in it['data'] if isinstance(x, dict)}
    abil = [by.get(c) for c in classes]
out['abilities'] = abil
d = get('analytics/ability-order-stats?hero_id=%d&min_matches=30&min_unix_timestamp=%d' % (HERO, NOW - 90 * 86400))
out['default_order'] = top(d)
players = []
try:
    snap = json.loads(Path('data/heroes/%d.json' % HERO).read_text(encoding='utf-8'))
    players = [(p['id'], p.get('name')) for p in snap.get('players', [])][:5]
except Exception as e:
    out['snapshot_error'] = str(e)[:200]
out['player_orders'] = []
for acc, name in players:
    time.sleep(1)
    r = get('analytics/ability-order-stats?hero_id=%d&account_ids=%d&min_matches=1&min_unix_timestamp=%d' % (HERO, acc, NOW - 365 * 86400))
    out['player_orders'].append(dict(account=acc, name=name, **top(r)))
Path('data/auditoria').mkdir(parents=True, exist_ok=True)
Path('data/auditoria/habilidades-probe.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
print('abilities', len([a for a in abil if a]), 'players', len(players))
