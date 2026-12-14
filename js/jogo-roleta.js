// Roleta de Desafios: sorteia um herói e um desafio pra próxima partida.
// Dificuldade escolhível (Leve, Médio, Insano). Alguns desafios sorteiam uma habilidade do próprio herói.
(async()=>{
'use strict';
const root=document.getElementById('jg-game');if(!root||!window.JG)return;
const {T,el,heroes,portrait,skills,shuffle,share,toast,EN}=JG;
const list=await heroes().catch(()=>[]);
if(!list.length){root.append(el('p','jg-note',T('Não deu pra carregar os heróis.','Could not load heroes.')));return}

// [dificuldade 1-3, categoria, pt, en]. {hab} = habilidade sorteada do herói (1 a 3).
const RULES=[
  [1,'item','Copie a build mais jogada do herói no Deadlove, sem trocar nada','Copy the hero’s most played Deadlove build, no changes'],
  [1,'item','Compre 2 itens que ajudam aliados antes dos 20 minutos','Buy 2 items that help allies before 20 minutes'],
  [1,'item','Tenha pelo menos um item de cada categoria antes dos 15 minutos','Own at least one item of each category before 15 minutes'],
  [1,'hab','Upa {hab} até o máximo antes de tocar nas outras','Max {hab} before touching the others'],
  [1,'luta','Toda luta começa com um soco forte','Every fight starts with a heavy melee'],
  [1,'luta','Termine a partida com mais assistências do que abates','Finish with more assists than kills'],
  [1,'luta','Nada de voltar pra base pra curar: só cura de item ou habilidade','No going back to heal: item or ability healing only'],
  [1,'mov','Proibido usar tirolesa depois dos 10 minutos','No zip lines after 10 minutes'],
  [2,'item','Só itens de arma','Gun items only'],
  [2,'item','Só itens de espírito','Spirit items only'],
  [2,'item','Só itens de vitalidade','Vitality items only'],
  [2,'item','Nenhum item ativo','No active items'],
  [2,'item','Sem itens de mais de 3.200 almas','No items above 3,200 souls'],
  [2,'hab','Proibido usar {hab}','You can’t use {hab}'],
  [2,'hab','Ult só depois da sua primeira morte','No ult until your first death'],
  [2,'mov','Proibido usar tirolesa a partida inteira','No zip lines the whole match'],
  [2,'mov','Proibido dar dash (pulo e deslize liberados)','No dashing (jumps and slides are fine)'],
  [2,'luta','Depois de cada morte, troque de lane','Switch lanes after every death'],
  [3,'item','Só itens de 800 e de 6.400 almas','Only 800 and 6,400 soul items'],
  [3,'item','Compre os itens na ordem da loja, da esquerda pra direita','Buy items in shop order, left to right'],
  [3,'item','No máximo 4 itens a partida inteira','At most 4 items the whole match'],
  [3,'hab','{hab} é a única habilidade que você pode upar','{hab} is the only ability you can upgrade'],
  [3,'hab','Nunca use a ult','Never use your ult'],
  [3,'luta','Só corpo a corpo: nada de atirar em heróis','Melee only: no shooting at heroes'],
  [3,'luta','Se morrer 3 vezes antes dos 15 minutos, joga o resto só de corpo a corpo','Die 3 times before 15 minutes and you play the rest melee only'],
];
const LV=[null,{k:'leve',pt:'Leve',en:'Easy'},{k:'medio',pt:'Médio',en:'Medium'},{k:'insano',pt:'Insano',en:'Insane'}];
const CAT={item:['Itens','Items'],hab:['Habilidade','Ability'],luta:['Luta','Combat'],mov:['Movimento','Movement']};
const CAT_IC={
  item:'<path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  hab:'<path d="M12 3l2.4 5.6 6 .5-4.6 3.9 1.4 5.9L12 15.8 6.8 18.9l1.4-5.9L3.6 9.1l6-.5z"/>',
  luta:'<path d="M14.5 4.5l5 5-9 9h-5v-5z"/><path d="M4 20l3-3"/>',
  mov:'<path d="M13 4a2 2 0 1 0 0 .1M9 21l2-6 3 3v3M7 12l3-3 3 1 2 3h3"/>'
};
const icon=k=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.innerHTML=CAT_IC[k];return s};

// ---------- topo: dificuldade ----------
let level=0; // 0 = qualquer, -1 = sem desafio, 1..3
const modes=[[0,T('Qualquer','Any'),'any'],[1,T('Leve','Easy'),'leve'],[2,T('Médio','Medium'),'medio'],[3,T('Insano','Insane'),'insano'],[-1,T('Só herói','Hero only'),'none']];
const head=el('div','rl-mode');head.setAttribute('role','radiogroup');head.setAttribute('aria-label',T('Dificuldade do desafio','Challenge difficulty'));
const btns=modes.map(([v,label,k])=>{const b=el('button','rl-toggle lv-'+k+(v===level?' is-on':''),label);b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',String(v===level));
  b.onclick=()=>{level=v;btns.forEach((x,i)=>{const on=modes[i][0]===v;x.classList.toggle('is-on',on);x.setAttribute('aria-checked',String(on))})};return b});
head.append(...btns);

// ---------- faixa de retratos ----------
const CELL=96,GAP=10,REPEAT=6;
const win=el('div','rl-window');const strip=el('div','rl-strip');win.append(strip,el('span','rl-marker'));
const spin=el('button','jg-btn jg-btn-main rl-spin',T('Girar','Spin'));spin.type='button';
const out=el('div','rl-out');out.setAttribute('aria-live','polite');
root.append(head,win,spin,out);

let seq=[],cells=[];
function build(){
  seq=[];for(let i=0;i<REPEAT;i++)seq.push(...shuffle(list));
  cells=seq.map(h=>{const c=el('div','rl-cell');c.append(portrait(h),el('span',null,h.name));return c});
  strip.replaceChildren(...cells);
  strip.style.transition='none';strip.style.transform='translateX(0)';
}
build();

// destaca o retrato que está passando no marcador enquanto gira
let raf=0,lastI=-1;
function track(){
  const m=getComputedStyle(strip).transform;let x=0;
  if(m&&m!=='none'){const v=m.match(/matrix\(([^)]+)\)/);if(v)x=parseFloat(v[1].split(',')[4])||0}
  const i=Math.round((win.clientWidth/2-CELL/2-x)/(CELL+GAP));
  if(i!==lastI){if(cells[lastI])cells[lastI].classList.remove('is-center');if(cells[i])cells[i].classList.add('is-center');lastI=i}
  raf=requestAnimationFrame(track);
}

