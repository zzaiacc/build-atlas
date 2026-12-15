#!/usr/bin/env python3
"""SEO do Deadlove.

Gera, a partir de hero.html, heroes.json e data/guides/*.json:
  herois/<slug>.html   página própria de cada herói (título, descrição, prévia e dados estruturados)
  js/hero-slugs.js     mapa id -> endereço e redirecionamento de hero.html?hero=N
  sitemap.xml, robots.txt
Com --og desenha as imagens de prévia que faltam em assets/og/<slug>.jpg; --og-all refaz todas
(precisa de Pillow e rsvg-convert).

Rodar de novo sempre que hero.html, heroes.json ou os guias mudarem
(o workflow .github/workflows/seo.yml faz isso sozinho).
"""
import datetime, hashlib, html, json, os, re, subprocess, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://deadlove.app'
os.chdir(ROOT)


def slugify(name):
    s = unicodedata.normalize('NFD', name)
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    s = s.replace('&', ' ')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def load(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def write(p, text):
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True)
    old = open(p, encoding='utf-8').read() if os.path.exists(p) else None
    if old != text:
        with open(p, 'w', encoding='utf-8') as f:
            f.write(text)
        return True
    return False


HEROES = [h for h in load('heroes.json')['heroes'] if isinstance(h.get('id'), int)]
for h in HEROES:
    h['slug'] = slugify(h['name'])
    g = f"data/guides/{h['id']}.json"
    h['guide'] = load(g) if os.path.exists(g) else None
TODAY = datetime.date.today().isoformat()

# Páginas fixas: arquivo, endereço limpo, título, descrição, prioridade
PAGES = [
    ('index.html', '/', None, None, '1.0'),
    ('tierlist.html', '/tierlist', 'Tier list de Deadlock por rank | Deadlove',
     'Tier list de Deadlock separada por rank, com a taxa de vitória de cada herói nas partidas recentes. Atualizada todo dia.', '0.9'),
    ('itens.html', '/itens', 'Itens de Deadlock em português | Deadlove',
     'Todos os itens de Deadlock em português, com o que cada um faz.', '0.7'),
    ('patches.html', '/patches', 'Patch notes de Deadlock em português | Deadlove',
     'Patch notes de Deadlock traduzidos para o português, com o que mudou em cada herói e item.', '0.8'),
    ('draft.html', '/draft', 'Counter draft de Deadlock | Deadlove',
     'Monte o time inimigo de Deadlock e veja quais itens comprar contra ele, em ordem, com seus confrontos mais difíceis.', '0.8'),
    ('jogos.html', '/jogos', 'Joguinhos de Deadlock | Deadlove',
     'Mini jogos de Deadlock: Herói do Dia, Maior ou Menor e Roleta de Desafios.', '0.6'),
    ('jogo-heroi-do-dia.html', '/jogo-heroi-do-dia', 'Herói do Dia: adivinhe o herói de Deadlock | Deadlove',
     'Um herói novo de Deadlock por dia. Adivinhe quem é com as dicas de cada tentativa.', '0.6'),
    ('jogo-maior-menor.html', '/jogo-maior-menor', 'Maior ou Menor com heróis de Deadlock | Deadlove',
     'Jogo de maior ou menor com números de verdade dos heróis de Deadlock.', '0.5'),
    ('jogo-roleta.html', '/jogo-roleta', 'Roleta de Desafios de Deadlock | Deadlove',
     'Sorteie um herói e um desafio de Deadlock para a sua próxima partida.', '0.5'),
    ('privacidade.html', '/privacidade', 'Privacidade | Deadlove',
     'Como o Deadlove trata os seus dados.', '0.2'),
    ('termos.html', '/termos', 'Termos de uso | Deadlove',
     'Termos de uso do Deadlove.', '0.2'),
]


