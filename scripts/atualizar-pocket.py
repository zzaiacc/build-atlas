import json, os, re, time, urllib.request
from pathlib import Path
from datetime import datetime, timezone

ROOT=Path('.')
TARGET=ROOT/'pocket-daily.json'
PLAYERS=[('SunnyDrive',217021090),('lymriee',1130169492),('blue space',839036325),('Friiedys',299442935),('Lickel',1041277404)]
NOW=datetime.now(timezone.utc).isoformat()
def get(path):
    error=None
    for attempt in range(2):
        try:
            req=urllib.request.Request('https://api.deadlock-api.com/v1/'+path,headers={'Accept':'application/json','User-Agent':'BuildAtlasDaily/1.0'})
            with urllib.request.urlopen(req,timeout=30) as response:
                raw=response.read(12000001)
            if len(raw)>12000000:raise ValueError('Resposta excede limite')
            return json.loads(raw)
        except Exception as exc:
            error=exc
            if attempt==0:time.sleep(2)
    raise RuntimeError('Consulta falhou: '+path) from error

def plain(text):
    from html import unescape
    return re.sub(r'\s+',' ',unescape(re.sub('<[^>]+>',' ',str(text or '')))).strip()

def normalize(raw):
    if not isinstance(raw,list):raise ValueError('Catálogo inválido')
    items={};classes={r.get('class_name'):r['id'] for r in raw if isinstance(r,dict) and r.get('type')=='upgrade' and isinstance(r.get('id'),int)}
    for r in raw:
        if not isinstance(r,dict) or r.get('type')!='upgrade' or not isinstance(r.get('id'),int):continue
        sections=[]
        for sec in r.get('tooltip_sections',[]):
            values=[];texts=[];seen=set()
            for a in sec.get('section_attributes',[]):
                if a.get('loc_string'):texts.append(plain(a['loc_string']))
                for category in ['important_properties','elevated_properties','properties']:
                    for key in a.get(category,[]):
                        if key in seen:continue
                        seen.add(key);p=r.get('properties',{}).get(key,{})
                        value=str(p.get('value','')).strip();label=p.get('label') or p.get('postvalue_label')
                        if not value or not label:continue
                        try:
                            if 'disable_value' in p and float(value)==float(p['disable_value']):continue
                        except ValueError:pass
                        prefix=p.get('prefix','').replace('{s:sign}','+' if value!='0' and not value.startswith(('-','+')) else '')
                        if '{' in prefix:prefix=''
                        unit=p.get('postfix','')
                        if unit and value.endswith(unit):unit=''
                        formatted=re.sub(r'\bm\s+m\b','m',prefix+value+unit)
                        values.append({'label':label,'value':formatted})
            if values or texts:sections.append({'kind':sec.get('section_type') or ('active' if r.get('is_active_item') else 'passive'),'stats':values,'texts':list(dict.fromkeys(texts))})
        components=[classes[c] for c in (r.get('component_items') or []) if c in classes]
        items[str(r['id'])]={'id':r['id'],'name':r['name'],'cost':r.get('cost'),'image':r.get('shop_image_webp') or r.get('shop_image') or r.get('image_webp'),'category':r.get('item_slot_type'),'active':r.get('is_active_item'),'sections':sections,'components':components,'upgrades':[]}
    if len(items)<100:raise ValueError('Catálogo incompleto')
    for item in items.values():
        for component in item['components']:
            items[str(component)]['upgrades'].append(item['id'])
    return items

def builds(raw,account):
    if not isinstance(raw,list):raise ValueError('Resposta de builds inválida')
    result=[]
    for entry in raw:
        b=entry.get('hero_build',{})
        if b.get('hero_id')!=50 or b.get('author_account_id')!=account or b.get('development_build'):continue
        groups=[{'name':str(g.get('name','Não informado')),'optional':bool(g.get('optional')),'items':[m['ability_id'] for m in g.get('mods',[]) if isinstance(m.get('ability_id'),int)]} for g in b.get('details',{}).get('mod_categories',[])]
        if not any(g['items'] for g in groups):continue
        if not isinstance(b.get('hero_build_id'),int):continue
        result.append({'id':b['hero_build_id'],'name':b.get('name','Não informado'),'version':b.get('version'),'updated':b.get('last_updated_timestamp'),'groups':groups})
    if not result:raise ValueError('Nenhuma build correspondente')
    if len(raw)>=100:raise ValueError('Lista de builds possivelmente truncada')
    return sorted(result,key=lambda b:b.get('updated') or 0,reverse=True)

