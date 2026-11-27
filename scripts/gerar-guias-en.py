# Builds data/item-guides.en.json (English guides) from the English item catalog.
import json, re, sys, time, urllib.request
from pathlib import Path
from datetime import datetime, timezone
sys.path.insert(0,str(Path(__file__).parent))
from perfis_herois import familias
import guias_en
from guias_manuais_en import aplicar_manuais

ROOT=Path('.')
OUT=ROOT/'data'/'item-guides.en.json'
NOW=datetime.now(timezone.utc).isoformat()

def get(path):
    error=None
    for attempt in range(3):
        try:
            req=urllib.request.Request('https://api.deadlock-api.com/v1/'+path,headers={'Accept':'application/json','User-Agent':'BuildAtlasDaily/1.0'})
            with urllib.request.urlopen(req,timeout=40) as response:
                raw=response.read(12000001)
            if len(raw)>12000000:raise ValueError('Response too large')
            return json.loads(raw)
        except Exception as exc:
            error=exc
            time.sleep(2)
    raise RuntimeError('Request failed: '+path) from error

def plain(text):
    from html import unescape
    return re.sub(r'\s+',' ',unescape(re.sub('<[^>]+>',' ',str(text or '')))).strip()

def normalize(raw):
    if not isinstance(raw,list):raise ValueError('Invalid catalog')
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
    if len(items)<100:raise ValueError('Incomplete catalog')
    for item in items.values():
        for component in item['components']:
            items[str(component)]['upgrades'].append(item['id'])
    return items

CAT={'weapon':'Weapon','vitality':'Vitality','spirit':'Spirit'}
FOCO={'weapon':'your weapon damage decides the fight and you can keep the target in your sights','vitality':'you stay on the front line and need to survive longer','spirit':'your abilities and spirit power are your main damage or utility'}

def clean_name(n):
    n=str(n or '').strip()
    return bool(n) and '_' not in n and re.fullmatch(r"[\w' .:&+!\-]+",n) is not None
def usable(o):
    return clean_name(o.get('name')) and bool(o.get('image')) and isinstance(o.get('cost'),int) and o['cost']>0
def join_names(n):
    return n[0] if len(n)==1 else ', '.join(n[:-1])+' and '+n[-1]
def pick_alternatives(it,pool,cost):
    mine=set(familias(it))
    cand=[o for o in pool if o['id']!=it['id'] and usable(o)]
    return sorted(cand,key=lambda o:(0 if mine&set(familias(o)) else 1,abs(o['cost']-cost)))[:3]
def names_of(ids,items,limit):
    found=[items[str(i)]['name'] for i in ids if str(i) in items and clean_name(items[str(i)]['name'])]
    return ', '.join(found[:limit])

def guide_for(it,items,by_cat):
    cat=CAT[it['category']]
    kind='active' if it.get('active') else 'passive'
    stats=[f"{v['value']} {v['label']}" for s in it['sections'] for v in s['stats']][:3]
    why=f'{cat} item ({kind}).'
    why+=(' Gives '+', '.join(stats)+'.') if stats else ' The main effect is on the Card tab.'
    comps=names_of(it['components'],items,4)
    if comps:why+=' It upgrades from '+comps+'.'
    ups=names_of(it['upgrades'],items,3)
    cost=it.get('cost')
    if cost is None:
        when='Price not listed in the catalog; judge it by its effect.'
    else:
        phase='early game' if cost<=1000 else 'mid game' if cost<=3500 else 'late game'
        when=f'By price ({cost:,} souls), it usually fits the {phase}.'
    if ups:when+=' It is also a base for '+ups+'.'
    keep='Keep it if '+FOCO[it['category']]+'.'
    if it.get('active'):keep+=' Worth more if you use the activation often.'
    swap='Consider swapping if '+(f'you can already buy an upgrade ({ups}) or ' if ups else '')+'another item covers what you are missing in fights.'
    others=[]
    if cost is not None:
        others=pick_alternatives(it,by_cat[it['category']],cost)
    opts=('Alternatives in the same price range: '+join_names([o['name'] for o in others])+'.') if others else ''
    return [{'title':'WHY BUY IT','text':why,'kind':'why'},{'title':'WHEN TO BUY','text':when,'kind':'when'},{'title':'KEEP IT IF...','text':keep,'kind':'keep'},{'title':'CONSIDER SWAPPING IF...','text':swap,'kind':'swap'}]+([{'title':'OTHER OPTIONS','text':opts,'kind':'options'}] if opts else [])

def main():
    items=normalize(get('assets/items?language=english'))
    by_cat={c:[i for i in items.values() if i.get('category')==c] for c in CAT}
    out={str(it['id']):{'blocks':guide_for(it,items,by_cat)} for it in items.values() if it.get('category') in CAT}
    if len(out)<50:raise ValueError('Too few items')
    heroes=aplicar_manuais(guias_en.aplicar(items))
    OUT.parent.mkdir(parents=True,exist_ok=True)
    OUT.write_text(json.dumps({'schema':1,'lang':'en','generatedAt':NOW,'method':'automatic-catalog','items':out,'heroes':heroes},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print('English guides:',len(out),'items; heroes:',{h:len(v) for h,v in heroes.items()})

main()
