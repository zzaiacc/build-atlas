(()=>{
'use strict';
const page=document.body.dataset.portal;
if(page!=='hero')return;
const READY=new Set(window.__readyHeroes||[50,81]);
const route=id=>(window.heroUrl?heroUrl(id):(window.heroUrl?heroUrl(id):'hero.html?hero='+encodeURIComponent(id)));
const raw=(document.documentElement.getAttribute('data-hero-page')||new URLSearchParams(location.search).get('hero'));
const current=raw&&/^[0-9]+$/.test(raw)?Number(raw):null;
const key=x=>String(x).normalize('NFD').toLowerCase().replace(/[^a-z0-9 ]/g,'');
const style=document.createElement('style');
style.textContent='.hero-navigation{display:none!important}.dl-text .hero-switcher{max-width:none;width:auto;margin:0 0 18px;padding:0}.dl-banner{z-index:5}.hero-step{position:absolute;top:50%;z-index:6;display:grid;place-items:center;width:48px;height:48px;margin-top:-24px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(10,8,18,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff;text-decoration:none;transition:border-color .2s,color .2s,background-color .2s}.hero-step--prev{left:clamp(8px,2vw,28px)}.hero-step--next{right:clamp(8px,2vw,28px)}.hero-step:hover,.hero-step:focus-visible{border-color:#e4cd94;color:#e4cd94;background:rgba(10,8,18,.8);outline:0}.hero-step svg{width:22px;height:22px}@media(max-width:700px){.hero-switcher.is-below{display:flex;align-items:center;gap:8px;max-width:none;margin:0 0 18px;padding:0 14px;box-sizing:border-box}.hero-switcher.is-below>details{flex:1 1 auto;min-width:0}.hero-switcher.is-below .hero-step{position:static;margin:0;width:44px;height:44px;flex:none}}';
document.head.append(style);
document.querySelector('.hero-navigation')?.remove();
const icons=new Map();
const secure=u=>typeof u==='string'&&u.startsWith('https://')?u:'';
function avatar(h){
  const u=icons.get(h.id);
  if(u){const i=document.createElement('img');i.className='hero-av';i.alt='';i.loading='lazy';i.decoding='async';i.referrerPolicy='no-referrer';i.src=u;return i}
  const p=document.createElement('span');p.className='hero-av hero-av--ph';p.setAttribute('aria-hidden','true');p.textContent=h.name.trim().charAt(0).toUpperCase();return p;
}
fetch('heroes.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('catalogo');return r.json()}).then(data=>{
if(data.schema!==1||!Array.isArray(data.heroes))return;
const heroes=data.heroes.filter(h=>Number.isInteger(h.id)&&typeof h.name==='string'&&h.name.trim()).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
if(!heroes.length)return;
const nav=document.createElement('nav');nav.className='hero-switcher';nav.setAttribute('aria-label','Selecionar herói');
const d=document.createElement('details');d.className='multi-picker';
const cur=heroes.find(h=>h.id===current);
const s=document.createElement('summary');
const host=document.createElement('span');host.className='hero-av-host';
const label=document.createElement('span');label.className='hero-label';label.textContent='HERÓI';
const value=document.createElement('span');value.className='hero-cur';value.textContent=cur?cur.name:'Escolha um herói';
s.append(host,label,value);
const menu=document.createElement('div');menu.className='multi-menu';
const search=document.createElement('input');search.type='search';search.className='hero-search';search.placeholder='Buscar herói';search.setAttribute('aria-label','Buscar herói');
const list=document.createElement('div');
function paint(){host.replaceChildren(...(cur?[avatar(cur)]:[]))}
function draw(){
  list.replaceChildren();const q=key(search.value.trim());let n=0;
  for(const h of heroes){
    if(!key(h.name).includes(q))continue;n++;
    const b=document.createElement('button');b.type='button';b.className='hero-option';b.setAttribute('aria-pressed',String(h.id===current));
    const t=document.createElement('span');t.className='hero-opt-name';
    const nm=document.createElement('span');nm.textContent=h.name;t.append(avatar(h),nm);b.append(t);
    if(READY.has(h.id)){const m=document.createElement('small');m.textContent='BUILDS';b.append(m)}
    b.onclick=()=>{if(h.id!==current)location.href=route(h.id);else d.open=false};
    list.append(b);
  }
  if(!n){const p=document.createElement('p');p.className='hero-empty-list';p.textContent='Nenhum herói encontrado.';list.append(p)}
}
search.oninput=draw;
menu.append(search,list);d.append(s,menu);
d.addEventListener('toggle',()=>{
  if(!d.open)return;
  search.value='';draw();
  const c=list.querySelector('[aria-pressed="true"]');
  if(c)menu.scrollTop=Math.max(0,c.offsetTop-menu.clientHeight/2);
  if(window.matchMedia('(pointer:fine)').matches)setTimeout(()=>search.focus({preventScroll:true}),0);
});
d.addEventListener('keydown',e=>{
  if(e.key==='Escape'){d.open=false;s.focus();return}
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  const items=[search,...list.querySelectorAll('button')];
  const i=items.indexOf(document.activeElement);
  if(i<0)return;
  e.preventDefault();
  const next=items[Math.max(0,Math.min(items.length-1,i+(e.key==='ArrowDown'?1:-1)))];
  next.focus({preventScroll:true});
  if(next!==search)next.scrollIntoView({block:'nearest'});
});
document.addEventListener('pointerdown',e=>{if(d.open&&!d.contains(e.target))d.open=false});
const arrows=[];
const at=heroes.findIndex(h=>h.id===current);
if(at>=0&&heroes.length>1){
  const mk=(h,dir)=>{
    const a=document.createElement('a');a.className='hero-step hero-step--'+dir;a.href=route(h.id);
    const txt=(dir==='prev'?'Herói anterior: ':'Próximo herói: ')+h.name;
    a.setAttribute('aria-label',txt);a.title=txt;
    a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(dir==='prev'?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg>';
    return a;
  };
  arrows.push(mk(heroes[(at-1+heroes.length)%heroes.length],'prev'),mk(heroes[(at+1)%heroes.length],'next'));
}
const mq=window.matchMedia('(max-width:700px)');
const place=()=>{
  const b=document.querySelector('.dl-banner');
  const t=b&&b.querySelector('.dl-text');
  if(!t){
    const m=document.querySelector('main');
    if(m){if(m.previousElementSibling!==nav)m.before(nav)}
    else document.querySelector('header')?.after(nav);
    return;
  }
  if(mq.matches){
    nav.classList.add('is-below');
    if(b.nextElementSibling!==nav)b.after(nav);
    if(arrows.length){
      if(nav.firstElementChild!==arrows[0])nav.prepend(arrows[0]);
      if(nav.lastElementChild!==arrows[1])nav.append(arrows[1]);
    }
  }else{
    nav.classList.remove('is-below');
    if(t.firstElementChild!==nav)t.prepend(nav);
    arrows.forEach(a=>{if(a.parentElement!==b)b.append(a)});
  }
};
nav.append(d);place();paint();draw();
if(mq.addEventListener)mq.addEventListener('change',place);
if(!document.querySelector('.dl-banner')){
  const mo=new MutationObserver(()=>{if(document.querySelector('.dl-banner')){place();mo.disconnect()}});
  mo.observe(document.body,{childList:true});
  setTimeout(()=>mo.disconnect(),8000);
}
const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6000);
fetch('https://api.deadlock-api.com/v1/assets/heroes?language=english',{signal:ctl.signal}).then(r=>r.ok?r.json():[]).then(list2=>{
  clearTimeout(timer);
  if(!Array.isArray(list2))return;
  list2.forEach(x=>{const im=(x&&x.images)||{};const u=secure(im.icon_image_small_webp||im.icon_image_small);if(x&&Number.isInteger(x.id)&&u)icons.set(x.id,u)});
  paint();if(d.open)draw();else draw();
}).catch(()=>{});
}).catch(error=>console.warn('Seletor de heróis indisponível.',error));
})();
