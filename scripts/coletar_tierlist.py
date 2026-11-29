import json, sys, time, urllib.request
from pathlib import Path
from datetime import datetime, timezone

DAYS=7
RANKS=['Initiate','Seeker','Acolyte','Sentinel','Mystic','Ritualist','Emissary','Oracle','Phantom','Ascendant','Eternus']
BANDS=[('all','Todos os ranks',None,None)]
for t in range(11,0,-1):
    n=RANKS[t-1]
    if 1<t<11:BANDS.append(('t'+str(t)+'p',n+' +',t*10,116))
    BANDS.append(('t'+str(t),n,t*10,t*10+9))
OUT=Path('data/tierlist.json')
SINCE=int(time.time())-DAYS*86400
NOW=datetime.now(timezone.utc).isoformat()

def get(path):
    error=None
    for attempt in range(3):
        try:
            req=urllib.request.Request('https://api.deadlock-api.com/v1/'+path,headers={'Accept':'application/json','User-Agent':'BuildAtlasTierList/1.0'})
            with urllib.request.urlopen(req,timeout=60) as r:
                raw=r.read(12000001)
            if len(raw)>12000000:raise ValueError('Resposta excede limite')
            return json.loads(raw)
        except Exception as exc:
            error=exc;time.sleep(3*(attempt+1))
    raise RuntimeError('Consulta falhou: '+path+' ('+str(error)+')') from error

def rows_of(raw):
    if isinstance(raw,dict):raw=raw.get('data') or raw.get('results') or []
    return raw if isinstance(raw,list) else []

def band(lo,hi):
    p='min_unix_timestamp='+str(SINCE)
    if lo is not None:p+='&min_average_badge='+str(lo)+'&max_average_badge='+str(hi)
    heroes=[]
    for r in rows_of(get('analytics/hero-stats?'+p)):
        if not isinstance(r,dict):continue
        hid,m,w=r.get('hero_id'),r.get('matches'),r.get('wins')
        if not isinstance(hid,int) or not isinstance(m,int) or not isinstance(w,int) or m<=0 or w>m:continue
        heroes.append({'id':hid,'matches':m,'wins':w})
    if len(heroes)<5:raise ValueError('hero-stats com poucos heróis ('+str(len(heroes))+')')
    return sorted(heroes,key=lambda h:h['id'])

bands={}
for key,label,lo,hi in BANDS:
    try:
        hs=band(lo,hi)
        bands[key]={'label':label,'badge':[lo,hi],'heroes':hs}
        print(key,'herois:',len(hs),'partidas:',sum(h['matches'] for h in hs))
    except Exception as exc:
        print('FALHA',key,exc)
        bands[key]={'label':label,'badge':[lo,hi],'error':str(exc)[:300]}
    time.sleep(1)
ok=[b[0] for b in BANDS if 'heroes' in bands[b[0]]]
if 'all' not in ok:sys.exit('Faixa "all" nao coletada')
OUT.parent.mkdir(parents=True,exist_ok=True)
OUT.write_text(json.dumps({'schema':1,'generatedAt':NOW,'since':SINCE,'days':DAYS,'bandOrder':ok,'bands':{k:bands[k] for k in ok}},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
