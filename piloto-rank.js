(()=>{'use strict';
const TIER_LABEL={1:'Nível 1',2:'Nível 2',3:'Nível 3',4:'Nível 4'};
const CAT={weapon:'Arma',vitality:'Vitalidade',spirit:'Espírito'};
const $=id=>document.getElementById(id);
const status=$('pr-status'),sel=$('pr-band'),meta=$('pr-meta'),list=$('pr-list');
const nf=new Intl.NumberFormat('pt-BR');
const pct=x=>(x*100).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
let data=null;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function row(it){
  const li=el('li','pr-item pr-'+(it.category||'x'));
  const img=document.createElement('img');img.alt='';img.loading='lazy';img.width=40;img.height=40;
  if(typeof it.image==='string'&&/^https:\/\//.test(it.image))img.src=it.image;
  const name=el('div','pr-name',it.name);
  name.append(el('small','',(CAT[it.category]||'')+' · '+nf.format(it.cost)+' almas'));
  if(it.low)name.append(el('span','pr-low','Amostra pequena'));
  const bar=el('div','pr-bar');const fill=document.createElement('i');fill.style.width=Math.min(100,it.pick*100)+'%';bar.append(fill);
  const pick=el('div','pr-num');pick.append(el('b','',pct(it.pick)),el('small','','das partidas'));
  const win=el('div','pr-num');win.append(el('b','',pct(it.win)),el('small','','vitórias'));
  li.append(img,name,bar,pick,win);
  return li;
}
function render(){
  const b=data.bands[sel.value];
  list.replaceChildren();
  if(!b||b.error||!b.items){meta.textContent='Sem dados para esta faixa.';return}
  meta.textContent=nf.format(b.heroMatches)+' partidas do '+data.heroName+' nesta faixa, desde '+new Date(data.since*1000).toLocaleDateString('pt-BR')+'.';
  [1,2,3,4].forEach(t=>{
    const items=b.items.filter(i=>i.tier===t);
    if(!items.length)return;
    const sec=el('section','pr-tier');
    sec.append(el('h2','',TIER_LABEL[t]+' · '+nf.format(items[0].cost)+' almas'));
    const ul=el('ul','pr-items');
    items.forEach(i=>ul.append(row(i)));
    sec.append(ul);list.append(sec);
  });
}
function init(d){
  data=d;
  d.bandOrder.forEach(k=>{
    const b=d.bands[k];if(!b)return;
    const o=document.createElement('option');o.value=k;o.textContent=b.label;sel.append(o);
  });
  status.hidden=true;
  sel.onchange=render;
  render();
}
fetch('data/rank-items/6.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(String(r.status));return r.json()}).then(init).catch(()=>{status.textContent='Dados ainda não coletados. Eles são gerados na branch do piloto pelo workflow, e esta página atualiza depois.'});
})();
