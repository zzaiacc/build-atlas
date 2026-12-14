(()=>{
'use strict';
const API='https://api.deadlock-api.com/v1/';
const EN=!!(window.I18N&&window.I18N.lang==='en');
const SLOTS=6,MIN_PICK=0.08;
const T=EN?{
title:'Counter draft',sub:'Pick your hero and the enemy team. See which items answer them.',
me:'Your hero',foes:'Enemy team',pick:'Choose',foe:'Enemy',remove:'Remove',clear:'Clear',share:'Copy link',copied:'Link copied',
pickTitle:'Choose a hero',done:'Done',search:'Search hero',none:'No hero found.',
empty:'Pick your hero and add the enemies to see the items that answer their team.',
fit:'Fits your hero',other:'Other options',all:'Recommended items',
use:p=>'Your hero buys it in '+p+' of matches',rare:'Your hero rarely buys it',
noItems:'No validated item counter against this team.',noGuide:'No validated item counter for: ',
since:d=>'Hero usage: matches since '+d+'.',fail:'Could not load the data right now.',loading:'Loading…',souls:'souls',
counters:(n,t)=>'Counters '+n+' of '+t+' enemies',
builds:n=>'Builds',unpickTip:'Click to remove this hero'
}:{
title:'Counter draft',sub:'Escolha seu herói e o time inimigo. Veja quais itens respondem a eles.',
me:'Seu herói',foes:'Time inimigo',pick:'Escolher',foe:'Inimigo',remove:'Remover',clear:'Limpar',share:'Copiar link',copied:'Link copiado',
pickTitle:'Escolher herói',done:'Concluir',search:'Buscar herói',none:'Nenhum herói encontrado.',
empty:'Escolha seu herói e adicione os inimigos para ver os itens que respondem ao time.',
fit:'Combinam com seu herói',other:'Outras opções',all:'Itens recomendados',
use:p=>'Seu herói compra em '+p+' das partidas',rare:'Seu herói raramente compra',
noItems:'Nenhum item validado contra este time.',noGuide:'Sem counter de item validado: ',
since:d=>'Uso do herói: partidas desde '+d+'.',fail:'Não foi possível carregar os dados agora.',loading:'Carregando…',souls:'almas',
counters:(n,t)=>'Responde a '+n+' de '+t+' inimigos',
builds:n=>'Builds',unpickTip:'Clique para remover este herói'
};
const LOC=EN?'en-US':'pt-BR';
const nf=new Intl.NumberFormat(LOC);
const FKEY='deadlove-favoritos';
function favIds(){try{const a=JSON.parse(localStorage.getItem(FKEY)||'[]');return Array.isArray(a)?a.filter(Number.isInteger).slice(0,3):[]}catch(e){return[]}}
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^the\s+/,'').replace(/[^a-z0-9]+/g,'');
const state={me:null,foes:Array(SLOTS).fill(null)};
const byId=new Map(),faces=new Map(),crit=new Map(),usage=new Map(),guide=new Map(),openKeys=new Set();
let heroes=[],pal={},catalog=null,catalogById=null,focusKey=null,target=null,dlg=null,search=null,grid=null,emptyMsg=null,ttl=null,strip=null,doneBtn=null;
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
      catalog=byName;catalogById=ids;return;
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
      v={pick:m,since:d.since};
    }
  }catch(e){}
  usage.set(id,v);
  return v;
}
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
function compute(){
  const foes=state.foes.filter(Boolean),map=new Map(),missing=[];
  foes.forEach(id=>{
    const e=guideFor(id);
    if(!e||!Array.isArray(e.i)||!e.i.length){missing.push(id);return}
    e.i.forEach(r=>{
      const k=norm(r[1]);let o=map.get(k);
      if(!o){o={key:k,name:r[1],cost:r[0],foes:[],why:[],p:null};map.set(k,o)}
      if(!o.foes.includes(id)){o.foes.push(id);o.why.push([id,r[2]])}
    });
  });
  const items=[...map.values()];
  const u=state.me?usage.get(state.me):null;
  const grouped=!!(u&&catalog);
  if(grouped)items.forEach(o=>{const c=catalog.get(o.key);o.p=c?(u.pick.get(c.id)||0):0});
  const cmp=(a,b)=>b.foes.length-a.foes.length||(b.p||0)-(a.p||0)||a.cost-b.cost||a.name.localeCompare(b.name);
  items.sort(cmp);
  return {foes,items,missing,grouped,since:u?u.since:null};
}
function set(kind,i,id){
  if(kind==='me')state.me=id;else state.foes[i]=id;
  focusKey=kind+i;
  writeUrl();render();
  if(kind==='me'&&id)ensureUsage(id).then(()=>{if(state.me===id)renderResults()});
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
    b.setAttribute('aria-label',label+': '+h.name);
    b.append(faceFill(id,h.name,'dr-face dr-face-fill',kind==='foe'),el('span','dr-slot-name',h.name));
    const x=el('button','dr-x','×');x.type='button';x.setAttribute('aria-label',T.remove+': '+h.name);
    x.onclick=()=>set(kind,i,null);
    wrap.append(b,x);
  }else{
    b.setAttribute('aria-label',label+': '+T.pick);
    b.append(plus(),el('span','dr-slot-hint',kind==='me'?T.pick:String(i+1)));
    wrap.append(b);
  }
  b.onclick=()=>openPicker(kind,i);
  return wrap;
}
function share(btn){
  const done=()=>{const t=btn.textContent;btn.textContent=T.copied;setTimeout(()=>{btn.textContent=t},1600)};
  try{navigator.clipboard.writeText(location.href).then(done,()=>{})}catch(e){}
}
function renderBoard(){
  const root=$('dr-board');root.replaceChildren();
  const me=el('section','dr-me'),mh=el('div','dr-lab');
  mh.append(el('span','',T.me));me.append(mh);
  const mr=el('div','dr-row');mr.append(slot('me',0));me.append(mr);
  if(state.me&&byId.has(state.me)){
    const a=el('a','dr-btn dr-builds',T.builds(byId.get(state.me).name));
    a.href=window.heroUrl?heroUrl(state.me,'#aba=builds'):'hero.html?hero='+state.me+'#aba=builds';
    const pc=pal[String(state.me)];if(pc&&pc.hp)a.style.setProperty('--hc',pc.hp);
    me.append(a);
  }
  const fo=el('section','dr-foes'),fh=el('div','dr-lab');
  fh.append(el('span','',T.foes));
  if(state.me||state.foes.some(Boolean)){
    const tools=el('span','dr-tools');
    const s=el('button','dr-btn',T.share);s.type='button';s.onclick=()=>share(s);
    const c=el('button','dr-btn',T.clear);c.type='button';
    c.onclick=()=>{state.me=null;state.foes=Array(SLOTS).fill(null);focusKey=null;writeUrl();render()};
    tools.append(s,c);fh.append(tools);
  }
  fo.append(fh);
  const fr=el('div','dr-row');
  for(let i=0;i<SLOTS;i++)fr.append(slot('foe',i));
  fo.append(fr);
  root.append(me,fo);
  if(focusKey){const f=root.querySelector('[data-k="'+focusKey+'"]');if(f)f.focus();focusKey=null}
}
function itemCard(o,total,ctx){
  const cat=catalog?catalog.get(o.key):null,open=openKeys.has(o.key);
  const card=el('li','dr-item'+(open?' is-open':'')),b=el('button','dr-main');
  b.type='button';b.setAttribute('aria-expanded',String(open));
  const nm=el('span','dr-nm'),meta=el('span','dr-meta'),cost=el('span','dr-cost');
  const soul=document.createElement('img');soul.src='assets/soul.svg';soul.alt='';soul.width=14;soul.height=14;soul.onerror=()=>soul.remove();
  cost.append(soul,document.createTextNode(nf.format(o.cost)));cost.setAttribute('aria-label',nf.format(o.cost)+' '+T.souls);
  meta.append(cost);
  if(ctx.grouped){meta.append(el('span','dr-use'+(o.p>=MIN_PICK?'':' is-rare'),o.p>=MIN_PICK?T.use((o.p*100).toLocaleString(LOC,{maximumFractionDigits:0})+'%'):T.rare))}
  nm.append(el('b','',o.name),meta);
  const right=el('span','dr-right'),fc=el('span','dr-faces');
  o.foes.forEach(id=>{const h=byId.get(id);const f=faceFill(id,h.name,'dr-face dr-mini',true);f.title=h.name;fc.append(f)});
  const cnt=el('span','dr-count');cnt.append(el('b','',String(o.foes.length)),document.createTextNode('/'+total));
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
function group(title,items,total,ctx,cls){
  const s=el('section','dr-grp'+(cls?' '+cls:'')),h=el('h2','dr-gh');
  h.append(el('span','',title),el('em','',String(items.length)));
  const ul=el('ul','dr-list');items.forEach(o=>ul.append(itemCard(o,total,ctx)));
  s.append(h,ul);return s;
}
function renderResults(){
  const root=$('dr-res');root.replaceChildren();
  const r=compute();
  if(!r.foes.length){root.append(el('p','dr-empty',T.empty));return}
  if(!r.items.length){root.append(el('p','dr-empty',T.noItems))}
  else if(r.grouped){
    const fit=r.items.filter(o=>o.p>=MIN_PICK),other=r.items.filter(o=>o.p<MIN_PICK);
    if(fit.length)root.append(group(T.fit,fit,r.foes.length,r,'is-fit'));
    if(other.length)root.append(group(T.other,other,r.foes.length,r,'is-other'));
  }else root.append(group(T.all,r.items,r.foes.length,r,'is-fit'));
  const notes=[];
  if(r.missing.length)notes.push(T.noGuide+r.missing.map(id=>byId.get(id).name).join(', ')+'.');
  if(r.grouped&&r.since)notes.push(T.since(new Date(r.since*1000).toLocaleDateString(LOC)));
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
  hr.append(doneBtn,x);head.append(ttl,hr);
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
  try{await Promise.all([loadHeroes(),loadGuide(),loadPalettes()])}
  catch(e){status.textContent=T.fail;return}
  status.hidden=true;
  readUrl();
  if(!state.me&&!state.foes.some(Boolean)){loadLocal();writeUrl()}
  render();
  if(state.me)ensureUsage(state.me).then(()=>renderResults());
  loadFaces().then(render);
  loadCatalog().then(renderResults);
}
init();
})();
