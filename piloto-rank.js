(()=>{'use strict';
const COST={1:800,2:1600,3:3200,4:6400};
const CAT={weapon:'Arma',vitality:'Vitalidade',spirit:'Espírito'};
const TOP=4;
const HERO=(()=>{const r=new URLSearchParams(location.search).get('hero');return r&&/^[0-9]+$/.test(r)?r:'6'})();
const $=id=>document.getElementById(id);
const status=$('pr-status'),sel=$('pr-band'),meta=$('pr-meta'),list=$('pr-list'),modal=$('pr-modal'),mTitle=$('pr-modal-title'),mList=$('pr-modal-list'),heroEl=$('pr-hero');
const nf=new Intl.NumberFormat('pt-BR');
const pct=x=>(x*100).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
let data=null;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function card(it){
  const li=el('li','pr-card pr-'+(it.category||'x'));
  const img=document.createElement('img');img.alt='';img.loading='lazy';img.width=48;img.height=48;
  if(typeof it.image==='string'&&/^https:\/\//.test(it.image))img.src=it.image;
  const name=el('div','pr-name',it.name);
  name.append(el('small','',CAT[it.category]||''));
  if(it.low)name.append(el('span','pr-low','Amostra pequena'));
  const bar=el('div','pr-bar');const fill=document.createElement('i');fill.style.width=Math.min(100,it.pick*100)+'%';bar.append(fill);
  const stats=el('div','pr-stats');
  const a=el('span');a.append(el('b','',pct(it.pick)),el('small','',' das partidas'));
  const w=el('span');w.append(el('b','',pct(it.win)),el('small','',' vitórias'));
  stats.append(a,w);
  li.append(img,name,bar,stats);
  return li;
}
function sorted(items){return items.slice().sort((x,y)=>y.pick-x.pick)}
function openAll(t,items){
  mTitle.textContent='Itens de '+nf.format(COST[t])+' almas ('+items.length+')';
  mList.replaceChildren(...sorted(items).map(card));
  document.body.classList.add('pr-lock');
  if(typeof modal.showModal==='function')modal.showModal();else modal.setAttribute('open','');
  mList.scrollTop=0;
}
function closeModal(){if(modal.open)modal.close();document.body.classList.remove('pr-lock')}
$('pr-close').onclick=closeModal;
modal.addEventListener('close',()=>document.body.classList.remove('pr-lock'));
modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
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
    head.append(el('h2','',nf.format(COST[t])+' almas'));
    if(items.length>TOP){const btn=el('button','pr-all','Ver todos ('+items.length+')');btn.type='button';btn.onclick=()=>openAll(t,items);head.append(btn)}
    sec.append(head);
    const ul=el('ul','pr-grid');
    items.slice(0,TOP).forEach(i=>ul.append(card(i)));
    sec.append(ul);list.append(sec);
  });
}
function init(d){
  data=d;
  if(d.heroName)heroEl.textContent=d.heroName;
  d.bandOrder.forEach(k=>{
    const b=d.bands[k];if(!b)return;
    const o=document.createElement('option');o.value=k;o.textContent=b.label;sel.append(o);
  });
  status.hidden=true;
  sel.onchange=render;
  render();
}
fetch('data/rank-items/'+HERO+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(String(r.status));return r.json()}).then(init).catch(()=>{status.textContent='Dados ainda não coletados para este herói. Eles são gerados pelo workflow, e esta página atualiza depois.'});
})();
