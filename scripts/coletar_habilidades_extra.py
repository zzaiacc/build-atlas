# Coleta so os herois indicados (Abrams e Apollo), com janelas menores quando a API responde 504.
import json, sys, time
from datetime import datetime, timezone
from pathlib import Path
sys.path.insert(0, 'scripts')
import coletar_habilidades as cs

IDS = {6, 77}
JANELAS = ((90, 30, 12), (45, 30, 12), (21, 30, 12), (7, 20, 10))


def plano_padrao(hid):
    for dias, minimo, cheio in JANELAS:
        try:
            plano = cs.pack(cs.order_stats(hid, cs.NOW - dias * 86400, minimo), full=cheio)
        except Exception as e:
            print('Plano padrao falhou', hid, dias, e)
            continue
        if plano:
            return dias, plano
    return cs.DEFAULT_DAYS, []


def main():
    heroes = [h for h in json.loads(Path('heroes.json').read_text(encoding='utf-8'))['heroes'] if h['id'] in IDS]
    raw = {h['id']: h for h in cs.get('assets/heroes?language=english') if isinstance(h, dict) and isinstance(h.get('id'), int)}
    en = {x['class_name']: x for x in cs.get('assets/items?language=english') if isinstance(x, dict) and x.get('type') == 'ability'}
    try:
        pt = {x['class_name']: x for x in cs.get('assets/items?language=brazilian') if isinstance(x, dict) and x.get('type') == 'ability'}
    except Exception as e:
        print('Catalogo em portugues indisponivel:', e)
        pt = {}
    cs.OUT.mkdir(parents=True, exist_ok=True)
    log = []
    for hero in heroes:
        hid, name = hero['id'], hero['name']
        try:
            slots = (raw.get(hid) or {}).get('items') or {}
            abil = []
            for n in range(1, 5):
                cls = slots.get('signature%d' % n)
                if cls and cls in en:
                    abil.append(cs.ability(n, cls, en[cls], pt.get(cls)))
            if not abil:
                log.append('%s: sem habilidades no catalogo' % name)
                continue
            dias, plano = plano_padrao(hid)
            if not plano:
                log.append('%s: FALHA sem plano padrao em nenhuma janela' % name)
                continue
            players = []
            for p in cs.players_of(hid):
                time.sleep(0.6)
                try:
                    orders = cs.pack(cs.order_stats(hid, cs.NOW - cs.PLAYER_DAYS * 86400, 1, p['id']), full=10)
                except Exception as e:
                    orders = []
                    print('Ordem do jogador falhou', p['id'], e)
                players.append(dict(p, orders=orders))
            payload = {'schema': 1, 'heroId': hid, 'heroName': name, 'updatedAt': datetime.now(timezone.utc).strftime('%Y-%m-%d'),
                       'abilities': abil, 'default': {'days': dias, 'orders': plano},
                       'players': players, 'playerDays': cs.PLAYER_DAYS}
            (cs.OUT / ('%d.json' % hid)).write_text(json.dumps(payload, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
            log.append('%s: %d habilidades, padrao sim (%d dias), jogadores com ordem %d/%d' % (name, len(abil), dias, sum(1 for p in players if p['orders']), len(players)))
        except Exception as e:
            log.append('%s: FALHA %s' % (name, str(e)[:160]))
        time.sleep(0.6)
    lp = Path('data/auditoria/habilidades.log')
    nomes = [l.split(':')[0] for l in log]
    antigas = []
    if lp.exists():
        antigas = [l for l in lp.read_text(encoding='utf-8').splitlines() if l.split(':')[0] not in nomes]
    lp.parent.mkdir(parents=True, exist_ok=True)
    lp.write_text('\n'.join(antigas + log) + '\n', encoding='utf-8')
    print('\n'.join(log))
    if not any('habilidades,' in l for l in log):
        raise SystemExit('Nenhum heroi coletado')


if __name__ == '__main__':
    main()
