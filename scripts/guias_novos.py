# Guias da Celeste: texto simples para quem esta comecando, sem numeros fixos no codigo.
import re
from perfis_herois import PESOS, familias

HERO='81'
SHORT={'SP':'mais dano nas habilidades','CD':'habilidades voltando mais cedo','CH':'mais cargas','SL':'cura ao causar dano espiritual','BA':'mais barreira','RG':'habilidades com mais alcance','FR':'mais tiros por segundo','DU':'efeitos mais longos','MV':'mais velocidade','CC':'mais controle','BV':'tiro mais rápido','SR':'resistência espiritual','AM':'pente maior','RL':'recarga mais rápida','HP':'mais vida','WD':'mais dano de arma','BR':'resistência a bala'}

T={
'SP':(['Todas as habilidades da Celeste causam dano espiritual, então Poder Espiritual deixa tudo que ela faz mais forte.','O dano da Celeste vem quase todo das habilidades, e este bônus fortalece cada uma delas.','Light Eater, Radiant Daggers e Shining Wonder crescem com Poder Espiritual, então este bônus vale em quase toda luta.'],
 ['use quando você quer mais dano a cada uso das habilidades.','use quando suas habilidades deixam o inimigo com pouca vida e falta pouco para derrubá-lo.'],
 ['Segura se as habilidades são o seu principal dano.','Segura se você usa as habilidades em toda luta.'],
 ['Pensa em trocar se você já tem bastante Poder Espiritual e sente falta de vida ou de recarga.','Pensa em trocar se você morre antes de conseguir usar as habilidades.']),
'CD':(['A Celeste vive do ciclo de habilidades: com menos recarga, ela usa Light Eater e Radiant Daggers mais vezes.','Cada habilidade que volta mais cedo é mais dano e mais controle na mesma luta.','Com recargas menores, ela chega na próxima luta com o kit pronto.'],
 ['use quando você chega na luta com as habilidades ainda em recarga.','use quando passa muito tempo esperando as habilidades voltarem.'],
 ['Segura se você usa todas as habilidades em cada luta.','Segura se as lutas acontecem em sequência.'],
 ['Pensa em trocar se as habilidades já voltam rápido e o que falta é dano ou vida.','Pensa em trocar se você morre antes de conseguir usar o kit.']),
'CH':(['Mais cargas deixam a Radiant Daggers ser usada mais vezes seguidas, e o bônus de dano dela sobe mais rápido.','A Radiant Daggers ganha dano extra a cada acerto; com mais cargas, esse bônus cresce durante a luta.','Mais uma carga é mais uma chance de usar a habilidade sem esperar a recarga.'],
 ['use quando você gasta as cargas no começo da luta e fica sem nenhuma para o resto.','use para lutas longas, em que o bônus precisa ficar ativo.'],
 ['Segura se você usa a Radiant Daggers em toda luta.','Segura se as lutas duram bastante.'],
 ['Pensa em trocar se você nunca gasta todas as cargas.','Pensa em trocar se o problema é sobreviver, e não ter mais habilidades.']),
'SL':(['Cura parte do dano espiritual que ela causa; como todo o kit dela é espiritual, ela recupera vida a cada habilidade que acerta.','O Light Eater já cura ao acertar; este item soma mais cura nas trocas de dano.','Quem causa dano com habilidades se cura mais, e isso ajuda a ficar na luta por mais tempo.'],
 ['use quando o inimigo foca em você e você precisa se curar durante a luta.','use quando você ganha a troca, mas sai com pouca vida.'],
 ['Segura se você acerta as habilidades com frequência.','Segura se as trocas de dano são longas.'],
 ['Pensa em trocar se você erra muitas habilidades, porque a cura depende de acertar.','Pensa em trocar se o inimigo tem muito dano rápido e a cura não dá tempo de entrar.']),
'BA':(['A Celeste tem pouca vida; barreira absorve o dano antes de ele chegar na vida dela.','O Dazzling Trick já dá uma barreira; mais barreira ajuda a sobreviver até usar as habilidades.','Barreira extra cobre o momento em que ela fica exposta ao usar o kit.'],
 ['use contra dano espiritual ou ataques de longe.','use quando você morre antes de conseguir usar as habilidades.'],
 ['Segura se os inimigos focam em você nas lutas.','Segura se o time inimigo tem muito dano.'],
 ['Pensa em trocar se quase não leva dano antes de usar o kit.','Pensa em trocar se a barreira some em um golpe só e você precisa de vida.']),
'RG':(['Mais alcance ou área faz Light Eater e Radiant Daggers atingirem mais inimigos.','Habilidades mais largas acertam alvos que se mexem, o que ajuda a Celeste a causar dano de longe.','A Radiant Daggers explode em área; aumentar essa área rende mais acertos.'],
 ['use quando você erra a Radiant Daggers por pouco.','use quando precisa causar dano de longe sem se expor.'],
 ['Segura se você luta contra grupos.','Segura se erra habilidades por pouco.'],
 ['Pensa em trocar se você já acerta as habilidades e o que falta é dano.','Pensa em trocar se a luta é um contra um e a área não ajuda.']),
'FR':(['O tiro da Celeste é lento; mais tiros por segundo fazem ela atirar mais entre uma habilidade e outra.','Intercalar tiros entre as habilidades dá dano extra, e mais cadência faz isso render mais.','Mais tiros por segundo ajudam a esvaziar o pente antes de a próxima habilidade voltar.'],
 ['use quando o pente acaba antes de as habilidades voltarem.','use quando você percebe tempo sobrando entre uma habilidade e outra.'],
 ['Segura se você atira entre as habilidades.','Segura se luta de média distância.'],
 ['Pensa em trocar se você quase não usa a arma.','Pensa em trocar se o dano das habilidades resolve a luta antes.']),
'DU':(['O Light Eater marca o inimigo por um tempo; mais duração estica essa janela.','Efeitos que duram mais valem mais numa luta longa.','Mais duração mantém os bônus das habilidades ativos por mais tempo.'],
 ['use se os efeitos acabam antes de a luta terminar.','use para manter bônus ativos em lutas longas.'],
 ['Segura se as lutas duram bastante.','Segura se você depende de efeitos que ficam ativos.'],
 ['Pensa em trocar se as lutas são rápidas.','Pensa em trocar se os efeitos já cobrem a luta toda.']),
'MV':(['A Celeste precisa se posicionar para acertar o kit e sair da luta; mais velocidade ajuda nisso.','O Dazzling Trick já dá velocidade; mais mobilidade ajuda a fugir depois de usar as habilidades.','Com pouca vida, andar mais rápido também é defesa: ela fica mais difícil de acertar.'],
 ['use quando inimigos alcançam você depois de usar as habilidades.','use para rotacionar e flanquear mais rápido.'],
 ['Segura se você se posiciona bastante.','Segura se vive sendo alcançada.'],
 ['Pensa em trocar se você já escapa bem e falta dano ou vida.','Pensa em trocar se o time inimigo tem muito controle e a velocidade não resolve.']),
'CC':(['Slow e silêncio seguram o alvo no lugar para o combo acertar. A Celeste já tem esses efeitos; controle extra ajuda.','Se o alvo não escapa, Radiant Daggers e Light Eater acertam mais.','Controle extra impede que inimigos fujam ou pulem em cima dela.'],
 ['use contra quem foge ou salta para cima de você.','use quando o alvo escapa antes de o combo terminar.'],
 ['Segura se você precisa prender o alvo.','Segura se enfrenta inimigos rápidos.'],
 ['Pensa em trocar se o time já tem controle de sobra.','Pensa em trocar se o alvo morre rápido de qualquer forma.']),
'BV':(['O tiro da Celeste é lento; mais velocidade de bala ajuda a acertar de longe.','Com um projétil lento, é fácil errar alvo em movimento; este bônus ajuda.','Projétil mais rápido deixa o tiro dela mais confiável de longe.'],
 ['use quando você erra tiros em alvos que se movem.','use quando precisa causar dano de longe com a arma.'],
 ['Segura se você usa a arma para farmar.','Segura se erra tiros em alvos que se movem.'],
 ['Pensa em trocar se você já acerta os tiros e falta dano.','Pensa em trocar se quase não usa a arma.']),
'SR':(['A Celeste tem pouca vida e fica perto para usar o Light Eater; resistência espiritual ajuda a aguentar o dano de magos.','Contra inimigos de habilidades fortes, resistência espiritual evita morrer no primeiro golpe.','Magos inimigos tiram muita vida dela; este bônus reduz esse dano.'],
 ['use se o time inimigo tem muito dano espiritual.','use quando um mago derruba você no começo da luta.'],
 ['Segura se você enfrenta vários magos.','Segura se morre cedo para dano espiritual.'],
 ['Pensa em trocar se o dano inimigo é principalmente de arma.','Pensa em trocar se você já tem resistência suficiente.']),
'AM':(['O pente pequeno e a recarga demorada deixam a Celeste sem arma de vez em quando; mais munição reduz essas pausas.','Mais munição permite atirar entre as habilidades sem precisar recarregar.','Com mais balas, ela mantém o dano de arma constante durante a luta.'],
 ['use se você recarrega no meio da luta.','use para lutas longas em que a arma precisa ficar ativa.'],
 ['Segura se você atira bastante.','Segura se luta por muito tempo.'],
 ['Pensa em trocar se a arma é pouco usada.','Pensa em trocar se o pente já dura a luta toda.']),
'RL':(['A recarga lenta deixa a Celeste sem arma no meio da luta; recarregar mais rápido reduz esse buraco.','Menos tempo recarregando é mais tempo atirando entre as habilidades.','Voltar a atirar mais cedo mantém o dano contínuo entre um uso de habilidade e outro.'],
 ['use se você recarrega durante o combo.','use para manter dano constante entre as habilidades.'],
 ['Segura se você atira com frequência.','Segura se recarrega no meio das lutas.'],
 ['Pensa em trocar se você recarrega pouco.','Pensa em trocar se prefere mais munição.']),
'HP':(['A Celeste tem pouca vida e precisa chegar perto para usar o Light Eater; vida extra dá margem para errar.','Vida e regeneração ajudam a ficar na luta sem voltar para a base a cada ataque inimigo.','Mais vida é mais tempo para ela completar o combo antes de cair.'],
 ['use quando os ataques de longe do inimigo forçam você a recuar.','use quando você morre em trocas que deveria ganhar.'],
 ['Segura se você morre cedo nas lutas.','Segura se enfrenta inimigos que atacam de longe.'],
 ['Pensa em trocar se você já aguenta bem e falta dano.','Pensa em trocar se vida extra não evita morrer para dano de uma vez só.']),
'WD':(['A arma da Celeste é fraca; dano de arma ajuda no farm, mas o dano forte dela vem das habilidades.','Cada tiro dela causa pouco, então este bônus dá mais peso aos tiros entre as habilidades.','Dano de arma é secundário para a Celeste; ajuda mais no farm do que nas lutas.'],
 ['use se você farma mais com a arma do que com as habilidades.','use para trocar tiros enquanto as habilidades recarregam.'],
 ['Segura se você atira bastante.','Segura se você farma bastante com a arma.'],
 ['Pensa em trocar se o dano das habilidades resolve as lutas.','Pensa em trocar por Poder Espiritual se você tem espaço.']),
'BR':(['Ela é frágil e fica exposta ao usar as habilidades; resistência a bala ajuda contra atiradores.','Evita que atiradores inimigos derrubem ela antes de usar o kit.','Contra tiro constante, resistência a bala compra tempo para as habilidades voltarem.'],
 ['use se o time inimigo tem muito dano de arma.','use quando você morre para tiros antes de usar as habilidades.'],
 ['Segura se você enfrenta atiradores.','Segura se morre para dano de arma.'],
 ['Pensa em trocar se o dano inimigo é principalmente espiritual.','Pensa em trocar se você já tem resistência suficiente.']),
'BL':(['Lifesteal de bala rende pouco para ela: a arma é fraca e o dano vem das habilidades.','Lifesteal espiritual combina melhor com o kit dela do que o lifesteal de bala.','Só cura quando o tiro acerta, e a Celeste atira pouco.'],
 ['só vale se você joga mais com a arma do que com as habilidades.','use só se faltar cura e o resto da build já estiver pronto.'],
 ['Segura se você atira bastante.','Segura se já tem o resto da build.'],
 ['Pensa em trocar por lifesteal espiritual.','Pensa em trocar se você quase não usa a arma.']),
'CR':(['A arma da Celeste tem crítico reduzido, então este bônus rende pouco.','O dano dela vem do espírito; crítico quase não conta.','Crítico ajuda pouco quem atira pouco.'],
 ['geralmente dá para pular.','só se sobrar espaço na build.'],
 ['Segura só se o item tiver outro efeito útil.','Segura se há espaço sobrando.'],
 ['Pensa em trocar por Poder Espiritual ou recarga.','Pensa em trocar por vida ou resistência.']),
'ME':(['Dano corpo a corpo quase não entra no jogo dela: o dano vem das habilidades.','Ela luta de longe com habilidades, então o corpo a corpo fica fora do plano.','Golpes corpo a corpo são raros para a Celeste.'],
 ['geralmente dá para pular.','só se sobrar espaço na build.'],
 ['Segura só se o item tiver outro efeito útil.','Segura se há espaço sobrando.'],
 ['Pensa em trocar por Poder Espiritual ou recarga.','Pensa em trocar por vida ou resistência.']),
'GEN':(['O efeito deste item entra no ciclo da Celeste: habilidade, tiro, habilidade.','Item de efeito especial: o valor depende de encaixar no combo da Celeste.','Vale quando o efeito resolve o que falta na luta.'],
 ['use quando o efeito resolve o que está faltando na luta.','use quando seu combo já está bem montado.'],
 ['Segura se o efeito encaixa no seu jeito de jogar.','Segura se você usa o efeito em toda luta.'],
 ['Pensa em trocar se você quase não usa o efeito.','Pensa em trocar se outro item cobre melhor o que falta.']),
}

