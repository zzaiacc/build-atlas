# Perfis dos herois para os guias dos itens: fatos do kit (arma, habilidades, cooldowns)
# cruzados com os atributos de cada item do catalogo.
PH={'early':'Na lane','mid':'No meio do jogo','late':'No late'}

KEYS=[('melee','ME'),('spirit lifesteal','SL'),('bullet lifesteal','BL'),('lifesteal','BL'),('weapon damage','WD'),('bullet damage','WD'),('fire rate','FR'),('ammo','AM'),('clip','AM'),('reload','RL'),('bullet velocity','BV'),('projectile speed','BV'),('spirit power','SP'),('cooldown','CD'),('charge','CH'),('radius','RG'),('range','RG'),('duration','DU'),('spirit resist','SR'),('bullet resist','BR'),('resist','BR'),('regen','HP'),('health','HP'),('heal','HP'),('move speed','MV'),('sprint','MV'),('stamina','MV'),('dash','MV'),('crit','CR'),('headshot','CR'),('barrier','BA'),('shield','BA'),('melee','ME'),('slow','CC'),('silence','CC'),('stun','CC'),('disarm','CC')]

PESOS={
81:{'SP':1.0,'CD':.95,'CH':.9,'SL':.85,'BA':.8,'RG':.8,'FR':.75,'DU':.7,'MV':.7,'CC':.7,'BV':.65,'SR':.65,'AM':.6,'RL':.6,'HP':.6,'WD':.55,'BR':.55,'BL':.3,'CR':.2,'ME':.1},
50:{'SP':1.0,'CD':.95,'WD':.9,'FR':.75,'HP':.7,'AM':.65,'RL':.65,'MV':.6,'BL':.6,'RG':.6,'DU':.6,'SR':.6,'BR':.6,'BA':.55,'CC':.5,'SL':.5,'CH':.5,'CR':.4,'ME':.15,'BV':.2}}

