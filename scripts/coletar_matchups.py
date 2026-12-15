"""Gera data/hero-matchups.json para os guias e data/hero-vs.json (todos os confrontos) para o counter draft: por herói, taxa de vitória por fase da partida
(até 25 min, 25-35 min, mais de 35 min), piores e melhores confrontos e melhores parceiros.
Fonte: deadlock-api.com (analytics), todos os ranks."""
import json, urllib.request
from pathlib import Path

API = 'https://api.deadlock-api.com/v1/analytics/'
UA = {'User-Agent': 'deadlove-site (deadlove.app)'}

def get(path):
    req = urllib.request.Request(API + path, headers=UA)
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.load(r)

def wr(w, m):
    return round(w / m * 100, 2) if m else None

heroes = {h['id']: h['name'] for h in json.loads(Path('heroes.json').read_text(encoding='utf-8'))['heroes'] if isinstance(h.get('id'), int)}
out = {hid: {'name': n, 'phases': {}, 'hard': [], 'easy': [], 'with': []} for hid, n in heroes.items()}

for key, q in (('early', 'min_duration_s=0&max_duration_s=1500'), ('mid', 'min_duration_s=1500&max_duration_s=2100'), ('late', 'min_duration_s=2100&max_duration_s=7200')):
    for row in get('hero-stats?' + q):
        h = out.get(row.get('hero_id'))
        if h and row.get('matches'):
            h['phases'][key] = {'wr': wr(row['wins'], row['matches']), 'm': row['matches']}

MIN = 5000
PAIR_MIN = 1500  # para o counter draft: aceita confrontos menos jogados
vs, pairs = {}, {}
for row in get('hero-counter-stats?min_matches=%d' % PAIR_MIN):
    a, b, m = row.get('hero_id'), row.get('enemy_hero_id'), row.get('matches_played') or 0
    if a in out and b in out and m >= PAIR_MIN:
        w = wr(row['wins'], m)
        pairs.setdefault(str(a), {})[str(b)] = [w, m]
        if m >= MIN:
            vs.setdefault(a, []).append((w, b, m))
for a, lst in vs.items():
    lst.sort()
    out[a]['hard'] = [{'id': b, 'name': heroes[b], 'wr': w, 'm': m} for w, b, m in lst[:5]]
    out[a]['easy'] = [{'id': b, 'name': heroes[b], 'wr': w, 'm': m} for w, b, m in lst[::-1][:5]]

try:
    syn = {}
    for row in get('hero-synergy-stats?min_matches=%d' % MIN):
        a, b = row.get('hero_id1'), row.get('hero_id2')
        m = row.get('matches_played') or row.get('matches') or 0
        if a in out and b in out and m >= MIN:
            w = wr(row['wins'], m)
            syn.setdefault(a, []).append((w, b, m)); syn.setdefault(b, []).append((w, a, m))
    for a, lst in syn.items():
        lst.sort(reverse=True)
        out[a]['with'] = [{'id': b, 'name': heroes[b], 'wr': w, 'm': m} for w, b, m in lst[:5]]
except Exception as e:
    print('sem sinergia:', e)

ok = sum(1 for v in out.values() if v['phases'] and v['hard'])
print('heróis com dados:', ok)
if ok < 30:
    raise SystemExit('dados incompletos, mantendo o arquivo anterior')
avg = {}
for k, v in out.items():
    ph = [p for p in v['phases'].values() if p.get('m')]
    if ph:
        avg[str(k)] = round(sum(p['wr'] * p['m'] for p in ph) / sum(p['m'] for p in ph), 2)
if sum(len(x) for x in pairs.values()) > 500:
    import datetime
    Path('data/hero-vs.json').write_text(json.dumps({'schema': 1, 'updated': datetime.date.today().isoformat(), 'minMatches': PAIR_MIN,
        'avg': avg, 'vs': pairs}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
Path('data/hero-matchups.json').write_text(json.dumps({'schema': 1, 'minMatches': MIN, 'heroes': {str(k): v for k, v in out.items()}}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
