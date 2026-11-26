# Cria scripts/perfis/h<ID>.json de um heroi novo: cores do tema tiradas da arte (assets/heroes/<ID>.*) e pesos/textos de scripts/novos/h<ID>.json.
import colorsys, json, sys
from pathlib import Path
from PIL import Image

hid = sys.argv[1]
spec = json.loads(Path('scripts/novos/h%s.json' % hid).read_text(encoding='utf-8'))
art = next((p for e in ('png', 'webp', 'jpg', 'jpeg') for p in [Path('assets/heroes/%s.%s' % (hid, e))] if p.exists()), None)
if art is None:
    raise SystemExit('Arte nao encontrada em assets/heroes/%s.*' % hid)
im = Image.open(art).convert('RGBA'); im.thumbnail((128, 128))

def hexa(h, s, v):
    r, g, b = colorsys.hsv_to_rgb(h % 1.0, max(0, min(1, s)), max(0, min(1, v)))
    return '#%02x%02x%02x' % (round(r * 255), round(g * 255), round(b * 255))

N = 36
bins = {}; total = 0.0
for r, g, b, a in im.getdata():
    if a < 200:
        continue
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    if s < 0.28 or v < 0.28:
        continue
    w = s * v; k = int(h * N) % N
    e = bins.setdefault(k, [0.0, 0.0, 0.0]); e[0] += w; e[1] += h * w; e[2] += s * w; total += w
log = []
if not bins:
    hp_h, hp_s, ac_h = 0.58, 0.45, 0.12
    log.append('arte sem cor viva: usei azul acinzentado')
else:
    score = {k: bins[k][0] + bins.get((k - 1) % N, [0])[0] + bins.get((k + 1) % N, [0])[0] for k in bins}
    order = sorted(bins, key=lambda k: -score[k])
    p = order[0]; hp_h = bins[p][1] / bins[p][0]; hp_s = bins[p][2] / bins[p][0]
    ac_h = None
    for k in order[1:]:
        d = min((k - p) % N, (p - k) % N)
        if d >= 4 and bins[k][0] >= 0.2 * bins[p][0]:
            ac_h = bins[k][1] / bins[k][0]; break
    if ac_h is None:
        ac_h = hp_h + 0.07; log.append('sem segunda cor forte: acento por deslocamento de matiz')
    for k in order[:5]:
        log.append('matiz %3d graus: %4.1f%% da cor viva' % (round(bins[k][1] / bins[k][0] * 360), 100 * bins[k][0] / total))
tema = {
    'hp': hexa(hp_h, max(hp_s, 0.6), 0.96), 'ha': hexa(ac_h, 0.62, 0.98),
    'hbg': hexa(hp_h, 0.62, 0.095), 'hs1': hexa(hp_h, 0.55, 0.14), 'hs2': hexa(hp_h, 0.50, 0.20),
    'hsel': hexa(hp_h, 0.55, 0.275), 'muted': hexa(hp_h, 0.15, 0.77), 'line': hexa(hp_h, 0.55, 0.29),
}
perfil = {'id': spec['id'], 'name': spec['name'], 'tema': tema, 'pesos': spec['pesos'], 'banco': spec['banco'], 'overrides': spec.get('overrides', {})}
Path('scripts/perfis/h%s.json' % hid).write_text(json.dumps(perfil, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
Path('data/auditoria').mkdir(parents=True, exist_ok=True)
Path('data/auditoria/novo-heroi-%s.log' % hid).write_text('\n'.join(['tema ' + json.dumps(tema)] + log) + '\n', encoding='utf-8')
print(json.dumps(tema)); print('\n'.join(log))