# ---------- helpers de <head> ----------
def set_meta(doc, attr, key, value):
    """Troca ou cria <meta attr="key" content="...">."""
    value = html.escape(value, quote=True)
    pat = re.compile(r'<meta (?:%s)="%s" content="[^"]*">' % (attr, re.escape(key)))
    tag = f'<meta {attr}="{key}" content="{value}">'
    if pat.search(doc):
        return pat.sub(lambda m: tag, doc, count=1)
    return doc.replace('</head>', tag + '</head>', 1)


def set_canonical(doc, url):
    doc = re.sub(r'<link rel="canonical" href="[^"]*">', '', doc)
    return doc.replace('</head>', f'<link rel="canonical" href="{url}"></head>', 1)


def set_title(doc, title):
    return re.sub(r'<title>[^<]*</title>', '<title>' + html.escape(title) + '</title>', doc, count=1)


def set_jsonld(doc, data):
    doc = re.sub(r'<script type="application/ld\+json">.*?</script>', '', doc, flags=re.S)
    blob = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    return doc.replace('</head>', f'<script type="application/ld+json">{blob}</script></head>', 1)


def add_slugs_script(doc):
    if 'js/hero-slugs.js' in doc:
        return re.sub(r'js/hero-slugs\.js\?v=[0-9a-z]+', f'js/hero-slugs.js?v={SLUGS_V}', doc)
    # logo depois do charset/viewport, antes de qualquer outro script
    return re.sub(r'(<meta name=["\']viewport["\'][^>]*>)', r'\1' + f'<script src="js/hero-slugs.js?v={SLUGS_V}"></script>', doc, count=1)


def social(doc, title, desc, url, image, alt):
    for k, v in (('og:type', 'website'), ('og:site_name', 'Deadlove'), ('og:locale', 'pt_BR'),
                 ('og:title', title), ('og:description', desc), ('og:url', url), ('og:image', image),
                 ('og:image:width', '1200'), ('og:image:height', '630'), ('og:image:alt', alt)):
        doc = set_meta(doc, 'property', k, v)
    for k, v in (('twitter:card', 'summary_large_image'), ('twitter:title', title),
                 ('twitter:description', desc), ('twitter:image', image)):
        doc = set_meta(doc, 'name', k, v)
    doc = set_meta(doc, 'name', 'description', desc)
    return set_canonical(doc, url)


# ---------- js/hero-slugs.js ----------
SLUG_MAP = {str(h['id']): h['slug'] for h in HEROES}
SLUGS_JS = (
    "// Gerado por scripts/gerar_seo.py. Não editar à mão.\n"
    "// Endereço limpo de cada herói (/herois/pocket) e redirecionamento de hero.html?hero=N.\n"
    "(()=>{'use strict';\n"
    f"const S={json.dumps(SLUG_MAP, separators=(',', ':'))};\n"
    "window.HERO_SLUG=S;\n"
    "window.heroUrl=(id,hash)=>(S[id]?'/herois/'+S[id]:'/hero.html?hero='+encodeURIComponent(id))+(hash||'');\n"
    "if(/\\/hero(\\.html)?\\/?$/.test(location.pathname)){\n"
    "  const q=new URLSearchParams(location.search),r=q.get('hero');\n"
    "  if(r&&S[r]){q.delete('hero');const s=q.toString();location.replace('/herois/'+S[r]+(s?'?'+s:'')+location.hash)}\n"
    "}\n"
    "})();\n"
)
SLUGS_V = hashlib.md5(SLUGS_JS.encode()).hexdigest()[:6]  # muda quando o mapa muda


def hero_desc(h):
    g = h['guide']
    tag = ''
    if g and g.get('pt', {}).get('tagline'):
        tag = re.sub(r'\{[ai]:\d+\}', '', g['pt']['tagline']).strip()
        tag = re.sub(r'\s+', ' ', tag).rstrip('.') + '. '
    base = f"Build de {h['name']} em Deadlock com os itens dos melhores jogadores, guia das habilidades, counters e quando ele é forte."
    d = (tag + base).strip()
    return d if len(d) <= 300 else base


