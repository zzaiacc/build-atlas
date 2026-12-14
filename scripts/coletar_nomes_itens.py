"""Gera data/item-names.json: nome em inglês e português, ícone e categoria de cada item da loja.
Usado pelo guia do herói para mostrar itens como tags no idioma da página."""
import json, urllib.request
from pathlib import Path

API = 'https://api.deadlock-api.com/v1/assets/items?language={}'

def baixar(lang):
    req = urllib.request.Request(API.format(lang), headers={'User-Agent': 'deadlove-site'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)

en = baixar('english')
pt = {it['id']: it.get('name') for it in baixar('brazilian') if isinstance(it, dict)}
out = {}
for it in en:
    if not isinstance(it, dict) or it.get('type') != 'upgrade' or not it.get('shopable'):
        continue
    img = it.get('shop_image_webp') or it.get('shop_image') or it.get('image_webp') or ''
    out[str(it['id'])] = {
        'en': it.get('name', ''),
        'pt': pt.get(it['id']) or it.get('name', ''),
        'img': img,
        'slot': it.get('item_slot_type', ''),
    }
if len(out) < 50:
    raise SystemExit(f'poucos itens ({len(out)}), mantendo o arquivo anterior')
Path('data/item-names.json').write_text(json.dumps({'schema': 1, 'items': out}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print('itens:', len(out))
