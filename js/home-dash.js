(()=>{'use strict';
if(document.body.dataset.portal!=='home')return;
const EN=!!(window.I18N&&window.I18N.lang==='en'),T=(p,e)=>EN?e:p,LOC=EN?'en-US':'pt-BR';
const API='https://api.deadlock-api.com/v1/assets/heroes?language=english';
const IMGK=['icon_hero_card_webp','selection_image_webp','icon_image_small_webp','icon_hero_card','icon_image_small'];
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
async function getJson(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||8000);try{const r=await fetch(u,{signal:c.signal,cache:'no-cache'});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const nf=new Intl.NumberFormat(LOC);
const pc=x=>x.toLocaleString(LOC,{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
const cat=getJson('heroes.json').then(j=>{const m=new Map();for(const h of j.heroes||[])if(h&&Number.isInteger(h.id)&&h.name)m.set(h.id,h);return m}).catch(()=>new Map());
const imgs=getJson(API).then(list=>{const m=new Map();if(Array.isArray(list))for(const x of list){if(!x||!Number.isInteger(x.id))continue;const im=x.images||{};const u=IMGK.map(k=>im[k]).find(v=>typeof v==='string'&&v.startsWith('https://'));if(u)m.set(x.id,u)}return m}).catch(()=>new Map());
function face(h,images){
  const w=el('span','hd-face');
  const mono=()=>w.replaceChildren(el('span','hd-mono',h.name.slice(0,2).toUpperCase()));
  const u=images.get(h.id)||(typeof h.image==='string'&&h.image.startsWith('https://')?h.image:'');
  if(!u){mono();return w}
  const i=document.createElement('img');i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';i.src=u;i.onerror=mono;w.append(i);return w;
}
function fail(box,href){
  box.removeAttribute('aria-busy');
  const p=el('p','hd-msg',T('Não foi possível carregar agora. ','Could not load right now. '));
  const a=el('a','',T('Abrir a página completa','Open the full page'));a.href=href;p.append(a);
  box.replaceChildren(p);
}
async function patchPanel(box){
  const [pj,heroes,images,pt]=await Promise.all([getJson('data/patches.json'),cat,imgs,getJson('data/patches-pt.json').catch(()=>null)]);
  const p=(pj.patches||[]).filter(x=>x&&x.id&&Number.isFinite(x.date)).sort((a,b)=>b.date-a.date)[0];
  if(!p)throw new Error('sem patch');
  const byName=new Map();heroes.forEach(h=>byName.set(h.name,h));
  const tr=((pt&&pt.patches&&pt.patches[p.id])||[]).filter(e=>e&&e.k&&e.pt).map(e=>({k:norm(e.k),pt:e.pt}));
  const txt=l=>{if(EN)return l;const n=norm(l),e=tr.find(x=>n.startsWith(x.k));return e?e.pt:l};
  const days=Math.max(0,Math.floor((Date.now()/1000-p.date)/86400)),live=days<=7;
  const ago=days===0?T('hoje','today'):days===1?T('ontem','yesterday'):T('há '+days+' dias',days+' days ago');
  const date=new Date(p.date*1000).toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric'});
  const rows=Object.entries(p.heroes||{}).map(([n,l])=>({h:byName.get(n),n:Array.isArray(l)?l.length:0})).filter(r=>r.h&&r.n>0).sort((a,b)=>b.n-a.n||a.h.name.localeCompare(b.h.name));
  const general=(p.intro?[p.intro]:[]).concat((p.general||[]).filter(l=>typeof l==='string'&&l.length>25)).slice(0,2);
  // fundo temático: a arte do post na Steam; sem arte, a praça do jogo e o herói que mais mudou
  box.classList.add('is-themed');
  const bg=el('div','hd-pbg');bg.setAttribute('aria-hidden','true');
  const art=new Image();art.alt='';art.decoding='async';art.referrerPolicy='no-referrer';
  art.src=(typeof p.image==='string'&&p.image.startsWith('https://'))?p.image:'assets/fundo-plaza.jpg';
  art.onerror=()=>{art.onerror=null;art.src='assets/fundo-plaza.jpg'};
  bg.append(art);
  if(!p.image&&rows[0]){const cut=new Image();cut.alt='';cut.className='hd-pcut';cut.src='assets/heroes/'+rows[0].h.id+'.webp';cut.onerror=()=>cut.remove();bg.append(cut)}
  const body=el('div','hd-pbody');
  const top=el('div','hd-top');
  const pill=el('span','hd-pill'+(live?' live':''));pill.append(el('i'),document.createTextNode(live?T('Patch novo','Live patch'):T('Último patch','Latest patch')));
  top.append(pill,el('span','hd-when',date),el('span','hd-ago',ago));
  body.append(top,el('h3','hd-title',p.title));
  general.forEach(l=>body.append(el('p','hd-sum',txt(l))));
  if(rows.length||(p.items&&p.items.length)){
    const st=el('ul','hd-stats');
    if(rows.length)st.append(el('li','',rows.length+' '+T(rows.length===1?'herói com mudanças':'heróis com mudanças',rows.length===1?'hero changed':'heroes changed')));
    if(p.items&&p.items.length)st.append(el('li','',p.items.length+' '+T('mudanças em itens','item changes')));
    body.append(st);
  }
  if(rows.length){
    const ul=el('ul','hd-heroes');
    rows.slice(0,8).forEach(r=>{
      const li=el('li'),a=el('a','hd-hero');a.href=(window.heroUrl?heroUrl(r.h.id):'hero.html?hero='+encodeURIComponent(r.h.id));
      a.title=r.h.name+' · '+r.n+' '+T(r.n===1?'mudança':'mudanças',r.n===1?'change':'changes');a.setAttribute('aria-label',a.title);
      a.append(face(r.h,images));li.append(a);ul.append(li);
    });
    body.append(ul);
  }
  const go=el('a','hd-btn',T('Notas completas','Full notes'));go.href='patches.html?p='+encodeURIComponent(p.id);go.append(el('span','hd-arr',' ›'));
  body.append(go);
  box.replaceChildren(bg,body);
  box.removeAttribute('aria-busy');
}
function col(title,list,cls,images){
  const s=el('section','hd-list '+cls);s.append(el('h3','hd-lab',title));
  const ul=el('ul');
  list.forEach((r,i)=>{
    const li=el('li'),a=el('a','hd-row');a.href=(window.heroUrl?heroUrl(r.h.id):'hero.html?hero='+encodeURIComponent(r.h.id));
    a.title=r.h.name+' · '+nf.format(r.m)+' '+T('partidas','matches');
    a.append(el('span','hd-pos',String(i+1)),face(r.h,images),el('span','hd-name',r.h.name),el('span','hd-wr',pc(r.wr)));
    li.append(a);ul.append(li);
  });
  s.append(ul);return s;
}
async function tierPanel(box){
  const [d,heroes,images]=await Promise.all([getJson('data/tierlist.json'),cat,imgs]);
  const key=d.bands&&d.bands.all?'all':(d.bandOrder||[])[0],band=d.bands&&d.bands[key];
  if(!band||!Array.isArray(band.heroes))throw new Error('sem dados');
  const rows=band.heroes.filter(h=>heroes.has(h.id)&&h.matches>=300&&h.wins<=h.matches).map(h=>({h:heroes.get(h.id),m:h.matches,wr:h.wins/h.matches*100}));
  if(rows.length<10)throw new Error('poucos dados');
  const top=rows.slice().sort((a,b)=>b.wr-a.wr).slice(0,5),bot=rows.slice().sort((a,b)=>a.wr-b.wr).slice(0,5);
  const wrap=el('div','hd-tier-lists');
  wrap.append(col(T('Mais vitórias','Top win rate'),top,'up',images),col(T('Menos vitórias','Lowest win rate'),bot,'down',images));
  const days=d.days||7;
  box.replaceChildren(wrap,el('p','hd-note',T('Taxa de vitória nos últimos '+days+' dias · mínimo de 300 partidas por herói','Win rate over the last '+days+' days · at least 300 matches per hero')));
  box.removeAttribute('aria-busy');
}
if(EN){
  const set=(id,t)=>{const e=$(id);if(e)e.textContent=t};
  set('home-eyebrow','DEADLOCK · BUILDS · TIER LIST · PATCH NOTES');
  const h1=$('home-title');if(h1){h1.textContent='Love your build. ';h1.append(el('span','hl','Make them dead.'))}
  set('home-lead','The top players\' builds, this week\'s tier list and the Deadlock patch notes, all in one place.');
  set('pill-heroes','Heroes');set('hd-t-tier','Tier list');set('hd-all-patch','See all →');set('hd-all-tier','See all →');set('home-heroes-t','Heroes');
  const s=$('hero-search');if(s)s.placeholder='Search a hero…';
  const l=document.querySelector('.home-search label');if(l)l.textContent='Search hero';
}
const main=document.querySelector('.home-main'),input=$('hero-search');
if(input&&main){
  input.addEventListener('input',()=>main.classList.toggle('is-searching',input.value.trim()!==''));
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'){const a=document.querySelector('#hero-grid a.hero-choice, #hero-grid a[href*="hero.html"]');if(a)location.href=a.href}
    else if(e.key==='Escape'){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.blur()}
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')){e.preventDefault();input.focus()}
  });
}
const pb=$('hd-patch'),tb=$('hd-tier');
if(pb)patchPanel(pb).catch(()=>fail(pb,'patches.html'));
if(tb)tierPanel(tb).catch(()=>fail(tb,'tierlist.html'));
})();