def strip_tokens(t, abil, items):
    def rep(m):
        k, n = m.group(1), m.group(2)
        return (abil.get(n) if k == 'a' else items.get(n)) or ''
    return re.sub(r'\{([ai]):(\d+)\}', rep, t or '')


def hero_page(src, h, item_names):
    i, name, slug = h['id'], h['name'], h['slug']
    url = f'{SITE}/herois/{slug}'
    title = f'{name}: build, guia e counters em Deadlock | Deadlove'
    desc = hero_desc(h)
    img = f'{SITE}/assets/og/{slug}.jpg'
    doc = src
    doc = doc.replace('<html lang="pt-BR">', f'<html lang="pt-BR" data-hero-page="{i}">', 1)
    doc = doc.replace('<meta charset="utf-8">', '<meta charset="utf-8"><base href="/">', 1)
    doc = set_title(doc, title)
    doc = social(doc, title, desc, url, img, f'{name} no Deadlove: build, guia e counters')
    doc = set_jsonld(doc, [
        {'@context': 'https://schema.org', '@type': 'WebPage', 'name': title, 'description': desc, 'url': url,
         'inLanguage': 'pt-BR', 'dateModified': (h['guide'] or {}).get('updated') or TODAY,
         'image': img, 'isPartOf': {'@type': 'WebSite', 'name': 'Deadlove', 'url': SITE + '/'},
         'about': {'@type': 'VideoGame', 'name': 'Deadlock'}},
        {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Deadlove', 'item': SITE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Heróis', 'item': SITE + '/#herois'},
            {'@type': 'ListItem', 'position': 3, 'name': name, 'item': url}]}])
    doc = doc.replace('<h1 id="portal-title">Carregando herói…</h1>', f'<h1 id="portal-title">{html.escape(name)}</h1>', 1)
    # Resumo em texto puro para buscadores e quem está sem JavaScript
    g = h['guide']
    if g:
        pt = g.get('pt', {})
        abil = {str(k): a.get('name', '') for k, a in enumerate(pt.get('abilities', []), 1)}
        items = {k: v.get('pt', '') for k, v in item_names.items()}
        parts = [f'<h2>{html.escape(name)} em Deadlock</h2>']
        if pt.get('tagline'):
            parts.append('<p>' + html.escape(strip_tokens(pt['tagline'], abil, items)) + '</p>')
        if pt.get('abilities'):
            parts.append('<h3>Habilidades</h3><ul>' + ''.join(
                f"<li>{html.escape(a.get('name', ''))}</li>" for a in pt['abilities']) + '</ul>')
        if pt.get('do'):
            parts.append('<h3>Dicas</h3><ul>' + ''.join(
                '<li>' + html.escape(strip_tokens(t, abil, items)) + '</li>' for t in pt['do'][:5]) + '</ul>')
        summary = '<noscript><section class="panel">' + ''.join(parts) + '</section></noscript>'
        doc = doc.replace('<noscript>Ative o JavaScript para carregar os heróis.</noscript>', summary, 1)
    return doc


def page_meta(fname, path, title, desc):
    doc = open(fname, encoding='utf-8').read()
    doc = add_slugs_script(doc)
    url = SITE + path
    if title:
        doc = set_title(doc, title)
        doc = social(doc, title, desc, url, f'{SITE}/assets/og-deadlove.png?v=2',
                     'Deadlove: builds, tier list e patch notes de Deadlock')
    else:  # página inicial: título e prévia já prontos, só garante endereço e dados estruturados
        doc = set_canonical(doc, url)
        doc = set_meta(doc, 'property', 'og:url', url)
        doc = set_jsonld(doc, [
            {'@context': 'https://schema.org', '@type': 'WebSite', 'name': 'Deadlove', 'alternateName': 'deadlove.app',
             'url': SITE + '/', 'inLanguage': ['pt-BR', 'en'],
             'description': 'Builds, tier list, counters e patch notes de Deadlock em português.'},
            {'@context': 'https://schema.org', '@type': 'Organization', 'name': 'Deadlove', 'url': SITE + '/',
             'logo': SITE + '/assets/favicon-deadlove.png'}])
    return write(fname, doc)


