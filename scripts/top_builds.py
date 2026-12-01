#!/usr/bin/env python3
"""Top real de builds por heroi, a partir das estatisticas da API em partidas de alto elo.
Grava data/top-builds/<id>.json. Nao altera data/heroes/<id>.json."""
import json, sys, time, urllib.error, urllib.request
from datetime import datetime, timezone
from pathlib import Path

API = 'https://api.deadlock-api.com/v1/'
DAYS, TOP, MIN_MATCHES = 30, 5, 20
STEPS = [(100, 'Ascendant'), (90, 'Phantom'), (80, 'Oracle')]
LISTA = Path('scripts/herois-ativos.json')
OUT = Path('data/top-builds')
NOW = datetime.now(timezone.utc).isoformat()


def get(path, tries=3):
    err = None
    for i in range(tries):
        try:
            req = urllib.request.Request(API + path, headers={'Accept': 'application/json', 'User-Agent': 'DeadloveTopBuilds/1.0'})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read(8_000_001))
        except urllib.error.HTTPError as e:
            err = e
            time.sleep(int(e.headers.get('Retry-After', '2')) if e.code == 429 else 3 * (i + 1))
        except Exception as e:
            err = e
            time.sleep(3 * (i + 1))
    raise RuntimeError('falhou %s: %s' % (path, err))


def wilson(w, n, z=1.96):
    if n <= 0:
        return 0.0
    p = w / n
    return max(0.0, (p + z * z / (2 * n) - z * ((p * (1 - p) + z * z / (4 * n)) / n) ** 0.5) / (1 + z * z / n))


def stats_for(hid, min_badge, since, until):
    rows = get('analytics/hero-build-stats?hero_ids=%d&match_mode=ranked&min_average_badge=%d'
               '&min_unix_timestamp=%d&max_unix_timestamp=%d&min_matches=%d' % (hid, min_badge, since, until, MIN_MATCHES))
    out = []
    for r in rows if isinstance(rows, list) else []:
        m, w, b = r.get('matches'), r.get('wins'), r.get('hero_build_id')
        if r.get('hero_id') != hid or not isinstance(b, int) or not isinstance(m, int) or not isinstance(w, int):
            continue
        if m < MIN_MATCHES or not 0 <= w <= m:
            continue
        out.append({'id': b, 'matches': m, 'wins': w, 'players': r.get('players') or 0,
                    'avgBadge': round(r.get('avg_average_badge') or 0, 1), 'score': round(wilson(w, m), 4)})
    out.sort(key=lambda b: (-b['score'], -b['matches']))
    return out


def detail(hid, bid):
    j = get('builds/%d/%d' % (hid, bid))
    if isinstance(j, list):
        j = j[0] if j else None
    h = (j or {}).get('hero_build') or j or {}
    cats = (h.get('details') or {}).get('mod_categories')
    if not isinstance(cats, list):
        return None
    groups = [{'name': c.get('name') or '', 'optional': bool(c.get('optional')),
               'items': [m['ability_id'] for m in c.get('mods', []) if isinstance(m.get('ability_id'), int)]} for c in cats]
    if not any(g['items'] for g in groups):
        return None
    return {'name': h.get('name') or '', 'author': h.get('author_account_id'),
            'updated': h.get('last_updated_timestamp'), 'groups': groups}


def catalog():
    raw = get('assets/items?language=english')
    return {str(r['id']): {'id': r['id'], 'name': r['name'], 'cost': r.get('cost'),
                           'image': r.get('shop_image_webp') or r.get('shop_image') or r.get('image_webp'),
                           'category': r.get('item_slot_type')}
            for r in raw if isinstance(r, dict) and r.get('type') == 'upgrade' and isinstance(r.get('id'), int)}


def run(hero, items):
    hid = hero['id']
    until = int(time.time()) // 3600 * 3600
    since = until - DAYS * 86400
    best, used = [], None
    for badge, label in STEPS:
        rows = stats_for(hid, badge, since, until)
        if len(rows) > len(best):
            best, used = rows, (badge, label)
        if len(rows) >= TOP:
            break
    builds = []
    for s in best[:TOP * 2]:
        d = detail(hid, s['id'])
        time.sleep(0.3)
        if d:
            builds.append({**s, **d})
        if len(builds) == TOP:
            break
    if not builds:
        print('sem dados', hero.get('name'))
        return False
    need = {str(i) for b in builds for g in b['groups'] for i in g['items']}
    payload = {'schema': 1, 'heroId': hid, 'heroName': hero['name'],
               'meta': {'days': DAYS, 'minMatches': MIN_MATCHES, 'minAvgBadge': used[0], 'tier': used[1],
                        'method': 'wilson', 'at': NOW},
               'builds': builds, 'items': {k: v for k, v in items.items() if k in need}}
    OUT.mkdir(parents=True, exist_ok=True)
    tmp = OUT / ('%d.tmp' % hid)
    tmp.write_text(json.dumps(payload, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    tmp.replace(OUT / ('%d.json' % hid))
    print(hero['name'], used[1], [(b['id'], b['matches'], round(100 * b['wins'] / b['matches'], 1)) for b in builds])
    return True


heroes = json.loads(LISTA.read_text(encoding='utf-8'))
items = catalog()
ok = 0
for hero in heroes:
    try:
        ok += 1 if run(hero, items) else 0
    except Exception as exc:
        print('FALHA', hero.get('name'), exc)
if heroes and not ok:
    sys.exit(1)
