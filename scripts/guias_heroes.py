# Guias dos herois em formato simples (o que faz, por que, quando, segura se, pensa em trocar se).
import json,re
from pathlib import Path
from perfis_herois import PESOS, KEYS
import guias_novos as C

DIR=Path(__file__).parent/'guias'
SHORT=dict(C.SHORT)
SHORT['AMP']='mais dano espiritual no alvo'
BAIXOS=('BL','CR','ME','BV')

def padrao(A,DE,ciclo,sem_cargas):
    d={
    'CR':(['O dano {DE} vem do kit, não de acertos críticos, então este bônus rende pouco.','Crítico ajuda pouco quem decide a luta com habilidades, como {A}.','Crítico quase não entra na conta aqui.'],['geralmente dá para pular.','só se sobrar espaço na build.'],['Segura só se o item tiver outro efeito útil.','Segura se há espaço sobrando.'],['Pensa em trocar por Poder Espiritual ou recarga.','Pensa em trocar por vida ou resistência.']),
    'ME':(['Dano corpo a corpo é secundário para {A}; o dano vem do kit.','O plano {DE} não passa por golpes corpo a corpo.','Golpes corpo a corpo raramente entram na luta dela.'],['geralmente dá para pular.','só se sobrar espaço na build.'],['Segura só se o item tiver outro efeito útil.','Segura se há espaço sobrando.'],['Pensa em trocar por Poder Espiritual ou recarga.','Pensa em trocar por vida ou resistência.']),
    'BV':(['O tiro {DE} já chega rápido ou de muito perto, então velocidade de bala muda pouco.','Bala mais rápida rende pouco para {A}.','Este costuma ser o bônus de menos valor para {A}.'],['só vale pelo outro bônus do item.','geralmente é o bônus de menos valor aqui.'],['Segura só se o item tiver outro efeito útil.','Segura se há espaço sobrando.'],['Pensa em trocar por dano de arma ou Poder Espiritual.','Pensa em trocar por vida ou recarga.']),
    'BL':(['Lifesteal de bala rende pouco para {A}: o dano principal não vem da arma.','A cura de bala é pequena perto do que o kit {DE} entrega.','Só cura quando o tiro acerta.'],['só vale se faltar cura e o resto da build estiver pronto.','geralmente dá para pular.'],['Segura se você atira bastante.','Segura se já tem o resto da build.'],['Pensa em trocar por lifesteal espiritual.','Pensa em trocar se você quase não usa a arma.']),
    'CH':(['Mais cargas de habilidade dão mais usos do kit {DE} antes da recarga.','Uma carga extra deixa repetir uma habilidade na mesma luta.','Mais cargas é mais uma chance de usar o kit sem esperar.'],['use quando uma carga só não fecha a luta.','use para lutas longas.'],['Segura se você usa o kit toda luta.','Segura se as lutas se repetem.'],['Pensa em trocar se você nunca gasta todas as cargas.','Pensa em trocar se falta vida ou dano.']),
    'GEN':(['O efeito deste item entra no ritmo {DE}: {C}.','Item de efeito especial: o valor depende de encaixar no jogo {DE}.','Vale quando o efeito resolve o que falta na luta.'],['use quando o efeito resolve o que está faltando na luta.','use quando seu combo já está bem montado.'],['Segura se o efeito encaixa no seu jeito de jogar.','Segura se você usa o efeito em toda luta.'],['Pensa em trocar se você quase não usa o efeito.','Pensa em trocar se outro item cobre melhor o que falta.']),
    'AMP':(['Faz o alvo receber mais dano espiritual, e o kit {DE} é cheio de habilidades que causam esse dano.','Aumenta o dano que o inimigo sofre das habilidades; vale em todo o combo {DE}.','Quanto mais habilidades acertam o alvo marcado, mais o efeito rende.'],['use quando o seu dano vem principalmente de habilidades.','use para lutas em que você acerta várias habilidades no mesmo alvo.'],['Segura se você acerta várias habilidades no mesmo alvo.','Segura se o seu combo é de habilidades.'],['Pensa em trocar se você usa mais arma do que habilidade.','Pensa em trocar se o alvo morre antes de o efeito valer.'])}
    if sem_cargas:
        d['CH']=(['As habilidades {DE} não usam cargas, então este bônus rende pouco.','Sem habilidades com carga, este bônus quase não mexe no kit dela.','Cargas extras não fazem diferença aqui.'],['só vale pelo outro bônus do item.','geralmente dá para pular.'],['Segura só se o item tiver outro efeito útil.','Segura se há espaço sobrando.'],['Pensa em trocar por vida ou recarga.','Pensa em trocar por resistência.'])
    def sub(t):return t.replace('{A}',A).replace('{DE}',DE).replace('{C}',ciclo)
    return {k:tuple([sub(x) for x in lista] for lista in v) for k,v in d.items()}

FEM={'81','50','88'}
def formas(hid,nome):
    f=hid in FEM
    return ('a ' if f else 'o ')+nome,('da ' if f else 'do ')+nome

def carregar():
    herois={'81':{'nome':'Celeste','ciclo':'habilidade, tiro, habilidade','sem_cargas':False,'T':dict(C.T),'O':dict(C.OVERRIDE)}}
    for f in sorted(DIR.glob('h*.json')):
        d=json.loads(f.read_text(encoding='utf-8'))
        hid=f.stem[1:]
        T={k:(v[0],v[1],v[2],v[3]) for k,v in d.get('F',{}).items()}
        herois[hid]={'nome':d['nome'],'ciclo':d.get('ciclo',''),'sem_cargas':bool(d.get('sem_cargas')),'T':T,'O':{k:tuple(v) for k,v in d.get('O',{}).items()}}
    for hid,h in herois.items():
        A,DE=formas(hid,h['nome']);base=padrao(A,DE,h['ciclo'],h['sem_cargas'])
        for k,v in base.items():h['T'].setdefault(k,v)
    return herois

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

def limpar(t):
    t=re.sub(r'(\d)m m\b',r'\1m',str(t))
    t=re.sub(r'(\d)\.(\d)',r'\1,\2',t)
    t=re.sub(r'\s+([.,;:!?])',r'\1',t)
    return re.sub(r'\s+',' ',t).strip()

def o_que_faz(iid,pt):
    src=(pt or {}).get(str(iid))
    if not src:return None
    stats=[];texts=[]
    for s in src.get('sections',[]):
        for v in s.get('stats',[]):
            piece=limpar(str(v.get('label','')).strip()+' '+str(v.get('value','')).strip())
            if piece and piece not in stats:stats.append(piece)
        for t in s.get('texts',[]):
            t=limpar(t)
            if t and '{' not in t and '<' not in t and t not in texts:texts.append(t)
    partes=[]
    if texts:partes.append(' '.join(texts[:2]))
    if stats:partes.append('Números: '+', '.join(stats[:5])+'.')
    return C.trim(' '.join(partes)) or None

def aplicar_novos(heroes,items,pt):
    todos=carregar()
    for hid,h in todos.items():
        pesos=PESOS.get(int(hid),{})
        T=h['T'];saida=heroes.get(hid,{})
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
                why+=' Também traz: '+SHORT[ordem[1]]+'.'
            entry={'why':why,'when':C.fase(it.get('cost'))+': '+when_l[m],'keep':keep_l[m],'swap':swap_l[m]}
            ov=h['O'].get(it.get('name'))
            if ov:entry.update(why=ov[0],when=ov[1],keep=ov[2],swap=ov[3])
            w=o_que_faz(iid,pt)
            if w:entry['what']=w
            saida[str(iid)]=entry
        heroes[hid]=saida
    return heroes