OVERRIDE={
'Mystic Burst':('A Celeste usa habilidades o tempo todo, então o dano extra da próxima habilidade entra em quase toda troca.','No início do jogo: é barato e dá vantagem nas primeiras trocas da rota inicial (lane).','Segura se você troca habilidades com frequência na rota inicial.','Pensa em trocar quando conseguir o Tankbuster, que usa este item como peça.'),
'Torment Pulse':('Causa dano espiritual contínuo nos inimigos mais próximos sem gastar habilidade, e a Celeste fica perto quando usa o Light Eater.','No meio do jogo: use quando você já briga de perto.','Segura se as lutas acontecem de perto.','Pensa em trocar se os inimigos ficam longe, porque o item só atinge quem está perto.'),
'Witchmail':('Ajuda o ciclo de habilidades e dá resistência contra magos, mas a habilidade que volta é aleatória e o efeito só dispara quando você leva um golpe forte de dano espiritual.','No fim do jogo: use contra times com muito dano espiritual.','Segura se o time inimigo tem vários magos.','Pensa em trocar se o inimigo tem pouco dano espiritual, porque o efeito quase nunca dispara.'),
}

def fase(cost):
    if not isinstance(cost,int):return 'No meio do jogo'
    return 'No início do jogo' if cost<=800 else 'No fim do jogo' if cost>=6400 else 'No meio do jogo'

