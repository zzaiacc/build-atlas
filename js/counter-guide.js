(()=>{'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=(document.documentElement.getAttribute('data-hero-page')||new URLSearchParams(location.search).get('hero'));
if(!raw||!/^[0-9]+$/.test(raw))return;
const heroId=Number(raw);
const EN=!!(window.I18N&&window.I18N.lang==='en'),LK=EN?'en':'pt',LOC=EN?'en-US':'pt-BR';
const LAB=EN?{cooldown:'Cooldown',range:'Range',duration:'Duration',channel:'Channel',charges:'Charges',damage:'Damage',ult:'ULT',spirit:'spirit'}:{cooldown:'Recarga',range:'Alcance',duration:'Duração',channel:'Canalização',charges:'Cargas',damage:'Dano',ult:'ULT',spirit:'espírito'};
const UI=EN?{title:'How to counter',sub:n=>'Items that answer what '+n+' does best.',threat:'Watch out for',tip:'Game tip',empty:'No validated item counter for this hero.',souls:'souls'}:{title:'Como counterar',sub:n=>'Itens que respondem ao que '+n+' faz de melhor.',threat:'Cuidado com',tip:'Dica de jogo',empty:'Sem item específico validado para este herói.',souls:'almas'};
const API='https://api.deadlock-api.com/v1/assets/items?language=english';
const TR={'Rebuttal':'Refutação','Healbane':'Maldição Anticura','Reactive Barrier':'Barreira Reativa','Toxic Bullets':'Balas Tóxicas','Decay':'Degeneração','Counterspell':'Contrafeitiço','Warp Stone':'Pedra Errática','Cursed Relic':'Relíquia Amaldiçoada','Slowing Hex':'Feitiço Desacelerador','Dispel Magic':'Dissipador de Magias','Knockdown':'Nocaute','Indomitable':'Indomável','Suppressor':'Supressão','Disarming Hex':'Feitiço Desarmante','Silence Wave':'Onda Silenciadora','Monster Rounds':'Munição Mata-Monstro','Ricochet':'Ricochete','Metal Skin':'Pele de Aço','Debuff Reducer':'Redutor de Maléficios','Enduring Speed':'Velocidade Resiliente','Unstoppable':'Irrefreável','Ethereal Shift':'Troca Etérea','Crippling Headshot':'Tiro Debilitante na Cabeça','Spirit Resilience':'Resiliência Espiritual','Spellbreaker':'Quebra-Magias','Divine Barrier':'Barreira Divina','Tankbuster':'Antitanque','Siphon Bullets':'Balas Absorventes','Cold Front':'Frente Fria','Weakening Headshot':'Tiro Desconcertante','Phantom Strike':'Ataque Fantasma'};
const shown=name=>EN?name:(TR[name]||name);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^the\s+/,'').replace(/[^a-z0-9]+/g,'');
const nf=new Intl.NumberFormat(LOC);
const isW=c=>!!c&&/[\p{L}\p{N}]/u.test(c);
async function getJson(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||8000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
async function getFresh(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||8000);try{const r=await fetch(u,{signal:c.signal,cache:'no-cache'});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
function slot(x){const s=String(x.item_slot_type||'').toLowerCase();return s==='armor'?'vitality':(s==='weapon'||s==='vitality'||s==='spirit'?s:'')}
function cands(x){return [x.shop_image_webp,x.shop_image,x.image_webp,x.image].filter(u=>typeof u==='string'&&u.startsWith('https://'))}
function tile(name,cost){
  const li=el('li','bt-item');
  li.setAttribute('aria-label',name);
  const art=el('span','bt-art');
  li.append(art,el('span','bt-nm',name));
  li._art=art;li._cost=cost;
  return li;
}
function fill(li,x){
  const sl=slot(x);
  if(sl)li.classList.add(sl);
  li.tabIndex=0;li.dataset.iid=String(x.id);li.dataset.cost=String(li._cost);
  const list=cands(x);
  if(!list.length)return;
  const i=document.createElement('img');
  let k=0;
  i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';
  i.onerror=()=>{k++;if(k<list.length)i.src=list[k];else i.hidden=true};
  i.src=list[0];
  li._art.replaceChildren(i);
}
async function loadItems(){
  for(let n=0;n<2;n++){
    try{const j=await getJson(API,25000);if(Array.isArray(j))return j}catch(e){}
  }
  return null;
}
let M=null,pop=null,curEl=null,timer=null;
const AB=new WeakMap();
function setup(abil){
  const map=new Map();
  for(const a of abil){
    if(!a||!a.name)continue;
    for(const n of [a.name.en,a.name.pt]){
      if(typeof n==='string'&&n.length>2)map.set(n.replace(/\u2019/g,"'"),a);
    }
  }
  const names=[...map.keys()].sort((x,y)=>y.length-x.length);
  M=names.length?{map,names}:null;
}
function abEl(a,label){
  const name=(a.name&&(a.name[LK]||a.name.en))||label;
  const s=el('span','cg-ab');
  s.tabIndex=0;s.setAttribute('aria-label',name);
  if(typeof a.image==='string'&&a.image.startsWith('https://')){
    const i=document.createElement('img');i.src=a.image;i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';i.onerror=()=>{i.hidden=true};s.append(i);
  }
  s.append(document.createTextNode(name));
  AB.set(s,a);
  return s;
}
function rich(text){
  const f=document.createDocumentFragment();
  if(!M){f.append(document.createTextNode(text));return f}
  const t=text.replace(/\u2019/g,"'");
  let buf='',i=0;
  while(i<text.length){
    let hit=null;
    if(!isW(text[i-1])){
      for(const n of M.names){
        if(t.startsWith(n,i)&&!isW(text[i+n.length])){hit=n;break}
      }
    }
    if(hit){
      if(buf){f.append(document.createTextNode(buf));buf=''}
      f.append(abEl(M.map.get(hit),text.slice(i,i+hit.length)));
      i+=hit.length;
    }else{buf+=text[i];i++}
  }
  if(buf)f.append(document.createTextNode(buf));
  return f;
}
function statText(s){
  const o={maximumFractionDigits:2},v=Number(s.v).toLocaleString(LOC,o);
  if(s.k==='damage')return v+(s.s?' +'+Number(s.s).toLocaleString(LOC,o)+'× '+LAB.spirit:'');
  return v+(s.u||'');
}
function place(t){
  if(!pop||pop.hidden)return;
  const r=t.getBoundingClientRect(),g=10,m=8;
  pop.style.left='0px';pop.style.top='0px';
  const w=pop.offsetWidth,h=pop.offsetHeight,vw=window.innerWidth,vh=window.innerHeight;
  let x=r.left+r.width/2-w/2,y=r.bottom+g;
  if(y+h>vh-m)y=r.top-g-h;
  x=Math.min(Math.max(m,x),Math.max(m,vw-w-m));
  y=Math.min(Math.max(m,y),Math.max(m,vh-h-m));
  pop.style.left=Math.round(x)+'px';pop.style.top=Math.round(y)+'px';
}
function showAb(t){
  const a=AB.get(t);
  if(!a)return;
  if(!pop){pop=el('div','cg-pop');pop.setAttribute('role','tooltip');pop.hidden=true;document.body.append(pop)}
  curEl=t;
  const name=(a.name&&(a.name[LK]||a.name.en))||t.textContent;
  const head=el('div','cg-pop-head');
  if(typeof a.image==='string'&&a.image.startsWith('https://')){
    const i=document.createElement('img');i.src=a.image;i.alt='';i.referrerPolicy='no-referrer';i.onerror=()=>{i.hidden=true};head.append(i);
  }
  const info=el('div','cg-pop-info');
  info.append(el('strong','',name));
  if(a.slot===4)info.append(el('span','cg-pop-chip',LAB.ult));
  head.append(info);
  const kids=[head];
  const desc=a.desc&&(a.desc[LK]||a.desc.en);
  if(desc)kids.push(el('p','cg-pop-desc',desc));
  if(Array.isArray(a.stats)&&a.stats.length){
    const ul=el('ul','cg-pop-stats');
    a.stats.forEach(s=>{const li=el('li');li.append(el('span','',LAB[s.k]||s.k),el('b','',statText(s)));ul.append(li)});
    kids.push(ul);
  }
  pop.replaceChildren(...kids);
  pop.hidden=false;place(t);
}
function hidePop(){clearTimeout(timer);curEl=null;if(pop)pop.hidden=true}
const hit=e=>e.target&&e.target.closest?e.target.closest('.cg-ab'):null;
document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse')return;
  const t=hit(e);if(!t||t===curEl)return;
  clearTimeout(timer);timer=setTimeout(()=>showAb(t),80);
});
document.addEventListener('pointerout',e=>{
  if(e.pointerType!=='mouse')return;
  const t=hit(e);if(!t)return;
  if(e.relatedTarget&&t.contains(e.relatedTarget))return;
  hidePop();
});
document.addEventListener('focusin',e=>{const t=hit(e);if(t)showAb(t)});
document.addEventListener('focusout',e=>{if(hit(e))hidePop()});
document.addEventListener('click',e=>{
  const t=hit(e);
  if(t&&(e.pointerType==='touch'||e.pointerType==='pen')){if(curEl===t)hidePop();else showAb(t);return}
  if(!t)hidePop();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePop()});
window.addEventListener('scroll',hidePop,true);
window.addEventListener('resize',hidePop);
async function loadAbil(){
  try{const d=await getFresh('data/skills/'+heroId+'.json');return d&&d.schema===1&&Array.isArray(d.abilities)?d.abilities:[]}catch(e){return[]}
}
async function run(){
  const list=document.getElementById('pr-list');
  if(!list)return;
  const [g,hs,abil]=await Promise.all([getFresh('data/counter-guide.json'),getFresh('heroes.json'),loadAbil()]);
  const hero=(hs.heroes||[]).find(h=>h&&h.id===heroId);
  if(!hero||!g||!g.heroes)return;
  const key=Object.keys(g.heroes).find(k=>norm(k)===norm(hero.name));
  if(!key)return;
  const e=g.heroes[key];
  setup(abil);
  const sec=el('section','cg-root'),card=el('article','cg-card');
  sec.setAttribute('aria-labelledby','cg-title');
  const h2=el('h2','cg-title',UI.title);h2.id='cg-title';
  card.append(h2,el('p','cg-sub',UI.sub(hero.name)));
  const threat=el('div','cg-threat'),tp=el('p');
  tp.append(rich(e.m));
  threat.append(el('b','',UI.threat),tp);
  card.append(threat);
  const tiles=[],groups=new Map();
  (e.i||[]).forEach(r=>{if(!groups.has(r[0]))groups.set(r[0],[]);groups.get(r[0]).push(r)});
  const costs=[...groups.keys()].sort((a,b)=>a-b);
  costs.forEach(c=>{
    const tier=el('section','cg-tier'),h=el('h3','cg-tier-h'),s=document.createElement('img'),rows=el('div','cg-rows');
    h.setAttribute('aria-label',nf.format(c)+' '+UI.souls);
    s.src='assets/soul.svg';s.alt='';s.onerror=()=>{s.hidden=true};
    h.append(s,document.createTextNode(nf.format(c)));
    groups.get(c).forEach(r=>{
      const row=el('div','cg-row'),ul=el('ul','bt-items cg-one'),why=el('p','cg-why'),li=tile(shown(r[1]),r[0]);
      tiles.push([li,r[1]]);
      ul.append(li);
      why.append(rich(r[2]));
      row.append(ul,why);
      rows.append(row);
    });
    tier.append(h,rows);
    card.append(tier);
  });
  if(!costs.length)card.append(el('p','cg-empty',UI.empty));
  if(e.tip){const t=el('div','cg-tip'),p=el('p');p.append(rich(e.tip));t.append(el('b','',UI.tip),p);card.append(t)}
  if(e.note){const n=el('p','cg-note');n.append(rich(e.note));card.append(n)}
  sec.append(card);
  list.after(sec);
  if(!tiles.length)return;
  const items=await loadItems();
  if(!items)return;
  const byName=new Map();
  for(const x of items){
    if(!x||typeof x.id!=='number'||!x.name||x.disabled)continue;
    if(x.type&&x.type!=='upgrade')continue;
    const k=norm(x.name);
    if(!byName.has(k)||(!cands(byName.get(k)).length&&cands(x).length))byName.set(k,x);
  }
  tiles.forEach(([li,name])=>{
    let x=byName.get(norm(name));
    if(!x&&TR[name]){const c=byName.get(norm(TR[name]));if(c&&c.cost===li._cost)x=c}
    if(x)fill(li,x);
    else console.warn('Counter guide: item sem correspondência no catálogo:',name);
  });
}
run().catch(()=>{});
})();