const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let hero=null,rule=null,busy=false;

function pickRule(){
  if(level===-1)return null;
  const pool=RULES.filter(r=>!level||r[0]===level);
  return pool[Math.floor(Math.random()*pool.length)];
}
async function ruleText(r,h){
  let pt=r[2],en=r[3];
  if(pt.includes('{hab}')){
    const ab=(await skills(h.id)).filter(a=>a.slot>=1&&a.slot<=3);
    const a=ab[Math.floor(Math.random()*ab.length)];
    const nm=a?(EN?a.name.en:a.name.pt):T('a habilidade 1','ability 1');
    return {text:T(pt,en).replace('{hab}',nm),ab:a};
  }
  return {text:T(pt,en),ab:null};
}

function spinHero(){
  return new Promise(res=>{
    build();void strip.offsetWidth;
    const target=Math.floor(seq.length*0.75)+Math.floor(Math.random()*list.length*0.5);
    const x=-(target*(CELL+GAP))+(win.clientWidth/2-CELL/2);
    const fast=reduce();
    strip.style.transition=fast?'none':'transform 4.2s cubic-bezier(.12,.75,.15,1)';
    strip.style.transform=`translateX(${x}px)`;
    cancelAnimationFrame(raf);lastI=-1;if(!fast)raf=requestAnimationFrame(track);
    setTimeout(()=>{cancelAnimationFrame(raf);cells.forEach(c=>c.classList.remove('is-center'));cells[target].classList.add('is-hit');res(seq[target])},fast?50:4300);
  });
}

