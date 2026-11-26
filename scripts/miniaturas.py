# Gera o rosto de cada heroi em alta resolucao (assets/heroes/faces/<ID>.webp) e a lista (assets/heroes/faces.json).
# Metodos, nesta ordem: ajuste manual (scripts/rostos.json), figura recortada, rosto detectado (OpenCV), contorno sobre o fundo, padrao.
import json, shutil
from pathlib import Path
import numpy as np
from PIL import Image
try:
    import cv2
except Exception:
    cv2 = None

SRC = Path('assets/heroes')
OUT = SRC / 'faces'
SIZE = 640
OUT.mkdir(parents=True, exist_ok=True)
shutil.rmtree(SRC / 'thumbs', ignore_errors=True)
(SRC / 'cutouts.json').unlink(missing_ok=True)
ov_path = Path('scripts/rostos.json')
OV = json.loads(ov_path.read_text(encoding='utf-8')) if ov_path.exists() else {}


def recortada(alpha):
    n = 48
    a = np.array(Image.fromarray(alpha).resize((n, n)))
    pts = [(1, 1), (1, n - 2), (n - 2, 1), (n - 2, n - 2), (1, n >> 1), (n >> 1, 1)]
    return sum(1 for y, x in pts if a[y, x] < 24) >= 4


def cabeca(mask):
    linhas = np.where(mask.mean(axis=1) > 0.004)[0]
    if not len(linhas):
        return None
    y0, y1 = int(linhas[0]), int(linhas[-1])
    h0 = y1 - y0 + 1
    faixa = mask[y0:y0 + max(1, int(0.22 * h0))]
    soma = faixa.sum(axis=0)
    if soma.sum() == 0:
        return None
    cols = np.where(soma > 0)[0]
    cx = float((np.arange(len(soma)) * soma).sum() / soma.sum())
    s = max(1.7 * (cols[-1] - cols[0] + 1), 0.30 * h0)
    return cx, y0 - 0.05 * s + s / 2, s


def rosto_cv(im):
    if cv2 is None:
        return None
    g = cv2.cvtColor(np.array(im.convert('RGB')), cv2.COLOR_RGB2GRAY)
    f = min(1.0, 1200 / max(g.shape))
    if f < 1:
        g = cv2.resize(g, None, fx=f, fy=f)
    cas = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    r = cas.detectMultiScale(g, 1.1, 5, minSize=(int(g.shape[1] * 0.04),) * 2)
    r = [b for b in r if b[1] < g.shape[0] * 0.6]
    if not len(r):
        return None
    x, y, w, h = max(r, key=lambda b: b[2] * b[3])
    return (x + w / 2) / f, (y + h * 0.55) / f, 2.6 * w / f


def por_fundo(im):
    rgb = np.array(im.convert('RGB')).astype(int)
    anel = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    mask = np.abs(rgb - np.median(anel, axis=0)).sum(axis=2) > 90
    return cabeca(mask) if mask.mean() < 0.7 else None


log, ids = [], []
for f in sorted(SRC.iterdir()):
    if not f.is_file() or f.suffix.lower() not in ('.png', '.webp', '.jpg', '.jpeg') or not f.stem.isdigit():
        continue
    try:
        im = Image.open(f).convert('RGBA')
        W, H = im.size
        alpha = np.array(im.getchannel('A'))
        recort = recortada(alpha)
        o = OV.get(f.stem)
        if o:
            r, metodo = (o['cx'] * W, o['cy'] * H, o['s'] * H), 'ajuste manual'
        elif recort:
            r, metodo = cabeca(alpha > 16), 'figura recortada'
        else:
            r, metodo = rosto_cv(im), 'rosto detectado'
            if r is None:
                r, metodo = por_fundo(im), 'contorno do personagem'
        if r is None:
            r, metodo = (W / 2, 0.30 * min(W, H), 0.55 * min(W, H)), 'PADRAO (topo da imagem)'
        cx, cy, s = r
        s = max(16, min(s, W, H))
        x0 = min(max(cx - s / 2, 0), W - s)
        y0 = min(max(cy - s / 2, 0), H - s)
        c = im.crop(tuple(int(round(v)) for v in (x0, y0, x0 + s, y0 + s)))
        if c.width > SIZE:
            c = c.resize((SIZE, SIZE), Image.LANCZOS)
        if not recort:
            c = c.convert('RGB')
        c.save(OUT / (f.stem + '.webp'), 'WEBP', quality=88, method=4)
        ids.append(int(f.stem))
        log.append('%s: %s, recorte %dpx de %dx%d' % (f.name, metodo, round(s), W, H))
    except Exception as e:
        log.append('%s: FALHA %s' % (f.name, str(e)[:120]))

(SRC / 'faces.json').write_text(json.dumps({'ids': sorted(ids)}), encoding='utf-8')
Path('data/auditoria').mkdir(parents=True, exist_ok=True)
Path('data/auditoria/miniaturas.log').write_text('\n'.join(log) + '\n', encoding='utf-8')
print('\n'.join(log))
