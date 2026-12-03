(()=>{'use strict';
const URL='https://discord.gg/m7JECUuM2W';
const EN=!!(window.I18N&&window.I18N.lang==='en');
const T=EN?{t:'Join the Deadlove Discord',p:'Bugs, ideas, find a team and build alerts.',cta:'Join',foot:'Discord'}:{t:'Entre no Discord do Deadlove',p:'Bugs, sugestões, achar time e avisos de builds.',cta:'Entrar',foot:'Discord'};
const HEART='';
const ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const CHAT='<span class="nd-ico" aria-hidden="true"></span>';
function card(){
  const a=document.createElement('a');a.className='dl-discord';a.href=URL;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',T.t);
  a.innerHTML='<span class="dl-ico" aria-hidden="true">'+HEART+'</span><span class="dl-body"><strong class="dl-title">'+T.t+'</strong><p class="dl-text">'+T.p+'</p></span><span class="dl-cta"><span class="dl-cta-t">'+T.cta+'</span>'+ARROW+'</span>';
  return a;
}
function menuLink(){
  const list=document.querySelector('.site-nav-list');
  if(!list)return false;
  if(list.querySelector('.nav-discord'))return true;
  const a=document.createElement('a');a.className='nav-discord';a.href=URL;a.target='_blank';a.rel='noopener noreferrer';
  a.innerHTML=CHAT;a.setAttribute('aria-label',T.foot);a.title=T.foot;
  a.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-width:40px;min-height:40px';
  const lang=list.querySelector('.site-nav-lang');
  if(lang)list.insertBefore(a,lang);else list.append(a);
  return true;
}
function footerLink(){
  const f=document.querySelector('footer');
  if(!f||f.querySelector('a[href*="discord.gg"]'))return;
  const l=document.createElement('a');l.href=URL;l.target='_blank';l.rel='noopener noreferrer';l.textContent=T.foot;
  f.append(document.createTextNode(' · '),l);
}
function run(){
  if(document.body.dataset.portal==='home'&&!document.querySelector('.dl-discord')){
    const anchor=document.querySelector('.home-hero')||document.querySelector('.home-dash')||document.getElementById('heroes');
    if(anchor){if(anchor.id==='heroes')anchor.before(card());else anchor.after(card())}
  }
  footerLink();
  let n=0;
  (function t(){if(!menuLink()&&n++<20)setTimeout(t,150)})();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
