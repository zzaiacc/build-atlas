# Coleta habilidades, upgrades T1-T3 e ordem de upgrade (plano padrao e por jogador) de todos os herois.
import json, re, time, urllib.request, urllib.error
from datetime import datetime, timezone
from html import unescape
from pathlib import Path

BASE = 'https://api.deadlock-api.com/v1/'
NOW = int(time.time())
OUT = Path('data/skills')
DEADLINE = time.time() + 20 * 60
DEFAULT_DAYS, PLAYER_DAYS = 90, 365

def wait_of(e, attempt):
    try:
        return min(int(e.headers.get('Retry-After')), 30)
    except Exception:
        return 5 * (attempt + 1)

def get(path):
    last = None
    for attempt in range(4):
        try:
            req = urllib.request.Request(BASE + path, headers={'Accept': 'application/json', 'User-Agent': 'BuildAtlasDaily/1.0'})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read(30_000_000))
        except urllib.error.HTTPError as e:
            last = e
            if e.code in (429, 503, 504):
                time.sleep(wait_of(e, attempt)); continue
            break
        except Exception as e:
            last = e; time.sleep(3)
    raise RuntimeError('%s: %s' % (path, last))

def plain(t):
    t = str(t or '')
    t = re.sub(r'<svg\b.*?</svg>', ' ', t, flags=re.S | re.I)
    t = re.sub(r'<img\b[^>]*>', ' ', t, flags=re.I)
    t = re.sub(r'<\s*/?\s*br\s*/?\s*>', ' ', t, flags=re.I)
    t = re.sub(r'<[^>]+>', '', t)
    t = unescape(t)
    t = re.sub(r'\s+', ' ', t).strip()
    return re.sub(r'\s+([.,;:!?])', r'\1', t)

def number(v):
    try:
        return float(str(v).strip().rstrip('ms%x '))
    except Exception:
        return None

def fmt(n):
    return ('%.2f' % n).rstrip('0').rstrip('.')

def humanize(name):
    return re.sub(r'(?<=[a-z0-9])(?=[A-Z])', ' ', str(name)).strip()

def describe(ups, props):
    labeled, loose = [], []
    for u in ups or []:
        name = u.get('name'); d = props.get(name) if isinstance(props.get(name), dict) else {}
        label = d.get('label') or d.get('postvalue_label')
        n = number(u.get('bonus'))
        if n is None:
            continue
        txt = '%s%s%s' % ('+' if n > 0 else '', fmt(n), d.get('postfix') or '')
        (labeled if label else loose).append('%s %s' % (label or humanize(name), txt))
    return ', '.join(labeled or loose)

def tiers(item):
    d = item.get('description') or {}
    props = item.get('properties') or {}
    out = []
    for n, u in enumerate((item.get('upgrades') or [])[:3], 1):
        text = plain(d.get('t%d_desc' % n)) or describe(u.get('property_upgrades'), props)
        out.append({'t': n, 'text': text})
    return out

def stats(item):
    P = item.get('properties') or {}
    def pv(k):
        d = P.get(k)
        return number(d.get('value')) if isinstance(d, dict) else None
    out = []
    cd, rg, du, ch, cg = pv('AbilityCooldown'), pv('AbilityCastRange'), pv('AbilityDuration'), pv('AbilityChannelTime'), pv('AbilityCharges')
    if cd and cd > 0: out.append({'k': 'cooldown', 'v': cd, 'u': 's'})
    if rg and rg > 0: out.append({'k': 'range', 'v': rg, 'u': 'm'})
    if du and du > 0: out.append({'k': 'duration', 'v': du, 'u': 's'})
    elif ch and ch > 0: out.append({'k': 'channel', 'v': ch, 'u': 's'})
    if cg and cg > 0: out.append({'k': 'charges', 'v': cg, 'u': ''})
    for d in P.values():
        if isinstance(d, dict) and d.get('css_class') == 'tech_damage':
            v = number(d.get('value'))
            if v and v > 0:
                out.append({'k': 'damage', 'v': v, 'u': '', 's': (d.get('scale_function') or {}).get('stat_scale')}); break
    return out

def ability(slot, cls, en, pt):
    pt = pt or en
    de, dp = en.get('description') or {}, pt.get('description') or {}
    return {'id': en['id'], 'slot': slot, 'class': cls, 'image': en.get('image_webp') or en.get('image'),
            'name': {'en': en.get('name'), 'pt': pt.get('name') or en.get('name')},
            'quip': {'en': plain(de.get('quip')), 'pt': plain(dp.get('quip')) or plain(de.get('quip'))},
            'desc': {'en': plain(de.get('desc')), 'pt': plain(dp.get('desc')) or plain(de.get('desc'))},
            'stats': stats(en), 'tiers': {'en': tiers(en), 'pt': tiers(pt)}}