BANCO={
81:{
'SP':{'why':['Os 4 spells dela causam dano espiritual e a Radiant Daggers ainda empilha amp: Spirit Power é o scaling principal da Celeste.','Light Eater, Daggers e Shining Wonder escalam com espírito, então esse bônus engorda cada burst dela.'],'when':['pega quando as habilidades já estão upadas e você quer mais burst por ciclo.','pega se o dano dos spells está deixando o alvo vivo por pouco.'],'short':'mais burst nos spells'},
'CD':{'why':['Light Eater (20s), Daggers (33s) e o ultimate (160s) têm cooldown longo; cortar a espera dá mais ciclos de burst.','Ela vive do ciclo de habilidades: menos cooldown devolve Light Eater e Daggers antes da próxima luta.'],'when':['pega se você chega na fight com o kit todo em cooldown.','pega quando a luta acaba e você fica esperando os spells voltarem.'],'short':'spells voltando mais cedo'},
'CH':{'why':['Cada acerto da Radiant Daggers empilha Spirit Amp (até 6 stacks); mais cargas fazem o amp subir bem mais rápido.','Com mais cargas ela solta Daggers em sequência e mantém o amp alto durante o all-in.'],'when':['pega se você gasta a Daggers e fica sem outra carga pro resto da luta.','pega pra luta longa em que o amp precisa ficar ativo.'],'short':'mais cargas de Daggers'},
'SL':{'why':['O Light Eater já dá lifesteal espiritual; esse sustain soma e deixa ela trocar mais tempo com spell.','O kit dela é todo de spell, então lifesteal espiritual cura a cada burst que acerta.'],'when':['pega quando focam em você e precisa de sustain nas trocas.','pega se ganha a troca mas fica sem vida pra seguir.'],'short':'sustain nos bursts'},
'BA':{'why':['O Dazzling Trick dá barreira (100) que, ao quebrar, silencia e explode; barreira extra reforça esse spell.','Barreira extra protege o corpo de 690 de vida dela e deixa o Dazzling Trick mais difícil de quebrar de uma vez.'],'when':['pega na lane contra dano espiritual ou poke pesado.','pega se morre antes de conseguir castar.'],'short':'mais barreira'},
'RG':{'why':['Light Eater é um cone de 10m e a explosão da Daggers tem 8m; mais alcance/área faz esses spells pegarem mais gente.','Área maior na Daggers acerta alvo que se mexe e rende mais stacks de amp.'],'when':['pega pra pokar de longe sem se expor.','pega se você erra a Daggers por pouco.'],'short':'spells mais abrangentes'},
'FR':{'why':['Ela atira só 1,72 tiros/s com pente de 8; cadência extra encurta o tempo pra descarregar entre os spells.','Com a Daggers dando fire rate por stack no upgrade máximo, essa cadência soma e deixa o weave de tiros bem mais rápido.'],'when':['pega se o pente acaba antes do próximo cooldown voltar.','pega quando você trava esperando pra atirar no meio do combo.'],'short':'mais cadência no weave de tiros'},
'DU':{'why':['O Light Eater marca por 8s e dá lifesteal enquanto durar; mais duração estica essa janela.','Os buffs dela (marca do Light Eater, stacks da Daggers) valem mais quando duram.'],'when':['pega se os efeitos acabam antes da luta terminar.','pega pra sustentar o amp em lutas longas.'],'short':'efeitos durando mais'},
'MV':{'why':['Ela é mage de mobilidade: o Dazzling Trick dá move speed, e mais velocidade ajuda a se posicionar pra Daggers e sair da troca.','Com 690 de vida, andar mais rápido é defesa: dá pra kitar e castar sem tomar foco.'],'when':['pega se vive sendo alcançada depois de castar.','pega pra rotacionar e flanquear mais rápido.'],'short':'mais mobilidade'},
'CC':{'why':['Ela já tem slow (Shining Wonder) e silence (Dazzling Trick); controle extra trava o alvo pro burst.','Segurar o alvo no lugar garante que Daggers e Light Eater acertem.'],'when':['pega contra quem foge ou salta pra cima de você.','pega se o alvo escapa antes do combo terminar.'],'short':'mais controle'},
'BV':{'why':['O tiro dela voa a só 50 m/s e quica; mais velocidade de bala faz farm e poke acertarem de longe.','Projétil lento é o maior problema da arma dela; esse bônus faz o tiro chegar antes de o alvo sair da mira.'],'when':['pega cedo, pra last hit e poke ficarem consistentes.','pega se erra tiro em alvo que se mexe.'],'short':'tiro mais rápido'},
'SR':{'why':['Com 690 de vida e sem resistência base, magos inimigos derretem ela; resistência espiritual segura o burst.','Ela precisa chegar perto pra castar; resistência espiritual evita morrer pro primeiro spell.'],'when':['pega se o time inimigo é cheio de dano espiritual.','pega quando um mago te deleta na entrada da luta.'],'short':'resistência espiritual'},
'AM':{'why':['Pente de 8 e recarga de 2s: mais munição reduz as pausas em que ela fica sem dano.','Com só 8 balas ela recarrega toda hora; munição extra mantém o weave de tiros sem interrupção.'],'when':['pega se você recarrega no meio da troca.','pega pra luta longa em que os tiros precisam ser contínuos entre spells.'],'short':'pente maior pro weave'},
'RL':{'why':['A recarga de 2s deixa ela sem arma bem na hora do burst; recarregar mais rápido tapa esse buraco.','Pente curto e recarga lenta pesam no DPS dela; esse bônus devolve a arma antes.'],'when':['pega se vive recarregando durante o combo.','pega pra manter o dano contínuo nas trocas.'],'short':'recarga mais rápida'},
'HP':{'why':['Ela tem 690 de vida, frágil pra uma mage que precisa chegar perto pro Light Eater; vida extra dá margem de erro.','Vida e regen seguram a lane sem precisar voltar pra base a cada poke.'],'when':['pega se o poke da lane te força a recuar.','pega quando você morre em uma troca que deveria ganhar.'],'short':'mais vida'},
'WD':{'why':['A arma dela é fraquinha (31 de DPS, 18 por tiro): dano de arma ajuda no farm, mas o dano de verdade vem das habilidades.','Cada tiro dela é só 18; esse bônus dá corpo ao DPS entre um spell e outro.'],'when':['pega se você farma mais com a arma do que com spell.','pega pra trocar tiro entre os cooldowns.'],'short':'mais dano nos tiros'},
'BR':{'why':['Ela é frágil (690 de vida) e fica exposta ao castar; resistência a bala segura quem fura de arma.','Resistência a bala evita ser deletada por atirador enquanto espera os spells voltarem.'],'when':['pega se o time inimigo tem muito dano de arma.','pega quando morre pra tiro antes de castar.'],'short':'resistência a bala'},
'BL':{'why':['Lifesteal de bala rende pouco pra ela: a arma é fraca e o dano vem dos spells.','Com a arma de 31 de DPS, o sustain de bala é pequeno; spirit lifesteal casa melhor com o kit.'],'when':['só vale se você joga mais de arma que de spell.','pega só se faltar sustain e você já tiver o resto do build.'],'short':'sustain de bala'},
'CR':{'why':['A arma dela tem crit reduzido (-25%), então esse bônus rende pouco.','Crítico quase não entra na conta da Celeste: o dano vem do espírito.'],'when':['geralmente dá pra pular.','só se sobrar slot.'],'short':'crítico'},
'ME':{'why':['Melee quase não entra no jogo dela: o dano vem dos spells.','Ela briga de longe com spell, então o melee fica de fora do plano.'],'when':['geralmente dá pra pular.','só em situação muito específica.'],'short':'melee'},
'GEN':{'why':['Item de efeito: vale quando encaixa no ciclo spell → tiro → spell da Celeste.','O efeito dele entra no ritmo de combos da Celeste: Light Eater, Daggers e tiros no meio.'],'when':['pega se o efeito resolve o que está faltando na luta.','pega quando o plano de combo já está fechado.'],'short':'efeito útil no combo'}
},
50:{
'SP':{'why':['Barrage, Flying Cloak, Satchel e Affliction escalam com Spirit, e o Barrage ainda empilha amp: Spirit Power é o que faz o kit dela doer.','Os 4 spells dela dão dano espiritual; esse bônus faz cada ciclo de Cloak + Barrage render mais.'],'when':['pega quando o kit já está upado e o dano dos spells deixa o alvo vivo por pouco.','pega se você é mais spell do que shotgun na partida.'],'short':'mais dano nos spells'},
'CD':{'why':['Satchel (17s) e Cloak (26s) são a sobrevivência e o engage dela; menos cooldown = mais escapes e mais combos de teleporte + tiro.','Barrage (32s) e Cloak voltando mais cedo mantêm o amp do Barrage ativo em mais lutas.'],'when':['pega se você entra na luta sem Cloak nem Satchel.','pega quando o kit demora a voltar entre uma troca e outra.'],'short':'Cloak e Satchel voltando antes'},
'WD':{'why':['A shotgun dela solta 7 pellets, então dano de arma multiplica por pellet; e o Cloak ainda dá +5 de dano de arma no upgrade.','Pocket vive de teleportar e descarregar a shotgun: dano de arma vira burst direto depois do Cloak.'],'when':['pega se o combo termina na shotgun.','pega quando você chega colado e quer que o primeiro tiro doa mais.'],'short':'mais dano por pellet'},
'FR':{'why':['1,9 tiros/s com pente de 11: cadência extra ajuda a esvaziar a shotgun antes de o alvo se reposicionar.','Depois do teleporte do Cloak a janela é curta; mais cadência faz caber mais pellets nela.'],'when':['pega se o pente sobra quando o alvo foge.','pega pra fechar a troca antes da recarga.'],'short':'mais cadência na shotgun'},
'HP':{'why':['Pocket briga colada pra usar a shotgun; vida e regen seguram a entrada até o Satchel voltar.','Ela entra na luta pra teleportar e atirar, então vida extra compra tempo pra completar o combo.'],'when':['pega se você morre antes de usar o Satchel.','pega contra poke forte na lane.'],'short':'mais vida pra entrada'},
'AM':{'why':['Pente de 11 e recarga de 2,82s: mais munição evita ficar sem shotgun no meio da troca.','A recarga é lenta; mais munição segura o DPS depois do Cloak.'],'when':['pega se você recarrega no meio da luta.','pega pra lutas longas com vários engages.'],'short':'pente maior'},
'RL':{'why':['Recarga de 2,82s é longa pra uma shotgun de burst; recarregar mais rápido encurta a janela em que ela fica desarmada.','Depois do combo, a recarga lenta deixa ela exposta; esse bônus ajuda a voltar ao dano.'],'when':['pega se vive recarregando durante o combo.','pega pra sair do Satchel já com pente cheio.'],'short':'recarga mais rápida'},
'MV':{'why':['Cloak e Satchel já dão mobilidade; mais velocidade ajuda a encaixar o Flying Cloak e a se reposicionar depois do combo.','Mover mais rápido deixa ela escolher o ângulo do teleporte e sair da troca.'],'when':['pega se vive sendo alcançada depois do combo.','pega pra pegar o alvo antes de o Cloak voltar.'],'short':'mais mobilidade'},
'BL':{'why':['A shotgun entrega dano em rajada curta de perto, boa janela pra curar com lifesteal de bala.','Cada pellet que acerta cura; combinado com o Cloak, rende sustain no combo curto.'],'when':['pega se ganha a troca mas sai com pouca vida.','pega pra aguentar lutas em que você fica colado.'],'short':'sustain de bala'},
'RG':{'why':['Mais raio ajuda o Satchel (12m) e o Barrage a pegarem mais gente em grupo.','Área maior faz Barrage e Satchel acertarem alvo que se mexe.'],'when':['pega se você erra o Barrage por pouco.','pega contra time que luta junto.'],'short':'spells mais abrangentes'},
'DU':{'why':['O amp do Barrage dura 15s e o Affliction roda 10s; mais duração estende esses efeitos.','Durações maiores deixam o amp do Barrage ativo pela luta toda.'],'when':['pega se o efeito acaba antes da luta.','pega pra sustentar o amp enquanto você encaixa tiros.'],'short':'efeitos durando mais'},
'SR':{'why':['Pocket tem vida baixa e precisa ficar perto; resistência espiritual segura o burst do mago inimigo na entrada.','Contra dano espiritual a janela entre o Cloak e o Satchel fica perigosa; esse bônus ajuda.'],'when':['pega se o time inimigo é cheio de dano espiritual.','pega quando um mago te deleta antes do Satchel.'],'short':'resistência espiritual'},
'BR':{'why':['A shotgun pede que ela fique perto; resistência a bala segura a troca contra quem atira bem.','Contra atirador o Cloak não resolve tudo; resistência a bala compra tempo.'],'when':['pega se o time inimigo tem muito dano de arma.','pega quando você morre pra tiro antes de combar.'],'short':'resistência a bala'},
'BA':{'why':['Barreira extra cobre a entrada dela, enquanto o Satchel está em cooldown.','Barreira dá margem pra completar o combo de Cloak + shotgun.'],'when':['pega se morre antes de completar o combo.','pega contra poke pesado.'],'short':'mais barreira'},
'CC':{'why':['Ela já tem slow (Barrage) e pode retardar com o Satchel; controle extra segura o alvo pra shotgun.','Segurar o alvo no lugar faz os 7 pellets acertarem.'],'when':['pega contra quem foge do combo.','pega se o alvo escapa depois do Cloak.'],'short':'mais controle'},
'SL':{'why':['Lifesteal espiritual cura de cada projétil do Barrage que acerta.','Os 4 projéteis do Barrage somam sustain quando acertam.'],'when':['pega se você usa mais spell que shotgun.','pega pra sustentar na luta longa.'],'short':'sustain nos spells'},
'CH':{'why':['Mais cargas de habilidade dão mais combos de Cloak e Satchel antes do cooldown.','Carga extra deixa ela repetir um engage ou escape na mesma luta.'],'when':['pega se uma carga só não fecha a luta.','pega pra lutas longas.'],'short':'mais cargas'},
'CR':{'why':['Crítico pouco importa pros pellets dela; o dano vem do spread e dos spells.','Os pellets são pequenos; crítico rende pouco.'],'when':['só se sobrar slot.','geralmente dá pra pular.'],'short':'crítico'},
'ME':{'why':['Melee é secundário pra Pocket; o dano vem da shotgun e dos spells.','O plano dela é Cloak + tiro, não melee.'],'when':['geralmente dá pra pular.','só em build muito específica.'],'short':'melee'},
'BV':{'why':['Os pellets dela já voam a 559 m/s, então velocidade de bala muda pouco pra Pocket.','Bala rápida já é característica da shotgun dela; esse bônus tem pouco retorno.'],'when':['só pega pelo outro bônus do item.','geralmente é o bônus de menos valor aqui.'],'short':'velocidade de bala'},
'GEN':{'why':['Item de efeito: vale quando encaixa no ciclo Cloak → tiro → Satchel da Pocket.','O efeito entra no combo de teleporte + shotgun da Pocket.'],'when':['pega se o efeito resolve o que falta na luta.','pega quando o plano de combo já está fechado.'],'short':'efeito útil no combo'}
}}

