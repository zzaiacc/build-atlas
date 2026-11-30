(()=>{'use strict';
const API='https://api.deadlock-api.com/v1/assets/items?language=english';
const CAT={weapon:'Arma',vitality:'Vitalidade',spirit:'Espírito'};
const SEL='.bt-item[data-iid],.pr-card[data-iid]';
const nf=new Intl.NumberFormat('pt-BR');
let tip=null,body=null,itemsP=null,resumosP=null,cur=null,seq=0,timer=null;
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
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
function ensure(){
  if(tip)return;
  tip=el('div','it-tip');tip.id='it-tip';tip.setAttribute('role','tooltip');tip.hidden=true;
  document.body.append(tip);
}
function catOf(t){return ['weapon','vitality','spirit'].find(c=>t.classList.contains(c)||t.classList.contains('pr-'+c))||''}
function nameOf(t){
  const n=t.querySelector('.bt-nm');if(n)return n.textContent.trim();
  const p=t.querySelector('.pr-name');
  if(p&&p.firstChild)return p.firstChild.textContent.trim();
  return t.getAttribute('aria-label')||'';
}
function soulCost(n){
  const w=el('span','it-cost');
  const i=document.createElement('img');i.className='it-soul';i.src='assets/soul.svg';i.alt='';i.width=14;i.height=14;
  w.append(i,document.createTextNode(nf.format(n)));
  return w;
}
function place(t){
  if(!tip||tip.hidden)return;
  const r=t.getBoundingClientRect(),g=10,m=8;
  tip.style.left='0px';tip.style.top='0px';
  const w=tip.offsetWidth,h=tip.offsetHeight,vw=window.innerWidth,vh=window.innerHeight;
  let x=r.right+g,y=r.top;
  if(x+w>vw-m)x=r.left-g-w;
  if(x<m){
    x=Math.min(Math.max(m,r.left+r.width/2-w/2),vw-w-m);
    y=r.bottom+g;
    if(y+h>vh-m)y=r.top-g-h;
  }
  y=Math.min(Math.max(m,y),Math.max(m,vh-h-m));
  tip.style.left=Math.round(x)+'px';tip.style.top=Math.round(y)+'px';
}
async function show(t){
  ensure();
  const host=t.closest('dialog[open]')||document.body;
  if(tip.parentNode!==host)host.append(tip);
  cur=t;const my=++seq;
  const id=Number(t.dataset.iid),cat=catOf(t),name=nameOf(t),cost=Number(t.dataset.cost);
  tip.className='it-tip '+cat;
  const head=el('div','it-head');
  const img=t.querySelector('img');
  if(img&&img.getAttribute('src')){const a=document.createElement('img');a.className='it-art';a.alt='';a.src=img.getAttribute('src');a.referrerPolicy='no-referrer';head.append(a)}
  const info=el('div','it-info');
  info.append(el('strong','it-name',name));
  const meta=el('div','it-meta');
  meta.append(el('span','it-chip',CAT[cat]||'Item'));
  if(cost>0)meta.append(soulCost(cost));
  info.append(meta);head.append(info);
  const nums=el('div','it-nums');nums.hidden=true;
  const resumo=el('p','it-resumo');resumo.hidden=true;
  body=el('div','it-body','Carregando…');
  tip.replaceChildren(head,nums,resumo,body);
  tip.hidden=false;place(t);
  try{
    const [m,rs]=await Promise.all([loadItems(),loadResumos()]);
    if(my!==seq)return;
    const x=m.get(id);
    const txt=rs&&rs[String(id)];
    if(typeof txt==='string'&&txt.trim()){resumo.textContent=txt.trim();resumo.hidden=false}
    numTiles(x).slice(0,4).forEach(n=>{const d=el('div','it-num');d.append(el('b','',n[0]),el('span','',n[1]));nums.append(d)});
    nums.hidden=!nums.childElementCount;
    const parts=descParts(x);
    body.replaceChildren();
    if(!parts.length){body.textContent='Este item não tem descrição disponível.'}
    parts.forEach(p=>{
      const box=el('div','it-part'+(p[0]==='Ativo'?' act':p[0]==='Passivo'?' pas':''));
      if(p[0])box.append(el('h4','',p[0]));
      p[1].forEach(s=>box.append(el('p','',s)));
      body.append(box);
    });
    place(t);
  }catch(e){if(my===seq)body.textContent='Não foi possível carregar a descrição agora.'}
}
function hide(){seq++;cur=null;clearTimeout(timer);if(tip)tip.hidden=true}
const hit=e=>e.target&&e.target.closest?e.target.closest(SEL):null;
document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse')return;
  const t=hit(e);if(!t||t===cur)return;
  clearTimeout(timer);timer=setTimeout(()=>show(t),80);
});
document.addEventListener('pointerout',e=>{
  if(e.pointerType!=='mouse')return;
  const t=hit(e);if(!t)return;
  if(e.relatedTarget&&t.contains(e.relatedTarget))return;
  hide();
});
document.addEventListener('focusin',e=>{const t=hit(e);if(t)show(t)});
document.addEventListener('focusout',e=>{if(hit(e))hide()});
document.addEventListener('click',e=>{
  const t=e.target&&e.target.closest?e.target.closest('.bt-item[data-iid]'):null;
  if(t&&(e.pointerType==='touch'||e.pointerType==='pen')){if(cur===t)hide();else show(t);return}
  if(!t)hide();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
window.addEventListener('scroll',hide,true);
window.addEventListener('resize',hide);
})();