def pack(rows, n=3, full=12):
    rows = [r for r in rows if isinstance(r, dict) and isinstance(r.get('abilities'), list) and r.get('matches')]
    rows.sort(key=lambda r: -r['matches'])
    pick = [r for r in rows if len(r['abilities']) >= full][:n] or rows[:n]
    return [{'a': r['abilities'], 't': [round(x) for x in (r.get('avg_upgrade_times_s') or [])], 'm': r['matches'], 'w': r.get('wins'), 'l': r.get('losses')} for r in pick]

def order_stats(hid, since, min_matches, account=None):
    q = 'analytics/ability-order-stats?hero_id=%d&min_matches=%d&min_unix_timestamp=%d' % (hid, min_matches, since)
    if account:
        q += '&account_ids=%d' % account
    rows = get(q)
    return rows if isinstance(rows, list) else []

def players_of(hid):
    p = Path('pocket-daily.json') if hid == 50 else Path('data/heroes/%d.json' % hid)
    try:
        snap = json.loads(p.read_text(encoding='utf-8'))
    except Exception:
        return []
    return [{'id': x['id'], 'name': x.get('name') or 'Conta %s' % x['id'], 'position': x.get('position'), 'lowConfidence': bool(x.get('lowConfidence'))} for x in snap.get('players', []) if isinstance(x.get('id'), int)][:5]

def main():
    heroes = json.loads(Path('heroes.json').read_text(encoding='utf-8'))['heroes']
    raw = {h['id']: h for h in get('assets/heroes?language=english') if isinstance(h, dict) and isinstance(h.get('id'), int)}
    en = {x['class_name']: x for x in get('assets/items?language=english') if isinstance(x, dict) and x.get('type') == 'ability'}
    try:
        pt = {x['class_name']: x for x in get('assets/items?language=brazilian') if isinstance(x, dict) and x.get('type') == 'ability'}
    except Exception as e:
        print('Catalogo em portugues indisponivel:', e); pt = {}
    OUT.mkdir(parents=True, exist_ok=True)
    log = []
    for hero in heroes:
        hid, name = hero['id'], hero['name']
        if time.time() > DEADLINE:
            log.append('%s: prazo esgotado' % name); continue
        try:
            slots = (raw.get(hid) or {}).get('items') or {}
            abil = []
            for n in range(1, 5):
                cls = slots.get('signature%d' % n)
                if cls and cls in en:
                    abil.append(ability(n, cls, en[cls], pt.get(cls)))
            if not abil:
                log.append('%s: sem habilidades no catalogo' % name); continue
            default = pack(order_stats(hid, NOW - DEFAULT_DAYS * 86400, 30))
            if not default:
                default = pack(order_stats(hid, NOW - 365 * 86400, 5), full=10)
            players = []
            for p in players_of(hid):
                time.sleep(0.6)
                try:
                    orders = pack(order_stats(hid, NOW - PLAYER_DAYS * 86400, 1, p['id']), full=10)
                except Exception as e:
                    orders = []; print('Ordem do jogador falhou', p['id'], e)
                players.append(dict(p, orders=orders))
            payload = {'schema': 1, 'heroId': hid, 'heroName': name, 'updatedAt': datetime.now(timezone.utc).strftime('%Y-%m-%d'),
                       'abilities': abil, 'default': {'days': DEFAULT_DAYS, 'orders': default},
                       'players': players, 'playerDays': PLAYER_DAYS}
            (OUT / ('%d.json' % hid)).write_text(json.dumps(payload, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
            log.append('%s: %d habilidades, padrao %s, jogadores com ordem %d/%d' % (name, len(abil), 'sim' if default else 'nao', sum(1 for p in players if p['orders']), len(players)))
        except Exception as e:
            log.append('%s: FALHA %s' % (name, str(e)[:160]))
        time.sleep(0.6)
    Path('data/auditoria').mkdir(parents=True, exist_ok=True)
    Path('data/auditoria/habilidades.log').write_text('\n'.join(log) + '\n', encoding='utf-8')
    print('\n'.join(log))
    if not any('habilidades,' in l for l in log):
        raise SystemExit('Nenhum heroi coletado')

if __name__ == '__main__':
    main()
