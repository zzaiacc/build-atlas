import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PATCHES = ROOT / 'data' / 'patches.json'
PT = ROOT / 'data' / 'patches-pt.json'
HEROES = ROOT / 'heroes.json'
DRY = os.environ.get('DRY_RUN', 'true').lower() == 'true'
ACC = os.environ.get('CLOUDFLARE_ACCOUNT_ID', '')
TOK = os.environ.get('CLOUDFLARE_API_TOKEN', '')
MAX_PATCHES = int(os.environ.get('MAX_PATCHES', '2'))
MAX_LINES = 8 if DRY else int(os.environ.get('MAX_LINES', '400'))
URL = f'https://api.cloudflare.com/client/v4/accounts/{ACC}/ai/run/@cf/meta/m2m100-1.2b'
PAIRS = [('en', 'pt'), ('english', 'portuguese')]
NUM = re.compile(r'\d+(?:[.,]\d+)?')
STATE = {'pair': None}


class Stop(Exception):
    pass


def norm(s):
    return re.sub(r'[^a-z0-9]+', '', s.lower())


def is_head(l):
    return len(l) <= 26 and not re.search(r'[0-9:]', l) and not l.endswith('.')


def nums(s):
    return sorted(x.replace(',', '.') for x in NUM.findall(s))


def call(text):
    pairs = [STATE['pair']] if STATE['pair'] else PAIRS
    last = ''
    for src, tgt in pairs:
        body = json.dumps({'text': text, 'source_lang': src, 'target_lang': tgt}).encode('utf-8')
        req = urllib.request.Request(URL, data=body, method='POST', headers={'Authorization': 'Bearer ' + TOK, 'Content-Type': 'application/json', 'User-Agent': 'deadlove-translate-bot/1.0'})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                j = json.loads(r.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            if e.code == 429:
                raise Stop('Limite da Cloudflare atingido (429).')
            last = 'HTTP %s: %s' % (e.code, e.read().decode('utf-8', 'replace')[:200])
            continue
        except Exception as e:
            last = str(e)
            continue
        out = (j.get('result') or {}).get('translated_text')
        if j.get('success') and out:
            STATE['pair'] = (src, tgt)
            return out.strip()
        last = json.dumps(j)[:200]
    raise RuntimeError(last)


def translate(line, names):
    text = line
    for n in names:
        if text.startswith(n + ': '):
            text = text[len(n) + 2:]
            break
    ability = None
    rest = text
    m = re.match(r'^(.{2,40}?) - (.+)$', text)
    if m:
        ability, rest = m.group(1), m.group(2)
    prefix = ''
    body = rest
    if re.match(r'^Fixed\b', rest):
        tail = rest[5:].lstrip(' :')
        if tail:
            prefix, body = 'Corrigido: ', tail
    out = call(body)
    out = re.sub(r'(?<=\d)\.(?=\d)', ',', out)
    out = prefix + out
    if ability:
        out = ability + ' - ' + out
    if nums(text) != nums(out):
        return None
    return out


def dump(pt):
    parts = []
    for pid, arr in pt['patches'].items():
        items = ',\n'.join(json.dumps(e, ensure_ascii=False, separators=(',', ':')) for e in arr)
        parts.append('"%s":[\n%s\n]' % (pid, items))
    return '{"schema":%d,"note":%s,"patches":{%s}}\n' % (pt.get('schema', 1), json.dumps(pt.get('note', ''), ensure_ascii=False), ',\n'.join(parts))


def main():
    heroes = json.loads(HEROES.read_text(encoding='utf-8')).get('heroes', [])
    names = []
    for h in heroes:
        names.append(h['name'])
        if h['name'].startswith('The '):
            names.append(h['name'][4:])
    allp = json.loads(PATCHES.read_text(encoding='utf-8')).get('patches', [])
    patches = sorted(allp, key=lambda p: p['date'], reverse=True)[:MAX_PATCHES]
    if PT.exists():
        pt = json.loads(PT.read_text(encoding='utf-8'))
    else:
        pt = {'schema': 1, 'note': 'Traducao PT. k = linha original em ingles; pt = texto exibido. m = traduzido por maquina.', 'patches': {}}
    budget = MAX_LINES
    added = 0
    failed = 0
    error = ''
    for p in patches:
        pid = p['id']
        have = [norm(e['k']) for e in pt['patches'].get(pid, []) if e.get('k')]
        lines = []
        for arr in (p.get('heroes') or {}).values():
            lines += arr
        if p.get('intro'):
            lines.append(p['intro'])
        lines += p.get('general', [])
        lines += p.get('items', [])
        body = [b.get('p') or b.get('h') for b in (p.get('body') or []) if b.get('p') or b.get('h')]
        lines += body
        seen = set()
        todo = []
        for l in lines:
            n = norm(l)
            if l in seen or (is_head(l) and l not in body) or any(n.startswith(k) for k in have):
                continue
            seen.add(l)
            todo.append(l)
        print('Patch %s: %d linhas sem traducao' % (pid, len(todo)))
        for l in todo:
            if budget <= 0:
                break
            budget -= 1
            try:
                out = translate(l, names)
            except (Stop, RuntimeError) as e:
                error = str(e)
                break
            time.sleep(0.2)
            if not out:
                failed += 1
                print('PULADA (numeros nao batem): ' + l)
                continue
            added += 1
            print('EN: ' + l)
            print('PT: ' + out)
            pt['patches'].setdefault(pid, []).append({'k': l, 'pt': out, 'm': 1})
        if error or budget <= 0:
            break
    print('Traduzidas: %d | puladas pela conferencia: %d' % (added, failed))
    if error:
        print('Parou: ' + error)
    if DRY:
        print('MODO TESTE: nada foi gravado.')
        sys.exit(1 if error and not added else 0)
    if added:
        PT.write_text(dump(pt), encoding='utf-8')
    if error and not added:
        sys.exit(1)


main()
