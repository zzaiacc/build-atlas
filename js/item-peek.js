(()=>{
'use strict';
const res=document.getElementById('dr-res');
if(!res)return;
const EN=!!(window.I18N&&window.I18N.lang==='en'),T=(p,e)=>EN?e:p,LOC=EN?'en-US':'pt-BR';
const API_EN='https://api.deadlock-api.com/v1/assets/items?language=english';
const API_LOC=EN?null:'https://api.deadlock-api.com/v1/assets/items?language=brazilian';
const COST={1:800,2:1600,3:3200,4:6400};
const KEYS=['weapon','spirit','vitality'];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const nf=new Intl.NumberFormat(LOC);
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^the\s+/,'').replace(/[^a-z0-9]+/g,'');
const clean=s=>String(s==null?'':s).replace(/\{s:sign\}\s*([-+\u2212])?/g,(m,g)=>g||'+').replace(/\{[^{}]*\}/g,'');
async function getJson(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||25000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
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
const IMG_KEYS=['shop_image_webp','shop_image','shop_image_small_webp','shop_image_small'];
const imgsOf=x=>{const out=[];IMG_KEYS.forEach(k=>{const v=x[k];if(typeof v==='string'&&/^https:\/\//.test(v)&&!out.includes(v))out.push(v)});return out};
const tilesOf=it=>{const a=numTiles(it.loc);return a.length?a:numTiles(it.raw)};
const partsOf=it=>{const a=descParts(it.loc);return a.length?a:descParts(it.raw)};
let ready=null,all=[],byKey=new Map(),byCls=new Map(),resumosP=null,dlg=null,dbody=null,tip=null,tipT=0,tipFor=null,lastFocus=null,mx=0;
function load(){
  if(ready)return ready;
  ready=(async()=>{
    const [en,loc]=await Promise.all([getJson(API_EN),API_LOC?getJson(API_LOC).catch(()=>null):Promise.resolve(null)]);
    if(!Array.isArray(en))throw new Error('formato');
    const locMap=new Map(Array.isArray(loc)?loc.filter(x=>x&&typeof x.id==='number').map(x=>[x.id,x]):[]);
    en.forEach(x=>{
      if(!x||typeof x.id!=='number'||!x.name||x.disabled)return;
      if(x.type&&String(x.type).toLowerCase()!=='upgrade')return;
      const t=tierOf(x),s=slotOf(x),l=locMap.get(x.id)||null;
      const name=l&&typeof l.name==='string'&&l.name.trim()?l.name.trim():String(x.name);
      const it={id:x.id,cls:String(x.class_name||''),name,cat:KEYS.includes(s)?s:'weapon',tier:t,cost:COST[t]||Number(x.cost)||0,imgs:imgsOf(x),raw:x,loc:l||x,comps:Array.isArray(x.component_items)?x.component_items.map(String):[]};
      all.push(it);
      const k=norm(x.name),old=byKey.get(k);
      if(!old||(!old.tier&&t))byKey.set(k,it);
      if(it.cls)byCls.set(it.cls,it);
    });
  })();
  ready.catch(()=>{ready=null});
  return ready;
}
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
function price(n){
  const p=el('span','it-price');
  p.title=nf.format(n)+' '+T('almas','souls');
  const i=document.createElement('img');i.src='assets/soul.svg';i.alt='';i.width=18;i.height=18;i.setAttribute('aria-hidden','true');
  p.append(i,document.createTextNode(nf.format(n)));return p;
}
function loadResumos(){
  if(!resumosP)resumosP=fetch('data/item-resumos'+(EN?'.en':'')+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
  return resumosP;
}
function ensureTip(){if(tip)return;tip=el('div','it-tip');tip.setAttribute('role','tooltip');document.body.append(tip)}
function hideTip(){clearTimeout(tipT);tipFor=null;if(tip)tip.classList.remove('on')}
function showTip(anchor,it){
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
  parts.push(el('small','',T('Toque no "i" para ver a ficha completa','Use the "i" button for the full details')));
  tip.replaceChildren(...parts);
  loadResumos().then(m=>{const t=m&&m[String(it.id)];if(typeof t==='string'&&t.trim()&&tipFor===it){p.textContent=t.trim();if(!p.isConnected)tip.insertBefore(p,tip.lastChild)}});
  tip.style.left='0px';tip.style.top='0px';tip.classList.add('on');
  const r=anchor.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
  const x=Math.max(12,Math.min(innerWidth-w-12,(mx||r.left+r.width/2)-w/2));
  const y=r.bottom+8+h<innerHeight-12?r.bottom+8:Math.max(12,r.top-h-8);
  tip.style.left=x+'px';tip.style.top=y+'px';
}
function ensureDialog(){
  if(dlg)return;
  dlg=el('dialog','it-dlg');dlg.setAttribute('aria-labelledby','it-title');
  const sheet=el('div','it-sheet');
  const x=el('button','it-x','×');x.type='button';x.setAttribute('aria-label',T('Fechar','Close'));x.onclick=()=>dlg.close();
  dbody=el('div','it-body');sheet.append(x,dbody);dlg.append(sheet);document.body.append(dlg);
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{document.documentElement.classList.remove('it-lock');if(lastFocus&&document.contains(lastFocus))lastFocus.focus()});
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
  dbody.replaceChildren(...parts);
  document.documentElement.classList.add('it-lock');
  if(!dlg.open){if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','')}
  const m=await loadResumos();
  const t=m&&m[String(it.id)];
  if(typeof t==='string'&&t.trim()&&document.getElementById('it-title').textContent===it.name){resumo.append(el('h3','',T('Resumo rápido','Quick summary')),el('p','it-resumo',t.trim()));resumo.hidden=false}
}
function enhance(){
  res.querySelectorAll('li.dr-item:not([data-peek])').forEach(li=>{
    li.dataset.peek='1';
    const b=li.querySelector('.dr-main'),nm=li.querySelector('.dr-nm b'),why=li.querySelector('.dr-why');
    if(!b||!nm)return;
    const key=norm(nm.textContent),label=T('O que faz','What it does')+': '+nm.textContent;
    const ib=el('button','dr-info');ib.type='button';ib.setAttribute('aria-label',label);ib.title=T('O que o item faz','What the item does');
    ib.append(el('span','dr-info-i','i'));
    ib.addEventListener('click',()=>{lastFocus=ib;hideTip();load().then(()=>{const it=byKey.get(key);if(it)openItem(it)}).catch(()=>{})});
    if(why)li.insertBefore(ib,why);else li.append(ib);
    b.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mx=e.clientX});
    b.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse')return;
      mx=e.clientX;clearTimeout(tipT);
      tipT=setTimeout(()=>{load().then(()=>{const it=byKey.get(key);if(it&&b.matches(':hover'))showTip(b,it)}).catch(()=>{})},220);
    });
    b.addEventListener('pointerleave',hideTip);
    b.addEventListener('click',hideTip);
  });
}
new MutationObserver(enhance).observe(res,{childList:true,subtree:true});
window.addEventListener('scroll',hideTip,{passive:true});
enhance();
if('requestIdleCallback' in window)requestIdleCallback(()=>load().catch(()=>{}));else setTimeout(()=>load().catch(()=>{}),1500);
})();