# ---------- imagens de prévia ----------
def draw_og():
    from PIL import Image, ImageDraw, ImageFilter, ImageFont
    pal = load('hero-palettes.json')['heroes']
    colus = ImageFont.truetype('assets/Colus-Regular.otf', 40)
    sans = '/usr/share/fonts/truetype/google-fonts/ofl/sourcesans3/SourceSans3[wght].ttf'
    if not os.path.exists(sans):
        found = [l.split(':')[0] for l in subprocess.run(['fc-list'], capture_output=True, text=True).stdout.splitlines()
                 if ('SourceSans3' in l or 'DejaVuSans-Bold' in l) and 'Italic' not in l]
        sans = sorted(found, key=lambda x: 'SourceSans3' not in x)[0]
    base = Image.open('assets/og-deadlove.png').convert('RGBA')
    heart = base.crop((40, 60, 330, 330))  # o coração do logo, já com brilho
    os.makedirs('assets/og', exist_ok=True)
    W, H = 1200, 630

    def hexrgb(s):
        s = s.lstrip('#'); return tuple(int(s[k:k + 2], 16) for k in (0, 2, 4))

    def font(path, size, wght=None):
        f = ImageFont.truetype(path, size)
        if wght:
            try: f.set_variation_by_axes([wght])
            except Exception: pass
        return f

    redo = '--og-all' in sys.argv
    for h in HEROES:
        if not redo and os.path.exists(f"assets/og/{h['slug']}.jpg"):
            continue  # só desenha o que falta (herói novo); --og-all refaz todas
        p = pal.get(str(h['id']), {})
        bg, hp, ha = hexrgb(p.get('bg', '#120c1c')), hexrgb(p.get('hp', '#a78bfa')), hexrgb(p.get('ha', '#e9d5ff'))
        im = Image.new('RGBA', (W, H), bg + (255,))
        # brilho da cor do herói atrás do retrato
        glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(glow).ellipse((620, -80, 1320, 720), fill=hp + (150,))
        im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(140)))
        # retrato
        art = Image.open(f"assets/heroes/{h['id']}.webp").convert('RGBA')
        s = H * 1.08 / art.height
        art = art.resize((int(art.width * s), int(art.height * s)), Image.LANCZOS)
        x = W - art.width + int(art.width * 0.12)
        im.alpha_composite(art, (x, H - art.height + 10))
        # degradê para o texto ficar legível
        fade = Image.new('L', (W, 1))
        for k in range(W):
            fade.putpixel((k, 0), int(255 * max(0, min(1, (760 - k) / 380))))
        shade = Image.new('RGBA', (W, H), bg + (255,))
        shade.putalpha(fade.resize((W, H)))
        im.alpha_composite(shade)
        d = ImageDraw.Draw(im)
        # marca
        hs = heart.resize((54, 50), Image.LANCZOS)
        im.alpha_composite(hs, (64, 58))
        d.text((128, 62), 'DEADLOVE', font=font('assets/Colus-Regular.otf', 40), fill=(245, 240, 255))
        # nome: tipografia oficial do herói quando existe, senão Colus
        name_h = 0
        typo_svg, typo_png = f"assets/typography/{h['id']}.svg", f"assets/typography/{h['id']}.png"
        logo = None
        try:
            if os.path.exists(typo_svg):
                with open(typo_svg, 'rb') as fh:
                    is_png = fh.read(8).startswith(b'\x89PNG')  # alguns .svg do repositório são PNG
                if is_png:
                    logo = Image.open(typo_svg).convert('RGBA')
                else:
                    out = f"/tmp/typo-{h['id']}.png"
                    subprocess.run(['rsvg-convert', '-h', '300', typo_svg, '-o', out], check=True)
                    logo = Image.open(out).convert('RGBA')
            elif os.path.exists(typo_png):
                logo = Image.open(typo_png).convert('RGBA')
        except Exception:
            logo = None
        if logo is not None:
            bb = logo.getbbox()
            logo = logo.crop(bb) if bb else logo
            sc = min(560 / logo.width, 230 / logo.height)
            logo = logo.resize((max(1, int(logo.width * sc)), max(1, int(logo.height * sc))), Image.LANCZOS)
            white = Image.new('RGBA', logo.size, (255, 255, 255, 255))
            white.putalpha(logo.getchannel('A'))
            y = 170 + (230 - logo.height) // 2
            sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            sh.paste((0, 0, 0, 200), (66, y + 6), white)
            im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
            im.alpha_composite(white, (64, y))
            name_bottom = y + logo.height
        else:
            size = 120
            f = font('assets/Colus-Regular.otf', size)
            while d.textlength(h['name'].upper(), font=f) > 600 and size > 60:
                size -= 6; f = font('assets/Colus-Regular.otf', size)
            d.text((64, 200), h['name'].upper(), font=f, fill=(255, 255, 255))
            name_bottom = 200 + size + 10
        # linha de destaque e chamada
        y = max(name_bottom + 28, 430)
        d.rounded_rectangle((64, y, 64 + 90, y + 6), 3, fill=hp)
        f2 = font(sans, 38, 700)
        d.text((64, y + 24), 'BUILD  ·  GUIA  ·  COUNTERS', font=f2, fill=ha)
        f3 = font(sans, 26, 600)
        d.text((64, H - 64), 'deadlove.app', font=f3, fill=(200, 190, 225))
        im.convert('RGB').save(f"assets/og/{h['slug']}.jpg", quality=86, optimize=True, progressive=True)
    print('og: ok')


