# Gera hero-palettes.json: cores por heroi a partir da cor de interface da API ou da imagem do heroi.
import colorsys, io, json, re, sys, time, urllib.request
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image

KNOWN = {
 '50': ('#4ade80', '#fb923c', '#0c1710', '#12221a', '#1a3324'),
 '81': ('#60a5fa', '#f472b6', '#130e22', '#1b1530', '#261d44'),
 '6':  ('#3b82f6', '#7dd3fc', '#090e18', '#0f1726', '#19233a'),
 '77': ('#f87171', '#fde68a', '#1a0a0d', '#241015', '#361a22'),
 '88': ('#c4a7e7', '#a3c779', '#15151c', '#211f2a', '#2c2836'),
 '20': ('#86d9a0', '#b4bcc4', '#0c120e', '#152018', '#1c2c21'),
 '31': ('#f8f4e8', '#ffd978', '#10111a', '#202128', '#2e2f35'),
 '63': ('#e11d2e', '#ff6b6b', '#0a0a0b', '#190b0d', '#260c10'),
 '86': ('#a855f7', '#ef4444', '#120a1c', '#1c0f2b', '#261438'),
 '85': ('#86efac', '#f5f5f5', '#0a130d', '#132218', '#1a3022'),
 '80': ('#c0c6cf', '#fb923c', '#0f1113', '#1b1e20', '#26292b'),
 '10': ('#d6246e', '#9ca3af', '#170a10', '#240c17', '#300d1c'),
 '16': ('#f562e1', '#685ffa', '#180916', '#241021', '#331a30'),
 '72': ('#f5b75c', '#f7fa5f', '#181209', '#241c10', '#33291a'),
 '76': ('#4ade80', '#a3e635', '#070d09', '#0d1a12', '#142a1c'),
 '11': ('#f5a062', '#5fb6fa', '#181009', '#241810', '#33241a'),
 '13': ('#f59653', '#5fedfa', '#180f09', '#241810', '#33241a'),
 '12': ('#62d2f5', '#fa835f', '#091518', '#101f24', '#1a2d33'),
 '14': ('#f5a061', '#5ff3fa', '#181009', '#241810', '#33241a'),
 '17': ('#59f5e9', '#fa835f', '#091817', '#102422', '#1a3331'),
 '4': ('#25f59c', '#5fd4fa', '#091812', '#10241b', '#1a3328'),
 '67': ('#62f5cf', '#fa9f5f', '#091814', '#10241f', '#1a332c'),
 '8': ('#62b9f5', '#faa15f', '#091218', '#101c24', '#1a2933'),
 '19': ('#e5383b', '#f5f5f5', '#180a0b', '#241012', '#331a1c'),
 '25': ('#60a5fa', '#a78bfa', '#0d1018', '#161b26', '#232a38'),
 '27': ('#4f8ef7', '#a46bf5', '#0c0d1a', '#141528', '#1e2040'),
}
IMG_KEYS = ['selection_image_webp', 'icon_hero_card_webp', 'icon_image_small_webp', 'selection_image', 'icon_hero_card', 'icon_image_small']

def fetch(url, binary=False):
    last = None
    for _ in range(3):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'BuildAtlasDaily/1.0', 'Accept': '*/*'})
            with urllib.request.urlopen(req, timeout=40) as r:
                data = r.read(15_000_000)
            return data if binary else json.loads(data)
        except Exception as exc:
            last = exc; time.sleep(2)
    raise RuntimeError(url) from last

def to_hex(r, g, b):
    return '#%02x%02x%02x' % (int(round(r)), int(round(g)), int(round(b)))

def hsv_hex(h, s, v):
    r, g, b = colorsys.hsv_to_rgb(h % 1.0, max(0, min(1, s)), max(0, min(1, v)))
    return to_hex(r * 255, g * 255, b * 255)

def vivid(r, g, b):
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    return h, max(s, 0.55), max(min(v, 0.96), 0.74)