OVERRIDES={
81:{
'High-Velocity Rounds':('O tiro da Celeste voa a só 50 m/s e quica; mais velocidade de bala faz farm e poke acertarem de longe. Evolui para Opening Rounds.','Primeiro item da lane: com a arma fraca (31 de DPS), é ele que deixa o last hit e o poke menos frustrantes até as habilidades chegarem.'),
'Mystic Expansion':('Aumenta o alcance das habilidades: a hitbox da Radiant Daggers fica mais larga e o poke acerta com mais facilidade.','Na lane: poke seguro de longe com a Daggers, sem precisar se expor.'),
'Mystic Burst':('Dispara um burst de espírito junto das habilidades: a Radiant Daggers procura o proc fora de cooldown, e vira poke fácil. Evolui para Tankbuster.','Na lane: pra pokar com a Daggers e já ativar o proc no mesmo ciclo.'),
'Extra Regen':('A Celeste tem só 690 de vida e 1 de regen; esse item segura a lane sem precisar voltar pra base.','Na lane contra poke. Vende depois quando faltar slot.'),
'Grit':('Barreira barata de lane que cobre a fragilidade dela e evolui para Spirit ou Weapon Shielding.','Na lane, no começo: segura as primeiras trocas até o kit chegar.'),
'Spirit Shielding':('Barreira extra que casa com o Dazzling Trick contra lane de dano espiritual.','Pega depois do Grit, quando o inimigo é cheio de mago.'),
'Opening Rounds':('Pra encaixar tiros entre as habilidades e tirar vida de alvo grande no começo da luta.','No meio do jogo: quando a luta começa com você fora de cooldown e dá pra pesar a arma.'),
'Torment Pulse':('Dano em área de perto que fica ativo junto com o Light Eater e pega o grupo todo.','No meio do jogo: item base do dano em área dela.'),
'Spirit Lifesteal':('Soma com o lifesteal espiritual do Light Eater e deixa ela trocar mais tempo com spell.','No meio do jogo: quando o inimigo foca em você e você precisa de sustain nas trocas.'),
'Escalating Exposure':('Empilha rápido com Torment Pulse e Radiant Daggers em luta prolongada.','No late: pra lutas longas em que dá pra manter o stack.'),
'Witchmail':('Levar dano de spell em luta de perto devolve cooldown: bom pra ela, que vive do ciclo de habilidades.','No late: quando o time inimigo é cheio de dano espiritual.'),
'Spiritual Overflow':('Encaixar tiros entre os spells mantém o fire rate e o Spirit Power no máximo, o que casa com o weave dela.','No late: pra quem faz tiro, spell, tiro sem parar.'),
'Spellslinger':('Cada habilidade amplifica o DPS da arma; ela encaixa tiros entre os cooldowns e rende mais.','No late: quando você faz weave constante de tiro e spell.')
},
50:{
'High-Velocity Rounds':('Entra pelos +8% de dano de arma, que multiplicam nos 7 pellets da shotgun; a velocidade de bala quase não muda, os pellets dela já voam a 559 m/s. Evolui para Opening Rounds, Sharpshooter e Armor Piercer.','Na lane, como item de abertura: ajuda a farmar com a shotgun até o kit chegar.')
}}

