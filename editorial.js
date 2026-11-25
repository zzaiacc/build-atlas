/* Sugestões editoriais em revisão, sem horários observados. */
(() => {
const rows = [
[3862866912,'Early','Pode trocar','Ajuda a recuperar vida entre as trocas e ficar na lane.','Se o poke está te mandando pra base. Não vai te salvar de um combo inteiro.'],
[1998374645,'Early','Pode trocar','Dá dano extra quando sua habilidade cumpre o gatilho do item.','Se você consegue ativar o efeito nas trocas. Não conte com Affliction para isso.'],
[1976391348,'Early / Mid','Controle','Dano em área e slow pra dificultar a fuga de quem está perto.','Se você chega no alvo, mas ele escapa antes de terminar o combo.'],
[1009965641,'Early','Economia','Entra no plano de farm desta referência, junto de Cultist Sacrifice.','Se vai investir em economia. Não é compra obrigatória.'],
[709540378,'Mid','Pode trocar','Usa um NPC inimigo pra gerar recursos e ganhar um buff temporário.','Se você vai usar o ativo com frequência. Não serve para mirar em heróis.'],
[1342610602,'Early','Pode trocar','Mais dano de arma quando você joga perto do alvo.','Se dá pra encaixar os tiros de perto sem se entregar.'],
[600033864,'Mid','Entrada','Ajuda a escolher por onde entrar na fight antes de começar a troca.','Se falta acesso aos alvos. Planeje antes: o catálogo bloqueia o uso por 5s após ataque de herói.'],
[3970837787,'Early / Mid','Condicional','Dá Spirit e redução de cooldown enquanto sua vida está alta.','Se você entra saudável nas trocas. O catálogo exige mais de 65% de vida.'],
[2121044373,'Mid','Dano','Adiciona dano quando a habilidade cumpre o gatilho. O catálogo diz que esse dano extra ignora resistência espiritual.','Se seu combo ativa o efeito com frequência. Affliction não deve ser contado como gatilho.'],
[2081037738,'Early / Mid','Amplificação','Dano espiritual válido reduz a resistência espiritual do alvo.','Se você consegue acertar várias fontes de dano em sequência. Não conte com Affliction para aplicar.'],
[343572757,'Late','Dano','Cumpriu o gatilho de dano espiritual? Vem explosão, queimadura e redução de cura no alvo.','Se seu combo ativa o efeito com consistência. Há cooldown por alvo; Affliction não deve ser contado como gatilho.'],
[3261353684,'Mid','Cooldown','Suas habilidades voltam mais cedo.','Se você perde oportunidades porque o kit ainda está em cooldown.'],
[915014646,'Late','Cooldown','Investe mais em cooldown de habilidades e itens, segundo o catálogo.','Se a espera pelo kit e pelos ativos está travando suas próximas jogadas.'],
[7409189,'Early / Mid','Em revisão','A ideia aqui é investir em Spirit pra fortalecer o kit.','Se você já acerta o combo e precisa de mais impacto. Os atributos ainda precisam de checagem.'],
[2519598785,'Late','Em revisão','A proposta é investir mais em Spirit.','Se falta poder no combo, não uma resposta urgente pra sobreviver. Atributos ainda em checagem.'],
[2717651715,'Mid / Late','Utilidade','Faz efeitos compatíveis de habilidades e itens durarem mais.','Se prolongar um efeito específico ajuda seu plano. Mais duração não significa mais dano em todo caso.'],
[1193964439,'Mid / Late','Utilidade','Amplia alcance e área dos efeitos compatíveis.','Se os alvos ficam na beirada e você não consegue pegar com o efeito. Confira quais ferramentas recebem o bônus.'],
[3005970438,'Late','Amplificação','Acumula amplificação do seu dano espiritual com aplicações válidas no alvo.','Se você consegue continuar aplicando dano. Não conte com Affliction para gerar efeitos de item.'],
[3812615317,'Late','Controle','Explosão em área com dano espiritual, congelamento e slow.','Se segurar os alvos ajuda mais a fight do que comprar só dano.'],
[3731635960,'Situacional','Em revisão','A proposta é responder a efeitos negativos que podem ser removidos.','Antes de comprar, confirme se remove o efeito que está te atrapalhando e se pode ser usado naquela situação.'],
[3361811174,'Situacional','Em revisão','A proposta é ganhar uma chance contra dano letal.','Se você morre antes de reagir. O funcionamento e as condições ainda precisam de checagem.'],
[951866250,'Situacional','Em revisão','A proposta é responder a certos controles com proteção.','Confirme antes se o controle que te para está coberto pelo item.'],
[2533252781,'Situacional','Defesa','Abre uma janela curta de invulnerabilidade.','Se você consegue antecipar o dano e apertar o ativo a tempo. Não é saída garantida de qualquer controle.']
];
const pending = new Set([1009965641,7409189,2519598785,3731635960,3361811174,951866250]);
const items = window.BUILD_ATLAS.items;
const map = new Map(items.map(i => [i.id,i]));
if (map.size !== items.length || rows.length !== items.length || new Set(rows.map(r=>r[0])).size !== rows.length || rows.some(r=>!map.has(r[0]))) throw Error('Catálogo incompatível com a revisão.');
for (const [id,phase,role,why,when] of rows) {
 const i=map.get(id); Object.assign(i,{phase,role,why,when});
 i.keep='Enquanto ajuda no seu plano e não falta espaço pra resolver um problema mais urgente.';
 i.swap='Com os slots cheios, compare o impacto deste item com o que está faltando na próxima fight. Não venda no automático.';
 i.options='Falta dano? Compare as opções de Dano. Falta alcance ou controle? Veja Área e duração ou Controle e mobilidade. Precisa sobreviver? Confira os defensivos opcionais. Não são trocas equivalentes nem obrigatórias.';
 i.note=pending.has(id)?'Descrição incompleta no arquivo importado. Efeitos, atributos e restrições ainda precisam de checagem.':'';
}
Object.assign(map.get(709540378),{keep:'Enquanto você aproveita o ativo e o buff ainda faz diferença. Não é só um item contra minions.',swap:'Full build e precisando de espaço? É candidato a sair se um item de combate ou defesa resolve melhor a próxima fight. Leve o buff em conta antes de vender.',options:'Precisando evitar dano por uma janela curta? Compare Ethereal Shift. Para duração, área ou cooldown, confira Superior Duration, Greater Expansion e Transcendent Cooldown. São alternativas editoriais por necessidade, não trocas 1 por 1 garantidas.'});
map.get(3812615317).note='A relação de evolução com Cold Front ainda não foi validada nesta revisão.';
map.get(1009965641).note+=' A relação de componente com Cultist Sacrifice está em revisão neste catálogo.';
window.BUILD_ATLAS.editorial_revision='2026-11-25.2';
})();
