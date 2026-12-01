#!/usr/bin/env python3
"""Top jogadores do mundo por heroi (soma das 5 regioes), com build recente e partidas recentes.
Grava data/top-players/<id>.json. Nao altera data/heroes nem data/top-builds."""
import json, sys, time, urllib.error, urllib.request
from datetime import datetime, timezone
from pathlib import Path

API = 'https://api.deadlock-api.com/v1/'
REGIONS = ['Europe', 'Asia', 'NAmerica', 'SAmerica', 'Oceania']
PER_REGION = 60
MAX_CAND = 100
TOP = 5
MIN_MATCHES = 5
STATS_DAYS = 60
BUILD_DAYS = 120
BATCH = 40
LISTA = Path('scripts/herois-ativos.json')
OUT = Path('data/top-players')
NOW = datetime.now(timezone.utc).isoformat()


def get(path, tries=3):
    err = None
    for i in range(tries):
        try:
            req = urllib.request.Request(API + path, headers={'Accept': 'application/json', 'User-Agent': 'DeadloveTopPlayers/1.0'})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read(12_000_001))
        except urllib.error.HTTPError as e:
            err = e
            time.sleep(int(e.headers.get('Retry-After', '2')) if e.code == 429 else 3 * (i + 1))
        except Exception as e:
            err = e
            time.sleep(3 * (i + 1))
    raise RuntimeError('falhou %s: %s' % (path, err))


def entries_of(raw):
    if isinstance(raw, dict):
        raw = raw.get('entries') or raw.get('leaderboard') or []
    return raw if isinstance(raw, list) else []


def badge_of(e):
    b = e.get('badge_level')
    if isinstance(b, int):
        return b
    r, s = e.get('ranked_rank'), e.get('ranked_subrank')
    return r * 10 + s if isinstance(r, int) and isinstance(s, int) else 0


def valid_badge(b):
    return isinstance(b, int) and 0 < b <= 116 and 1 <= b % 10 <= 6


def builds_of(raw, account, hid):
    out = []
    cutoff = int(time.time()) - BUILD_DAYS * 86400
    for entry in raw if isinstance(raw, list) else []:
        b = entry.get('hero_build') or {}
        if b.get('hero_id') != hid or b.get('author_account_id') != account or b.get('development_build'):
            continue
        upd = b.get('last_updated_timestamp')
        bid = b.get('hero_build_id')
        if not isinstance(upd, (int, float)) or upd < cutoff or not isinstance(bid, int):
            continue
        groups = [{'name': str(g.get('name') or ''), 'optional': bool(g.get('optional')),
                   'items': [m['ability_id'] for m in g.get('mods', []) if isinstance(m.get('ability_id'), int)]}
                  for g in (b.get('details') or {}).get('mod_categories', [])]
        if not any(g['items'] for g in groups):
            continue
        out.append({'id': bid, 'name': b.get('name') or '', 'updated': int(upd), 'groups': groups})
    out.sort(key=lambda x: -x['updated'])
    return out


def catalog():
    raw = get('assets/items?language=english')
    return {str(r['id']): {'id': r['id'], 'name': r['name'], 'cost': r.get('cost'),
                           'image': r.get('shop_image_webp') or r.get('shop_image') or r.get('image_webp'),
                           'category': r.get('item_slot_type')}
            for r in raw if isinstance(r, dict) and r.get('type') == 'upgrade' and isinstance(r.get('id'), int)}


