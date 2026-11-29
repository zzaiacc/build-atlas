import json, sys, time, urllib.request
from pathlib import Path
from datetime import datetime, timezone

DAYS=30
MIN_MATCHES=10
MAX_BUILDS=12
SINCE=int(time.time())-DAYS*86400
NOW=datetime.now(timezone.utc).isoformat()
DIR=Path('data/heroes')

def get(path):
    error=None
    for attempt in range(3):
        try:
            req=urllib.request.Request('https://api.deadlock-api.com/v1/'+path,headers={'Accept':'application/json','User-Agent':'BuildAtlasBest/1.0'})
            with urllib.request.urlopen(req,timeout=60) as r:
                raw=r.read(3000001)
            if len(raw)>3000000:raise ValueError('Resposta excede limite')
            return json.loads(raw)
        except Exception as exc:
            error=exc;time.sleep(3*(attempt+1))
    raise RuntimeError('Consulta falhou: '+path+' ('+str(error)+')')

def wilson(wins,n,z=1.96):
    if n<=0:return 0.0
    p=wins/n
    return max(0.0,(p+z*z/(2*n)-z*((p*(1-p)+z*z/(4*n))/n)**0.5)/(1+z*z/n))

def build_stats(hid,bid):
    rows=get('analytics/hero-build-stats?hero_ids='+str(hid)+'&hero_build_id='+str(bid)+'&min_unix_timestamp='+str(SINCE))
    if not isinstance(rows,list):raise ValueError('Resposta inválida')
    m=w=pl=0
    for r in rows:
        if not isinstance(r,dict) or r.get('hero_build_id')!=bid:continue
        a,b=r.get('matches'),r.get('wins')
        if isinstance(a,int) and isinstance(b,int) and 0<=b<=a:
            m+=a;w+=b
            if isinstance(r.get('players'),int):pl=max(pl,r['players'])
    return m,w,pl

def best_for(hid,player):
    found=[];errors=0
    for b in (player.get('builds') or [])[:MAX_BUILDS]:
        try:
            m,w,pl=build_stats(hid,b['id'])
        except Exception as exc:
            errors+=1;print('falha',hid,b.get('id'),exc);continue
        found.append((b,m,w,pl))
        time.sleep(0.3)
    if not found:
        return ('keep',None) if errors else ('clear',None)
    solid=[f for f in found if f[1]>=MIN_MATCHES]
    if solid:
        pick=max(solid,key=lambda f:wilson(f[2],f[1]));low=False
    else:
        seen=[f for f in found if f[1]>0]
        if not seen:return 'clear',None
        pick=max(seen,key=lambda f:f[1]);low=True
    b,m,w,pl=pick
    return 'set',{'id':b['id'],'name':b.get('name'),'updated':b.get('updated'),'matches':m,'wins':w,'players':pl,'lowSample':low}

def run(hid):
    path=DIR/(str(hid)+'.json')
    if not path.exists():
        print('sem arquivo',hid);return False
    data=json.loads(path.read_text(encoding='utf-8'))
    for p in data.get('players',[]):
        if not isinstance(p.get('position'),int) or p.get('lowConfidence'):
            p.pop('bestBuild',None);continue
        action,val=best_for(hid,p)
        if action=='set':p['bestBuild']=val
        elif action=='clear':p.pop('bestBuild',None)
        print(hid,p.get('position'),p.get('name'),action,val and (val['id'],val['wins'],val['matches']))
    data['bestBuildMeta']={'days':DAYS,'minMatches':MIN_MATCHES,'maxBuilds':MAX_BUILDS,'at':NOW}
    tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    tmp.replace(path)
    return True

ids=[int(x) for x in sys.argv[1:] if x.isdigit()]
ok=0
for hid in ids:
    try:
        ok+=1 if run(hid) else 0
    except Exception as exc:
        print('FALHA',hid,exc)
if ids and not ok:sys.exit(1)