def familias(item):
    out={}
    for s in item.get('sections',[]):
        for v in s.get('stats',[]):
            low=str(v.get('label','')).lower()
            for k,f in KEYS:
                if k in low:
                    out[f]=out.get(f,0)+1;break
        for t in s.get('texts',[]):
            low=str(t).lower()
            if any(w in low for w in ('slow','silence','stun','disarm')):out['CC']=out.get('CC',0)+1
    return out

def fase(item):
    c=item.get('cost')
    if c is None:return 'mid'
    return 'early' if c<=1000 else 'mid' if c<=3500 else 'late'

def hero_text(hid,item):
    over=OVERRIDES.get(hid,{}).get(item['name'])
    if over:return {'why':over[0],'when':over[1]}
    banco=BANCO[hid];pesos=PESOS[hid]
    fam=familias(item)
    ordem=sorted(fam,key=lambda f:-(pesos.get(f,.3)*(1+.15*fam[f])))
    ordem=[f for f in ordem if f in banco]
    prim=ordem[0] if ordem else 'GEN'
    n=int(item['id'])%2
    why=banco[prim]['why'][n]
    if len(ordem)>1 and ordem[1]!=prim and pesos.get(ordem[1],.3)>=.3:
        why+=' Bônus extra: '+banco[ordem[1]]['short']+'.'
    quando=banco[prim]['when'][(n+int(item['id'])//7)%2]
    return {'why':why,'when':PH[fase(item)]+', '+quando}

def hero_guides(items):
    out={}
    for hid in BANCO:
        mapa={}
        for it in items.values():
            if it.get('category') in ('weapon','vitality','spirit'):
                mapa[str(it['id'])]=hero_text(hid,it)
        out[str(hid)]=mapa
    return out


import json as _json
from pathlib import Path as _Path
for _f in sorted((_Path(__file__).parent/'perfis').glob('h*.json')):
    _d=_json.loads(_f.read_text(encoding='utf-8'));_i=int(_d['id'])
    PESOS[_i]=_d['pesos'];BANCO[_i]=_d['banco']
    OVERRIDES[_i]={k:tuple(v) for k,v in _d.get('overrides',{}).items()}
