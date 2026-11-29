import json, sys, time, re, html, urllib.request
from pathlib import Path
from datetime import datetime, timezone

HERO_ID=int(sys.argv[1]) if len(sys.argv)>1 else 6
HERO_NAME=sys.argv[2] if len(sys.argv)>2 else 'Abrams'
DAYS=30
LOW_SAMPLE=100
MIN_MATCHES=20
PER_TIER=12
BANDS=[('all','Todos os ranks',None,None),('low','Baixo: Obscurus a Sentinel',0,49),('mid','Médio: Mystic a Emissary',50,79),('high','Alto: Oracle a Eternus',80,116)]
TIERS={800:1,1600:2,3200:3,6400:4}
OUT=Path('data/rank-items')/(str(HERO_ID)+'.json')
DESC_OUT=Path('data/rank-items')/(str(HERO_ID)+'-descricoes.json')
NOW=datetime.now(timezone.utc).isoformat()
SINCE=int(time.time())-DAYS*86400
DESCS={}

def get(path):
    error=None
    for attempt in range(3):
        try:
            req=urllib.request.Request('https://api.deadlock-api.com/v1/'+path,headers={'Accept':'application/json','User-Agent':'BuildAtlasPilot/1.0'})
            with urllib.request.urlopen(req,timeout=60) as r:
                raw=r.read(12000001)
            if len(raw)>12000000:raise ValueError('Resposta excede limite')
            return json.loads(raw)
        except Exception as exc:
            error=exc;time.sleep(3*(attempt+1))
    raise RuntimeError('Consulta falhou: '+path+' ('+str(error)+')') from error

def clean(h):
    if not isinstance(h,str):return ''
    h=re.sub(r'<br\s*/?>','\n',h)
    h=re.sub(r'<[^>]+>','',h)
    h=re.sub(r'\{[^}]*\}','',html.unescape(h))
    lines=[re.sub(r'[ \t]+',' ',l).strip() for l in h.split('\n')]
    return '\n'.join(l for l in lines if l)

def desc_parts(d):
    out=[]
    if isinstance(d,str):
        t=clean(d)
        if t:out.append(['',t])
    elif isinstance(d,dict):
        for k,label in (('desc',''),('passive','Passivo'),('active','Ativo')):
            t=clean(d.get(k))
            if t:out.append([label,t])
    return out

def catalog():
    raw=get('assets/items?language=english')
    if not isinstance(raw,list):raise ValueError('Catálogo inválido')
    cat={}
    for r in raw:
        if not isinstance(r,dict) or r.get('type')!='upgrade' or not isinstance(r.get('id'),int):continue
        tier=TIERS.get(r.get('cost'))
        name=r.get('name')
        if not tier or r.get('disabled') or not isinstance(name,str) or not name.strip():continue
        image=r.get('shop_image_webp') or r.get('shop_image') or r.get('image_webp')
        cat[r['id']]={'id':r['id'],'name':name.strip(),'cost':r['cost'],'tier':tier,'category':r.get('item_slot_type'),'image':image}
        DESCS[r['id']]=desc_parts(r.get('description'))
    if len(cat)<100:raise ValueError('Catálogo incompleto')
    return cat

def rows_of(raw):
    if isinstance(raw,dict):raw=raw.get('data') or raw.get('results') or []
    return raw if isinstance(raw,list) else []

def band(cat,lo,hi):
    p='min_unix_timestamp='+str(SINCE)
    if lo is not None:p+='&min_average_badge='+str(lo)+'&max_average_badge='+str(hi)
    heroes=[x for x in rows_of(get('analytics/hero-stats?'+p)) if isinstance(x,dict) and x.get('hero_id')==HERO_ID]
    if not heroes:raise ValueError('hero-stats sem linha do herói')
    hm,hw=heroes[0].get('matches'),heroes[0].get('wins')
    if not isinstance(hm,int) or hm<=0 or not isinstance(hw,int):raise ValueError('hero-stats sem matches/wins: '+','.join(sorted(heroes[0])))
    time.sleep(1)
    rows=rows_of(get('analytics/item-stats?hero_ids='+str(HERO_ID)+'&min_matches='+str(MIN_MATCHES)+'&'+p))
    items=[]
    for r in rows:
        if not isinstance(r,dict):continue
        c=cat.get(r.get('item_id'))
        m,w=r.get('matches'),r.get('wins')
        if not c or not isinstance(m,int) or not isinstance(w,int) or m<=0 or w>m:continue
        items.append(dict(c,matches=m,wins=w,pick=round(m/hm,4),win=round(w/m,4),low=m<LOW_SAMPLE))
    if not items:raise ValueError('item-stats sem itens utilizáveis ('+str(len(rows))+' linhas)')
    out=[]
    for t in (1,2,3,4):
        out+=sorted([i for i in items if i['tier']==t],key=lambda i:-i['pick'])[:PER_TIER]
    return {'heroMatches':hm,'heroWins':hw,'items':out}

cat=catalog()
bands={}
for key,label,lo,hi in BANDS:
    try:
        bands[key]=dict(label=label,badge=[lo,hi],**band(cat,lo,hi))
        print(key,'itens:',len(bands[key]['items']),'partidas do heroi:',bands[key]['heroMatches'])
    except Exception as exc:
        print('FALHA',key,exc)
        bands[key]={'label':label,'badge':[lo,hi],'error':str(exc)[:300]}
    time.sleep(1)
if not any('items' in b for b in bands.values()):sys.exit('Nenhuma faixa coletada')
OUT.parent.mkdir(parents=True,exist_ok=True)
OUT.write_text(json.dumps({'schema':1,'heroId':HERO_ID,'heroName':HERO_NAME,'generatedAt':NOW,'since':SINCE,'days':DAYS,'lowSample':LOW_SAMPLE,'minMatches':MIN_MATCHES,'bandOrder':[b[0] for b in BANDS],'bands':bands},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
used={i['id'] for b in bands.values() for i in b.get('items',[])}
DESC_OUT.write_text(json.dumps({'schema':1,'heroId':HERO_ID,'generatedAt':NOW,'items':{str(i):DESCS.get(i,[]) for i in sorted(used)}},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
