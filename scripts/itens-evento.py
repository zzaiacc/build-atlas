#!/usr/bin/env python3
"""Itens de evento (ex.: Broker de Natal 2026) para a página de patch notes.

Pega na API os itens que não existem na loja normal (data/item-names.json), com nome em PT e EN,
ícone, tier, categoria, descrição e a taxa de vitória desde o início do evento.
Grava data/event-items.json.
"""
import html, json, re, sys, time, urllib.request
from datetime import datetime, timezone
from pathlib import Path

API = 'https://api.deadlock-api.com/v1/'
EVENT = {'id': 'broker-2026', 'patch': '1852363463753014', 'since': 1797890400}  # 22/12/2026
OUT = Path('data/event-items.json')


def get(path, tries=4):
    err = None
    for i in range(tries):
        try:
            req = urllib.request.Request(API + path, headers={'Accept': 'application/json', 'User-Agent': 'DeadloveEvento/1.0'})
            with urllib.request.urlopen(req, timeout=90) as r:
                return json.loads(r.read())
        except Exception as e:
            err = e
            time.sleep(4 * (i + 1))
    raise RuntimeError(f'falhou {path}: {err}')


def clean(s):
    s = html.unescape(s or '')
    s = re.sub(r'<br\s*/?>', ' ', s)
    s = re.sub(r'<[^>]+>', '', s)
    s = re.sub(r'\{[a-z]:[^}]*\}', '', s)
    return re.sub(r'\s+', ' ', s).strip()


def desc(it):
    parts = []
    d = (it.get('description') or {})
    if isinstance(d, dict):
        for k in ('desc', 'active', 'passive'):
            if d.get(k):
                parts.append(clean(d[k]))
    for sec in it.get('tooltip_sections') or []:
        for a in sec.get('section_attributes') or []:
            if a.get('loc_string'):
                t = clean(a['loc_string'])
                if t and t not in parts:
                    parts.append(t)
    return ' '.join(parts)[:600]


def main():
    known = set(json.loads(Path('data/item-names.json').read_text(encoding='utf-8'))['items'])
    en = get('assets/items?language=english')
    pt = {x['id']: x for x in get('assets/items?language=brazilian') if isinstance(x, dict) and 'id' in x}
    cand = [x for x in en if isinstance(x, dict) and x.get('type') == 'upgrade' and not x.get('disabled')
            and str(x.get('id')) not in known]
    print('candidatos fora da loja normal:', len(cand))
    stats = {}
    try:
        for row in get(f"analytics/item-stats?min_unix_timestamp={EVENT['since']}"):
            stats[row.get('item_id')] = row
    except Exception as e:
        print('sem estatisticas:', e)
    items = []
    for x in cand:
        p = pt.get(x['id'], {})
        s = stats.get(x['id']) or {}
        m = int(s.get('matches') or 0)
        w = int(s.get('wins') or 0)
        items.append({
            'id': x['id'], 'cls': x.get('class_name', ''),
            'en': x.get('name', ''), 'pt': p.get('name') or x.get('name', ''),
            'tier': x.get('item_tier'), 'slot': x.get('item_slot_type'),
            'active': x.get('activation') not in (None, 'passive'),
            'shop': bool(x.get('shopable')),
            'img': x.get('shop_image_webp') or x.get('image_webp') or x.get('shop_image') or x.get('image') or '',
            'desc_en': desc(x), 'desc_pt': desc(p) if p else '',
            'matches': m, 'wins': w,
        })
    items.sort(key=lambda i: (i['tier'] or 0, i['slot'] or '', i['en']))
    for i in items:
        print(i['tier'], i['slot'], i['shop'], i['matches'], i['cls'], '|', i['en'])
    OUT.write_text(json.dumps({'schema': 1, 'event': EVENT, 'updated': datetime.now(timezone.utc).isoformat(), 'items': items},
                              ensure_ascii=False, indent=1), encoding='utf-8')


if __name__ == '__main__':
    sys.exit(main())