def from_image(im):
    im = im.convert('RGBA'); im.thumbnail((96, 96))
    bins = {}
    for r, g, b, a in im.getdata():
        if a < 140:
            continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if s < 0.30 or v < 0.30:
            continue
        k = int(h * 24) % 24; w = s * v
        e = bins.setdefault(k, [0.0, 0.0, 0.0, 0.0])
        e[0] += w; e[1] += r * w; e[2] += g * w; e[3] += b * w
    if not bins:
        return None
    merged = {}
    for k, e in bins.items():
        tot = e[0] + bins.get((k - 1) % 24, [0])[0] + bins.get((k + 1) % 24, [0])[0]
        merged[k] = tot
    order = sorted(bins, key=lambda k: -merged[k])
    p = order[0]
    e = bins[p]; prim = (e[1] / e[0], e[2] / e[0], e[3] / e[0])
    acc = None
    for k in order[1:]:
        d = min((k - p) % 24, (p - k) % 24)
        if d >= 3 and bins[k][0] >= 0.15 * bins[p][0]:
            e2 = bins[k]; acc = (e2[1] / e2[0], e2[2] / e2[0], e2[3] / e2[0]); break
    return prim, acc

def parse_ui(v):
    if isinstance(v, (list, tuple)) and len(v) >= 3 and all(isinstance(x, (int, float)) for x in v[:3]):
        return tuple(v[:3])
    if isinstance(v, str):
        m = re.fullmatch(r'#?([0-9a-fA-F]{6})', v.strip())
        if m:
            n = int(m.group(1), 16); return (n >> 16 & 255, n >> 8 & 255, n & 255)
    return None

def build(prim, acc):
    h, s, v = vivid(*prim)
    hp = hsv_hex(h, s, v)
    if acc:
        h2, s2, v2 = vivid(*acc)
        ha = hsv_hex(h2, s2, max(v2, 0.8))
    else:
        ha = hsv_hex(h + 0.07, max(s - 0.1, 0.5), 0.98)
    return (hp, ha, hsv_hex(h, 0.50, 0.09), hsv_hex(h, 0.45, 0.15), hsv_hex(h, 0.42, 0.22))

def main():
    heroes = json.loads(Path('heroes.json').read_text(encoding='utf-8'))['heroes']
    try:
        raw = fetch('https://api.deadlock-api.com/v1/assets/heroes?language=english')
        by = {h['id']: h for h in raw if isinstance(h, dict) and isinstance(h.get('id'), int)}
    except Exception as exc:
        print('API de herois indisponivel:', exc); by = {}
    out = {}; log = []
    for hero in heroes:
        hid = str(hero['id']); name = hero['name']
        if hid in KNOWN:
            out[hid] = dict(zip(('hp', 'ha', 'bg', 's1', 's2'), KNOWN[hid]), src='known'); log.append(f'{hid} {name}: known'); continue
        info = by.get(hero['id'], {}); src = None; prim = acc = None
        ui = parse_ui((info.get('colors') or {}).get('ui'))
        imgs = info.get('images') or {}
        url = next((imgs[k] for k in IMG_KEYS if isinstance(imgs.get(k), str) and imgs[k].startswith('https://')), None)
        got = None
        if url:
            try:
                got = from_image(Image.open(io.BytesIO(fetch(url, True))))
            except Exception as exc:
                log.append(f'{hid} {name}: imagem falhou {exc}')
        if got:
            prim, acc = got; src = 'image'
        if ui and (not prim):
            prim = ui; src = 'ui'
        if not prim:
            prim = (159, 179, 200); acc = (224, 201, 127); src = 'fallback'
        out[hid] = dict(zip(('hp', 'ha', 'bg', 's1', 's2'), build(prim, acc)), src=src)
        log.append(f'{hid} {name}: {src} {out[hid]["hp"]} {out[hid]["ha"]} ui={ui}')
    Path('hero-palettes.json').write_text(json.dumps({'schema': 1, 'generatedAt': datetime.now(timezone.utc).isoformat(), 'heroes': out}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    Path('data/auditoria').mkdir(parents=True, exist_ok=True)
    Path('data/auditoria/paletas.log').write_text('\n'.join(log) + '\n', encoding='utf-8')
    print('\n'.join(log))

main()
