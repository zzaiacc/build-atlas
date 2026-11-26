# Gera miniaturas das artes recortadas (assets/heroes/thumbs/<ID>.webp) e a lista dessas artes (assets/heroes/cutouts.json).
import json
from pathlib import Path
from PIL import Image

SRC = Path('assets/heroes')
OUT = SRC / 'thumbs'
OUT.mkdir(parents=True, exist_ok=True)
MAX_H = 520
log, ids = [], []


def recortada(im):
    n = 48
    a = im.resize((n, n)).getchannel('A').load()
    pts = [(1, 1), (n - 2, 1), (1, n - 2), (n - 2, n - 2), (n >> 1, 1), (1, n >> 1)]
    return sum(1 for p in pts if a[p] < 24) >= 4


for f in sorted(SRC.iterdir()):
    if not f.is_file() or f.suffix.lower() not in ('.png', '.webp', '.jpg', '.jpeg') or not f.stem.isdigit():
        continue
    try:
        im = Image.open(f).convert('RGBA')
        if not recortada(im):
            log.append('%s: arte com fundo, sem miniatura' % f.name)
            continue
        box = im.getchannel('A').point(lambda v: 255 if v > 16 else 0).getbbox()
        if box:
            im = im.crop(box)
        if im.height > MAX_H:
            im = im.resize((max(1, round(im.width * MAX_H / im.height)), MAX_H), Image.LANCZOS)
        im.save(OUT / (f.stem + '.webp'), 'WEBP', quality=86, method=4)
        ids.append(int(f.stem))
        log.append('%s: recortada, miniatura %dx%d' % (f.name, im.width, im.height))
    except Exception as e:
        log.append('%s: FALHA %s' % (f.name, str(e)[:120]))

(SRC / 'cutouts.json').write_text(json.dumps({'ids': sorted(ids)}), encoding='utf-8')
Path('data/auditoria').mkdir(parents=True, exist_ok=True)
Path('data/auditoria/miniaturas.log').write_text('\n'.join(log) + '\n', encoding='utf-8')
print('\n'.join(log))
