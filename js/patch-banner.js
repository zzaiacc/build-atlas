(()=>{'use strict';
const EN=!!(window.I18N&&window.I18N.lang==='en'),DAYS=7,TOP=5;
const API='https://api.deadlock-api.com/v1/assets/heroes?language=english';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
async function getJson(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||8000);try{const r=await fetch(u,{signal:c.signal,cache:'no-cache'});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
const norm=s=>String(s||'').toLowerCase().replace(/^the\s+/,'').replace(/[^a-z0-9]+/g,'');
function portrait(h,url){
  const w=el('span','pb-av');
  const mono=()=>w.replaceChildren(el('span','pb-mono',h.name.slice(0,2).toUpperCase()));
  if(!url){mono();return w}
  const i=document.createElement('img');i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';i.src=url;i.onerror=mono;
  w.append(i);return w;
}
async function fillHeroes(p,box,row){
  const cat=await getJson('heroes.json');
  const byKey=new Map();
  for(const h of cat.heroes||[])if(h&&Number.isInteger(h.id)&&h.name)byKey.set(norm(h.name),h);
  const rows=Object.entries(p.heroes||{}).map(([n,l])=>({h:byKey.get(norm(n)),n:Array.isArray(l)?l.length:0})).filter(r=>r.h&&r.n>0).sort((a,b)=>b.n-a.n||a.h.name.localeCompare(b.h.name)).slice(0,TOP);
  if(!rows.length)return;
  const imgs=new Map();
  try{
    const list=await getJson(API,8000);
    if(Array.isArray(list))for(const x of list){
      if(!x||!Number.isInteger(x.id))continue;
      const im=x.images||{};
      const u=['icon_hero_card_webp','selection_image_webp','icon_image_small_webp','icon_hero_card','icon_image_small'].map(k=>im[k]).find(v=>typeof v==='string'&&v.startsWith('https://'));
      if(u)imgs.set(x.id,u);
    }
  }catch(e){}
  for(const r of rows){
    const c=el('span','pb-hero');
    c.title=r.h.name+' \u00b7 '+r.n+' '+(EN?(r.n===1?'change':'changes'):(r.n===1?'mudan\u00e7a':'mudan\u00e7as'));
    const fallback=typeof r.h.image==='string'&&r.h.image.startsWith('https://')?r.h.image:'';
    c.append(portrait(r.h,imgs.get(r.h.id)||fallback),el('span','pb-name',r.h.name));
    row.append(c);
  }
  box.hidden=false;
}
async function run(){
  const main=document.querySelector('.portal-main');
  if(!main)return;
  let j;
  try{j=await getJson('data/patches.json')}catch(e){return}
  const p=(j.patches||[]).filter(x=>x&&x.id&&Number.isFinite(x.date)).sort((a,b)=>b.date-a.date)[0];
  if(!p)return;
  const age=Date.now()/1000-p.date;
  if(age<-86400||age>DAYS*86400)return;
  const a=el('a','pb-banner');
  a.href='patches.html?p='+encodeURIComponent(p.id);
  const text=el('span','pb-main');
  const date=new Date(p.date*1000).toLocaleDateString(EN?'en-US':'pt-BR',{day:'numeric',month:'long'});
  text.append(el('span','pb-pill',EN?'New':'Novo'),el('strong','pb-title',EN?'New patch is out':'Saiu patch novo'),el('span','pb-sub',p.title+' \u00b7 '+date));
  const box=el('span','pb-heroes');box.hidden=true;
  const row=el('span','pb-row');
  box.append(el('span','pb-label',EN?'Most changed':'Mais mexidos'),row);
  a.append(text,box);
  a.insertAdjacentHTML('beforeend','<svg class="pb-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');
  main.prepend(a);
  fillHeroes(p,box,row).catch(()=>{});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
