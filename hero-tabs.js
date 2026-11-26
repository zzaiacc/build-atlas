(()=>{'use strict';
if(document.body.dataset.portal!=='hero')return;
const EN=!!(window.I18N&&window.I18N.lang==='en');
const L=EN?{bd:'Builds',sk:'Abilities',up:'Upgrade order',nav:'Page sections'}:{bd:'Builds',sk:'Habilidades',up:'Ordem de upgrade',nav:'Seções da página'};
const mq=matchMedia('(max-width:700px)');
let cur='bd',bar=null,key='',timer=0;
function onColor(){
  const v=getComputedStyle(document.documentElement).getPropertyValue('--hp').trim(),m=/^#([0-9a-f]{6})$/i.exec(v);
  if(!m)return '#0b0f0d';
  const n=parseInt(m[1],16),f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)},l=.2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255);
  return 1.05/(l+.05)>(l+.05)/.055?'#ffffff':'#0b0f0d';
}
function panels(){
  const sk=document.querySelector('.hero-skills'),bd=document.querySelector('.multi-pocket'),list=[];
  if(bd)list.push({id:'bd',label:L.bd,els:[bd]});
  if(sk){
    list.push({id:'sk',label:L.sk,els:[...sk.querySelectorAll('.sk-head,.sk-cards')]});
    const o=sk.querySelector('.sk-order');if(o)list.push({id:'up',label:L.up,els:[o]});
  }
  return {list,sk,bd};
}
function apply(){
  const {list,sk,bd}=panels();
  const on=mq.matches&&list.length>1;
  document.body.classList.toggle('has-tabs',on);
  if(!on){
    document.querySelectorAll('.tab-hide').forEach(e=>e.classList.remove('tab-hide'));
    if(bar){bar.remove();bar=null;key=''}
    return;
  }
  if(!list.some(p=>p.id===cur))cur=list[0].id;
  list.forEach(p=>p.els.forEach(e=>e.classList.toggle('tab-hide',p.id!==cur)));
  if(sk)sk.classList.toggle('tab-hide',cur==='bd');
  const first=sk&&bd?(sk.compareDocumentPosition(bd)&Node.DOCUMENT_POSITION_FOLLOWING?sk:bd):(sk||bd);
  if(!bar){bar=document.createElement('div');bar.className='hero-tabs';bar.setAttribute('role','tablist');bar.setAttribute('aria-label',L.nav);bar.style.setProperty('--tab-on',onColor())}
  if(bar.nextElementSibling!==first)first.before(bar);
  const k=list.map(p=>p.id).join()+'|'+cur;
  if(k!==key){
    key=k;
    bar.replaceChildren(...list.map(p=>{
      const b=document.createElement('button');
      b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(p.id===cur));b.textContent=p.label;
      b.onclick=()=>{cur=p.id;apply();if(bar.getBoundingClientRect().top<0)bar.scrollIntoView({block:'start'})};
      return b;
    }));
  }
}
const later=()=>{clearTimeout(timer);timer=setTimeout(apply,60)};
new MutationObserver(later).observe(document.querySelector('.portal-main')||document.body,{childList:true,subtree:true});
mq.addEventListener('change',apply);
apply();
})();
