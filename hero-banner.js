(()=>{
'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=new URLSearchParams(location.search).get('hero');
if(!raw||!/^[0-9]+$/.test(raw))return;
const heroId=Number(raw);
if(heroId===50)return;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function run(){
let name=null;
try{const r=await fetch('heroes.json',{cache:'no-cache'});const j=await r.json();name=(j.heroes||[]).find(h=>h.id===heroId)?.name||null}catch(error){}
if(!name)return;
let small='',bg='';
try{
const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
const r=await fetch('https://api.deadlock-api.com/v1/assets/heroes?language=english&only_active=true',{signal:controller.signal});clearTimeout(timer);
const list=await r.json();const im=(Array.isArray(list)?list.find(x=>x.id===heroId):null)?.images||{};
small=im.icon_image_small_webp||im.icon_image_small||'';
bg=im.background_image_webp||im.background_image||'';
if(!bg&&small.includes('_sm.')){const i=small.lastIndexOf('/');const base=small.slice(i+1).split('_sm.')[0];bg=small.slice(0,i)+'/backgrounds/'+base+'_bg.webp'}
}catch(error){}
const secure=u=>typeof u==='string'&&u.startsWith('https://')?u:'';
small=secure(small);bg=secure(bg);
const sec=document.createElement('section');sec.className='hero';sec.setAttribute('aria-labelledby','hero-banner-title');
sec.innerHTML=(bg?'<img class="hero-bg" src="'+E(bg)+'" alt="" fetchpriority="high" referrerpolicy="no-referrer" onerror="this.hidden=true">':'')+'<div><span class="eyebrow">ESCOLHA A COMPRA. MUDE A FIGHT.</span><div class="hero-title">'+(small?'<img class="portrait" src="'+E(small)+'" alt="Retrato de '+E(name)+'" referrerpolicy="no-referrer" onerror="this.hidden=true">':'')+'<h1 id="hero-banner-title">'+E(name.toUpperCase())+'</h1></div><p>Builds públicas · entenda o item, adapte a build.</p><span class="badge">Beta · Guia em revisão</span></div>';
const intro=document.querySelector('.portal-intro');
if(!intro)return;
intro.before(sec);
const style=document.createElement('style');style.textContent='.portal-intro{display:none!important}';document.head.append(style);
}
run();
})();
