import json, sys, time, math, urllib.request
from pathlib import Path
from datetime import datetime, timezone

HERO_ID=int(sys.argv[1]) if len(sys.argv)>1 else 6
HERO_NAME=sys.argv[2] if len(sys.argv)>2 else 'Abrams'
DAYS=30
MIN_MATCHES=300
LOW_SAMPLE=1000
PER_TIER=6
BANDS=[('all','Todos os ranks',None,None),('low','Baixo: Obscurus a Sentinel',0,49),('mid','Médio: Mystic a Emissary',50,79),('high','Alto: Oracle a Eternus',80,116)]
TIERS={800:1,1600:2,3200:3,6400:4}
OUT=Path('data/counters')/(str(HERO_ID)+'.json')
NOW=datetime.now(timezone.utc).isoformat()
SINCE=int(time.time())-DAYS*86400

def get(path):
    error=None
    for attempt in range(3):
        try:
            req=urllib.request.Request('https://api.deadlock-api.com/v1/'+path,headers={'Accept':'application/json','User-Agent':'BuildAtlasCounters/1.0'})
            with urllib.request.urlopen(req,timeout=90) as r:
                raw=r.read(12000001)
            if len(raw)>12000000:raise ValueError('Resposta excede limite')
            return json.loads(raw)
        except Exception as exc:
            error=exc;time.sleep(3*(attempt+1))
    raise RuntimeError('Consulta falhou: '+path+' ('+str(error)+')') from error

def rows_of(raw):
    if isinstance(raw,dict):raw=raw.get('data') or raw.get('results') or []
    return raw if isinstance(raw,list) else []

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
    if len(cat)<100:raise ValueError('Catálogo incompleto')
    return cat

def stats_map(rows):
    out={}
    for r in rows:
        if not isinstance(r,dict):continue
        i,m,w=r.get('item_id'),r.get('matches'),r.get('wins')
        if isinstance(i,int) and isinstance(m,int) and isinstance(w,int) and m>0 and w<=m:
            prev=out.get(i,(0,0))
            out[i]=(prev[0]+m,prev[1]+w)
    return out

def build_items(cat,base,vs):
    rows=[]
    for i,(m,w) in vs.items():
        c=cat.get(i)
        b=base.get(i)
        if not c or not b or m<MIN_MATCHES or b[0]<MIN_MATCHES:continue
        p0=b[1]/b[0]
        if not 0<p0<1:continue
        rows.append((c,m,w,b[0],p0))
    if not rows:return [],0,0.0
    shift=sum(m*(w/m-p0) for c,m,w,bm,p0 in rows)/sum(r[1] for r in rows)
    items=[]
    for c,m,w,bm,p0 in rows:
        p=w/m
        adj=p-p0-shift
        z=adj/math.sqrt(p0*(1-p0)/m)
        items.append(dict(c,matches=m,wins=w,win=round(p,4),baseMatches=bm,baseWin=round(p0,4),rawLift=round(p-p0,4),lift=round(adj,4),z=round(z,2),low=m<LOW_SAMPLE))
    out=[]
    for t in (1,2,3,4):
        tier=[x for x in items if x['tier']==t and x['lift']>0]
        out+=sorted(tier,key=lambda x:-x['z'])[:PER_TIER]
    return out,len(items),shift

def band(cat,lo,hi):
    p='min_unix_timestamp='+str(SINCE)
    if lo is not None:p+='&min_average_badge='+str(lo)+'&max_average_badge='+str(hi)
    base=stats_map(rows_of(get('analytics/item-stats?min_matches='+str(MIN_MATCHES)+'&'+p)))
    if not base:raise ValueError('item-stats base sem itens')
    time.sleep(1)
    vs=stats_map(rows_of(get('analytics/item-stats?enemy_hero_ids='+str(HERO_ID)+'&min_matches='+str(MIN_MATCHES)+'&'+p)))
    if not vs:raise ValueError('item-stats com enemy_hero_ids sem itens')
    items,n,shift=build_items(cat,base,vs)
    if not items:raise ValueError('nenhum item acima da media contra o heroi ('+str(n)+' comparaveis, deslocamento '+str(round(shift,4))+')')
    return {'comparable':n,'shift':round(shift,4),'items':items}

def main():
    cat=catalog()
    bands={}
    for key,label,lo,hi in BANDS:
        try:
            bands[key]=dict(label=label,badge=[lo,hi],**band(cat,lo,hi))
            print(key,'itens:',len(bands[key]['items']),'comparaveis:',bands[key]['comparable'],'deslocamento:',bands[key]['shift'])
        except Exception as exc:
            print('FALHA',key,exc)
            bands[key]={'label':label,'badge':[lo,hi],'error':str(exc)[:300]}
        time.sleep(1)
    if not any('items' in b for b in bands.values()):sys.exit('Nenhuma faixa coletada')
    OUT.parent.mkdir(parents=True,exist_ok=True)
    OUT.write_text(json.dumps({'schema':1,'heroId':HERO_ID,'heroName':HERO_NAME,'generatedAt':NOW,'since':SINCE,'days':DAYS,'minMatches':MIN_MATCHES,'lowSample':LOW_SAMPLE,'bandOrder':[b[0] for b in BANDS],'bands':bands},ensure_ascii=False,separators=(',',':')),encoding='utf-8')

if __name__=='__main__':main()
