import json, sys, time, urllib.request, urllib.error
from pathlib import Path

BASE = 'https://api.deadlock-api.com'
HERO_ID = 6
OUT = Path('data/probe')
KEYS = ('build', 'item-stats', 'hero-counter', 'hero-synerg', 'ability-order')
MAX_CALLS = 14


def get(url, timeout=60):
    req = urllib.request.Request(url, headers={'Accept': 'application/json', 'User-Agent': 'BuildAtlasProbe/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read(12000001)
    except urllib.error.HTTPError as e:
        return e.code, e.read(2000)
    except Exception as e:
        return 0, str(e).encode()


def simplify(spec, s, depth=0):
    if not isinstance(s, dict):
        return None
    if '$ref' in s:
        name = s['$ref'].split('/')[-1]
        if depth > 3:
            return name
        return {'ref': name, **(simplify(spec, spec.get('components', {}).get('schemas', {}).get(name, {}), depth + 1) or {})}
    for k in ('anyOf', 'oneOf', 'allOf'):
        if k in s:
            parts = [simplify(spec, x, depth + 1) for x in s[k]]
            return {k: [p for p in parts if p]}
    t = s.get('type')
    if t == 'array':
        return {'type': 'array', 'items': simplify(spec, s.get('items', {}), depth + 1)}
    if t == 'object' or 'properties' in s:
        props = s.get('properties', {})
        return {'type': 'object', 'properties': {k: simplify(spec, v, depth + 1) for k, v in list(props.items())[:40]}}
    return {'type': t, 'format': s.get('format')} if t else {}


def params_of(spec, op, item):
    out = []
    for p in (item.get('parameters') or []) + (op.get('parameters') or []):
        if '$ref' in p:
            p = spec.get('components', {}).get('parameters', {}).get(p['$ref'].split('/')[-1], {})
        sch = p.get('schema') or {}
        out.append({'name': p.get('name'), 'in': p.get('in'), 'required': bool(p.get('required')), 'type': sch.get('type'), 'description': (p.get('description') or '')[:140]})
    return out


status, raw = get(BASE + '/openapi.json')
if status != 200:
    sys.exit('openapi.json falhou: ' + str(status))
spec = json.loads(raw)
ops = []
for path, item in spec.get('paths', {}).items():
    if not any(k in path for k in KEYS):
        continue
    op = item.get('get')
    if not op:
        continue
    resp = ((op.get('responses') or {}).get('200') or {}).get('content', {}).get('application/json', {}).get('schema')
    ops.append({'path': path, 'summary': op.get('summary'), 'params': params_of(spec, op, item), 'response': simplify(spec, resp)})
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'openapi-builds.json').write_text(json.dumps({'count': len(ops), 'ops': ops}, ensure_ascii=False, indent=1), encoding='utf-8')
print('operacoes:', len(ops))

samples = []
calls = 0
for o in ops:
    if '{' in o['path'] or calls >= MAX_CALLS:
        continue
    names = {p['name'] for p in o['params']}
    q = []
    if 'hero_id' in names:
        q.append('hero_id=' + str(HERO_ID))
    elif 'hero_ids' in names:
        q.append('hero_ids=' + str(HERO_ID))
    if 'limit' in names:
        q.append('limit=3')
    missing = [p['name'] for p in o['params'] if p['required'] and p['name'] not in {x.split('=')[0] for x in q}]
    if missing:
        samples.append({'path': o['path'], 'skipped': 'parametros obrigatorios: ' + ','.join(missing)})
        continue
    url = BASE + o['path'] + ('?' + '&'.join(q) if q else '')
    st, body = get(url)
    calls += 1
    entry = {'path': o['path'], 'url': url, 'status': st}
    try:
        data = json.loads(body)
        rows = data.get('data') or data.get('results') or data if isinstance(data, dict) else data
        if isinstance(rows, list):
            entry['count'] = len(rows)
            entry['sample'] = rows[:2]
        else:
            entry['sample'] = data
    except Exception:
        entry['body'] = body[:300].decode('utf-8', 'replace')
    txt = json.dumps(entry, ensure_ascii=False)
    if len(txt) > 6000:
        entry = {'path': o['path'], 'url': url, 'status': st, 'truncated': txt[:6000]}
    samples.append(entry)
    print(st, url)
    time.sleep(1)
(OUT / 'amostras.json').write_text(json.dumps({'heroId': HERO_ID, 'samples': samples}, ensure_ascii=False, indent=1), encoding='utf-8')
