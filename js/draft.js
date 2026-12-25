(()=>{
'use strict';
const API='https://api.deadlock-api.com/v1/';
const EN=!!(window.I18N&&window.I18N.lang==='en');
const SLOTS=6,MIN_PICK=0.08;
const T=EN?{
title:'Counter draft',sub:'Set the enemy team and get the right build for the match.',
me:'Your hero',foes:'Enemy team',pick:'Choose',foe:'Enemy',remove:'Remove',clear:'Clear',share:'Copy link',copied:'Link copied',
pickTitle:'Choose a hero',done:'Done',search:'Search hero',none:'No hero found.',
empty:'Pick your hero and add the enemies to see the items that answer their team.',
fit:'Fits your hero',other:'Other options',all:'Recommended items',
use:p=>'Your hero buys it in '+p+' of matches',rare:'Your hero rarely buys it',
noItems:'No validated item counter against this team.',noGuide:'No validated item counter for: ',
since:d=>'Hero usage: matches since '+d+'.',fail:'Could not load the data right now.',loading:'Loading…',souls:'souls',
counters:(n,t)=>'Counters '+n+' of '+t+' enemies',
builds:n=>'Builds',unpickTip:'Click to remove this hero',
you:'You',vs:'VS',start:'Pick your hero',onlyFoes:'Just the enemy team',
s1:'Your hero',s2:'The 6 enemies',s3:'What to buy, in order',
addFoes:'Add the enemy team',hardest:h=>'Toughest matchups for '+h,
match:'Matchups',filter:'Filter by enemy',avg:p=>'Your WR: '+p,allF:'All',
wrTip:(h,p)=>'Your win rate against '+h+': '+p,noData:'no data',
plan:'Buy plan',planSub:'The best answer at each stage against this team. Tap to see why.',pickTag:'Priority',
phase:'By phase',more:n=>'+'+n+' outside your build',less:'Hide',tipVs:h=>'Against '+h,
sum:(n,f)=>n+' items answer this team'+(f?' · '+f+' fit your hero':''),
onlyHere:(n,h)=>n+' items answer '+h,removeHero:'Remove',shareOk:'Shared',
bTitle:'Your build for this match',bSub:(h,c)=>c?h+' core + '+c+' counter'+(c>1?'s':'')+'.':h+' core. This team needs no extra counter.',
bPub:'In-game build ID',bSim:(n,t)=>'Has '+n+' of your '+t+' items',bMatches:(m,w)=>m+' matches · '+w+' WR',bSwap:'Missing from it:',bHow:'Shop (B) → Builds → search the ID',
bCopy:'Copy ID',bCopied:'Copied!',bList:'Copy list',bListOk:'List copied',bAlso:'Already in your build and answers the enemy:',bEvolves:n=>'becomes '+n,
bG:['Lane','Early','Mid','Late'],bCounter:'Counter',bNone:'This team needs no extra counter: your core already covers it.',
bWhy:'Counters',colBuild:'Your build',colCounters:'Counters by enemy',goldNote:'Gold = in your build and also a counter',allAns:'Every counter',showAll:n=>'See every counter ('+n+')',hideAll:'Hide counters',heroBuilds:h=>h+' builds →'
}:{
title:'Counter draft',sub:'Monte o time inimigo e pegue a build certa pra partida.',
me:'Seu herói',foes:'Time inimigo',pick:'Escolher',foe:'Inimigo',remove:'Remover',clear:'Limpar',share:'Copiar link',copied:'Link copiado',
pickTitle:'Escolher herói',done:'Concluir',search:'Buscar herói',none:'Nenhum herói encontrado.',
empty:'Escolha seu herói e adicione os inimigos para ver os itens que respondem ao time.',
fit:'Combinam com seu herói',other:'Outras opções',all:'Itens recomendados',
use:p=>'Seu herói compra em '+p+' das partidas',rare:'Seu herói raramente compra',
noItems:'Nenhum item validado contra este time.',noGuide:'Sem counter de item validado: ',
since:d=>'Uso do herói: partidas desde '+d+'.',fail:'Não foi possível carregar os dados agora.',loading:'Carregando…',souls:'almas',
counters:(n,t)=>'Responde a '+n+' de '+t+' inimigos',
builds:n=>'Builds',unpickTip:'Clique para remover este herói',
you:'Você',vs:'VS',start:'Escolher meu herói',onlyFoes:'Só o time inimigo',
s1:'Seu herói',s2:'Os 6 inimigos',s3:'O que comprar, em ordem',
addFoes:'Adicionar o time inimigo',hardest:h=>'Confrontos mais difíceis do '+h,
match:'Matchups',filter:'Filtrar por inimigo',avg:p=>'Seu WR: '+p,allF:'Todos',
wrTip:(h,p)=>'Sua taxa de vitória contra '+h+': '+p,noData:'sem dados',
plan:'Plano de compra',planSub:'A melhor resposta de cada fase contra esse time. Toque para ver o porquê.',pickTag:'Prioridade',
phase:'Por fase',more:n=>'+'+n+' fora da sua build',less:'Esconder',tipVs:h=>'Contra '+h,
sum:(n,f)=>n+' itens respondem a esse time'+(f?' · '+f+' combinam com seu herói':''),
onlyHere:(n,h)=>n+' itens respondem a '+h,removeHero:'Remover',shareOk:'Compartilhado',
bTitle:'Sua build pra essa partida',bSub:(h,c)=>c?'Core do '+h+' + '+c+' counter'+(c>1?'s':'')+'.':'Core do '+h+'. Esse time não pede counter extra.',
bPub:'ID da build no jogo',bSim:(n,t)=>'Tem '+n+' dos '+t+' itens da sua build',bMatches:(m,w)=>m+' partidas · '+w+' WR',bSwap:'Essa build não tem:',bHow:'Loja (B) → Builds → busca pelo ID',
bCopy:'Copiar ID',bCopied:'Copiado!',bList:'Copiar lista',bListOk:'Lista copiada',bAlso:'Já está na sua build e responde:',bEvolves:n=>'vira '+n,
bG:['Lane','Early','Mid','Late'],bCounter:'Counter',bNone:'Esse time não pede counter extra: o seu núcleo já responde.',
bWhy:'Counters',colBuild:'Sua build',colCounters:'Counters por inimigo',goldNote:'Dourado = está na sua build e também é counter',allAns:'Todos os counters',showAll:n=>'Ver todos os counters ('+n+')',hideAll:'Esconder counters',heroBuilds:h=>'Builds do '+h+' →'
};
const LOC=EN?'en-US':'pt-BR';
const nf=new Intl.NumberFormat(LOC);
const FKEY='deadlove-favoritos';
function favIds(){try{const a=JSON.parse(localStorage.getItem(FKEY)||'[]');return Array.isArray(a)?a.filter(Number.isInteger).slice(0,3):[]}catch(e){return[]}}
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^the\s+/,'').replace(/[^a-z0-9]+/g,'');
const state={me:null,foes:Array(SLOTS).fill(null),filter:null};
const openMore=new Set(),topCache=new Map(),classId=new Map();
let NAMES=null,LINES=null,showAll=false;
let VS=null;
const byId=new Map(),faces=new Map(),crit=new Map(),usage=new Map(),guide=new Map(),openKeys=new Set();
let rmBtn=null,heroes=[],pal={},catalog=null,catalogById=null,focusKey=null,target=null,dlg=null,search=null,grid=null,emptyMsg=null,ttl=null,strip=null,doneBtn=null;
async function getJson(u,ms,fresh){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||12000);
  try{const r=await fetch(u,{signal:c.signal,cache:fresh?'no-cache':'default'});if(!r.ok)throw new Error(String(r.status));return await r.json()}
  finally{clearTimeout(t)}
}
async function loadHeroes(){
  const j=await getJson('heroes.json',10000,true),list=(j&&j.heroes)||[];
  heroes=list.filter(h=>h&&Number.isInteger(h.id)&&h.name).map(h=>({id:h.id,name:h.name}));
  heroes.sort((a,b)=>a.name.localeCompare(b.name));
  heroes.forEach(h=>byId.set(h.id,h));
  list.forEach(h=>{if(h&&typeof h.image==='string'&&h.image.startsWith('https://'))faces.set(h.id,h.image)});
}
async function loadFaces(){
  try{
    const j=await getJson(API+'assets/heroes?language=english',9000);
    if(Array.isArray(j))j.forEach(h=>{
      if(!h||!Number.isInteger(h.id))return;
      const im=h.images||{};
      const ok=v=>typeof v==='string'&&v.startsWith('https://');const c=[im.hero_card_critical_webp,im.hero_card_critical].find(ok);
      if(c)crit.set(h.id,c);
      if(h.disabled||h.player_selectable!==true)return;
      const u=['hero_card_gloat_webp','hero_card_gloat','icon_hero_card_webp','selection_image_webp','icon_image_small_webp','icon_hero_card','icon_image_small'].map(k=>im[k]).find(v=>typeof v==='string'&&v.startsWith('https://'));
      if(u)faces.set(h.id,u);
    });
  }catch(e){}
}
async function loadVs(){try{const j=await getJson('data/hero-vs.json',10000,true);if(j&&j.vs&&j.avg)VS=j}catch(e){}}
function vsOf(me,foe){const r=VS&&VS.vs[String(me)]&&VS.vs[String(me)][String(foe)];return r?{wr:r[0],m:r[1],d:r[0]-(VS.avg[String(me)]||50)}:null}
const pct=v=>v.toLocaleString(LOC,{maximumFractionDigits:0})+'%';
async function loadPalettes(){try{const j=await getJson('hero-palettes.json',8000,true);pal=(j&&j.heroes)||{}}catch(e){}}
async function loadGuide(){
  const j=await getJson('data/counter-guide.json',10000,true);
  Object.keys((j&&j.heroes)||{}).forEach(k=>guide.set(norm(k),j.heroes[k]));
}
async function loadCatalog(){
  for(let n=0;n<2;n++){
    try{
      const j=await getJson(API+'assets/items?language=english',25000);
      if(!Array.isArray(j))continue;
      const byName=new Map(),ids=new Map();
      j.forEach(x=>{
        if(!x||typeof x.id!=='number'||!x.name||x.disabled)return;
        if(x.type&&x.type!=='upgrade')return;
        ids.set(x.id,x);
        const k=norm(x.name);
        if(!byName.has(k)||(!cands(byName.get(k)).length&&cands(x).length))byName.set(k,x);
      });
      ids.forEach(x=>{if(x.class_name)classId.set(x.class_name,x.id)});catalog=byName;catalogById=ids;return;
    }catch(e){}
  }
}
async function ensureUsage(id){
  if(usage.has(id))return usage.get(id);
  let v=null;
  try{
    const d=await getJson('data/rank-items/'+id+'.json',10000,true);
    const k=d&&d.bands?(d.bands.all?'all':(d.bandOrder||[])[0]):null,b=k?d.bands[k]:null;
    if(b&&Array.isArray(b.items)){
      const m=new Map();
      b.items.forEach(i=>{if(i&&typeof i.id==='number'&&typeof i.pick==='number')m.set(i.id,i.pick)});
      // núcleo: faixa de rank alto quando tem amostra boa, senão todos os ranks
      const hi=d.bands.high,src=hi&&hi.heroMatches>=30000&&Array.isArray(hi.items)?hi:b;
      const pool=src.items.filter(i=>i&&typeof i.id==='number'&&typeof i.pick==='number').map(i=>({id:i.id,pick:i.pick,cost:i.cost||0}));
      v={pick:m,since:d.since,pool,high:src===hi};
    }
  }catch(e){}
  usage.set(id,v);
  return v;
}
async function ensureTop(id){
  if(topCache.has(id))return topCache.get(id);
  let v=null;try{v=await getJson('data/top-builds/'+id+'.json',10000,true)}catch(e){}
  topCache.set(id,v);return v;
}
async function loadLines(){try{const j=await getJson('data/counter-lines.json',10000,true);LINES=j&&j[EN?'en':'pt']||null}catch(e){}}
const joinNames=a=>a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+(EN?' and ':' e ')+a[a.length-1];
function counterLine(o){const en=o.name,t=LINES&&LINES[en];const f=joinNames(o.foes.map(x=>byId.get(x).name));return t?t.replace('{f}',f):null}
async function loadNames(){try{const j=await getJson('data/item-names.json',10000,true);NAMES=(j&&j.items)||null}catch(e){}}
const cands=x=>[x.shop_image_webp,x.shop_image,x.image_webp,x.image].filter(u=>typeof u==='string'&&u.startsWith('https://'));
function faceFill(id,name,cls,hurt){
  const w=el('span',cls||'dr-face');
  const mono=()=>w.replaceChildren(el('span','dr-mono',name.slice(0,2).toUpperCase()));
  const base=faces.get(id),c=hurt?crit.get(id):null,u=c||base;
  if(!u){mono();return w}
  if(c)w.classList.add('is-hurt');
  const i=document.createElement('img');
  i.src=u;i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';
  i.onerror=()=>{if(c&&base&&i.src!==base){w.classList.remove('is-hurt');i.onerror=mono;i.src=base}else mono()};
  w.append(i);return w;
}
function art(x,name){
  const w=el('span','dr-art');
  const l=x?cands(x):[];
  if(!l.length){w.append(el('span','dr-mono',name.slice(0,2).toUpperCase()));return w}
  const i=document.createElement('img');let k=0;
  i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';
  i.onerror=()=>{k++;if(k<l.length)i.src=l[k];else{i.remove();w.append(el('span','dr-mono',name.slice(0,2).toUpperCase()))}};
  i.src=l[0];w.append(i);return w;
}
function readUrl(){
  const p=new URLSearchParams(location.search),me=Number(p.get('me'));
  if(byId.has(me))state.me=me;
  const seen=new Set(state.me?[state.me]:[]);
  (p.get('e')||'').split(',').slice(0,SLOTS).map(Number).forEach((id,i)=>{
    if(byId.has(id)&&!seen.has(id)){state.foes[i]=id;seen.add(id)}
  });
}
const KEY_DRAFT='deadlove-draft';
function saveLocal(){try{const e=state.foes.map(x=>x||0);if(!state.me&&!e.some(Boolean)){localStorage.removeItem(KEY_DRAFT);return}localStorage.setItem(KEY_DRAFT,JSON.stringify({me:state.me||0,foes:e}))}catch(err){}}
function loadLocal(){try{const j=JSON.parse(localStorage.getItem(KEY_DRAFT)||'null');if(!j||typeof j!=='object')return;const me=Number(j.me);if(byId.has(me))state.me=me;const seen=new Set(state.me?[state.me]:[]);(Array.isArray(j.foes)?j.foes:[]).slice(0,SLOTS).forEach((v,i)=>{const id=Number(v);if(byId.has(id)&&!seen.has(id)){state.foes[i]=id;seen.add(id)}})}catch(err){}}
function writeUrl(){
  const p=new URLSearchParams();
  if(state.me)p.set('me',String(state.me));
  const e=state.foes.map(x=>x||0);
  while(e.length&&!e[e.length-1])e.pop();
  if(e.length)p.set('e',e.join(','));
  const q=p.toString().replace(/%2C/g,',');
  try{history.replaceState(null,'',location.pathname+(q?'?'+q:''))}catch(err){}
  saveLocal();
}
function guideFor(id){const h=byId.get(id);return h?guide.get(norm(h.name)):null}
function weight(id){
  if(!state.me)return 1;
  const v=vsOf(state.me,id);if(!v)return 1;
  return 1+Math.min(9,Math.max(0,-v.d))/3; // confronto difícil pesa até 4x
}
function compute(all){
  const foes=state.foes.filter(Boolean),map=new Map(),missing=[];
  foes.forEach(id=>{
    const e=guideFor(id);
    if(!e||!Array.isArray(e.i)||!e.i.length){missing.push(id);return}
    e.i.forEach(r=>{
      const k=norm(r[1]);let o=map.get(k);
      if(!o){o={key:k,name:r[1],cost:r[0],foes:[],why:[],p:null,score:0};map.set(k,o)}
      if(!o.foes.includes(id)){o.foes.push(id);o.why.push([id,r[2]])}
    });
  });
  let items=[...map.values()];
  const u=state.me?usage.get(state.me):null;
  const grouped=!!(u&&catalog);
  if(grouped)items.forEach(o=>{const c=catalog.get(o.key);o.p=c?(u.pick.get(c.id)||0):0});
  items.forEach(o=>{
    o.score=o.foes.reduce((a,id)=>a+weight(id),0);
    if(grouped)o.score+=o.p>=.25?1.2:o.p>=MIN_PICK?.6:0;
  });
  if(state.filter&&!foes.includes(state.filter))state.filter=null;
  if(state.filter&&!all)items=items.filter(o=>o.foes.includes(state.filter));
  items.sort((a,b)=>b.score-a.score||a.cost-b.cost||a.name.localeCompare(b.name));
  return {foes,items,missing,grouped,since:u?u.since:null};
}
function set(kind,i,id){
  if(kind==='me')state.me=id;else state.foes[i]=id;
  focusKey=kind+i;
  writeUrl();render();
  if(kind==='me'&&id)Promise.all([ensureUsage(id),ensureTop(id)]).then(()=>{if(state.me===id)renderResults()});
}
function plus(){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','dr-plus');s.setAttribute('aria-hidden','true');
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');
  p.setAttribute('d','M12 5v14M5 12h14');p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.8');p.setAttribute('stroke-linecap','round');
  s.append(p);return s;
}
function slot(kind,i){
  const id=kind==='me'?state.me:state.foes[i];
  const label=kind==='me'?T.me:T.foe+' '+(i+1);
  const wrap=el('div','dr-slot'+(id?' is-on':'')),b=el('button','dr-slot-btn');
  b.type='button';b.dataset.k=kind+i;
  if(kind==='foe')wrap.classList.add('is-foe');
  if(id){
    const h=byId.get(id),p=pal[String(id)];
    if(p&&p.hp)wrap.style.setProperty('--hc',p.hp);
    b.setAttribute('aria-label',label+': '+h.name);b.title=h.name;
    b.append(faceFill(id,h.name,'dr-face dr-face-fill',kind==='foe'),el('span','dr-slot-name',h.name));
  }else{
    b.setAttribute('aria-label',label+': '+T.pick);
    b.append(plus());
    if(kind==='me')b.append(el('span','dr-slot-hint',T.pick));
  }
  wrap.append(b);
  b.onclick=()=>openPicker(kind,i);
  return wrap;
}
function icon(d){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('class','dr-ico');
  d.split('|').forEach(x=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',x);s.append(p)});
  return s;
}
function share(btn){
  const flash=t=>{btn.dataset.ok=t;btn.classList.add('is-ok');setTimeout(()=>btn.classList.remove('is-ok'),1600)};
  const url=location.href;
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){
    navigator.share({title:'Counter draft · Deadlove',url}).then(()=>flash(T.shareOk),()=>{});return;
  }
  try{navigator.clipboard.writeText(url).then(()=>flash(T.copied),()=>{})}catch(e){}
}
function renderBoard(){
  const root=$('dr-board');root.replaceChildren();
  const any=state.me||state.foes.some(Boolean);
  root.classList.toggle('is-live',!!any);
  const me=el('section','dr-me'),mh=el('div','dr-lab');
  mh.append(el('span','',T.you));me.append(mh);
  const mr=el('div','dr-row');mr.append(slot('me',0));me.append(mr);
  if(state.me&&byId.has(state.me)){
    const a=el('a','dr-builds',T.builds());
    a.href=window.heroUrl?heroUrl(state.me,'#aba=builds'):'hero.html?hero='+state.me+'#aba=builds';
    const pc=pal[String(state.me)];if(pc&&pc.hp)a.style.setProperty('--hc',pc.hp);
    me.append(a);
  }
  const vs=el('div','dr-vs',T.vs);vs.setAttribute('aria-hidden','true');
  const fo=el('section','dr-foes'),fh=el('div','dr-lab');
  const n=state.foes.filter(Boolean).length;
  const lab=el('span','',T.foes);lab.append(el('em','dr-n',n+'/'+SLOTS));
  fh.append(lab);
  if(any){
    const tools=el('span','dr-tools');
    const s=el('button','dr-tool');s.type='button';s.setAttribute('aria-label',T.share);s.title=T.share;
    s.append(icon('M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7|M12 3v12|M7.5 7.5 12 3l4.5 4.5'));s.onclick=()=>share(s);
    const c=el('button','dr-tool');c.type='button';c.setAttribute('aria-label',T.clear);c.title=T.clear;
    c.append(icon('M4 7h16|M9 7V4h6v3|M6 7l1 13h10l1-13'));
    c.onclick=()=>{state.me=null;state.foes=Array(SLOTS).fill(null);state.filter=null;focusKey=null;writeUrl();render()};
    tools.append(s,c);fh.append(tools);
  }
  fo.append(fh);
  const fr=el('div','dr-row');
  for(let i=0;i<SLOTS;i++)fr.append(slot('foe',i));
  fo.append(fr);
  root.append(me,vs,fo);
  if(focusKey){const f=root.querySelector('[data-k="'+focusKey+'"]');if(f)f.focus({preventScroll:true});focusKey=null}
}
function itemCard(o,total,ctx){
  const cat=catalog?catalog.get(o.key):null,open=openKeys.has(o.key);
  const card=el('li','dr-item'+(open?' is-open':'')),b=el('button','dr-main');card.dataset.key=o.key;
  b.type='button';b.setAttribute('aria-expanded',String(open));
  const nm=el('span','dr-nm'),meta=el('span','dr-meta'),cost=el('span','dr-cost');
  const soul=document.createElement('img');soul.src='assets/soul.svg';soul.alt='';soul.width=14;soul.height=14;soul.onerror=()=>soul.remove();
  cost.append(soul,document.createTextNode(nf.format(o.cost)));cost.setAttribute('aria-label',nf.format(o.cost)+' '+T.souls);
  meta.append(cost);
  if(ctx.grouped){meta.append(el('span','dr-use'+(o.p>=MIN_PICK?'':' is-rare'),o.p>=MIN_PICK?T.use((o.p*100).toLocaleString(LOC,{maximumFractionDigits:0})+'%'):T.rare))}
  nm.append(el('b','',o.name),meta);
  const right=el('span','dr-right'),fc=el('span','dr-faces');
  o.foes.forEach(id=>{const h=byId.get(id);const f=faceFill(id,h.name,'dr-face dr-mini',true);f.title=h.name;fc.append(f)});
  const cnt=el('span','dr-count');cnt.append(el('b','',String(o.foes.length)),document.createTextNode('/'+total));if(total<2)cnt.hidden=true;
  cnt.setAttribute('aria-label',T.counters(o.foes.length,total));
  right.append(fc,cnt);
  b.append(art(cat,o.name),nm,right);
  const why=el('div','dr-why');why.hidden=!open;
  o.why.forEach(([id,txt])=>{
    const h=byId.get(id),row=el('div','dr-why-row'),p=el('p');
    p.append(el('b','',h.name+' '),document.createTextNode(txt));
    row.append(faceFill(id,h.name,'dr-face dr-mini',true),p);why.append(row);
  });
  b.onclick=()=>{
    const now=b.getAttribute('aria-expanded')!=='true';
    b.setAttribute('aria-expanded',String(now));why.hidden=!now;card.classList.toggle('is-open',now);
    if(now)openKeys.add(o.key);else openKeys.delete(o.key);
  };
  card.append(b,why);return card;
}
function group(title,items,total,ctx,cls,sub){
  const s=el('section','dr-grp'+(cls?' '+cls:'')),h=el('h2','dr-gh');
  h.append(el('span','',title),el('em','',String(items.length)));
  s.append(h);
  if(sub)s.append(el('p','dr-gsub',sub));
  const ul=el('ul','dr-list');items.forEach((o,k)=>{const c=itemCard(o,total,ctx);if(cls==='is-top'){c.classList.add('is-top');c.querySelector('.dr-main').prepend(el('span','dr-rank',String(k+1)))}ul.append(c)});
  s.append(ul);return s;
}
const TIERS=[[800,'800'],[1600,'1.600'],[3200,'3.200'],[6400,'6.400+']];
function phases(items,total,ctx){
  const wrap=el('section','dr-phases'),h=el('h2','dr-gh');
  h.append(el('span','',T.phase));wrap.append(h);
  TIERS.forEach(([c,lab],k)=>{
    const next=TIERS[k+1]?TIERS[k+1][0]:Infinity;
    const list=items.filter(o=>o.cost>=c&&o.cost<next||(k===0&&o.cost<c));
    if(!list.length)return;
    const fit=ctx.grouped?list.filter(o=>o.p>=MIN_PICK):list,rest=ctx.grouped?list.filter(o=>o.p<MIN_PICK):[];
    const sec=el('section','dr-tier'),th=el('h3','dr-th');
    const soul=document.createElement('img');soul.src='assets/soul.svg';soul.alt='';soul.width=14;soul.height=14;soul.onerror=()=>soul.remove();
    th.append(soul,el('span','',lab),el('em','',String(list.length)));sec.append(th);
    const ul=el('ul','dr-list');fit.forEach((o,j)=>{const li=itemCard(o,total,ctx);if(j===0){li.classList.add('is-pick');li.querySelector('.dr-meta').prepend(el('span','dr-tag',T.pickTag))}ul.append(li)});
    const key=String(c),open=openMore.has(key)||!fit.length;
    if(open)rest.forEach(o=>{const li=itemCard(o,total,ctx);li.classList.add('is-off');ul.append(li)});
    sec.append(ul);
    if(rest.length&&fit.length){
      const b=el('button','dr-more',open?T.less:T.more(rest.length));b.type='button';b.setAttribute('aria-expanded',String(open));
      b.onclick=()=>{if(open)openMore.delete(key);else openMore.add(key);renderResults()};
      sec.append(b);
    }
    wrap.append(sec);
  });
  return wrap;
}
function bestOf(items,ctx,c,next,first){
  const l=items.filter(o=>o.cost>=c&&o.cost<next||(first&&o.cost<c));
  return (ctx.grouped&&l.find(o=>o.p>=MIN_PICK))||l[0]||null;
}
function plan(items,ctx){
  const sec=el('section','dr-plan'),h=el('h2','dr-gh');h.append(el('span','',T.plan));
  sec.append(h,el('p','dr-gsub',T.planSub));
  const row=el('div','dr-plan-row');
  TIERS.forEach(([c,lab],k)=>{
    const o=bestOf(items,ctx,c,TIERS[k+1]?TIERS[k+1][0]:Infinity,k===0);
    if(!o)return;
    const cat=catalog?catalog.get(o.key):null,b=el('button','dr-plan-card');b.type='button';
    const top=el('span','dr-plan-tier');
    const soul=document.createElement('img');soul.src='assets/soul.svg';soul.alt='';soul.width=12;soul.height=12;soul.onerror=()=>soul.remove();
    top.append(soul,document.createTextNode(lab));
    const nm=el('span','dr-nm');nm.append(el('b','',o.name));
    const fc=el('span','dr-faces');
    o.foes.forEach(id=>{const hh=byId.get(id);const f=faceFill(id,hh.name,'dr-face dr-mini',true);f.title=hh.name;fc.append(f)});
    b.append(top,art(cat,o.name),nm,fc);
    b.setAttribute('aria-label',lab+' · '+o.name);
    b.onclick=()=>{
      const li=$('dr-res').querySelector('.dr-phases li.dr-item[data-key="'+o.key+'"]');if(!li)return;
      const m=li.querySelector('.dr-main');if(m&&m.getAttribute('aria-expanded')!=='true')m.click();
      li.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
      li.classList.remove('is-flash');void li.offsetWidth;li.classList.add('is-flash');
    };
    row.append(b);
  });
  sec.append(row);return sec;
}
const BSLOTS=16,CORE_MIN=.18,GCUT=[800,1600,3200,6400];
const iname=id=>{const n=NAMES&&NAMES[String(id)];if(n)return (EN?n.en:(n.pt||n.en))||String(id);const c=catalogById&&catalogById.get(id);return c?c.name:String(id)};
const icost=id=>{const c=catalogById&&catalogById.get(id);return c&&c.cost||0};
function compOf(id){const c=catalogById&&catalogById.get(id);return c&&Array.isArray(c.component_items)?c.component_items.map(n=>classId.get(n)).filter(Boolean):[]}
function finalCount(list){const set=new Set(list),used=new Set();list.forEach(id=>compOf(id).forEach(c=>{if(set.has(c))used.add(c)}));return list.filter(id=>!used.has(id)).length}
function makeBuild(){
  const u=state.me?usage.get(state.me):null;
  if(!u||!u.pool||!catalogById||!catalog)return null;
  const pool=u.pool.filter(i=>i.pick>=CORE_MIN&&catalogById.has(i.id)).sort((a,b)=>b.pick-a.pick);
  if(pool.length<8)return null;
  const fill=extra=>{const out=[];for(const i of pool){if(extra.includes(i.id))continue;const next=out.concat(i.id);if(finalCount(next.concat(extra))>BSLOTS)continue;out.push(i.id);if(finalCount(out.concat(extra))>=BSLOTS)break}return out};
  const r=compute(true);
  const cand=r.items.map(o=>{const c=catalog.get(o.key);return c?{id:c.id,o}:null}).filter(Boolean);
  let core=fill([]);
  const inCore=new Set(core),covered=new Set();
  const also=cand.filter(x=>inCore.has(x.id));
  also.forEach(x=>x.o.foes.forEach(f=>covered.add(f)));
  const picked=[],elig=cand.filter(x=>!inCore.has(x.id)&&!compOf(x.id).some(c=>picked.some(p=>p.id===c)));
  while(picked.length<3){
    let best=null,bs=0;
    elig.forEach(x=>{
      if(picked.includes(x))return;
      if(picked.some(p=>compOf(p.id).includes(x.id)||compOf(x.id).includes(p.id)))return;
      const fresh=x.o.foes.filter(f=>!covered.has(f));
      let sc=0,maxW=0;
      x.o.foes.forEach(f=>{const w=weight(f);if(!covered.has(f)){sc+=w;maxW=Math.max(maxW,w)}else sc+=w*.35});
      if((u.pick.get(x.id)||0)>=MIN_PICK)sc+=1;
      // só vale um espaço se responde a 2 inimigos ainda sem resposta ou ao seu confronto mais difícil
      if(!(fresh.length>=2||maxW>=2))return;
      if(sc>bs){bs=sc;best=x}
    });
    if(!best||bs<(picked.length<2?2.2:3.6))break;
    picked.push(best);best.o.foes.forEach(f=>covered.add(f));
  }
  core=fill(picked.map(x=>x.id));
  const fin=new Set(core);
  return {core,counters:picked,also:also.filter(x=>fin.has(x.id)),high:u.high};
}
function closestPublished(b){
  const t=topCache.get(state.me);if(!t||!t.builds)return null;
  const ideal=b.core.map(id=>[id,1]).concat(b.counters.map(x=>[x.id,2]));
  const total=ideal.reduce((a,[,w])=>a+w,0);
  const def=t.views&&t.views[t.def],rows=new Map(((def&&def.rows)||[]).map(x=>[String(x.id),x]));
  let best=null;
  Object.entries(t.builds).forEach(([id,bd])=>{
    const set=new Set();(bd.groups||[]).forEach(g=>(g.items||[]).forEach(i=>set.add(i)));
    if(!set.size)return;
    const has=i=>set.has(i)||compOf(i).some(c=>set.has(c))||[...set].some(s=>compOf(s).includes(i));
    let got=0,n=0;const miss=[];
    ideal.forEach(([i,w])=>{if(has(i)){got+=w;n++}else miss.push([i,w])});
    const row=rows.get(id),m=row?row.matches:0;
    // cobertura da sua build, com desconto para builds inchadas e sem partidas registradas
    const rank=got/total-Math.max(0,set.size-22)*.006-(m<30?.04:0);
    if(!best||rank>best.rank+1e-9||(Math.abs(rank-best.rank)<1e-9&&m>best.m))best={id,name:bd.name||'',rank,n,size:ideal.length,m,w:row?row.wins:0,miss};
  });
  if(best)best.miss.sort((a,b)=>b[1]-a[1]||(icost(a[0])-icost(b[0])));
  return best;
}
function itemTile(id,o,isCounter,evolves){
  const t=el('div','dr-bi'+(isCounter?' is-counter':''));
  const c=catalogById?catalogById.get(id):null;
  t.append(art(c,iname(id)));
  const tx=el('span','dr-bi-tx');tx.append(el('b','',iname(id)));
  if(isCounter)tx.append(el('span','dr-bi-tag',T.bCounter));
  else if(evolves)tx.append(el('span','dr-bi-sub',T.bEvolves(iname(evolves))));
  t.append(tx);
  if(o){const fc=el('span','dr-faces');o.foes.forEach(f=>{const h=byId.get(f);const x=faceFill(f,h.name,'dr-face dr-mini',true);x.title=h.name;fc.append(x)});t.append(fc)}
  return t;
}
function buildText(b,pub){
  const me=byId.get(state.me).name,foes=state.foes.filter(Boolean).map(f=>byId.get(f).name);
  const all=b.core.concat(b.counters.map(x=>x.id)),cmap=new Map(b.counters.map(x=>[x.id,x]));
  const lines=['Deadlove · '+me+' vs '+foes.join(', ')];
  T.bG.forEach((g,k)=>{
    const lo=k?GCUT[k]:0,hi=GCUT[k+1]||Infinity;
    const l=all.filter(i=>{const c=icost(i);return c>=lo&&c<hi}).map(i=>iname(i)+(cmap.has(i)?' ['+cmap.get(i).o.foes.map(f=>byId.get(f).name).join(', ')+']':''));
    if(l.length)lines.push(g+': '+l.join(', '));
  });
  if(pub)lines.push('ID: '+pub.id);
  lines.push(location.href);
  return lines.join('\n');
}
function buildPanel(){
  const b=makeBuild();if(!b)return null;
  const me=byId.get(state.me);
  const sec=el('section','dr-build'),h=el('h2','dr-gh');h.append(el('span','',T.bTitle));sec.append(h);
  sec.append(el('p','dr-gsub',T.bSub(me.name,b.counters.length)));
  const pub=closestPublished(b);
  if(pub){
    const card=el('div','dr-pub');
    const top=el('div','dr-pub-top');
    top.append(el('span','dr-pub-lab',T.bPub));
    const idw=el('div','dr-pub-id');idw.append(el('code','',pub.id));
    const cp=el('button','dr-pub-copy',T.bCopy);cp.type='button';
    cp.onclick=()=>{try{navigator.clipboard.writeText(pub.id).then(()=>{cp.textContent=T.bCopied;cp.classList.add('is-ok');setTimeout(()=>{cp.textContent=T.bCopy;cp.classList.remove('is-ok')},1800)},()=>{})}catch(e){}};
    idw.append(cp);top.append(idw);card.append(top);
    const meta=[T.bHow];
    if(pub.m)meta.push(T.bMatches(nf.format(pub.m),pct(pub.w/pub.m*100)));
    card.append(el('p','dr-pub-meta',meta.join(' · ')));
    if(pub.miss.length){
      const sw=el('p','dr-pub-swap');sw.append(el('b','',T.bSwap+' '));
      sw.append(document.createTextNode(pub.miss.slice(0,4).map(([i])=>iname(i)).join(', ')));
      card.append(sw);
    }
    sec.append(card);
  }
  const all=b.core.concat(b.counters.map(x=>x.id)),cmap=new Map(b.counters.map(x=>[x.id,x]));
  const consumed=new Map();all.forEach(i=>compOf(i).forEach(c=>{if(all.includes(c)&&!consumed.has(c))consumed.set(c,i)}));
  const u=usage.get(state.me);
  const pick=i=>(u&&u.pool.find(x=>x.id===i)||{}).pick||0;
  // ids que respondem a algum inimigo (lado direito)
  const foes=state.foes.filter(Boolean);
  const answers=new Map();
  foes.forEach(f=>{const e=guideFor(f);(e&&e.i||[]).forEach(r=>{const c=catalog&&catalog.get(norm(r[1]));if(!c)return;if(!answers.has(c.id))answers.set(c.id,[]);answers.get(c.id).push([f,r[1]])})});
  const inBuild=new Set(all);
  const gold=id=>inBuild.has(id)&&answers.has(id);
  const two=el('div','dr-two');
  // esquerda: a build
  const left=el('div','dr-col');left.append(el('h3','dr-colh',T.colBuild));
  const grid=el('div','dr-bgroups');
  T.bG.forEach((g,k)=>{
    const lo=k?GCUT[k]:0,hi=GCUT[k+1]||Infinity;
    const l=all.filter(i=>{const c=icost(i);return c>=lo&&c<hi}).sort((a,b)=>(cmap.has(a)-cmap.has(b))||pick(b)-pick(a));
    if(!l.length)return;
    const box=el('div','dr-bg');box.append(el('h4','dr-th',g));
    const list=el('div','dr-bg-list');
    l.forEach(i=>{const t=itemTile(i,null,cmap.has(i),consumed.get(i)||null);if(gold(i))t.classList.add('is-gold');list.append(t)});
    box.append(list);grid.append(box);
  });
  left.append(grid);
  // direita: counters de cada inimigo (pode repetir item)
  const right=el('div','dr-col');right.append(el('h3','dr-colh',T.colCounters));
  let order=foes.slice();
  if(state.me&&VS)order.sort((a,b)=>{const x=vsOf(state.me,a),y=vsOf(state.me,b);return (x?x.d:0)-(y?y.d:0)});
  order.forEach(f=>{
    const e=guideFor(f);if(!e||!Array.isArray(e.i))return;
    const h=byId.get(f);
    const rows=e.i.map(r=>{const c=catalog&&catalog.get(norm(r[1]));return c?{id:c.id,cost:r[0],name:r[1]}:null}).filter(Boolean);
    rows.sort((a,b)=>(inBuild.has(b.id)-inBuild.has(a.id))||((u&&u.pick.get(b.id)||0)-(u&&u.pick.get(a.id)||0))||a.cost-b.cost);
    const box=el('div','dr-fbox');
    const head=el('div','dr-fhead');head.append(faceFill(f,h.name,'dr-face dr-fface',true),el('b','',h.name));
    const v=state.me?vsOf(state.me,f):null;
    if(v)head.append(el('span','dr-wr '+(v.d<=-3?'is-bad':v.d>=3?'is-good':'is-mid'),pct(v.wr)));
    box.append(head);
    const list=el('div','dr-flist');
    rows.slice(0,3).forEach(r=>{
      const t=itemTile(r.id,null,false,null);t.classList.add('is-mini');if(inBuild.has(r.id))t.classList.add('is-gold');
      const line=counterLine({name:r.name,foes:[f]});if(line)t.title=line;
      list.append(t);
    });
    box.append(list);right.append(box);
  });
  two.append(left,right);sec.append(two);
  if([...answers.keys()].some(gold))sec.append(el('p','dr-goldnote',T.goldNote));
  const act=el('div','dr-bact'),cl=el('button','dr-more',T.bList);cl.type='button';
  cl.onclick=()=>{try{navigator.clipboard.writeText(buildText(b,pub)).then(()=>{cl.textContent=T.bListOk;setTimeout(()=>{cl.textContent=T.bList},1800)},()=>{})}catch(e){}};
  const hb=el('a','dr-sum-build',T.heroBuilds(me.name));hb.href=window.heroUrl?heroUrl(state.me,'#aba=builds'):'hero.html?hero='+state.me+'#aba=builds';
  act.append(cl,hb);sec.append(act);
  return sec;
}
function chip(id,on){
  const h=byId.get(id),b=el('button','dr-chip'+(on?' is-on':''));b.type='button';
  b.setAttribute('aria-pressed',String(!!on));
  if(id==null){b.append(el('span','dr-chip-all',T.allF));b.onclick=()=>{state.filter=null;renderResults()};return b}
  const p=pal[String(id)];if(p&&p.hp)b.style.setProperty('--hc',p.hp);
  b.append(faceFill(id,h.name,'dr-face dr-chip-face',true));
  const tx=el('span','dr-chip-tx');tx.append(el('b','',h.name));
  const v=state.me?vsOf(state.me,id):null;
  if(v){
    const w=el('span','dr-wr '+(v.d<=-3?'is-bad':v.d>=3?'is-good':'is-mid'),pct(v.wr));
    tx.append(w);b.title=T.wrTip(h.name,pct(v.wr));
  }else if(state.me&&VS)tx.append(el('span','dr-wr is-na',T.noData));
  b.append(tx);
  b.onclick=()=>{state.filter=state.filter===id?null:id;renderResults()};
  return b;
}
function matchPanel(foes){
  const sec=el('section','dr-match'),h=el('div','dr-mh');
  const me=state.me&&byId.get(state.me),withWr=!!(me&&VS);
  h.append(el('h2','dr-gh',withWr?T.match:T.filter));
  if(withWr&&VS.avg[String(state.me)])h.append(el('span','dr-avg',T.avg(pct(VS.avg[String(state.me)]))));
  sec.append(h);
  let order=foes.slice();
  if(withWr)order.sort((a,b)=>{const x=vsOf(state.me,a),y=vsOf(state.me,b);return (x?x.d:0)-(y?y.d:0)});
  const row=el('div','dr-chips');row.append(chip(null,!state.filter));
  order.forEach(id=>row.append(chip(id,state.filter===id)));
  sec.append(row);
  if(state.filter){
    const g=guideFor(state.filter),hn=byId.get(state.filter).name;
    if(g&&(g.tip||g.m)){
      const t=el('div','dr-tipcard');
      t.append(faceFill(state.filter,hn,'dr-face dr-tip-face',true));
      const tx=el('div');tx.append(el('b','',T.tipVs(hn)),el('p','',g.tip||g.m));
      t.append(tx);sec.append(t);
    }
  }
  return sec;
}
function onboarding(){
  const w=el('section','dr-onb');
  const steps=el('ol','dr-steps');
  [T.s1,T.s2,T.s3].forEach((t,k)=>{const li=el('li');li.append(el('span','dr-step-n',String(k+1)),el('span','',t));steps.append(li)});
  const go=el('button','dr-cta',T.start);go.type='button';go.onclick=()=>openPicker('me',0);
  const alt=el('button','dr-link',T.onlyFoes);alt.type='button';alt.onclick=()=>openPicker('foe',0);
  w.append(steps,go,alt);return w;
}
function meOnly(){
  const w=el('section','dr-onb is-me');
  const go=el('button','dr-cta',T.addFoes);go.type='button';
  go.onclick=()=>{const i=state.foes.findIndex(x=>!x);openPicker('foe',i<0?0:i)};
  w.append(go);
  if(VS&&VS.vs[String(state.me)]){
    const rows=Object.entries(VS.vs[String(state.me)]).filter(([,r])=>r[1]>=5000).sort((a,b)=>a[1][0]-b[1][0]).slice(0,5);
    if(rows.length){
      const box=el('div','dr-hard');box.append(el('h3','dr-th',T.hardest(byId.get(state.me).name)));
      const row=el('div','dr-chips');
      rows.forEach(([id])=>{const n=Number(id);if(!byId.has(n))return;const c=chip(n,false);c.onclick=null;c.disabled=true;c.classList.add('is-static');row.append(c)});
      box.append(row);w.append(box);
    }
  }
  return w;
}
function renderResults(){
  const root=$('dr-res');root.replaceChildren();
  const r=compute();
  if(!r.foes.length){root.append(state.me?meOnly():onboarding());return}
  root.append(matchPanel(r.foes));
  if(!r.items.length){root.append(el('p','dr-empty',T.noItems))}
  else{
    const bp=state.me?buildPanel():null;
    if(bp){
      const open=showAll||!!state.filter;
      if(!state.filter)root.append(bp);
      if(!state.filter){
        const tg=el('button','dr-toggle',open?T.hideAll:T.showAll(r.items.length));tg.type='button';tg.setAttribute('aria-expanded',String(open));
        tg.onclick=()=>{showAll=!showAll;renderResults()};root.append(tg);
      }
      if(open){const ph=phases(r.items,r.foes.length,r);const t=ph.querySelector('.dr-gh span');if(t)t.textContent=T.allAns;root.append(ph)}
      if(state.filter)root.append(bp);
    }else{
      const fitN=r.grouped?r.items.filter(o=>o.p>=MIN_PICK).length:0;
      root.append(el('p','dr-sum',state.filter?T.onlyHere(r.items.length,byId.get(state.filter).name):T.sum(r.items.length,fitN)));
      if(r.items.length>3)root.append(plan(r.items,r));
      root.append(phases(r.items,r.foes.length,r));
    }
  }
  const notes=[];
  if(r.missing.length)notes.push(T.noGuide+r.missing.map(id=>byId.get(id).name).join(', ')+'.');
  if(notes.length)root.append(el('p','dr-note',notes.join(' ')));
}
function render(){renderBoard();renderResults()}
function used(){return new Set([state.me].concat(state.foes).filter(Boolean))}
function focusSearch(){if(!search)return;search.focus();try{search.select()}catch(e){}}
function lev(a,b){
  const m=a.length,n=b.length;
  if(!m)return n;if(!n)return m;
  let p=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){
    const c=[i];
    for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
    p=c;
  }
  return p[n];
}
function fuzzy(q){
  const lim=q.length>=7?2:(q.length>=4?1:0);
  if(!lim)return [];
  return heroes.map(h=>{const n=norm(h.name);return [h,Math.min(lev(q,n),lev(q,n.slice(0,q.length)))]})
    .filter(x=>x[1]<=lim).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
}
function unpick(){
  const t=target;
  if(!t)return;
  if(t.kind==='me')state.me=null;else state.foes[t.i]=null;
  writeUrl();render();paintTitle();paintStrip();fillGrid();focusSearch();
}
function fillGrid(){
  const q=norm(search.value),u=used(),cur=target.kind==='me'?state.me:state.foes[target.i];
  grid.replaceChildren();let n=0;
  let list=heroes.filter(h=>!q||norm(h.name).includes(q));
  if(q&&!list.length)list=fuzzy(q);
  const fv=favIds();
  if(fv.length)list=list.slice().sort((a,b)=>{const x=fv.indexOf(a.id),y=fv.indexOf(b.id);return (x<0?99:x)-(y<0?99:y)});
  list.forEach(h=>{
    const li=el('li'),b=el('button','dr-tile');b.type='button';
    b.disabled=u.has(h.id)&&h.id!==cur;
    if(h.id===cur){b.classList.add('is-cur');b.title=T.unpickTip}
    const p=pal[String(h.id)];if(p&&p.hp)b.style.setProperty('--hc',p.hp);
    b.append(faceFill(h.id,h.name,'dr-face dr-face-fill',target.kind==='foe'),el('span','dr-tile-name',h.name));
    b.onclick=()=>{if(h.id===cur)unpick();else choose(h.id)};
    li.append(b);grid.append(li);n++;
  });
  emptyMsg.hidden=n>0;
}
function paintTitle(){
  ttl.textContent=target.kind==='me'?T.pickTitle:T.foe+' '+(target.i+1)+'/'+SLOTS;
  doneBtn.hidden=target.kind==='me';
  const cur=target.kind==='me'?state.me:state.foes[target.i];
  rmBtn.hidden=!cur;
}
function paintStrip(){
  strip.replaceChildren();
  strip.hidden=target.kind==='me';
  if(target.kind==='me')return;
  for(let i=0;i<SLOTS;i++){
    const id=state.foes[i],h=id?byId.get(id):null;
    const b=el('button','dr-st'+(id?' is-on':'')+(i===target.i?' is-cur':''));
    b.type='button';b.setAttribute('aria-label',T.foe+' '+(i+1)+(h?': '+h.name:''));
    if(h)b.append(faceFill(id,h.name,'dr-face dr-st-face',true));else b.append(el('span','dr-st-n',String(i+1)));
    b.onclick=()=>{target={kind:'foe',i};search.value='';paintTitle();paintStrip();fillGrid();focusSearch()};
    strip.append(b);
  }
}
function choose(id){
  const t=target;
  if(t.kind==='me'){
    const chain=state.foes.every(x=>!x);
    if(!chain)closePicker();
    set('me',0,id);
    if(chain){target={kind:'foe',i:0};search.value='';paintTitle();paintStrip();fillGrid();focusSearch()}
    return;
  }
  state.foes[t.i]=id;
  writeUrl();render();
  const next=state.foes.findIndex(x=>!x);
  if(next<0){closePicker();return}
  target={kind:'foe',i:next};
  search.value='';paintTitle();paintStrip();fillGrid();focusSearch();
}
function closePicker(){if(dlg&&dlg.open)dlg.close()}
function ensureDlg(){
  if(dlg)return;
  dlg=el('dialog','dr-pick');dlg.setAttribute('aria-labelledby','dr-pick-t');
  const sheet=el('div','dr-sheet'),head=el('header','dr-sheet-head');
  ttl=el('h2','',T.pickTitle);ttl.id='dr-pick-t';
  const hr=el('span','dr-head-r');
  doneBtn=el('button','dr-done',T.done);doneBtn.type='button';doneBtn.onclick=closePicker;
  const x=el('button','dr-close','×');x.type='button';x.setAttribute('aria-label',EN?'Close':'Fechar');x.onclick=closePicker;
  rmBtn=el('button','dr-rm',T.removeHero);rmBtn.type='button';rmBtn.hidden=true;rmBtn.onclick=unpick;
  hr.append(rmBtn,doneBtn,x);head.append(ttl,hr);
  strip=el('div','dr-strip');strip.hidden=true;
  search=el('input','dr-search');search.type='search';search.placeholder=T.search;search.setAttribute('aria-label',T.search);search.autocomplete='off';
  grid=el('ul','dr-grid');emptyMsg=el('p','dr-none',T.none);emptyMsg.hidden=true;
  const body=el('div','dr-sheet-body');body.append(grid,emptyMsg);
  sheet.append(head,strip,search,body);dlg.append(sheet);document.body.append(dlg);
  search.addEventListener('input',fillGrid);
  search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const f=grid.querySelector('button:not(:disabled)');if(f)f.click()}});
  dlg.addEventListener('click',e=>{if(e.target===dlg)closePicker()});
  dlg.addEventListener('close',()=>{if(target&&!focusKey){const f=$('dr-board').querySelector('[data-k="'+target.kind+target.i+'"]');if(f)f.focus()}});
}
function openPicker(kind,i){
  ensureDlg();target={kind,i};search.value='';paintTitle();paintStrip();fillGrid();
  if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
  focusSearch();
}
function hurtStyle(){
  const s=document.createElement('style');
  s.textContent='.dr-face.is-hurt{background:transparent}.dr-st-face.is-hurt img,.dr-mini.is-hurt img{transform:scale(1.32);transform-origin:50% 22%}.dr-slot.is-foe.is-on{box-shadow:0 0 0 1px rgba(255,70,70,.4),0 0 14px rgba(255,50,50,.22);animation:dr-hurt 3.4s ease-in-out infinite}.dr-face.is-hurt img{filter:contrast(1.06) saturate(1.1)}@keyframes dr-hurt{0%,100%{box-shadow:0 0 0 1px rgba(255,70,70,.35),0 0 10px rgba(255,50,50,.16)}50%{box-shadow:0 0 0 1px rgba(255,90,90,.7),0 0 22px rgba(255,50,50,.4)}}@media(prefers-reduced-motion:reduce){.dr-slot.is-foe.is-on{animation:none}}';
  document.head.append(s);
}
async function init(){
  hurtStyle();
  if(EN)document.title='Deadlock counter draft | Deadlove';
  $('dr-sub').textContent=T.sub;
  const status=$('dr-status');status.textContent=T.loading;
  try{await Promise.all([loadHeroes(),loadGuide(),loadPalettes(),loadVs()])}
  catch(e){status.textContent=T.fail;return}
  status.hidden=true;
  readUrl();
  if(!state.me&&!state.foes.some(Boolean)){loadLocal();writeUrl()}
  render();
  if(state.me)Promise.all([ensureUsage(state.me),ensureTop(state.me)]).then(()=>renderResults());
  Promise.all([loadNames(),loadLines()]).then(renderResults);
  loadFaces().then(render);
  loadCatalog().then(renderResults);
}
init();
})();
