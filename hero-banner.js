(()=>{
'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=new URLSearchParams(location.search).get('hero');
if(!raw||!/^[0-9]+$/.test(raw))return;
const heroId=Number(raw);
const LOCAL=['webp','jpg','jpeg','png'].map(e=>'assets/heroes/'+heroId+'.'+e);
const CDN={50:'https://assets-bucket.deadlock-api.com/assets-api-res/images/heroes/backgrounds/pocket_bg.webp'};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const secure=u=>typeof u==='string'&&(u.startsWith('https://')||u.startsWith('assets/'))?u:'';
const css=document.createElement('link');css.rel='stylesheet';css.href='hero-banner.css?v=3';document.head.append(css);
function tryImages(sec,urls){urls=urls.map(secure).filter(Boolean);(function next(i){if(i>=urls.length||sec.dataset.art)return;const img=new Image();img.className='dl-banner__bg';img.alt='';img.decoding='async';if(urls[i].startsWith('https://'))img.referrerPolicy='no-referrer';img.onload=()=>{if(sec.dataset.art)return;sec.dataset.art='1';sec.prepend(img);requestAnimationFrame(()=>sec.classList.add('has-art'))};img.onerror=()=>next(i+1);img.src=urls[i]})(0)}
function setName(h1,name){const lang=(window.I18N&&window.I18N.lang)||'pt-BR';const tries=['assets/typography/'+heroId+'-'+lang+'.svg','assets/typography/'+heroId+'-'+lang+'.png','assets/typography/'+heroId+'.svg','assets/typography/'+heroId+'.png'];(function next(i){if(i>=tries.length)return;const im=new Image();im.className='dl-name-img';im.alt=name;im.decoding='async';im.onload=()=>{h1.textContent='';h1.classList.add('has-typo');h1.append(im)};im.onerror=()=>next(i+1);im.src=tries[i]})(0)}
async function apiArt(){try{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);const r=await fetch('https://api.deadlock-api.com/v1/assets/heroes?language=english',{signal:controller.signal});clearTimeout(timer);const list=await r.json();const im=(Array.isArray(list)?list.find(x=>x.id===heroId):null)?.images||{};let bg=im.background_image_webp||im.background_image||'';const small=im.icon_image_small_webp||im.icon_image_small||'';if(!bg&&small.includes('_sm.')){const i=small.lastIndexOf('/');const base=small.slice(i+1).split('_sm.')[0];bg=small.slice(0,i)+'/backgrounds/'+base+'_bg.webp'}return bg}catch(error){return''}}
async function run(){
let name=null;
try{const r=await fetch('heroes.json',{cache:'no-cache'});const j=await r.json();name=(j.heroes||[]).find(h=>h.id===heroId)?.name||null}catch(error){}
if(!name)return;
const main=document.querySelector('main');if(!main)return;
const sec=document.createElement('section');sec.className='dl-banner';sec.setAttribute('aria-labelledby','hero-banner-title');
sec.innerHTML='<div class="dl-banner__inner"><div class="dl-text"><span class="dl-eyebrow">ESCOLHA A COMPRA. MUDE A FIGHT.</span><h1 id="hero-banner-title">'+E(name)+'</h1><p>Builds públicas · entenda o item, adapte a build.</p><span class="dl-badge">Beta · Guia em revisão</span></div></div>';
main.before(sec);
const style=document.createElement('style');style.textContent='.portal-intro{display:none!important}';document.head.append(style);
setName(sec.querySelector('h1'),name);
const first=LOCAL.concat(CDN[heroId]?[CDN[heroId]]:[]);
tryImages(sec,first);
setTimeout(async()=>{if(sec.dataset.art)return;const bg=await apiArt();if(bg)tryImages(sec,[bg])},2500);
}
run();
})();
