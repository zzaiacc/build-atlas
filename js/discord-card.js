(()=>{'use strict';
const URL='https://discord.gg/m7JECUuM2W';
const EN=!!(window.I18N&&window.I18N.lang==='en');
const T=EN?{t:'Join the Deadlove Discord',p:'Bugs, ideas, find a team and build alerts.',cta:'Join',foot:'Discord'}:{t:'Entre no Discord do Deadlove',p:'Bugs, sugestões, achar time e avisos de builds.',cta:'Entrar',foot:'Discord'};
const HEART='<svg viewBox="0 0 24 22" aria-hidden="true" focusable="false"><path d="M12 20.5C12 20.5 2.2 14.4 2.2 8.3C2.2 5 4.6 2.6 7.5 2.6C9.5 2.6 11.2 3.7 12 5.4C12.8 3.7 14.5 2.6 16.5 2.6C19.4 2.6 21.8 5 21.8 8.3C21.8 14.4 12 20.5 12 20.5Z" fill="#fff"/><path d="M7 10.6C9 8 15 8 17 10.6C15 13.2 9 13.2 7 10.6Z" fill="#3b3fb8"/><circle cx="12" cy="10.6" r="1.7" fill="#fff"/></svg>';
const ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const CHAT='<svg class="ni" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H10l-6 4z"/><path d="M8.5 10h7"/></svg>';
function card(){
  const a=document.createElement('a');a.className='dl-discord';a.href=URL;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',T.t);
  a.innerHTML='<span class="dl-ico">'+HEART+'</span><span class="dl-body"><strong class="dl-title">'+T.t+'</strong><p class="dl-text">'+T.p+'</p></span><span class="dl-cta"><span class="dl-cta-t">'+T.cta+'</span>'+ARROW+'</span>';
  return a;
}
function menuLink(){
  const list=document.querySelector('.site-nav-list');
  if(!list)return false;
  if(list.querySelector('.nav-discord'))return true;
  const a=document.createElement('a');a.className='nav-discord';a.href=URL;a.target='_blank';a.rel='noopener noreferrer';
  a.innerHTML=CHAT+'<span></span>';a.lastChild.textContent=T.foot;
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
