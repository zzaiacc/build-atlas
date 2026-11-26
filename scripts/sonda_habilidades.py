# Sonda: grava amostras reais da API para desenhar o recurso de habilidades e ordem de upgrade.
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
                return {'ok': True, 'status': r.status, 'data': json.loads(r.read(12_000_000))}
        except urllib.error.HTTPError as e:
            wait = int(e.headers.get('Retry-After') or 5) if e.code in (503, 504) else 0
            if e.code in (503, 504) and attempt < 2:
                time.sleep(min(wait, 30)); continue
            return {'ok': False, 'status': e.code, 'error': str(e)[:200]}
        except Exception as e:
            if attempt < 2:
                time.sleep(3); continue
            return {'ok': False, 'status': None, 'error': str(e)[:200]}

def cut(v, n=1800):
    s = json.dumps(v, ensure_ascii=False)
    return s if len(s) <= n else s[:n] + '...[cortado]'

out = {'generatedAt': NOW}
h = get('assets/heroes?language=english')
hero = None
if h['ok']:
    hero = next((x for x in h['data'] if isinstance(x, dict) and x.get('id') == HERO), None)
out['hero'] = {'keys': sorted(hero.keys()) if hero else None, 'items': (hero or {}).get('items'), 'recommended_ability_order': (hero or {}).get('recommended_ability_order'), 'status': h.get('status')}
it = get('assets/items?language=english')
abil = []
if it['ok'] and hero:
    classes = [v for k, v in (hero.get('items') or {}).items() if k.startswith('signature')]
    by = {x.get('class_name'): x for x in it['data'] if isinstance(x, dict)}
    for c in classes:
        x = by.get(c)
        abil.append({'class_name': c, 'found': bool(x), 'keys': sorted(x.keys()) if x else None, 'sample': cut(x, 2500) if x else None})
    out['types_seen'] = sorted({str(x.get('type')) for x in it['data'] if isinstance(x, dict)})
out['abilities'] = abil
since = NOW - 90 * 86400
d = get('analytics/ability-order-stats?hero_id=%d&min_matches=30&min_unix_timestamp=%d' % (HERO, since))
out['default_order'] = {'status': d.get('status'), 'count': len(d['data']) if d['ok'] and isinstance(d['data'], list) else None, 'sample': cut(d['data'][:3]) if d['ok'] and isinstance(d['data'], list) else d.get('error')}
players = []
try:
    snap = json.loads(Path('data/heroes/%d.json' % HERO).read_text(encoding='utf-8'))
    players = [p['id'] for p in snap.get('players', [])][:3]
except Exception as e:
    out['snapshot_error'] = str(e)[:200]
out['player_orders'] = []
for acc in players:
    time.sleep(1)
    r = get('analytics/ability-order-stats?hero_id=%d&account_ids=%d&min_matches=1&min_unix_timestamp=%d' % (HERO, acc, NOW - 365 * 86400))
    out['player_orders'].append({'account': acc, 'status': r.get('status'), 'count': len(r['data']) if r['ok'] and isinstance(r['data'], list) else None, 'sample': cut(r['data'][:3]) if r['ok'] and isinstance(r['data'], list) else r.get('error')})
Path('data/auditoria').mkdir(parents=True, exist_ok=True)
Path('data/auditoria/habilidades-probe.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
print(json.dumps({k: (v if k in ('hero',) else '...') for k, v in out.items()}, ensure_ascii=False)[:1500])