def trim(text,limit=380):
    text=re.sub(r'\s+',' ',text).strip()
    if len(text)<=limit:return text
    cut=text[:limit];k=cut.rfind('. ')
    return cut[:k+1] if k>120 else cut.rstrip(' ,;')+'…'

def what_text(iid,pt):
    src=(pt or {}).get(str(iid))
    if not src:return None
    stats=[];texts=[]
    for s in src.get('sections',[]):
        for v in s.get('stats',[]):
            piece=(str(v.get('label','')).strip()+' '+str(v.get('value','')).strip()).strip()
            if piece and piece not in stats:stats.append(piece)
        for t in s.get('texts',[]):
            if t and '{' not in t and '<' not in t and t not in texts:texts.append(t)
    parts=[]
    if texts:parts.append(' '.join(texts[:2]))
    if stats:parts.append('Números: '+', '.join(stats[:5])+'.')
    out=trim(' '.join(parts))
    return out or None

def aplicar_novos(heroes,items,pt):
    pesos=PESOS.get(int(HERO),{})
    saida=heroes.get(HERO,{})
    for iid,it in items.items():
        if it.get('category') not in ('weapon','vitality','spirit'):continue
        fam=familias(it)
        ordem=[f for f in sorted(fam,key=lambda f:-(pesos.get(f,.3)*(1+.15*fam[f]))) if f in T]
        prim=ordem[0] if ordem else 'GEN'
        n=int(iid)%3;m=(int(iid)//3)%2
        why_l,when_l,keep_l,swap_l=T[prim]
        why=why_l[n]
        if len(ordem)>1 and ordem[1]!=prim and ordem[1] in SHORT and pesos.get(ordem[1],.3)>=.55 and prim not in ('BL','CR','ME'):
            why+=' Também traz: '+SHORT[ordem[1]]+'.'
        entry={'why':why,'when':fase(it.get('cost'))+': '+when_l[m],'keep':keep_l[m],'swap':swap_l[m]}
        ov=OVERRIDE.get(it.get('name'))
        if ov:entry.update(why=ov[0],when=ov[1],keep=ov[2],swap=ov[3])
        w=what_text(iid,pt)
        if w:entry['what']=w
        saida[str(iid)]=entry
    heroes[HERO]=saida
    return heroes
