# English guides: same logic as guias_heroes.py, using English templates from scripts/guias/en/.
import json,re
from pathlib import Path
from perfis_herois import PESOS, KEYS

DIR=Path(__file__).parent/'guias'/'en'
SHORT={'SP':'more spirit damage on abilities','CD':'abilities coming back sooner','CH':'extra charges','SL':'healing when you deal spirit damage','BA':'extra barrier','RG':'longer ability range','FR':'more shots per second','DU':'longer effects','MV':'more movement speed','CC':'more crowd control','BV':'faster bullets','SR':'spirit resistance','AM':'bigger magazine','RL':'faster reload','HP':'more health','WD':'more weapon damage','BR':'bullet resistance','AMP':'more spirit damage on the target'}
BAIXOS=('BL','CR','ME','BV')

def fase(cost):
    if not isinstance(cost,int):return 'Mid game'
    return 'Early game' if cost<=800 else 'Late game' if cost>=6400 else 'Mid game'

def trim(text,limit=380):
    text=re.sub(r'\s+',' ',text).strip()
    if len(text)<=limit:return text
    cut=text[:limit];k=cut.rfind('. ')
    return cut[:k+1] if k>120 else cut.rstrip(' ,;')+'…'

def limpar(t):
    t=re.sub(r'\s+([.,;:!?])',r'\1',str(t))
    return re.sub(r'\s+',' ',t).strip()

def fams(it):
    out={}
    for s in it.get('sections',[]):
        for v in s.get('stats',[]):
            lab=str(v.get('label','')).lower();val=str(v.get('value','')).strip()
            if 'resist' in lab and val.startswith('-'):
                if 'spirit' in lab:out['AMP']=out.get('AMP',0)+1
                continue
            if re.search(r'\bamp\b|amplif',lab):
                out['AMP']=out.get('AMP',0)+1;continue
            if 'charge' in lab and re.search(r'time|full|\bup\b',lab):continue
            for k,f in KEYS:
                if k in lab:out[f]=out.get(f,0)+1;break
        for t in s.get('texts',[]):
            low=str(t).lower()
            if any(w in low for w in ('slow','silence','stun','disarm')):out['CC']=out.get('CC',0)+1
            if re.search(r'spirit amplif|amplif\w* spirit|spirit amp\b',low):out['AMP']=out.get('AMP',0)+1
    return out

def o_que_faz(iid,items):
    src=(items or {}).get(str(iid))
    if not src:return None
    stats=[];texts=[]
    for s in src.get('sections',[]):
        for v in s.get('stats',[]):
            piece=limpar(str(v.get('label','')).strip()+' '+str(v.get('value','')).strip())
            if piece and piece not in stats:stats.append(piece)
        for t in s.get('texts',[]):
            t=limpar(t)
            if t and '{' not in t and '<' not in t and t not in texts:texts.append(t)
    parts=[]
    if texts:parts.append(' '.join(texts[:2]))
    if stats:parts.append('Stats: '+', '.join(stats[:5])+'.')
    return trim(' '.join(parts)) or None

def carregar():
    pad=json.loads((DIR/'_default.json').read_text(encoding='utf-8'))
    out={}
    for f in sorted(DIR.glob('h*.json')):
        d=json.loads(f.read_text(encoding='utf-8'))
        hid=f.stem[1:];name=d['nome'];ciclo=d.get('ciclo','')
        def sub(t,name=name,ciclo=ciclo):return t.replace('{A}',name).replace('{DE}',name+"'s").replace('{C}',ciclo)
        T={k:tuple(v) for k,v in d.get('F',{}).items()}
        base=dict(pad['T'])
        if d.get('sem_cargas'):base['CH']=pad['NOCHARGES']
        for k,v in base.items():
            T.setdefault(k,tuple([sub(x) for x in lista] for lista in v))
        out[hid]={'T':T,'O':{k:tuple(v) for k,v in d.get('O',{}).items()}}
    return out

def aplicar(items):
    heroes={}
    for hid,h in carregar().items():
        pesos=PESOS.get(int(hid),{})
        T=h['T'];saida={}
        for iid,it in items.items():
            if it.get('category') not in ('weapon','vitality','spirit'):continue
            fam=fams(it)
            def peso(f):return pesos.get(f,.95 if f=='AMP' else .3)
            ordem=[f for f in sorted(fam,key=lambda f:-(peso(f)*(1+.15*fam[f]))) if f in T]
            prim=ordem[0] if ordem else 'GEN'
            n=int(iid)%3;m=(int(iid)//3)%2
            why_l,when_l,keep_l,swap_l=T[prim]
            why=why_l[n]
            if len(ordem)>1 and ordem[1]!=prim and ordem[1] in SHORT and peso(ordem[1])>=.55 and prim not in BAIXOS:
                why+=' Also gives: '+SHORT[ordem[1]]+'.'
            entry={'why':why,'when':fase(it.get('cost'))+': '+when_l[m],'keep':keep_l[m],'swap':swap_l[m]}
            ov=h['O'].get(it.get('name'))
            if ov:entry.update(why=ov[0],when=ov[1],keep=ov[2],swap=ov[3])
            w=o_que_faz(iid,items)
            if w:entry['what']=w
            saida[str(iid)]=entry
        heroes[hid]=saida
    return heroes
