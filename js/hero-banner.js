(()=>{
'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=(document.documentElement.getAttribute('data-hero-page')||new URLSearchParams(location.search).get('hero'));
if(!raw||!/^[0-9]+$/.test(raw))return;
const heroId=Number(raw);
const LOCAL=['webp','jpg','jpeg','png'].map(e=>'assets/heroes/'+heroId+'.'+e);
const CDN={50:'https://assets-bucket.deadlock-api.com/assets-api-res/images/heroes/backgrounds/pocket_bg.webp'};
const REDUCED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const secure=u=>typeof u==='string'&&(u.startsWith('https://')||u.startsWith('assets/'))?u:'';
const css=document.createElement('link');css.rel='stylesheet';css.href='css/hero-banner.css?v=5';document.head.append(css);
const css2=document.createElement('link');css2.rel='stylesheet';css2.href='css/hero-traits.css?v=7';document.head.append(css2);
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
const SKULL='<svg class="dl-heart{ON}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="sb" d="M12 3C7.6 3 4.5 6.2 4.5 10.4c0 2.6 1.2 4.4 2.9 5.5V20h2.3v-2.2h1.1V20h2.4v-2.2h1.1V20h2.3v-4.1c1.7-1.1 2.9-2.9 2.9-5.5C19.5 6.2 16.4 3 12 3zM12 13l-1.1 2h2.2z"/><circle class="se" cx="8.8" cy="10.6" r="2"/><circle class="se" cx="15.2" cy="10.6" r="2"/></svg>';
const STAR='<svg viewBox="0 0 24 24" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z"/></svg>';
const MAXD=5;
function traitsHtml(t,d){
const en=!!(window.I18N&&window.I18N.lang==='en');
const c=Number.isInteger(d)&&d>=1&&d<=MAXD?d:0;
const src=t?(en&&Array.isArray(t.e)?t.e:t.t):null;
const tags=Array.isArray(src)?src.filter(x=>typeof x==='string'&&x):[];
let top='',bottom='';
if(c){const label=en?'Difficulty':'Dificuldade';let f='';for(let i=1;i<=MAXD;i++)f+=SKULL.replace('{ON}',i<=c?' on':'');top='<div class="dl-diff" role="img" aria-label="'+label+' '+c+(en?' of ':' de ')+MAXD+'"><span>'+label+'</span><span class="dl-flames">'+f+'</span></div>'}
const ul=tags.length?'<ul class="dl-tags">'+tags.map(x=>'<li>'+E(x)+'</li>').join('')+'</ul>':'';
const fav='<span class="dl-favrow"><button type="button" class="dl-fav" aria-pressed="false"></button></span>';
bottom='<div class="dl-tagrow">'+ul+fav+'</div>';
return {top,bottom,fav:''}}
const FKEY='deadlove-favoritos',FMAX=3;
function favGet(){try{const a=JSON.parse(localStorage.getItem(FKEY)||'[]');return Array.isArray(a)?a.filter(Number.isInteger).slice(0,FMAX):[]}catch(error){return[]}}
function favPut(a){try{localStorage.setItem(FKEY,JSON.stringify(a))}catch(error){}}
function wireFav(btn){
const en=!!(window.I18N&&window.I18N.lang==='en');
const T=en?{add:'Add to favorites',on:'Remove from favorites',full:'Max 3 favorites'}:{add:'Favoritar',on:'Remover dos favoritos',full:'Máximo de 3 favoritos'};
const paint=()=>{const on=favGet().includes(heroId);const l=on?T.on:T.add;btn.classList.remove('full');btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',String(on));btn.setAttribute('aria-label',l);btn.title=l;btn.innerHTML=STAR};
btn.addEventListener('click',()=>{const a=favGet();if(a.includes(heroId)){favPut(a.filter(x=>x!==heroId));paint();return}if(a.length>=FMAX){btn.classList.add('full');btn.title=T.full;btn.setAttribute('aria-label',T.full);setTimeout(paint,1800);return}favPut([...a,heroId]);paint()});
paint()}
async function run(){
let name=null,traits=null,diff=null;
try{const r=await fetch('heroes.json',{cache:'no-cache'});const j=await r.json();name=(j.heroes||[]).find(h=>h.id===heroId)?.name||null}catch(error){}
if(!name)return;
try{const r=await fetch('data/hero-traits.json',{cache:'no-cache'});if(r.ok){const j=await r.json();traits=(j.heroes||{})[String(heroId)]||null}}catch(error){}
try{const r=await fetch('data/hero-difficulty.json',{cache:'no-cache'});if(r.ok){const j=await r.json();diff=(j.heroes||{})[String(heroId)]}}catch(error){}
const main=document.querySelector('main');if(!main)return;
const tr=traitsHtml(traits,diff);
const sec=document.createElement('section');sec.className='dl-banner';sec.setAttribute('aria-labelledby','hero-banner-title');
sec.innerHTML='<div class="dl-banner__inner"><div class="dl-text"><h1 id="hero-banner-title">'+E(name)+'</h1>'+tr.bottom+tr.top+tr.fav+'</div></div>';
main.before(sec);
const fbtn=sec.querySelector('.dl-fav');if(fbtn)wireFav(fbtn);
const hdr=document.querySelector('body>header');
const fit=()=>{if(!hdr)return;const cur=parseFloat(sec.style.getPropertyValue('--pull'))||0;const next=Math.max(0,Math.round(sec.getBoundingClientRect().top-hdr.getBoundingClientRect().bottom+cur));if(next!==cur)sec.style.setProperty('--pull',next+'px')};
fit();requestAnimationFrame(fit);addEventListener('resize',fit);addEventListener('load',fit);
if(window.ResizeObserver)new ResizeObserver(fit).observe(document.body);
const style=document.createElement('style');style.textContent='.portal-intro{display:none!important}.dl-favrow .dl-fav{width:40px;height:40px;padding:0;gap:0;justify-content:center}.dl-favrow .dl-fav svg{width:20px;height:20px}.dl-favrow .dl-fav.full{border-color:#ff6b6b;color:#ff6b6b}';document.head.append(style);
setName(sec.querySelector('h1'),name);
loadArt(sec,LOCAL.concat(CDN[heroId]?[CDN[heroId]]:[]));
setTimeout(async()=>{if(sec.dataset.art)return;const bg=await apiArt();if(bg)loadArt(sec,[bg])},2500);
}
run();
})();
