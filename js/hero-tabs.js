(()=>{'use strict';
if(document.body.dataset.portal!=='hero')return;
const EN=!!(window.I18N&&window.I18N.lang==='en');
const T=EN?{steps:['Core items','Alternative items','Abilities','Upgrade order'],nav:'Build steps',ctl:'Step navigation',back:'Back',next:'Next',pos:(n,t)=>'Step '+n+' of '+t,empty:'No items in this step.'}:{steps:['Itens essenciais','Itens alternativos','Habilidades','Ordem de upgrade'],nav:'Passos da build',ctl:'Navegação entre passos',back:'Voltar',next:'Próximo',pos:(n,t)=>'Passo '+n+' de '+t,empty:'Nenhum item neste passo.'};
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let cur=1,bar=null,nav=null,timer=0,list=[];
const fromHash=()=>{const m=/passo=([1-4])/.exec(location.hash);if(m)cur=Number(m[1])};
fromHash();
function onColor(){
  const v=getComputedStyle(document.documentElement).getPropertyValue('--hp').trim(),m=/^#([0-9a-f]{6})$/i.exec(v);
  if(!m)return '#0b0f0d';
  const n=parseInt(m[1],16),f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)},l=.2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255);
  return 1.05/(l+.05)>(l+.05)/.055?'#ffffff':'#0b0f0d';
}
function avail(){
  const sk=document.querySelector('.hero-skills'),a=[1,2];
  if(sk&&sk.querySelector('.sk-cards'))a.push(3);
  if(sk&&sk.querySelector('.sk-order'))a.push(4);
  return a;
}
function mkBar(){
  const el=document.createElement('nav');
  el.className='hero-steps';el.dataset.key=list.join();el.setAttribute('aria-label',T.nav);el.style.setProperty('--step-on',onColor());
  const ol=document.createElement('ol');
  list.forEach((id,i)=>{
    const li=document.createElement('li'),b=document.createElement('button');
    b.type='button';b.dataset.step=String(id);
    const n=document.createElement('span');n.className='n';n.textContent=String(i+1);
    const l=document.createElement('span');l.className='l';l.textContent=T.steps[id-1];
    b.append(n,l);b.onclick=()=>setStep(id,true);li.append(b);ol.append(li);
  });
  el.append(ol);
  return el;
}
function mkNav(){
  const d=document.createElement('div');
  d.className='step-nav';d.setAttribute('role','group');d.setAttribute('aria-label',T.ctl);d.style.setProperty('--step-on',onColor());
  const p=document.createElement('div');p.className='step-prog';p.setAttribute('aria-hidden','true');p.append(document.createElement('i'));
  const back=document.createElement('button');back.type='button';back.className='sn-back';back.textContent=T.back;back.onclick=()=>go(-1);
  const pos=document.createElement('span');pos.className='sn-pos';pos.setAttribute('role','status');pos.setAttribute('aria-live','polite');
  const next=document.createElement('button');next.type='button';next.className='sn-next';next.textContent=T.next;next.onclick=()=>go(1);
  d.append(p,back,pos,next);
  return d;
}
function go(dir){
  const i=list.indexOf(cur)+dir;
  if(i>=0&&i<list.length)setStep(list[i],true);
}
function setStep(id,user){
  cur=id;apply();
  if(!user)return;
  try{history.replaceState(null,'',location.pathname+location.search+'#passo='+id)}catch(e){}
  if(bar){
    const r=bar.getBoundingClientRect();
    if(r.top<0||r.top>innerHeight*.6)bar.scrollIntoView({block:'start',behavior:reduce.matches?'auto':'smooth'});
  }
}
function note(){
  const root=document.querySelector('.multi-pocket');if(!root)return;
  const sel=cur===1?'.route-panel.core':cur===2?'.route-panel.alternatives,.route-panel.situational':'';
  const miss=!!sel&&!!root.querySelector('.route-panel')&&!root.querySelector(sel);
  const n=root.querySelector('.step-empty');
  if(miss&&!n){
    const p=document.createElement('p');p.className='source-note step-empty';p.textContent=T.empty;
    const foot=root.querySelector('.build-foot');
    if(foot)foot.before(p);else root.append(p);
  }else if(!miss&&n)n.remove();
}
function apply(){
  const body=document.body,tools=document.querySelector('.multi-pocket .tools');
  list=tools?avail():[];
  const on=list.length>1;
  body.classList.toggle('has-steps',on);
  if(!on){
    delete body.dataset.step;
    if(bar){bar.remove();bar=null}
    if(nav){nav.remove();nav=null}
    return;
  }
  if(!list.includes(cur))cur=list[0];
  body.dataset.step=String(cur);
  if(!bar||!bar.isConnected||bar.previousElementSibling!==tools||bar.dataset.key!==list.join()){
    if(bar)bar.remove();
    bar=mkBar();tools.after(bar);
  }
  if(!nav){nav=mkNav();body.append(nav)}
  const idx=list.indexOf(cur);
  bar.querySelectorAll('button').forEach((b,i)=>{
    if(i===idx)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
    b.classList.toggle('done',i<idx);
  });
  const pos=nav.querySelector('.sn-pos'),sm=document.createElement('small');
  sm.textContent=T.steps[cur-1];
  pos.replaceChildren(document.createTextNode(T.pos(idx+1,list.length)),sm);
  nav.querySelector('.sn-back').disabled=idx===0;
  nav.querySelector('.sn-next').disabled=idx===list.length-1;
  nav.querySelector('.step-prog i').style.width=((idx+1)/list.length*100)+'%';
  note();
}
const later=()=>{clearTimeout(timer);timer=setTimeout(apply,60)};
new MutationObserver(later).observe(document.querySelector('.portal-main')||document.body,{childList:true,subtree:true});
addEventListener('hashchange',()=>{fromHash();apply()});
apply();
})();
