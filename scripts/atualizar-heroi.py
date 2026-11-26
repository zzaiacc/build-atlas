import json, re, sys, time, urllib.request
from pathlib import Path
from datetime import datetime, timezone
from perfis_herois import hero_guides, familias
from guias_heroes import aplicar_novos
from guias_manuais import aplicar_manuais

ROOT=Path('.')
OUT=ROOT/'data'/'heroes'
LISTA=ROOT/'scripts'/'herois-ativos.json'
GUIDES=ROOT/'data'/'item-guides.json'
OVERRIDE={50:ROOT/'pocket-daily.json'}
TOP=5
POOL=25
WINDOW_DAYS=60
HERO_WINDOW={88:365}
STATS_DAYS=60
W_RANK,W_USE,W_WIN=0.45,0.30,0.25
REGIONS=['Europe','Asia','NAmerica','SAmerica','Oceania']
PER_REGION=40
MAX_CANDIDATES=120
NOW=datetime.now(timezone.utc).isoformat()
CUTOFF=int(time.time())-WINDOW_DAYS*86400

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

def builds(raw,account,hero_id,days=None):
    if not isinstance(raw,list):raise ValueError('Resposta de builds inválida')
    result=[]
    for entry in raw:
        b=entry.get('hero_build',{})
        if b.get('hero_id')!=hero_id or b.get('author_account_id')!=account or b.get('development_build'):continue
        updated=b.get('last_updated_timestamp')
        if not isinstance(updated,(int,float)) or updated<int(time.time())-(days or HERO_WINDOW.get(hero_id,WINDOW_DAYS))*86400:continue
        groups=[{'name':str(g.get('name','Não informado')),'optional':bool(g.get('optional')),'items':[m['ability_id'] for m in g.get('mods',[]) if isinstance(m.get('ability_id'),int)]} for g in b.get('details',{}).get('mod_categories',[])]
        if not any(g['items'] for g in groups):continue
        if not isinstance(b.get('hero_build_id'),int):continue
        result.append({'id':b['hero_build_id'],'name':b.get('name','Não informado'),'version':b.get('version'),'updated':int(updated),'groups':groups})
    if not result:raise ValueError('Nenhuma build recente')
    return sorted(result,key=lambda b:b.get('updated') or 0,reverse=True)

def entries_of(raw):
    if isinstance(raw,dict):raw=raw.get('entries') or raw.get('leaderboard') or []
    return raw if isinstance(raw,list) else []

def badge_of(e):
    b=e.get('badge_level')
    if isinstance(b,int):return b
    r,s=e.get('ranked_rank'),e.get('ranked_subrank')
    return r*10+s if isinstance(r,int) and isinstance(s,int) else 0

def valid_badge(b):
    return isinstance(b,int) and 0<=b<=116 and (b==0 or 1<=b%10<=6)

def clamp(x):
    return max(0.0,min(1.0,x))

def wilson(wins,n,z=1.96):
    if n<=0:return 0.0
    p=wins/n
    return max(0.0,(p+z*z/(2*n)-z*((p*(1-p)+z*z/(4*n))/n)**0.5)/(1+z*z/n))

CAT={'weapon':'Arma','vitality':'Vitalidade','spirit':'Espírito'}
FOCO={'weapon':'seu dano de arma é o que decide a luta e você consegue manter o alvo na mira','vitality':'você fica na linha de frente e precisa aguentar mais tempo vivo','spirit':'suas habilidades e o poder de espírito são seu principal dano ou utilidade'}

def clean_name(n):
    n=str(n or '').strip()
    return bool(n) and '_' not in n and re.fullmatch(r"[\w' .:&+!\-]+",n) is not None
def usable(o):
    return clean_name(o.get('name')) and bool(o.get('image')) and isinstance(o.get('cost'),int) and o['cost']>0
def join_names(n):
    return n[0] if len(n)==1 else ', '.join(n[:-1])+' e '+n[-1]
