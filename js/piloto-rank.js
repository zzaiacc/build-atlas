(()=>{'use strict';
const COST={1:800,2:1600,3:3200,4:6400};
const CAT={weapon:'Arma',vitality:'Vitalidade',spirit:'Espírito'};
const TOP=4;
const C_TOP=4,C_MIN_LIFT=0.003,C_MIN_Z=3;
const API='https://api.deadlock-api.com/v1/assets/items?language=english';
const HERO=(()=>{const r=new URLSearchParams(location.search).get('hero');return r&&/^[0-9]+$/.test(r)?r:'6'})();
const $=id=>document.getElementById(id);
const status=$('pr-status'),sel=$('pr-band'),meta=$('pr-meta'),list=$('pr-list'),modal=$('pr-modal'),mTitle=$('pr-modal-title'),mList=$('pr-modal-list'),heroEl=$('pr-hero');
const nf=new Intl.NumberFormat('pt-BR');
const dec=x=>x.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
const pct=x=>dec(x*100)+'%';
const pp=x=>dec(x*100)+' p.p.';
let data=null,itemsP=null,resumosP=null,countersP=null,idlg=null,ibody=null;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function cost(n){
  const w=el('span','pr-cost');
  const sr=el('span','pr-sr',nf.format(n)+' almas');
  const vis=el('span','pr-cost-vis');vis.setAttribute('aria-hidden','true');
  const i=document.createElement('img');i.className='pr-soul';i.src='assets/soul.svg';i.alt='';i.width=18;i.height=18;
  vis.append(i,document.createTextNode(nf.format(n)));
  w.append(sr,vis);return w;
}
function statsRow(it){
  const stats=el('div','pr-stats');
  if(typeof it.lift==='number'){
    const a=el('span');a.append(el('b','',pct(it.win)),el('small','',' vitórias contra ele'));
    const w=el('span');w.append(el('b','','+'+pp(it.lift)),el('small','',' acima do item médio'));
    stats.append(a,w);return stats;
  }
  const a=el('span');a.append(el('b','',pct(it.pick)),el('small','',' das partidas'));
  const w=el('span');w.append(el('b','',pct(it.win)),el('small','',' vitórias'));
  stats.append(a,w);return stats;
}
function itemImg(it,size){
  const img=document.createElement('img');img.alt='';img.loading='lazy';img.width=size;img.height=size;
  if(typeof it.image==='string'&&/^https:\/\//.test(it.image))img.src=it.image;
  return img;
}
function card(it){
  const counter=typeof it.lift==='number';
  const li=el('li','pr-card pr-'+(it.category||'x')+(counter?' pr-counter':''));
  li.tabIndex=0;li.setAttribute('role','button');li.setAttribute('aria-label','Ver o que faz: '+it.name);
  li.dataset.iid=String(it.id);li.dataset.cost=String(COST[it.tier]||it.cost||'');
  const name=el('div','pr-name',it.name);
  name.append(el('small','',CAT[it.category]||''));
  if(it.low)name.append(el('span','pr-low','Amostra pequena'));
  if(counter)li.append(itemImg(it,48),name,statsRow(it));
  else{
    const bar=el('div','pr-bar');const fill=document.createElement('i');fill.style.width=Math.min(100,it.pick*100)+'%';bar.append(fill);
    li.append(itemImg(it,48),name,bar,statsRow(it));
  }
  li.addEventListener('click',()=>openItem(it));
  li.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openItem(it)}});
  return li;
}
function plain(h){
  if(typeof h!=='string')return[];
  const d=new DOMParser().parseFromString(h.split('<br>').join('\n').split('<br/>').join('\n'),'text/html');
  return (d.body.textContent||'').replace(/\{[^}]*\}/g,'').replace(/[ \t]+/g,' ').split('\n').map(s=>s.trim()).filter(Boolean);
}
function descParts(x){
  const d=x&&x.description,out=[];
  if(typeof d==='string'){const t=plain(d);if(t.length)out.push(['',t])}
  else if(d&&typeof d==='object'){[['desc',''],['passive','Passivo'],['active','Ativo']].forEach(p=>{const t=plain(d[p[0]]);if(t.length)out.push([p[1],t])})}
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
    let val=String(v.value==null?'':v.value).replace(/\{[^}]*\}/g,'').trim();
    if(!label||!val||/^[-+]?0+(\.0+)?$/.test(val))return;
    const pre=typeof v.prefix==='string'?v.prefix:'',post=typeof v.postfix==='string'?v.postfix:'';
    const text=pre+val+post,key=label+'|'+text;
    if(seen.has(key)||text.length>14)return;
    seen.add(key);out.push([text,label]);
  });
  return out;
}
function loadItems(){
  if(itemsP)return itemsP;
  itemsP=(async()=>{
    const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);
    try{
      const r=await fetch(API,{signal:c.signal});
      if(!r.ok)throw new Error('http');
      const j=await r.json();
      if(!Array.isArray(j))throw new Error('formato');
      const m=new Map();j.forEach(x=>{if(x&&typeof x.id==='number')m.set(x.id,x)});
      return m;
    }finally{clearTimeout(t)}
  })();
  itemsP.catch(()=>{itemsP=null});
  return itemsP;
}
function loadResumos(){
  if(!resumosP)resumosP=fetch('data/item-resumos.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
  return resumosP;
}
function loadCounters(){
  if(!countersP)countersP=fetch('data/counters/'+HERO+'.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
  return countersP;
}
function ensureItemDialog(){
  if(idlg)return;
  idlg=el('dialog');idlg.id='pr-item';idlg.setAttribute('aria-labelledby','pr-item-title');
  const sheet=el('div','pr-sheet');
  const x=el('button','','×');x.type='button';x.id='pr-item-close';x.setAttribute('aria-label','Fechar');
  ibody=el('div','pr-item-body');
  sheet.append(x,ibody);idlg.append(sheet);document.body.append(idlg);
  x.onclick=closeItem;
  idlg.addEventListener('click',e=>{if(e.target===idlg)closeItem()});
  idlg.addEventListener('close',()=>{if(!modal.open)document.body.classList.remove('pr-lock')});
}
function closeItem(){if(idlg&&idlg.open)idlg.close()}
async function openItem(it){
  ensureItemDialog();
  idlg.className=it.category||'';
  const head=el('header','pr-item-head');
  const info=el('div','pr-item-info');
  const title=el('h2','pr-item-title',it.name);title.id='pr-item-title';
  const meta2=el('div','pr-item-meta');
  const price=el('span','pr-item-cost');price.append(cost(COST[it.tier]||it.cost||0));
  meta2.append(el('span','pr-chip',CAT[it.category]||'Item'),price);
  info.append(title,meta2);
  head.append(itemImg(it,64),info);
  const nums=el('section','pr-item-nums');nums.hidden=true;
  const what=el('section','pr-item-what');
  const body=el('div','pr-item-text','Carregando…');
  what.append(el('h3','','O que faz'),body);
  const resumo=el('section','pr-item-resumo');resumo.hidden=true;
  ibody.replaceChildren(head,statsRow(it),nums,what,resumo);
  document.body.classList.add('pr-lock');
  if(!idlg.open){if(typeof idlg.showModal==='function')idlg.showModal();else idlg.setAttribute('open','')}
  ibody.scrollTop=0;
  loadResumos().then(m=>{
    const t=m&&m[String(it.id)];
    if(typeof t==='string'&&t.trim()){resumo.replaceChildren(el('h3','','Resumo rápido'),el('p','',t.trim()));resumo.hidden=false}
  });
  try{
    const m=await loadItems();
    const x=m.get(it.id);
    const tiles=numTiles(x);
    if(tiles.length){
      tiles.forEach(t=>{const d=el('div','pr-num');d.append(el('b','',t[0]),el('span','',t[1]));nums.append(d)});
      nums.hidden=false;
    }
    const parts=descParts(x);
    body.replaceChildren();
    if(!parts.length){body.textContent='Este item não tem descrição disponível.';return}
    parts.forEach(p=>{
      const box=el('div','pr-part'+(p[0]==='Ativo'?' act':p[0]==='Passivo'?' pas':''));
      if(p[0])box.append(el('h4','',p[0]));
      p[1].forEach(s=>box.append(el('p','',s)));
      body.append(box);
    });
  }catch(e){body.textContent='Não foi possível carregar a descrição agora. Tente de novo mais tarde.'}
}
function sorted(items){return items.slice().sort((x,y)=>y.pick-x.pick)}
function openAll(t,items){
  mTitle.replaceChildren('Itens de ',cost(COST[t]),' ('+items.length+')');
  mList.replaceChildren(...sorted(items).map(card));
  document.body.classList.add('pr-lock');
  if(typeof modal.showModal==='function')modal.showModal();else modal.setAttribute('open','');
  mList.scrollTop=0;
}
function closeModal(){if(modal.open)modal.close();document.body.classList.remove('pr-lock')}
$('pr-close').onclick=closeModal;
modal.addEventListener('close',()=>{if(!(idlg&&idlg.open))document.body.classList.remove('pr-lock')});
modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
function renderCounters(key){
  const sec=el('section','pr-counters');sec.hidden=true;list.append(sec);
  loadCounters().then(d=>{
    const b=d&&d.bands&&d.bands[key];
    if(!b||!Array.isArray(b.items))return;
    const good=b.items.filter(i=>i&&typeof i.lift==='number'&&i.lift>=C_MIN_LIFT&&i.z>=C_MIN_Z);
    const groups=[1,2,3,4].map(t=>[t,good.filter(i=>i.tier===t).sort((x,y)=>y.z-x.z).slice(0,C_TOP)]).filter(g=>g[1].length);
    if(!groups.length)return;
    const who=d.heroName||'este herói';
    sec.append(el('h2','pr-counters-title','Para counterar '+who));
    sec.append(el('p','pr-note','Estatística da comunidade nos últimos '+(d.days||30)+' dias: itens com taxa de vitória acima do esperado contra '+who+'. É uma tendência, não uma garantia.'));
    groups.forEach(g=>{
      const head=el('div','pr-tier-head');const h2=el('h2');h2.append(cost(COST[g[0]]));head.append(h2);
      sec.append(head);
      const ul=el('ul','pr-grid');
      g[1].forEach(i=>ul.append(card(i)));
      sec.append(ul);
    });
    sec.hidden=false;
  });
}
function render(){
  const b=data.bands[sel.value];
  list.replaceChildren();
  if(!b||b.error||!b.items){meta.textContent='Sem dados para esta faixa.';return}
  meta.textContent=nf.format(b.heroMatches)+' partidas nesta faixa, desde '+new Date(data.since*1000).toLocaleDateString('pt-BR');
  [1,2,3,4].forEach(t=>{
    const items=sorted(b.items.filter(i=>i.tier===t));
    if(!items.length)return;
    const sec=el('section','pr-tier');
    const head=el('div','pr-tier-head');
    const h2=el('h2');h2.append(cost(COST[t]));head.append(h2);
    if(items.length>TOP){const btn=el('button','pr-all','Ver todos ('+items.length+')');btn.type='button';btn.onclick=()=>openAll(t,items);head.append(btn)}
    sec.append(head);
    const ul=el('ul','pr-grid');
    items.slice(0,TOP).forEach(i=>ul.append(card(i)));
    sec.append(ul);list.append(sec);
  });
  renderCounters(sel.value);
}
function buildDropdown(){
  const label=sel.parentNode;
  sel.hidden=true;
  const wrap=el('div','pr-dd');
  const btn=el('button','pr-dd-btn');btn.type='button';
  btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label','Faixa de rank');
  const cur=el('span','pr-dd-cur');
  btn.append(cur,el('span','pr-dd-chev'));
  const ul=el('ul','pr-dd-list');ul.setAttribute('role','listbox');ul.hidden=true;
  const parts=[...sel.options].map(o=>{const i=o.textContent.indexOf(': ');return i>0?[o.textContent.slice(0,i),o.textContent.slice(i+2)]:[o.textContent,'']});
  const opts=[...sel.options].map((o,i)=>{
    const li=el('li');li.setAttribute('role','option');li.tabIndex=-1;li.dataset.v=o.value;
    li.append(el('b','',parts[i][0]));
    if(parts[i][1])li.append(el('small','',parts[i][1]));
    li.addEventListener('click',()=>pick(i));
    ul.append(li);return li;
  });
  let idx=Math.max(0,sel.selectedIndex);
  function sync(){
    opts.forEach((li,i)=>{const on=i===idx;li.setAttribute('aria-selected',String(on));li.classList.toggle('is-on',on)});
    cur.replaceChildren(el('b','',parts[idx][0]));
    if(parts[idx][1])cur.append(el('small','',parts[idx][1]));
  }
  function open(){ul.hidden=false;btn.setAttribute('aria-expanded','true');opts[idx].focus()}
  function close(back){ul.hidden=true;btn.setAttribute('aria-expanded','false');if(back)btn.focus()}
  function pick(i){idx=i;sel.value=opts[i].dataset.v;sync();close(true);render()}
  function go(i){idx=Math.max(0,Math.min(opts.length-1,i));opts[idx].focus()}
  btn.onclick=()=>{if(ul.hidden)open();else close(true)};
  btn.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open()}};
  ul.onkeydown=e=>{
    const k=e.key;
    if(k==='ArrowDown'){e.preventDefault();go(idx+1)}
    else if(k==='ArrowUp'){e.preventDefault();go(idx-1)}
    else if(k==='Home'){e.preventDefault();go(0)}
    else if(k==='End'){e.preventDefault();go(opts.length-1)}
    else if(k==='Enter'||k===' '){e.preventDefault();pick(idx)}
    else if(k==='Escape'){e.preventDefault();close(true)}
    else if(k==='Tab')close(false);
  };
  document.addEventListener('pointerdown',e=>{if(!ul.hidden&&!wrap.contains(e.target))close(false)});
  wrap.append(btn,ul);label.append(wrap);
  sync();
}
function init(d){
  data=d;
  if(d.heroName)heroEl.textContent=d.heroName;
  d.bandOrder.forEach(k=>{
    const b=d.bands[k];if(!b)return;
    const o=document.createElement('option');o.value=k;o.textContent=b.label;sel.append(o);
  });
  status.hidden=true;
  buildDropdown();
  render();
}
fetch('data/rank-items/'+HERO+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(String(r.status));return r.json()}).then(init).catch(()=>{status.textContent='Dados ainda não coletados para este herói. Eles são gerados pelo workflow, e esta página atualiza depois.'});
})();