previous=json.loads(TARGET.read_text()) if TARGET.exists() else {}
old={p['id']:p for p in previous.get('players',[])}
errors=[]
try:
    items=normalize(get('assets/items?language=english'));assets_at=NOW
except Exception:
    if not previous.get('items'):raise
    items=previous['items'];assets_at=previous.get('assetsAt');errors.append('assets')
ids=','.join(str(a) for _,a in PLAYERS)
try:
    raw=get('players/rank?account_ids='+ids)
    if not isinstance(raw,list):raise ValueError('Ranks inválidos')
    ranks={r['account_id']:r for r in raw}
except Exception:ranks={};errors.append('ranks')
end=int(time.time());start=end-30*86400
try:
    raw=get(f'players/hero-stats?account_ids={ids}&hero_ids=50&game_mode=normal&match_mode=ranked&min_unix_timestamp={start}&max_unix_timestamp={end}')
    if not isinstance(raw,list):raise ValueError('Estatísticas inválidas')
    stats={s['account_id']:s for s in raw if s.get('hero_id')==50}
except Exception:stats={};errors.append('stats')
players=[]
for name,account in PLAYERS:
    p=dict(old.get(account,{}));p.update(id=account,name=name);p['errors']=[]
    try:
        p['builds']=builds(get(f'builds?hero_id=50&author_id={account}&only_latest=true&limit=100'),account);p['buildsAt']=NOW
    except Exception:
        if not p.get('builds'):raise RuntimeError('Primeira coleta sem builds válidas: '+name)
        p['errors'].append('builds')
    rank=ranks.get(account)
    if rank and isinstance(rank.get('badge'),int) and 0<=rank['badge']<=116 and (rank['badge']==0 or 1<=rank['badge']%10<=6):
        p['rank']={'badge':rank['badge'],'tier':rank['badge']//10,'subrank':rank['badge']%10};p['rankAt']=NOW
    else:p['errors'].append('rank')
    stat=stats.get(account)
    if stat and isinstance(stat.get('matches_played'),int) and isinstance(stat.get('wins'),int) and 0<=stat['wins']<=stat['matches_played']:
        p['stats']={'matches':stat['matches_played'],'wins':stat['wins'],'from':start,'to':end};p['statsAt']=NOW
    else:p['errors'].append('stats')
    players.append(p)
rank_names={str(i):n for i,n in enumerate(['Obscurus','Initiate','Seeker','Acolyte','Sentinel','Mystic','Ritualist','Emissary','Oracle','Phantom','Ascendant','Eternus'])}
try:
    raw=get('assets/ranks?language=english')
    if not isinstance(raw,list):raise ValueError('Ranks inválidos')
    for r in raw:
        if isinstance(r.get('tier'),int) and isinstance(r.get('name'),str):rank_names[str(r['tier'])]=r['name']
except Exception:errors.append('rank_names');rank_names=previous.get('rankNames',rank_names)
# Retain only items reachable from these builds, including all component/upgrade links.
needed={str(i) for p in players for b in p['builds'] for g in b['groups'] for i in g['items']}
while True:
    expanded=needed|{str(i) for key in needed if key in items for i in items[key]['components']+items[key]['upgrades']}
    if expanded==needed:break
    needed=expanded
payload={'schema':1,'attemptAt':NOW,'assetsAt':assets_at,'errors':errors,'rankNames':rank_names,'players':players,'items':{k:v for k,v in items.items() if k in needed}}
encoded=json.dumps(payload,ensure_ascii=False,separators=(',',':'))
if len(encoded)>3000000:raise ValueError('Snapshot acima do limite')
temp=TARGET.with_suffix('.tmp');temp.write_text(encoded);temp.replace(TARGET)
index=ROOT/'index.html';html=index.read_text()
if 'players-pocket.js' not in html:
    html=html.replace('</head>','<link rel="stylesheet" href="players-pocket.css"><script defer src="players-pocket.js"></script></head>')
    index.write_text(html)
print(json.dumps({'players':len(players),'builds':sum(len(p['builds']) for p in players),'items':len(payload['items']),'preserved_sources':errors,'attemptAt':NOW}))