def pick_alternatives(it,pool,cost):
    mine=set(familias(it))
    cand=[o for o in pool if o['id']!=it['id'] and usable(o)]
    return sorted(cand,key=lambda o:(0 if mine&set(familias(o)) else 1,abs(o['cost']-cost)))[:3]
def names_of(ids,items,limit):
    found=[items[str(i)]['name'] for i in ids if str(i) in items and clean_name(items[str(i)]['name'])]
    return ', '.join(found[:limit])

def guide_for(it,items,by_cat):
    cat=CAT[it['category']]
    kind='ativo' if it.get('active') else 'passivo'
    stats=[f"{v['value']} {v['label']}" for s in it['sections'] for v in s['stats']][:3]
    why=f'Item de {cat} ({kind}).'
    why+=(' Entrega '+', '.join(stats)+'.') if stats else ' O efeito principal está na aba Ficha.'
    comps=names_of(it['components'],items,4)
    if comps:why+=' É uma evolução de '+comps+'.'
    ups=names_of(it['upgrades'],items,3)
    cost=it.get('cost')
    if cost is None:
        when='Preço não informado no catálogo; avalie pelo efeito.'
    else:
        phase='início da partida' if cost<=1000 else 'meio da partida' if cost<=3500 else 'fim da partida'
        price=f'{cost:,}'.replace(',','.')
        when=f'Pelo preço ({price} almas), costuma entrar no {phase}.'
    if ups:when+=' Também é base para '+ups+'.'
    keep='Segure se '+FOCO[it['category']]+'.'
    if it.get('active'):keep+=' Vale mais se você usar a ativação com frequência.'
    swap='Pense em trocar se '+(f'você já pode comprar uma evolução ({ups}) ou ' if ups else '')+'outro item cobrir melhor o que falta na luta.'
    others=[]
    if cost is not None:
        others=pick_alternatives(it,by_cat[it['category']],cost)
    opts=('Alternativas na mesma faixa: '+join_names([o['name'] for o in others])+'.') if others else ''
    return [{'title':'POR QUE PEGAR','text':why,'kind':'why'},{'title':'QUANDO PEGAR','text':when,'kind':'when'},{'title':'SEGURA SE...','text':keep,'kind':'keep'},{'title':'PENSA EM TROCAR SE...','text':swap,'kind':'swap'}]+([{'title':'OUTRAS OPÇÕES','text':opts,'kind':'options'}] if opts else [])

def write_guides(items):
    by_cat={c:[i for i in items.values() if i.get('category')==c] for c in CAT}
    out={str(it['id']):{'blocks':guide_for(it,items,by_cat)} for it in items.values() if it.get('category') in CAT}
    if len(out)<50:raise ValueError('Poucos itens para guias')
    GUIDES.parent.mkdir(parents=True,exist_ok=True)
    GUIDES.write_text(json.dumps({'schema':1,'generatedAt':NOW,'method':'automatico-catalogo','items':out,'heroes':aplicar_manuais(aplicar_novos(hero_guides(items),items,PT))},ensure_ascii=False,separators=(',',':')))
    print('guias gerados:',len(out))

