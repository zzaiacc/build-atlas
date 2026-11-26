# Corrige letreiros em assets/typography cujo conteudo nao bate com a extensao (ex.: PNG salvo como .svg).
from pathlib import Path
from PIL import Image

D = Path('assets/typography')
log = []
for f in sorted(D.iterdir()):
    if not f.is_file():
        continue
    data = f.read_bytes()
    head = data[:16]
    if head[:8] == b'\x89PNG\r\n\x1a\n':
        real = 'png'
    elif head[:4] == b'RIFF' and head[8:12] == b'WEBP':
        real = 'webp'
    elif head[:3] == b'\xff\xd8\xff':
        real = 'jpg'
    else:
        real = 'text'
    ext = f.suffix.lower().lstrip('.')
    if real == 'text':
        if ext == 'svg' and b'<svg' not in data.lower():
            log.append('%s: AVISO, nao e imagem conhecida e nao tem <svg>' % f.name)
        continue
    if real == ext:
        continue
    target = D / (f.stem + '.png')
    if target.exists() and target != f:
        log.append('%s: e %s, mas %s ja existe, nao mexi' % (f.name, real.upper(), target.name))
        continue
    try:
        im = Image.open(f).convert('RGBA')
        alpha_min = im.getchannel('A').getextrema()[0]
        im.save(target, 'PNG', optimize=True)
        if target != f:
            f.unlink()
        aviso = '' if alpha_min < 255 else ' AVISO: sem transparencia, o banner pode mostrar um retangulo branco'
        log.append('%s: era %s, virou %s (%dx%d).%s' % (f.name, real.upper(), target.name, im.width, im.height, aviso))
    except Exception as e:
        log.append('%s: FALHA %s' % (f.name, str(e)[:120]))

Path('data/auditoria').mkdir(parents=True, exist_ok=True)
Path('data/auditoria/tipografia.log').write_text('\n'.join(log) + '\n' if log else 'nada a corrigir\n', encoding='utf-8')
print('\n'.join(log) or 'nada a corrigir')
