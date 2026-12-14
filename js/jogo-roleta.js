// Roleta de Desafios: sorteia um herói e uma regra pra jogar a próxima partida.
(async()=>{
'use strict';
const root=document.getElementById('jg-game');if(!root||!window.JG)return;
const {T,el,heroes,portrait,shuffle,share,toast}=JG;
const list=await heroes().catch(()=>[]);
if(!list.length){root.append(el('p','jg-note',T('Não deu pra carregar os heróis.','Could not load heroes.')));return}
const RULES=[
  ['Só itens de arma','Gun items only'],
  ['Só itens de espírito','Spirit items only'],
  ['Só itens de vitalidade','Vitality items only'],
  ['Nenhum item ativo','No active items'],
  ['Só itens de 800 e de 6.400 almas','Only 800 and 6,400 soul items'],
  ['Compre os itens na ordem da loja, da esquerda pra direita','Buy items in shop order, left to right'],
  ['Proibido usar tirolesa','No zip lines'],
  ['Toda luta começa com um soco forte','Every fight starts with a heavy melee'],
  ['Sem usar a habilidade 1','No ability 1'],
  ['Upa uma habilidade até o máximo antes de tocar nas outras','Max one ability before touching the others'],
  ['Ult só depois da sua primeira morte','No ult until your first death'],
  ['Copie a build mais jogada do herói no Deadlove, sem trocar nada','Copy the hero’s most played Deadlove build, no changes'],
  ['Compre 2 itens que ajudam aliados antes de 20 minutos','Buy 2 ally-support items before 20 minutes'],
  ['Depois de cada morte, troque de lane','Switch lanes after every death'],
  ['Nada de voltar pra base pra curar: só cura de item ou habilidade','No going back to heal: item or ability healing only'],
  ['Sem itens de mais de 3.200 almas','No items above 3,200 souls'],
];
const CELL=96,GAP=10,REPEAT=6;
const head=el('div','rl-mode');
let withRule=true;
const tg=el('button','rl-toggle is-on',T('Herói + desafio','Hero + challenge'));tg.type='button';
const t2=el('button','rl-toggle',T('Só herói','Hero only'));t2.type='button';
tg.onclick=()=>{withRule=true;tg.classList.add('is-on');t2.classList.remove('is-on')};
t2.onclick=()=>{withRule=false;t2.classList.add('is-on');tg.classList.remove('is-on')};
head.append(tg,t2);
const win=el('div','rl-window');const strip=el('div','rl-strip');win.append(strip,el('span','rl-marker'));
const spin=el('button','jg-btn jg-btn-main rl-spin',T('Girar','Spin'));spin.type='button';
const out=el('div','rl-out');
root.append(head,win,spin,out);

let seq=[];
function build(){
  seq=[];for(let i=0;i<REPEAT;i++)seq.push(...shuffle(list));
  strip.replaceChildren(...seq.map(h=>{const c=el('div','rl-cell');c.append(portrait(h),el('span',null,h.name));return c}));
  strip.style.transition='none';strip.style.transform='translateX(0)';
}
build();
let busy=false;
spin.onclick=()=>{
  if(busy)return;busy=true;spin.disabled=true;out.replaceChildren();
  build();void strip.offsetWidth;
  const target=Math.floor(seq.length*0.75)+Math.floor(Math.random()*list.length*0.5);
  const hero=seq[target];
  const center=win.clientWidth/2-CELL/2;
  const x=-(target*(CELL+GAP))+center;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  strip.style.transition=reduce?'none':'transform 4.2s cubic-bezier(.12,.75,.15,1)';
  strip.style.transform=`translateX(${x}px)`;
  setTimeout(()=>{
    busy=false;spin.disabled=false;
    strip.children[target].classList.add('is-hit');
    const rule=withRule?RULES[Math.floor(Math.random()*RULES.length)]:null;
    const card=el('div','rl-card');
    card.append(portrait(hero,'gloat'));
    const txt=el('div');
    txt.append(el('span','jg-kicker',T('Seu herói','Your hero')),el('h2',null,hero.name));
    if(rule){txt.append(el('span','jg-kicker rl-k2',T('Desafio','Challenge')),el('p','rl-rule',T(rule[0],rule[1])))}
    const lk=el('a','jg-link',T('Ver guia e builds','See guide and builds'));lk.href='hero.html?hero='+hero.id;txt.append(lk);
    card.append(txt);
    const sh=el('button','jg-btn',T('Compartilhar','Share'));sh.type='button';
    sh.onclick=async()=>{const r=await share(T(`Roleta do Deadlove: vou de ${hero.name}`,`Deadlove roulette: I’m playing ${hero.name}`)+(rule?' · '+T(rule[0],rule[1]):'')+'\n'+location.origin+location.pathname);if(r==='copied')toast(T('Copiado!','Copied!'))};
    out.append(card,sh);
  },reduce?50:4300);
};
})();
