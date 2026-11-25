import json,re,sys,collections
from pathlib import Path
sys.path.insert(0,'scripts')
import perfis_herois as P
R=Path('.')
G=json.loads((R/'data'/'item-guides.json').read_text(encoding='utf-8'))
HEROES=G.get('heroes',{})
GENERIC=G.get('items',{})
OUT=R/'data'/'auditoria';OUT.mkdir(parents=True,exist_ok=True)
JARGAO=['poke','weave','kitar','kite','proc','stack','burst','engage','all-in','fight','lane','farm','buff','dps','combo','sustain','scaling','last hit','trocação','mergulho','bench','brew','spread','pellet','heal','lifesteal','slow','stun','silence','hex','cooldown','spell','dash','ult']
GRAM=[(r'\bpra a\b','pra a'),(r'\bpra o\b','pra o'),(r'\bpro o\b','pro o'),(r'\bde a\b','de a'),(r'\bde o\b','de o'),(r'\bpor o\b','por o'),(r'\bem o\b','em o'),(r'\bem a\b','em a'),(r'\bpega pega\b','pega pega'),(r'\s{2,}','espaco duplo'),(r',\s*,','virgula dupla'),(r'\.\.','ponto duplo'),(r'\bdo a\b','do a'),(r'\bda o\b','da o')]
def load(hid):
    p=R/'pocket-daily.json' if hid==50 else R/'data'/'heroes'/(str(hid)+'.json')
    return json.loads(p.read_text(encoding='utf-8')) if p.exists() else None
unm=collections.Counter();unm_ex={}
summary={'geradoEm':G.get('generatedAt'),'herois':{}}
for hid,mapa in HEROES.items():
    d=load(int(hid))
    if not d:summary['herois'][hid]={'erro':'sem dados de build'};continue
    items=d.get('items',{})
    ids=sorted({str(i) for p in d.get('players',[]) for b in p.get('builds',[]) for g in b.get('groups',[]) for i in g.get('items',[])},key=lambda x:int(x))
    rows=[];whys=collections.Counter();flags=collections.defaultdict(list);jar=collections.Counter();lens=[];sem=[];longos=[];gen_count=0
    for iid in ids:
        it=items.get(iid)
        if not it or it.get('category') not in ('weapon','vitality','spirit'):continue
        labels=[v.get('label') for s in it.get('sections',[]) for v in s.get('stats',[])]
        for l in labels:
            if not any(k in str(l).lower() for k,_ in P.KEYS):
                unm[str(l)]+=1;unm_ex.setdefault(str(l),it.get('name'))
        fam=P.familias(it)
        h=mapa.get(iid)
        if not h:sem.append(it.get('name'));continue
        w,n=h['why'],h['when']
        whys[w]+=1;lens.append(len(w)+len(n))
        if len(w)>230 or len(n)>160:longos.append([it.get('name'),len(w),len(n)])
        if 'Item de efeito' in w or 'O efeito entra' in w:gen_count+=1
        low=(w+' '+n).lower()
        for t in JARGAO:
            if re.search(r'\b'+re.escape(t)+r'\b',low):jar[t]+=1
        for rx,nome in GRAM:
            if re.search(rx,w+' '+n):flags[nome].append(it.get('name'))
        if re.search(r'[_]|undefined|null|NaN',w+n):flags['vazamento'].append(it.get('name'))
        if not w.rstrip().endswith(('.','!')) :flags['sem ponto final (why)'].append(it.get('name'))
        rows.append('|'.join([iid,str(it.get('name')),str(it.get('cost')),str(it.get('category')),','.join(sorted(set(map(str,labels)))),','.join(sorted(fam)),w,n]))
    (OUT/('h'+hid+'.txt')).write_text('\n'.join(rows),encoding='utf-8')
    dup=[[t,c] for t,c in whys.most_common(8) if c>1]
    summary['herois'][hid]={'nome':d.get('heroName'),'itensNasBuilds':len(ids),'comTextoDoHeroi':len(rows),'semTexto':sem,'whyDistintos':len(whys),'whyRepetidos(top)':dup,'genericosGEN':gen_count,'tamanhoMedio':round(sum(lens)/max(1,len(lens))),'longos':longos[:12],'jargaoFrequente':jar.most_common(14),'gramatica':{k:v[:6] for k,v in flags.items()}}
blocos=collections.Counter()
for iid,g in GENERIC.items():
    for b in g.get('blocks',[]):
        if b.get('kind') in ('keep','swap'):blocos[(b['kind'],b['text'])]+=1
summary['blocosGeraisRepetidos']=[[k[0],k[1],c] for k,c in blocos.most_common(10)]
summary['rotulosSemFamilia']=[[l,c,unm_ex[l]] for l,c in unm.most_common(40)]
vaz=[]
for iid,g in GENERIC.items():
    for b in g.get('blocks',[]):
        if re.search(r'_|undefined|null|NaN',b.get('text','')):vaz.append([iid,b.get('kind'),b.get('text')[:120]])
summary['blocosGeraisComVazamento']=vaz[:20]
(OUT/'resumo.json').write_text(json.dumps(summary,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print('auditoria gerada:',list(summary['herois']))
