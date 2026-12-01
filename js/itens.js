(()=>{
'use strict';
const EN=!!(window.I18N&&window.I18N.lang==='en'),T=(p,e)=>EN?e:p,LOC=EN?'en-US':'pt-BR';
const API_EN='https://api.deadlock-api.com/v1/assets/items?language=english';
const API_LOC=EN?null:'https://api.deadlock-api.com/v1/assets/items?language=brazilian';
const COST={1:800,2:1600,3:3200,4:6400};
const CATS=[
['weapon','Arma','Weapon',`<circle cx='12' cy='12' r='7'/><circle cx='12' cy='12' r='1.5'/><path d='M12 2v4M12 18v4M2 12h4M18 12h4'/>`],
['spirit','Espírito','Spirit',`<path d='M12 3c.8 4 5 5.2 5 10a5 5 0 0 1-10 0c0-2.2 1.2-3.4 2.4-4.4.2 1.6 1 2.6 2 2.8C11 8.8 11 6 12 3z'/>`],
['vitality','Vitalidade','Vitality',`<path d='M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'/>`]
];
const KEYS=CATS.map(c=>c[0]);
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const nf=new Intl.NumberFormat(LOC);
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const catName=k=>{const c=CATS.find(x=>x[0]===k);return c?T(c[1],c[2]):''};
function ico(k){const s=el('span','it-ico');const c=CATS.find(x=>x[0]===k);s.innerHTML=`<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>`+(c?c[3]:'')+`</svg>`;return s}
const root=$('it-root'),tabsEl=$('it-tabs'),qEl=$('it-q');
let all=[],byCls=new Map(),byId=new Map(),cat='weapon',q='',resumosP=null,dlg=null,dbody=null,lastFocus=null,tip=null,tipT=0,tipFor=null;
{const k=new URLSearchParams(location.search).get('t');if(KEYS.includes(k))cat=k}
$('it-h1').textContent=T('Itens','Items');
$('it-lede').textContent=T('Escolha uma categoria, veja o preço de cada item e toque nele para entender o que faz.','Pick a category, check each item\'s price and tap it to see what it does.');
qEl.placeholder=T('Buscar item…','Search item…');
qEl.setAttribute('aria-label',T('Buscar item','Search item'));
async function getJson(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||12000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
const clean=s=>String(s==null?'':s).replace(/\{s:sign\}\s*([-+\u2212])?/g,(m,g)=>g||'+').replace(/\{[^{}]*\}/g,'');
function plain(h){
  if(typeof h!=='string')return[];
  const d=new DOMParser().parseFromString(clean(h).split('<br>').join('\n').split('<br/>').join('\n'),'text/html');
  return (d.body.textContent||'').replace(/[ \t]+/g,' ').split('\n').map(s=>s.trim()).filter(Boolean);
}
function descParts(x){
  const d=x&&x.description,out=[];
  if(typeof d==='string'){const t=plain(d);if(t.length)out.push(['',t])}
  else if(d&&typeof d==='object'){[['desc',''],['passive',T('Passivo','Passive')],['active',T('Ativo','Active')]].forEach(p=>{const t=plain(d[p[0]]);if(t.length)out.push([p[1],t])})}
  return out;
}
function numTiles(x){
  const p=x&&x.properties,out=[],seen=new Set();
  if(!p||typeof p!=='object')return out;
  Object.keys(p).forEach(k=>{
    const v=p[k];
    if(!v||typeof v!=='object'||out.length>=6)return;
    if(v.disable_value===true||v.disable_value==='true'||v.disable_value==='1')return;
    const label=plain(String(v.label||'')).join(' ');
    const val=clean(v.value==null?'':v.value).trim();
    if(!label||!val||/^[-+]?0+(\.0+)?$/.test(val))return;
    let pre=typeof v.prefix==='string'?clean(v.prefix).trim():'';
    const post=typeof v.postfix==='string'?clean(v.postfix).trim():'';
    if(pre==='+'&&/^[-+\u2212]/.test(val))pre='';
    const text=pre+val+post,key=label+'|'+text;
    if(seen.has(key)||text.length>14)return;
    seen.add(key);out.push([text,label]);
  });
  return out;
}
const slotOf=x=>String(x.item_slot_type||x.slot_type||x.slot||'').toLowerCase();
const tierOf=x=>{const t=Number(x.item_tier!=null?x.item_tier:x.tier);return t>=1&&t<=4?t:0};
const isUp=x=>(x.type&&String(x.type).toLowerCase()==='upgrade')||/^upgrade_/.test(String(x.class_name||''));
const IMG_KEYS=['shop_image_webp','shop_image','shop_image_small_webp','shop_image_small'];
function imgsOf(x){
  const out=[];
  IMG_KEYS.forEach(k=>{const v=x[k];if(typeof v==='string'&&/^https:\/\//.test(v)&&!out.includes(v))out.push(v)});
  return out;
}
function normalize(list,locMap){
  const out=[];
  list.forEach(x=>{
    if(!x||typeof x.id!=='number'||!x.name||!isUp(x)||x.disabled||x.in_development||x.shopable===false)return;
    const c=slotOf(x),t=tierOf(x);
    if(!KEYS.includes(c)||!t)return;
    const l=locMap.get(x.id)||null;
    const name=l&&typeof l.name==='string'&&l.name.trim()?l.name.trim():String(x.name);
    out.push({id:x.id,cls:String(x.class_name||''),name,nameEn:String(x.name),cat:c,tier:t,cost:COST[t]||Number(x.cost)||0,imgs:imgsOf(x),raw:x,loc:l||x,comps:Array.isArray(x.component_items)?x.component_items.map(String):[]});
  });
  return out;
}
const tilesOf=it=>{const a=numTiles(it.loc);return a.length?a:numTiles(it.raw)};
const partsOf=it=>{const a=descParts(it.loc);return a.length?a:descParts(it.raw)};
function pic(it,size){
  const w=el('span','it-img');w.style.width=w.style.height=size+'px';
  const mono=()=>{w.replaceChildren(el('span','it-mono',it.name.slice(0,2).toUpperCase()))};
  const list=it.imgs||[];
  if(!list.length){mono();return w}
  let n=0;
  const i=document.createElement('img');i.alt='';i.loading='lazy';i.decoding='async';i.width=size;i.height=size;i.referrerPolicy='no-referrer';
  i.onerror=()=>{n++;if(n<list.length)i.src=list[n];else mono()};
  i.src=list[0];w.append(i);return w;
}
function price(n,big){
  const p=el('span','it-price'+(big?' big':''));
  p.title=nf.format(n)+' '+T('almas','souls');
  const i=document.createElement('img');i.src='assets/soul.svg';i.alt='';i.width=18;i.height=18;i.setAttribute('aria-hidden','true');
  p.append(i,document.createTextNode(nf.format(n)));return p;
}
const match=i=>{const n=norm(q.trim());return !n||norm(i.name).includes(n)||norm(i.nameEn).includes(n)};
function setUrl(id){
  const u=new URL(location.href);u.searchParams.set('t',cat);
  if(id)u.searchParams.set('i',String(id));else u.searchParams.delete('i');
  history.replaceState(null,'',u.pathname+u.search);
}
function loadResumos(){
  if(!resumosP)resumosP=fetch('data/item-resumos'+(EN?'.en':'')+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
  return resumosP;
}
function ensureTip(){if(tip)return;tip=el('div','it-tip');tip.setAttribute('role','tooltip');document.body.append(tip)}
function hideTip(){clearTimeout(tipT);tipFor=null;if(tip)tip.classList.remove('on')}
function showTip(card,it){
  ensureTip();tipFor=it;tip.dataset.cat=it.cat;
  const top=el('div','it-tip-top'),info=el('div');
  info.append(el('h4','',it.name),price(it.cost));top.append(pic(it,46),info);
  const parts=[top];
  const tiles=tilesOf(it).slice(0,3);
  if(tiles.length){const n=el('div','it-tip-nums');tiles.forEach(t=>{const s=el('span');s.append(el('b','',t[0]),document.createTextNode(' '+t[1]));n.append(s)});parts.push(n)}
  const p=el('p','');
  const first=partsOf(it)[0];
  p.textContent=first?first[1][0]:'';
  if(p.textContent)parts.push(p);
  parts.push(el('small','',T('Clique para ver a ficha completa','Click for the full details')));
  tip.replaceChildren(...parts);
  loadResumos().then(m=>{const t=m&&m[String(it.id)];if(typeof t==='string'&&t.trim()&&tipFor===it){p.textContent=t.trim();if(!p.isConnected)tip.insertBefore(p,tip.lastChild)}});
  tip.style.left='0px';tip.style.top='0px';tip.classList.add('on');
  const r=card.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
  let x=r.right+12,y=Math.max(12,Math.min(innerHeight-h-12,r.top+r.height/2-h/2));
  if(x+w>innerWidth-12)x=r.left-w-12;
  if(x<12){x=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2));y=r.bottom+10+h<innerHeight-12?r.bottom+10:Math.max(12,r.top-h-10)}
  tip.style.left=x+'px';tip.style.top=y+'px';
}
function card(it){
  const li=el('li'),b=el('button','it-card');b.type='button';b.dataset.cat=it.cat;
  b.setAttribute('aria-label',it.name+', '+nf.format(it.cost)+' '+T('almas','souls'));
  b.append(pic(it,56),el('span','it-name',it.name),price(it.cost));
  b.addEventListener('click',()=>{hideTip();lastFocus=b;openItem(it)});
  b.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;clearTimeout(tipT);tipT=setTimeout(()=>showTip(b,it),140)});
  b.addEventListener('pointerleave',hideTip);
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))showTip(b,it)});
  b.addEventListener('blur',hideTip);
  li.append(b);return li;
}
window.addEventListener('scroll',hideTip,{passive:true});
window.addEventListener('resize',hideTip);
function skeleton(){root.replaceChildren();const ul=el('ul','it-grid');for(let i=0;i<12;i++){const li=el('li','it-skel');ul.append(li)}root.append(ul)}
function buildTabs(){
  tabsEl.replaceChildren();
  CATS.forEach(c=>{
    const b=el('button','it-tab');b.type='button';b.setAttribute('role','tab');b.dataset.cat=c[0];b.id='it-tab-'+c[0];
    b.append(ico(c[0]),el('span','',T(c[1],c[2])),el('span','it-n','0'));
    b.onclick=()=>selectCat(c[0]);
    b.onkeydown=e=>{
      const i=KEYS.indexOf(c[0]);let n=-1;
      if(e.key==='ArrowRight')n=(i+1)%3;else if(e.key==='ArrowLeft')n=(i+2)%3;
      if(n>=0){e.preventDefault();selectCat(KEYS[n]);$('it-tab-'+KEYS[n]).focus()}
    };
    tabsEl.append(b);
  });
}
function selectCat(k){cat=k;hideTip();setUrl(null);render()}
function render(){
  hideTip();
  tabsEl.querySelectorAll('.it-tab').forEach(b=>{
    const on=b.dataset.cat===cat;
    b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;
    b.querySelector('.it-n').textContent=String(all.filter(i=>i.cat===b.dataset.cat&&match(i)).length);
  });
  root.setAttribute('aria-labelledby','it-tab-'+cat);
  const list=all.filter(i=>i.cat===cat&&match(i));
  root.replaceChildren();
  if(!list.length){
    const box=el('div','it-empty');
    box.append(el('p','',q.trim()?T('Nenhum item de '+catName(cat)+' para “'+q.trim()+'”.','No '+catName(cat)+' items for “'+q.trim()+'”.'):T('Nenhum item nesta categoria.','No items in this category.')));
    CATS.filter(c=>c[0]!==cat).forEach(c=>{
      const n=all.filter(i=>i.cat===c[0]&&match(i)).length;
      if(!n||!q.trim())return;
      const b=el('button','',T(c[1],c[2])+' ('+n+')');b.type='button';b.onclick=()=>selectCat(c[0]);box.append(b);
    });
    root.append(box);return;
  }
  [1,2,3,4].forEach(t=>{
    const g=list.filter(i=>i.tier===t).sort((a,b)=>a.name.localeCompare(b.name,LOC));
    if(!g.length)return;
    const sec=el('section','it-tier'),h=el('header','it-tier-h');
    h.append(price(COST[t],true),el('span','it-line'),el('span','it-count',g.length+' '+(g.length===1?T('item','item'):T('itens','items'))));
    const ul=el('ul','it-grid');g.forEach(i=>ul.append(card(i)));
    sec.append(h,ul);root.append(sec);
  });
}
function ensureDialog(){
  if(dlg)return;
  dlg=el('dialog','it-dlg');dlg.setAttribute('aria-labelledby','it-title');
  const sheet=el('div','it-sheet');
  const x=el('button','it-x','×');x.type='button';x.setAttribute('aria-label',T('Fechar','Close'));x.onclick=()=>dlg.close();
  dbody=el('div','it-body');sheet.append(x,dbody);dlg.append(sheet);document.body.append(dlg);
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{document.documentElement.classList.remove('it-lock');setUrl(null);if(lastFocus&&document.contains(lastFocus))lastFocus.focus()});
}
function rels(title,list){
  if(!list.length)return null;
  const s=el('section','it-sec');s.append(el('h3','',title));
  const w=el('div','it-rels');
  list.forEach(o=>{
    const b=el('button','it-rel');b.type='button';b.append(pic(o,28),document.createTextNode(o.name));
    b.onclick=()=>{openItem(o);dlg.querySelector('.it-sheet').scrollTop=0};
    w.append(b);
  });
  s.append(w);return s;
}
async function openItem(it){
  hideTip();ensureDialog();
  dlg.dataset.cat=it.cat;
  const head=el('header','it-head'),art=el('div','it-art'),info=el('div','it-info');
  art.append(pic(it,76));
  const h=el('h2','it-title',it.name);h.id='it-title';
  const chips=el('div','it-chips');
  const pc=el('span','it-chip price');pc.append(price(it.cost));
  chips.append(pc);
  if(it.raw.is_active_item===true)chips.append(el('span','it-chip plain',T('Ativo','Active')));
  info.append(h,chips);head.append(art,info);
  const parts=[head];
  const tiles=tilesOf(it);
  if(tiles.length){const n=el('section','it-nums');tiles.forEach(t=>{const d=el('div','it-num');d.append(el('b','',t[0]),el('span','',t[1]));n.append(d)});parts.push(n)}
  const dp=partsOf(it);
  const what=el('section','it-sec');what.append(el('h3','',T('O que faz','What it does')));
  if(!dp.length)what.append(el('p','it-resumo',T('Este item não tem descrição disponível.','No description available for this item.')));
  dp.forEach(p=>{
    const box=el('div','it-part'+(p[0]===T('Ativo','Active')?' act':''));
    if(p[0])box.append(el('h4','',p[0]));
    p[1].forEach(s=>box.append(el('p','',s)));
    what.append(box);
  });
  parts.push(what);
  const resumo=el('section','it-sec');resumo.hidden=true;parts.push(resumo);
  const from=it.comps.map(c=>byCls.get(c)).filter(Boolean);
  const to=it.cls?all.filter(o=>o.comps.includes(it.cls)):[];
  [rels(T('Feito a partir de','Built from'),from),rels(T('Melhora para','Upgrades into'),to)].forEach(s=>{if(s)parts.push(s)});
  const act=el('div','it-actions');
  const copy=el('button','it-copy',T('Copiar link','Copy link'));copy.type='button';
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(location.href);copy.textContent=T('Link copiado','Link copied')}catch(e){copy.textContent=T('Copie pela barra de endereço','Copy from the address bar')}setTimeout(()=>{copy.textContent=T('Copiar link','Copy link')},2200)};
  act.append(copy);parts.push(act);
  dbody.replaceChildren(...parts);
  document.documentElement.classList.add('it-lock');
  if(!dlg.open){if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','')}
  setUrl(it.id);
  const m=await loadResumos();
  const t=m&&m[String(it.id)];
  if(typeof t==='string'&&t.trim()&&document.getElementById('it-title').textContent===it.name){resumo.append(el('h3','',T('Resumo rápido','Quick summary')),el('p','it-resumo',t.trim()));resumo.hidden=false}
}
qEl.addEventListener('input',()=>{q=qEl.value;render()});
qEl.addEventListener('keydown',e=>{if(e.key==='Escape'){qEl.value='';q='';render();qEl.blur()}});
async function load(){
  skeleton();
  try{
    const [en,loc]=await Promise.all([getJson(API_EN,15000),API_LOC?getJson(API_LOC,15000).catch(()=>null):Promise.resolve(null)]);
    if(!Array.isArray(en))throw new Error('formato');
    const locMap=new Map(Array.isArray(loc)?loc.filter(x=>x&&typeof x.id==='number').map(x=>[x.id,x]):[]);
    all=normalize(en,locMap);
    if(all.length<10)throw new Error('poucos itens');
    all.forEach(i=>{byId.set(i.id,i);if(i.cls)byCls.set(i.cls,i)});
    render();
    const id=Number(new URLSearchParams(location.search).get('i'));
    if(id&&byId.has(id)){const it=byId.get(id);if(it.cat!==cat){cat=it.cat;render()}openItem(it)}
  }catch(e){
    root.replaceChildren();
    const box=el('div','it-empty');
    box.append(el('p','',T('Não foi possível carregar os itens agora.','Could not load items right now.')));
    const b=el('button','',T('Tentar novamente','Try again'));b.type='button';b.onclick=load;box.append(b);
    root.append(box);
  }
}
buildTabs();
load();
})();