def main():
    changed = []
    if write('js/hero-slugs.js', SLUGS_JS): changed.append('js/hero-slugs.js')
    src = open('hero.html', encoding='utf-8').read()
    src = add_slugs_script(re.sub(r'<meta name="robots" content="[^"]*">', '', src))
    # hero.html vira só redirecionamento: fora do índice, as páginas boas são /herois/<slug>
    write('hero.html', set_meta(src, 'name', 'robots', 'noindex,follow'))
    items = load('data/item-names.json') if os.path.exists('data/item-names.json') else {}
    items = items.get('items', items) if isinstance(items, dict) else {}
    keep = set()
    for h in HEROES:
        p = f"herois/{h['slug']}.html"; keep.add(p)
        if write(p, hero_page(src, h, items)): changed.append(p)
    for f in os.listdir('herois'):
        if f.endswith('.html') and f'herois/{f}' not in keep:
            os.remove(f'herois/{f}'); changed.append('-herois/' + f)
    for fname, path, title, desc, _ in PAGES:
        if os.path.exists(fname) and page_meta(fname, path, title, desc): changed.append(fname)
    # sitemap
    urls = [(SITE + path, pr) for f, path, *_x, pr in PAGES if os.path.exists(f)]
    urls += [(f"{SITE}/herois/{h['slug']}", '0.9') for h in HEROES]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u, pr in urls:
        sm.append(f'<url><loc>{u}</loc><changefreq>daily</changefreq><priority>{pr}</priority></url>')
    sm.append('</urlset>')
    if write('sitemap.xml', '\n'.join(sm) + '\n'): changed.append('sitemap.xml')
    robots = f"User-agent: *\nAllow: /\nDisallow: /scripts/\nDisallow: /.github/\n\nSitemap: {SITE}/sitemap.xml\n"
    if write('robots.txt', robots): changed.append('robots.txt')
    if '--og' in sys.argv or '--og-all' in sys.argv:
        draw_og()
    print('alterados:', len(changed))
    for c in changed[:80]: print(' ', c)


if __name__ == '__main__':
    main()