def collect(hero,items,assets_at,asset_error,rank_names):
    hid=hero['id'];hname=hero['name'];target=OVERRIDE.get(hid,OUT/f'{hid}.json')
    previous=json.loads(target.read_text()) if target.exists() else {}
    old={p['id']:p for p in previous.get('players',[])}
    errors=['assets'] if asset_error else []
    if items is None:
        items=previous.get('items')
        if not items:raise RuntimeError('Catálogo indisponível e sem snapshot anterior')
        assets_at=previous.get('assetsAt')
    deadline=time.time()+5*60
    candidates=[]
    for region in REGIONS:
        try:
            rows=entries_of(get(f'leaderboard/{region}/{hid}'))
        except Exception:
            errors.append('leaderboard:'+region);continue
        for pos,e in enumerate(rows[:PER_REGION],1):
            if not isinstance(e,dict):continue
            ids=[i for i in (e.get('possible_account_ids') or [e.get('account_id')]) if isinstance(i,int) and i>0]
            if not ids:continue
            rank=e.get('rank') if isinstance(e.get('rank'),int) else pos
            candidates.append({'region':region,'rank':rank,'name':str(e.get('account_name') or '').strip(),'ids':ids[:3],'badge':badge_of(e)})
    if not candidates:raise RuntimeError(f'Ranking de {hname} indisponível; snapshot anterior preservado')
    candidates.sort(key=lambda c:(-c['badge'],c['rank'],REGIONS.index(c['region'])))
    pool=[];seen=set();checked=0
    for c in candidates[:MAX_CANDIDATES]:
        if len(pool)>=POOL or time.time()>deadline:break
        for account in c['ids']:
            if account in seen:continue
            seen.add(account);checked+=1
            try:
                found=builds(get(f'builds?hero_id={hid}&author_id={account}&only_latest=true&limit=100'),account,hid)
            except Exception:
                continue
            pool.append({'id':account,'name':c['name'] or old.get(account,{}).get('name') or 'Conta '+str(account),'region':c['region'],'leaderboardRank':c['rank'],'badge':c['badge'],'builds':found})
            break
        time.sleep(0.3)
    window=HERO_WINDOW.get(hid,WINDOW_DAYS)
    if len(pool)<TOP:
        try:
            raw_c=get(f'builds?hero_id={hid}&sort_by=favorites&only_latest=true&limit=200')
            have={q['id'] for q in pool}
            for days in (365,730,3650):
                if len(pool)>=TOP:break
                for e in (raw_c if isinstance(raw_c,list) else []):
                    if len(pool)>=TOP:break
                    a=(e.get('hero_build') or {}).get('author_account_id')
                    if not isinstance(a,int) or a<=0 or a in have:continue
                    try:found=builds(raw_c,a,hid,days)
                    except Exception:continue
                    have.add(a);window=max(window,days)
                    pool.append({'id':a,'name':old.get(a,{}).get('name') or 'Autor '+str(a),'region':'Comunidade','leaderboardRank':PER_REGION+1,'badge':0,'builds':found,'community':True})
        except Exception as exc:print('Fallback da comunidade falhou:',exc)
    if not pool:raise RuntimeError(f'Nenhum jogador elegível de {hname} com build recente; snapshot anterior preservado')
    ids=','.join(str(s['id']) for s in pool)
    try:
        raw=get('players/rank?account_ids='+ids)
        if not isinstance(raw,list):raise ValueError('Ranks inválidos')
        ranks={r['account_id']:r for r in raw}
    except Exception:ranks={};errors.append('ranks')
    end=int(time.time());start=end-STATS_DAYS*86400
    try:
        raw=get(f'players/hero-stats?account_ids={ids}&hero_ids={hid}&game_mode=normal&match_mode=ranked&min_unix_timestamp={start}&max_unix_timestamp={end}')
        if not isinstance(raw,list):raise ValueError('Estatísticas inválidas')
        stats={s['account_id']:s for s in raw if s.get('hero_id')==hid}
    except Exception:stats={};errors.append('stats')
    for s in pool:
        r=ranks.get(s['id'])
        badge=r['badge'] if r and valid_badge(r.get('badge')) else s['badge']
        badge=badge if valid_badge(badge) else 0
        st=stats.get(s['id'])
        ok=bool(st and isinstance(st.get('matches_played'),int) and isinstance(st.get('wins'),int) and 0<=st['wins']<=st['matches_played'])
        matches=st['matches_played'] if ok else 0
        wins=st['wins'] if ok else 0
        rank_score=clamp(0.7*badge/116+0.3*(1-(s['leaderboardRank']-1)/PER_REGION))
        use_score=clamp(matches/50)
        win_score=clamp((wilson(wins,matches)-0.35)/0.30)
        s['badgeUsed']=badge;s['statsOk']=ok;s['matches']=matches;s['wins']=wins
        s['parts']={'rank':round(rank_score,3),'use':round(use_score,3),'win':round(win_score,3)}
        s['score']=round(W_RANK*rank_score+W_USE*use_score+W_WIN*win_score,4)
    pool.sort(key=lambda s:(bool(s.get('community')),-s['score'],-s['badgeUsed'],s['leaderboardRank']))
    selected=pool[:TOP]
    players=[]
    for position,s in enumerate(selected,1):
        account=s['id']
        p=dict(old.get(account,{}))
        p.update(id=account,name=s['name'],position=position,region=s['region'],leaderboardRank=s['leaderboardRank'],score=s['score'],scoreParts=s['parts'],builds=s['builds'],buildsAt=NOW,errors=[])
        p['lowConfidence']=bool(s.get('community'))
        if p['lowConfidence']:p['position']=None
        r=ranks.get(account)
        if r and valid_badge(r.get('badge')):
            p['rank']={'badge':r['badge'],'tier':r['badge']//10,'subrank':r['badge']%10};p['rankAt']=NOW
        else:p['errors'].append('rank')
        if s['statsOk']:
            p['stats']={'matches':s['matches'],'wins':s['wins'],'from':start,'to':end};p['statsAt']=NOW
        else:
            p.pop('stats',None);p['errors'].append('stats')
        players.append(p)
    needed={str(i) for p in players for b in p['builds'] for g in b['groups'] for i in g['items']}
    while True:
        expanded=needed|{str(i) for key in needed if key in items for i in items[key]['components']+items[key]['upgrades']}
        if expanded==needed:break
        needed=expanded
    selection={'windowDays':window,'statsDays':STATS_DAYS,'cutoff':CUTOFF,'candidatesChecked':checked,'poolSize':len(pool),'weights':{'rank':W_RANK,'use':W_USE,'win':W_WIN},'selectedAt':NOW,'communityFallback':sum(1 for s in selected if s.get('community'))}
    payload={'schema':1,'heroId':hid,'heroName':hname,'attemptAt':NOW,'assetsAt':assets_at,'errors':errors,'rankNames':rank_names,'selection':selection,'players':players,'items':{k:v for k,v in items.items() if k in needed}}
    encoded=json.dumps(payload,ensure_ascii=False,separators=(',',':'))
    if len(encoded)>3000000:raise ValueError('Snapshot acima do limite')
    target.parent.mkdir(parents=True,exist_ok=True)
    temp=target.with_suffix('.tmp');temp.write_text(encoded);temp.replace(target)
    print(json.dumps({'hero':hname,'players':[(p['position'],p['name'],p['region'],p['score'],len(p['builds'])) for p in players],'pool':len(pool),'candidates_checked':checked,'items':len(payload['items']),'preserved_sources':errors}))

heroes=json.loads(LISTA.read_text())
OUT.mkdir(parents=True,exist_ok=True)
try:
    items=normalize(get('assets/items?language=english'));assets_at=NOW;asset_error=False
except Exception:
    items=None;assets_at=None;asset_error=True
PT=None
if items:
    try:PT=normalize(get('assets/items?language=brazilian'))
    except Exception as exc:print('Catalogo em portugues indisponivel',exc)
    try:write_guides(items)
    except Exception as exc:print('FALHA guias',exc)
rank_names={str(i):n for i,n in enumerate(['Obscurus','Initiate','Seeker','Acolyte','Sentinel','Mystic','Ritualist','Emissary','Oracle','Phantom','Ascendant','Eternus'])}
try:
    raw=get('assets/ranks?language=english')
    if not isinstance(raw,list):raise ValueError('Ranks inválidos')
    for r in raw:
        if isinstance(r.get('tier'),int) and isinstance(r.get('name'),str):rank_names[str(r['tier'])]=r['name']
except Exception:pass
ok=0
for hero in heroes:
    try:
        collect(hero,items,assets_at,asset_error,rank_names);ok+=1
    except Exception as exc:
        print('FALHA',hero.get('name'),exc)
if heroes and not ok:sys.exit(1)
