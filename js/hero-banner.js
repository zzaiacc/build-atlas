(()=>{
'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=new URLSearchParams(location.search).get('hero');
if(!raw||!/^[0-9]+$/.test(raw))return;
const heroId=Number(raw);
const LOCAL=['webp','jpg','jpeg','png'].map(e=>'assets/heroes/'+heroId+'.'+e);
const CDN={50:'https://assets-bucket.deadlock-api.com/assets-api-res/images/heroes/backgrounds/pocket_bg.webp'};
const REDUCED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const secure=u=>typeof u==='string'&&(u.startsWith('https://')||u.startsWith('assets/'))?u:'';
const css=document.createElement('link');css.rel='stylesheet';css.href='css/hero-banner.css?v=5';document.head.append(css);
const css2=document.createElement('link');css2.rel='stylesheet';css2.href='css/hero-traits.css?v=5';document.head.append(css2);
function isCutout(img){try{const n=48,c=document.createElement('canvas');c.width=n;c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,n,n);const d=x.getImageData(0,0,n,n).data;const a=(i,j)=>d[(j*n+i)*4+3];const corners=[a(1,1),a(n-2,1),a(1,n-2),a(n-2,n-2),a(n>>1,1),a(1,n>>1)];return corners.filter(v=>v<24).length>=4}catch(error){return false}}
function build(sec,img,url,cut){
sec.dataset.art='1';
const stage=document.createElement('div');stage.className='dl-stage';
const back=new Image();back.className='dl-back';back.alt='';back.decoding='async';if(url.startsWith('https://'))back.referrerPolicy='no-referrer';back.src=url;
stage.append(back);
const fg=document.createElement('div');fg.className='dl-fg';
img.className='dl-front';img.alt='';fg.append(img);
sec.prepend(fg);sec.prepend(stage);
if(cut)sec.classList.add('is-cutout');
requestAnimationFrame(()=>sec.classList.add('has-art'));
if(REDUCED)return;
let tx=0,ty=0,cx=0,cy=0,raf=0,sy=0;
const apply=()=>{sec.style.setProperty('--px',cx.toFixed(3));sec.style.setProperty('--py',cy.toFixed(3));sec.style.setProperty('--sy',sy)};
const loop=()=>{cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;apply();if(Math.abs(tx-cx)>.002||Math.abs(ty-cy)>.002)raf=requestAnimationFrame(loop);else raf=0};
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
sec.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=sec.getBoundingClientRect();tx=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width-.5)*2));ty=Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height-.5)*2));kick()});
sec.addEventListener('pointerleave',()=>{tx=0;ty=0;kick()});
let sraf=0;addEventListener('scroll',()=>{if(sraf)return;sraf=requestAnimationFrame(()=>{sraf=0;sy=Math.min(500,Math.max(0,scrollY));apply()})},{passive:true});
}
function loadArt(sec,urls){urls=urls.map(secure).filter(Boolean);(function next(i){if(i>=urls.length||sec.dataset.art)return;const img=new Image();img.decoding='async';if(urls[i].startsWith('https://'))img.referrerPolicy='no-referrer';img.onload=()=>{if(sec.dataset.art)return;build(sec,img,urls[i],urls[i].startsWith('assets/')&&isCutout(img))};img.onerror=()=>next(i+1);img.src=urls[i]})(0)}
function setName(h1,name){const lang=(window.I18N&&window.I18N.lang)||'pt-BR';const tries=['assets/typography/'+heroId+'-'+lang+'.svg','assets/typography/'+heroId+'-'+lang+'.png','assets/typography/'+heroId+'.svg','assets/typography/'+heroId+'.png'];(function next(i){if(i>=tries.length)return;const im=new Image();im.className='dl-name-img';im.alt=name;im.decoding='async';im.onload=()=>{h1.textContent='';h1.classList.add('has-typo');h1.append(im)};im.onerror=()=>next(i+1);im.src=tries[i]})(0)}
async function apiArt(){try{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);const r=await fetch('https://api.deadlock-api.com/v1/assets/heroes?language=english',{signal:controller.signal});clearTimeout(timer);const list=await r.json();const im=(Array.isArray(list)?list.find(x=>x.id===heroId):null)?.images||{};let bg=im.background_image_webp||im.background_image||'';const small=im.icon_image_small_webp||im.icon_image_small||'';if(!bg&&small.includes('_sm.')){const i=small.lastIndexOf('/');const base=small.slice(i+1).split('_sm.')[0];bg=small.slice(0,i)+'/backgrounds/'+base+'_bg.webp'}return bg}catch(error){return''}}
const SKULL='<svg class="dl-heart{ON}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="sa" d="M9.2 8.4 7.4 5.6 4.6 4.4M7.4 5.6 7 2.6M14.8 8.4 16.6 5.6 19.4 4.4M16.6 5.6 17 2.6"/><path class="sb" d="M12 8C8.2 8 6 10.6 6 13.6c0 2 .9 3.3 2 4.1V20h2v-1.4h1V20h2v-1.4h1V20h2v-2.3c1.1-.8 2-2.1 2-4.1C18 10.6 15.8 8 12 8zM12 15.4l-.9 1.5h1.8z"/><circle class="se" cx="9.6" cy="13.4" r="1.5"/><circle class="se" cx="14.4" cy="13.4" r="1.5"/></svg>';
const MAXD=5;
const D_PT=['Muito fácil','Fácil','Média','Difícil','Muito difícil'],D_EN=['Very easy','Easy','Medium','Hard','Very hard'];
function traitsHtml(t,d){
const en=!!(window.I18N&&window.I18N.lang==='en');
const c=Number.isInteger(d)&&d>=1&&d<=MAXD?d:0;
const src=t?(en&&Array.isArray(t.e)?t.e:t.t):null;
const tags=Array.isArray(src)?src.filter(x=>typeof x==='string'&&x):[];
let top='',bottom='';
if(c){const label=en?'Difficulty':'Dificuldade';const lv=(en?D_EN:D_PT)[c-1];top='<div class="dl-diff" role="img" aria-label="'+label+': '+lv+' ('+c+(en?' of ':' de ')+MAXD+')"><span>'+label+'</span><span class="dl-flames">'+SKULL.replace('{ON}',' on')+'</span><span class="dl-dlvl">'+lv+'</span></div>'}
if(tags.length)bottom='<ul class="dl-tags">'+tags.map(x=>'<li>'+E(x)+'</li>').join('')+'</ul>';
return {top,bottom}}
async function run(){
let name=null,traits=null,diff=null;
try{const r=await fetch('heroes.json',{cache:'no-cache'});const j=await r.json();name=(j.heroes||[]).find(h=>h.id===heroId)?.name||null}catch(error){}
if(!name)return;
try{const r=await fetch('data/hero-traits.json',{cache:'no-cache'});if(r.ok){const j=await r.json();traits=(j.heroes||{})[String(heroId)]||null}}catch(error){}
try{const r=await fetch('data/hero-difficulty.json',{cache:'no-cache'});if(r.ok){const j=await r.json();diff=(j.heroes||{})[String(heroId)]}}catch(error){}
const main=document.querySelector('main');if(!main)return;
const tr=traitsHtml(traits,diff);
const sec=document.createElement('section');sec.className='dl-banner';sec.setAttribute('aria-labelledby','hero-banner-title');
sec.innerHTML='<div class="dl-banner__inner"><div class="dl-text"><h1 id="hero-banner-title">'+E(name)+'</h1>'+tr.bottom+tr.top+'</div></div>';
main.before(sec);
const hdr=document.querySelector('body>header');
const fit=()=>{if(!hdr)return;const cur=parseFloat(sec.style.getPropertyValue('--pull'))||0;const next=Math.max(0,Math.round(sec.getBoundingClientRect().top-hdr.getBoundingClientRect().bottom+cur));if(next!==cur)sec.style.setProperty('--pull',next+'px')};
fit();requestAnimationFrame(fit);addEventListener('resize',fit);addEventListener('load',fit);
if(window.ResizeObserver)new ResizeObserver(fit).observe(document.body);
const style=document.createElement('style');style.textContent='.portal-intro{display:none!important}';document.head.append(style);
setName(sec.querySelector('h1'),name);
loadArt(sec,LOCAL.concat(CDN[heroId]?[CDN[heroId]]:[]));
setTimeout(async()=>{if(sec.dataset.art)return;const bg=await apiArt();if(bg)loadArt(sec,[bg])},2500);
}
run();
})();