def run(hero, items):
    hid = hero['id']
    deadline = time.time() + 150
    cands = []
    for region in REGIONS:
        try:
            rows = entries_of(get('leaderboard/%s/%d' % (region, hid)))
        except Exception as exc:
            print('ranking falhou', hero.get('name'), region, exc)
            continue
        for pos, e in enumerate(rows[:PER_REGION], 1):
            if not isinstance(e, dict):
                continue
            ids = [i for i in (e.get('possible_account_ids') or [e.get('account_id')]) if isinstance(i, int) and i > 0]
            if not ids:
                continue
            rank = e.get('rank') if isinstance(e.get('rank'), int) else pos
            cands.append({'region': region, 'regionRank': rank, 'name': str(e.get('account_name') or '').strip(),
                          'ids': ids[:3], 'badge': badge_of(e)})
        time.sleep(0.3)
    if not cands:
        print('sem ranking', hero.get('name'))
        return False
    cands.sort(key=lambda c: (-c['badge'], c['regionRank'], REGIONS.index(c['region'])))
    cands = cands[:MAX_CAND]
    for n, c in enumerate(cands, 1):
        c['worldPos'] = n
    end = int(time.time())
    start = end - STATS_DAYS * 86400
    uniq = []
    for c in cands:
        for i in c['ids']:
            if i not in uniq:
                uniq.append(i)
    stats = {}
    for k in range(0, len(uniq), BATCH):
        chunk = uniq[k:k + BATCH]
        try:
            raw = get('players/hero-stats?account_ids=%s&hero_ids=%d&game_mode=normal&match_mode=ranked'
                      '&min_unix_timestamp=%d&max_unix_timestamp=%d' % (','.join(str(i) for i in chunk), hid, start, end))
        except Exception as exc:
            print('estatisticas falharam', hero.get('name'), exc)
            continue
        for s in raw if isinstance(raw, list) else []:
            m, w = s.get('matches_played'), s.get('wins')
            if s.get('hero_id') == hid and isinstance(m, int) and isinstance(w, int) and 0 <= w <= m:
                stats[s.get('account_id')] = (m, w)
        time.sleep(0.3)
    if not stats:
        print('sem estatisticas, partidas nao verificadas', hero.get('name'))
        return False
    picked = []
    seen = set()
    skip_matches = 0
    skip_build = 0
    for c in cands:
        if len(picked) >= TOP or time.time() > deadline:
            break
        best = max(c['ids'], key=lambda i: stats.get(i, (0, 0))[0])
        m, w = stats.get(best, (0, 0))
        if m < MIN_MATCHES:
            skip_matches += 1
            continue
        if best in seen:
            continue
        try:
            found = builds_of(get('builds?hero_id=%d&author_id=%d&only_latest=true&limit=100' % (hid, best)), best, hid)
        except Exception:
            found = []
        time.sleep(0.3)
        if not found:
            skip_build += 1
            continue
        seen.add(best)
        player = {'id': best, 'name': c['name'], 'region': c['region'], 'regionRank': c['regionRank'],
                  'worldPos': c['worldPos'], 'badge': c['badge'], 'matches': m, 'wins': w, 'builds': found[:3]}
        if valid_badge(c['badge']):
            player['rank'] = {'badge': c['badge'], 'tier': c['badge'] // 10, 'subrank': c['badge'] % 10}
        picked.append(player)
    if not picked:
        print('nenhum jogador elegivel', hero.get('name'))
        return False
    need = {str(i) for p in picked for b in p['builds'] for g in b['groups'] for i in g['items']}
    payload = {'schema': 1, 'heroId': hid, 'heroName': hero['name'], 'at': NOW, 'statsDays': STATS_DAYS,
               'buildDays': BUILD_DAYS, 'minMatches': MIN_MATCHES, 'regions': REGIONS,
               'candidates': len(cands), 'skippedNoMatches': skip_matches, 'skippedNoBuild': skip_build,
               'players': picked, 'items': {k: v for k, v in items.items() if k in need}}
    OUT.mkdir(parents=True, exist_ok=True)
    tmp = OUT / ('%d.tmp' % hid)
    tmp.write_text(json.dumps(payload, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    tmp.replace(OUT / ('%d.json' % hid))
    print(hero['name'], 'jogadores:', len(picked), '| posicoes', [p['worldPos'] for p in picked],
          '| pulados sem partidas', skip_matches, 'sem build', skip_build)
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
