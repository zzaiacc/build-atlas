(()=>{'use strict';
if(document.body.dataset.portal!=='hero')return;
const EN=!!(window.I18N&&window.I18N.lang==='en');
const S=EN?{unlock:'Unlock',up:'Upgrade',aria:'Upgrade order, step by step'}:{unlock:'Desbloqueio',up:'Upgrade',aria:'Ordem de upgrade, passo a passo'};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function centre(box){const b=box.querySelector('[aria-pressed=true]');if(b&&box.clientWidth)box.scrollLeft=b.offsetLeft-(box.clientWidth-b.offsetWidth)/2}
function build(order){
  if(order.querySelector('.sk-steps'))return;
  const grid=order.querySelector('.sk-grid');if(!grid)return;
  order.querySelectorAll('.sk-tabs,.sk-variants').forEach(centre);
  const cols=Number(grid.style.getPropertyValue('--cols'))||16;
  const k=[...grid.children];let i=1+cols;const rows=[];
  while(i<k.length&&k[i].classList.contains('sk-rowname')){rows.push({n:k[i],c:k.slice(i+1,i+1+cols)});i+=1+cols}
  const times=k.slice(i+1,i+1+cols).map(e=>e.textContent.trim());
  const ol=el('ol','sk-steps');ol.setAttribute('aria-label',S.aria);
  for(let j=0;j<cols;j++){
    for(const r of rows){
      const c=r.c[j];if(!c||!c.classList.contains('on'))continue;
      const t=/\bt(\d)\b/.exec(c.className),tier=t?Number(t[1]):0;
      const li=el('li','sk-step t'+tier);
      li.append(el('span','n',String(j+1)));
      const ic=el('span','ic'),src=r.n.querySelector('img');
      if(src&&!src.hidden){const im=new Image();im.alt='';im.referrerPolicy='no-referrer';im.loading='lazy';im.src=src.src;ic.append(im)}
      li.append(ic);
      const nm=el('span','nm');
      nm.append(el('b','',r.n.textContent.trim()),el('small','',tier===0?'\u25c6 '+S.unlock:S.up+' T'+tier));
      li.append(nm,el('span','tm',times[j]||''));
      ol.append(li);break;
    }
  }
  if(!ol.children.length)return;
  (order.querySelector('.sk-scroll')||grid).after(ol);
}
const run=()=>document.querySelectorAll('.sk-order').forEach(build);
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.sk-tabs button,.sk-variants button');if(!b)return;
  const o=b.closest('.sk-order');if(!o)return;
  o.style.minHeight=o.offsetHeight+'px';
  setTimeout(()=>{o.style.minHeight=''},500);
},true);
let timer=0;
new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(run,60)}).observe(document.querySelector('.portal-main')||document.body,{childList:true,subtree:true});
run();
})();
