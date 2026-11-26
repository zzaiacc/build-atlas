(()=>{
'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=new URLSearchParams(location.search).get('hero');
if(!raw||!/^[0-9]+$/.test(raw))return;
const heroId=Number(raw);
const FALLBACK={50:'https://assets-bucket.deadlock-api.com/assets-api-res/images/heroes/backgrounds/pocket_bg.webp'};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const secure=u=>typeof u==='string'&&u.startsWith('https://')?u:'';
const css=document.createElement('link');css.rel='stylesheet';css.href='hero-banner.css?v=1';document.head.append(css);
const EMBLEM='<svg class="dl-emblem" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="32" cy="32" r="21" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 5"/><path d="M32 6v12M32 46v12M6 32h12M46 32h12M14 14l8 8M42 42l8 8M50 14l-8 8M22 42l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M32 22l10 10-10 10-10-10z" fill="currentColor"/></svg>';
function setBg(sec,url){url=secure(url);if(!url||sec.dataset.art)return;const img=new Image();img.className='dl-banner__bg';img.alt='';img.decoding='async';img.referrerPolicy='no-referrer';img.onload=()=>{if(sec.dataset.art)return;sec.dataset.art='1';sec.prepend(img);requestAnimationFrame(()=>sec.classList.add('has-art'))};img.src=url}
async function run(){
let name=null;
try{const r=await fetch('heroes.json',{cache:'no-cache'});const j=await r.json();name=(j.heroes||[]).find(h=>h.id===heroId)?.name||null}catch(error){}
if(!name)return;
const main=document.querySelector('main');if(!main)return;
const sec=document.createElement('section');sec.className='dl-banner';sec.setAttribute('aria-labelledby','hero-banner-title');
sec.innerHTML='<div class="dl-banner__inner"><span class="dl-eyebrow">ESCOLHA A COMPRA. MUDE A FIGHT.</span><div class="dl-mark">'+EMBLEM+'<h1 id="hero-banner-title">'+E(name.toUpperCase())+'</h1><span class="dl-rule" aria-hidden="true"></span></div><p>Builds públicas · entenda o item, adapte a build.</p><span class="dl-badge">Beta · Guia em revisão</span></div>';
main.before(sec);
const style=document.createElement('style');style.textContent='.portal-intro{display:none!important}';document.head.append(style);
if(FALLBACK[heroId])setBg(sec,FALLBACK[heroId]);
try{
const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
const r=await fetch('https://api.deadlock-api.com/v1/assets/heroes?language=english',{signal:controller.signal});clearTimeout(timer);
const list=await r.json();const im=(Array.isArray(list)?list.find(x=>x.id===heroId):null)?.images||{};
let bg=im.background_image_webp||im.background_image||'';
const small=im.icon_image_small_webp||im.icon_image_small||'';
if(!bg&&small.includes('_sm.')){const i=small.lastIndexOf('/');const base=small.slice(i+1).split('_sm.')[0];bg=small.slice(0,i)+'/backgrounds/'+base+'_bg.webp'}
setBg(sec,bg);
}catch(error){}
}
run();
})();