// cartão do resultado
const card=el('div','rl-card');
const pic=el('div','rl-pic');
const info=el('div','rl-info');
const heroName=el('h2');
const ruleBox=el('div','rl-rulebox');
const link=el('a','jg-link',T('Ver guia e builds','See guide and builds'));
const actions=el('div','rl-actions');
const reH=el('button','jg-btn',T('Trocar herói','New hero'));reH.type='button';
const reR=el('button','jg-btn',T('Trocar desafio','New challenge'));reR.type='button';
const sh=el('button','jg-btn jg-btn-main',T('Compartilhar','Share'));sh.type='button';
actions.append(reH,reR,sh);
info.append(el('span','jg-kicker',T('Seu herói','Your hero')),heroName,link);
card.append(pic,info);

function showHero(){
  pic.replaceChildren(portrait(hero,'gloat'));
  card.style.setProperty('--hc',hero.color||'#e9d8a6');
  heroName.textContent=hero.name;link.href=window.heroUrl?heroUrl(hero.id):'hero.html?hero='+hero.id;
}
async function showRule(animate){
  rule=pickRule();ruleBox.replaceChildren();
  if(!rule){ruleBox.hidden=true;reR.hidden=true;return}
  ruleBox.hidden=false;reR.hidden=false;
  const lv=LV[rule[0]];
  ruleBox.className='rl-rulebox lv-'+lv.k;
  const top=el('div','rl-rtop');
  const badge=el('span','rl-lv',T(lv.pt,lv.en));
  const cat=el('span','rl-cat');cat.append(icon(rule[1]),document.createTextNode(T(...CAT[rule[1]])));
  top.append(el('span','jg-kicker',T('Desafio','Challenge')),badge,cat);
  const txt=el('p','rl-rule');
  ruleBox.append(top,txt);
  const {text,ab}=await ruleText(rule,hero);
  const finish=()=>{txt.textContent='';
    if(ab&&ab.image){const parts=text.split(EN?ab.name.en:ab.name.pt);txt.append(document.createTextNode(parts[0]));const tag=el('span','rl-ab');const im=new Image();im.src=ab.image;im.alt='';tag.append(im,document.createTextNode(EN?ab.name.en:ab.name.pt));txt.append(tag,document.createTextNode(parts.slice(1).join('')))}
    else txt.textContent=text;
    ruleBox.classList.add('is-in');rule.text=text};
  if(!animate||reduce()){finish();return}
  // efeito de caça-níquel no texto antes de parar
  ruleBox.classList.remove('is-in');txt.classList.add('is-rolling');
  const pool=RULES.filter(r=>!level||r[0]===level).map(r=>T(r[2],r[3]).replace('{hab}','???'));
  let n=0;await new Promise(res=>{const t=setInterval(()=>{txt.textContent=pool[Math.floor(Math.random()*pool.length)];if(++n>12){clearInterval(t);res()}},70)});
  txt.classList.remove('is-rolling');finish();
}
async function go(){
  if(busy)return;busy=true;spin.disabled=true;reH.disabled=true;reR.disabled=true;
  out.replaceChildren();
  hero=await spinHero();
  showHero();out.append(card,actions);card.classList.remove('is-in');void card.offsetWidth;card.classList.add('is-in');
  info.insertBefore(ruleBox,link);
  await showRule(true);
  busy=false;spin.disabled=false;reH.disabled=false;reR.disabled=false;
  spin.textContent=T('Girar de novo','Spin again');
}
spin.onclick=go;
reH.onclick=async()=>{if(busy)return;busy=true;reH.disabled=reR.disabled=spin.disabled=true;hero=await spinHero();showHero();if(rule&&rule[2].includes('{hab}'))await showRule(false);busy=false;reH.disabled=reR.disabled=spin.disabled=false};
reR.onclick=async()=>{if(busy)return;busy=true;reR.disabled=true;await showRule(true);busy=false;reR.disabled=false};
sh.onclick=async()=>{
  const lv=rule?LV[rule[0]]:null;
  const r=await share(T(`Roleta do Deadlove: vou de ${hero.name}`,`Deadlove roulette: I’m playing ${hero.name}`)+(rule?`\n${T('Desafio','Challenge')} (${T(lv.pt,lv.en)}): ${rule.text}`:'')+'\n'+location.origin+location.pathname);
  if(r==='copied')toast(T('Copiado!','Copied!'));
};
})();
