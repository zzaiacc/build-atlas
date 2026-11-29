import json, time, urllib.request, urllib.error
from pathlib import Path

BASE='https://api.deadlock-api.com'
HERO=77
OUT=Path('data/probe/build-stats.json')
SINCE=int(time.time())-30*86400

def fetch(path,limit=8000):
    try:
        req=urllib.request.Request(BASE+path,headers={'Accept':'application/json','User-Agent':'BuildAtlasProbe/1.0'})
        with urllib.request.urlopen(req,timeout=60) as r:
            raw=r.read(6000001).decode('utf-8','replace')
            return {'status':r.status,'length':len(raw),'body':raw[:limit]}
    except urllib.error.HTTPError as e:
        return {'status':e.code,'body':e.read(2000).decode('utf-8','replace')}
    except Exception as e:
        return {'error':str(e)[:300]}

result={'generatedAt':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'hero':HERO}
spec=None
spec_raw=fetch('/openapi.json',limit=6000000)
try:
    spec=json.loads(spec_raw.get('body') or '')
except Exception as e:
    result['openapiError']=str(e)[:200]+' '+str(spec_raw.get('status'))

build_ids=[]
try:
    players=json.loads(Path('data/heroes/'+str(HERO)+'.json').read_text(encoding='utf-8')).get('players',[])
    for p in players[:3]:
        for b in p.get('builds',[])[:2]:
            build_ids.append({'player':p.get('name'),'buildId':b['id'],'name':b.get('name')})
except Exception as e:
    result['playersError']=str(e)[:200]
result['sampleBuilds']=build_ids

cands=[]
if spec:
    for path,ops in (spec.get('paths') or {}).items():
        op=(ops or {}).get('get')
        if not isinstance(op,dict):continue
        params=[p.get('name') for p in op.get('parameters',[]) if isinstance(p,dict)]
        if 'build' in path.lower() or any('build' in str(n).lower() for n in params):
            cands.append({'path':path,'summary':op.get('summary'),'params':params})
result['candidates']=cands

bid=build_ids[0]['buildId'] if build_ids else None
calls=[]
for c in cands:
    if len(calls)>=10:break
    if c['path'].startswith('/v1/builds') and 'author_id' not in c['path']:continue
    path=c['path'].replace('{hero_id}',str(HERO))
    if '{' in path:continue
    q=[]
    names=set(c['params'])
    if 'hero_id' in names:q.append('hero_id='+str(HERO))
    if 'hero_ids' in names:q.append('hero_ids='+str(HERO))
    if 'hero_build_id' in names and bid:q.append('hero_build_id='+str(bid))
    if 'min_unix_timestamp' in names:q.append('min_unix_timestamp='+str(SINCE))
    url=path+('?'+'&'.join(q) if q else '')
    res=fetch(url)
    res['url']=url
    calls.append(res)
    time.sleep(1)
extra=['/v1/analytics/hero-build-stats/'+str(HERO)]
if bid:
    extra+=['/v1/analytics/hero-stats?hero_build_id='+str(bid),'/v1/analytics/item-stats?hero_ids='+str(HERO)+'&hero_build_id='+str(bid)]
for url in extra:
    res=fetch(url);res['url']=url;calls.append(res);time.sleep(1)
result['calls']=calls
OUT.parent.mkdir(parents=True,exist_ok=True)
OUT.write_text(json.dumps(result,ensure_ascii=False,indent=1),encoding='utf-8')
print('candidatos:',len(cands),'chamadas:',len(calls))
