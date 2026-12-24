// Patch notes: destaque do patch com a arte do post, histórico ao lado e as mudanças em abas (heróis, itens, geral).
// Post de evento (sem mudanças de balanceamento) mostra o texto do evento em vez de uma lista vazia.
(()=>{'use strict';
const EN=!!(window.I18N&&window.I18N.lang==='en'),T=(p,e)=>EN?e:p,LOC=EN?'en-US':'pt-BR';
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const root=document.getElementById('pn-root');
let EV=null,EVT={},evTier=1,evSlot='all',byName=new Map(),palettes={},patches=[],images=new Map(),cur=null,query='',tab='heroes',trAll={},tr=[],tagsAll={},tags=[],showOrig=false;
const get=async u=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw Error(u);return r.json()};
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'');
const IC={b:['▲','Buff'],n:['▼','Nerf'],a:['▬',T('Ajuste','Adjustment')],f:['✓',T('Correção','Fix')]};
const BAD=/(cooldown|cost|cast time|channel time|delay|wind.?up|recharge|reload|charge time|spread|recoil|downtime)/i;
function auto(l){if(/\bfix(ed|es)?\b/i.test(l))return 'f';let d=0;const m=l.match(/from\s+(-?\d+(?:\.\d+)?)\D{0,12}?\s+to\s+(-?\d+(?:\.\d+)?)/i);if(m){const a=parseFloat(m[1]),b=parseFloat(m[2]);d=b>a?1:b<a?-1:0}else{const u=/\b(increased|improved|extended)\b/i.test(l),w=/\b(reduced|decreased|lowered|shortened)\b/i.test(l);d=u&&!w?1:w&&!u?-1:0}if(!d)return '';if(BAD.test(l))d=-d;return d>0?'b':'n'}
function kind(l){const n=norm(l),e=tags.find(x=>n.startsWith(x.k));if(e)return e.t;return auto(l)}
function icon(k){const d=IC[k];if(!d)return null;const s=el('span','pn-ic '+k,d[0]);s.title=d[1];s.setAttribute('role','img');s.setAttribute('aria-label',d[1]);return s}
function li(text,k){const x=el('li','px-line'+(k?' is-'+k:'')),i=icon(k)||el('span','pn-ic dot','•');x.append(i,el('span',null,text));return x}
function strip(h,l){const names=[h.name];if(h.name.startsWith('The '))names.push(h.name.slice(4));for(const n of names){if(l.startsWith(n+': '))return l.slice(n.length+2)}return l}
function txt(h,l){if(!EN&&!showOrig){const n=norm(l),e=tr.find(x=>n.startsWith(x.k));if(e)return e.pt}return h?strip(h,l):l}
function hsl(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return '#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}
function palette(id){const p=palettes[String(id)];if(p&&p.hp)return p;const h=(Math.imul(id,2654435761)>>>0)%360;return {hp:hsl(h,70,62),ha:hsl((h+38)%360,75,68),bg:hsl(h,40,7),s1:hsl(h,36,11),s2:hsl(h,34,16)}}
function portrait(h){const fb=el('span','pn-mono',h.name.slice(0,2).toUpperCase());const src=images.get(h.id)||h.image||'';try{const u=new URL(src);if(u.protocol!=='https:')return fb;const i=el('img');i.src=u.href;i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';i.onerror=()=>i.replaceWith(fb);return i}catch{return fb}}
function safeUrl(x){try{const u=new URL(x);const ok=u.protocol==='https:'&&/(^|\.)(steampowered\.com|steamcommunity\.com|akamaihd\.net)$/.test(u.hostname);return ok?u.href:''}catch{return ''}}
function safeImg(x){try{const u=new URL(x);return u.protocol==='https:'&&u.hostname.endsWith('steamstatic.com')?u.href:''}catch{return ''}}
const fmt=(p,o)=>new Date(p.date*1000).toLocaleDateString(LOC,o||{day:'numeric',month:'long',year:'numeric'});
const ago=p=>{const d=Math.max(0,Math.floor((Date.now()/1000-p.date)/86400));return d===0?T('hoje','today'):d===1?T('ontem','yesterday'):d<45?T('há '+d+' dias',d+' days ago'):T('há '+Math.round(d/30)+' meses',Math.round(d/30)+' months ago')};
const isHead=l=>l.length<=26&&!/[0-9:]/.test(l)&&!l.endsWith('.');
const heroNames=p=>Object.keys(p.heroes||{}).filter(n=>byName.has(n));
function type(p){if(/hotfix/i.test(p.title))return ['hot','Hotfix'];if(/update|patch/i.test(p.title))return ['upd',T('Atualização','Update')];return ['evt',T('Evento','Event')]}
function counts(lines){const c={b:0,n:0};for(const l of lines){const k=kind(l);if(k==='b')c.b++;else if(k==='n')c.n++}return c}

// ---------- destaque ----------
function spotlight(p){
  const s=el('section','px-hero');const [tk,tl]=type(p);s.classList.add('t-'+tk);if(p.body&&safeImg(p.image))s.classList.add('is-event');
  const bg=el('div','px-hero-bg');bg.setAttribute('aria-hidden','true');
  const art=new Image();art.alt='';art.decoding='async';art.referrerPolicy='no-referrer';art.src=safeImg(p.image)||'assets/fundo-plaza.jpg';art.onerror=()=>{art.onerror=null;art.src='assets/fundo-plaza.jpg'};bg.append(art);
  const hn=heroNames(p).sort((a,b)=>(p.heroes[b]||[]).length-(p.heroes[a]||[]).length);
  if(!safeImg(p.image)&&hn[0]){const h=byName.get(hn[0]);const c=new Image();c.alt='';c.className='px-cut';c.src='assets/heroes/'+h.id+'.webp';c.onerror=()=>c.remove();bg.append(c)}
  const b=el('div','px-hero-body');
  const top=el('div','px-top');
  const days=(Date.now()/1000-p.date)/86400;
  const pill=el('span','px-pill'+(days<=7?' is-new':''));pill.append(el('i'),document.createTextNode(days<=7?T('Patch novo','New patch'):tl));
  top.append(pill,el('span','px-date',fmt(p)),el('span','px-ago',ago(p)));
  b.append(top,el('h2','px-title',txt(null,p.title)));
  const sum=p.intro?txt(null,p.intro):((p.general||[]).filter(l=>!isHead(l)&&l.length>30).slice(0,2).map(l=>txt(null,l)).join(' '));
  if(sum&&!p.body)b.append(el('p','px-sum',sum));
  const chips=el('ul','px-chips');
  const add=(n,label,t)=>{if(!n)return;const c=el('li');c.append(el('b',null,String(n)),document.createTextNode(' '+label));c.onclick=()=>{tab=t;render();document.getElementById('px-tabs')?.scrollIntoView({behavior:'smooth',block:'start'})};chips.append(c)};
  add(hn.length,T(hn.length===1?'herói':'heróis',hn.length===1?'hero':'heroes'),'heroes');
  add((p.items||[]).filter(l=>!isHead(l)).length,T('itens','items'),'items');
  add((p.general||[]).filter(l=>!isHead(l)).length,T('gerais','general'),'general');
  if(EV&&EV.event&&EV.event.patch===p.id){const n=evItems().length;if(n){const c=el('li');c.append(el('b',null,String(n)),document.createTextNode(' '+T('itens novos','new items')));c.onclick=()=>document.querySelector('.px-ev')?.scrollIntoView({behavior:'smooth',block:'start'});chips.append(c)}}
  if(chips.children.length)b.append(chips);
  const act=el('div','px-actions');
  const url=p.body?'':safeUrl(p.url);if(url){const a=el('a','px-btn',T('Ler na Steam','Read on Steam'));a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.append(el('span','px-arr',' ↗'));act.append(a)}
  if(!EN&&tr.length){const t=el('button','px-btn ghost',showOrig?T('Ver tradução','Show translation'):'Ver original em inglês');t.type='button';t.onclick=()=>{showOrig=!showOrig;render()};act.append(t)}
  if(act.children.length)b.append(act);
  s.append(bg,b);return s;
}

// ---------- histórico ----------
function history(){
  const a=el('aside','px-hist');a.setAttribute('aria-label',T('Histórico de patches','Patch history'));
  a.append(el('h2','px-h',T('Histórico','History')));
  const ul=el('ol','px-hlist');
  for(const p of patches){
    const li=el('li'),btn=el('button','px-hitem'+(p===cur?' is-on':''));btn.type='button';
    if(p===cur)btn.setAttribute('aria-current','true');
    const [tk,tl]=type(p);
    const th=el('span','px-thumb t-'+tk);const im=safeImg(p.image);if(im){const i=new Image();i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';i.src=im;i.onerror=()=>i.remove();th.append(i)}else th.append(el('em',null,fmt(p,{day:'2-digit',month:'2-digit'})));
    const tx=el('span','px-htx');const tt=(()=>{if(EN)return p.title;const n=norm(p.title),e=(trAll[p.id]||[]).find(x=>n.startsWith(x.k)&&x.k.length>=n.length-4);return e?e.pt:p.title})();tx.append(el('b',null,tt));
    const meta=el('small');const n=heroNames(p).length;meta.textContent=fmt(p,{day:'numeric',month:'short'})+' · '+(n?n+' '+T(n===1?'herói':'heróis',n===1?'hero':'heroes'):tl);tx.append(meta);
    btn.append(th,tx);btn.onclick=()=>{cur=p;tab='heroes';query='';history_.replaceState(null,'','?p='+encodeURIComponent(p.id));render();root.scrollIntoView({behavior:'smooth',block:'start'})};
    li.append(btn);ul.append(li);
  }
  a.append(ul);return a;
}
const history_=window.history;

// ---------- abas ----------
function heroCard(h,lines){
  const pal=palette(h.id),c=el('article','px-card');c.style.cssText='--hp:'+pal.hp+';--ha:'+pal.ha;
  const shown=lines.map(l=>txt(h,l)),kinds=lines.map(l=>kind(l)||'a'),ct=counts(lines);
  const top=el('a','px-ctop');top.href=(window.heroUrl?heroUrl(h.id):'hero.html?hero='+encodeURIComponent(h.id));top.title=T('Ver builds de ','See builds for ')+h.name;
  const av=el('span','px-av');av.append(portrait(h));
  const tt=el('span','px-ctt');tt.append(el('b',null,h.name));
  const sc=el('span','px-score');if(ct.b)sc.append(el('em','up','▲ '+ct.b));if(ct.n)sc.append(el('em','down','▼ '+ct.n));if(!ct.b&&!ct.n)sc.append(el('em',null,shown.length+' '+T(shown.length===1?'mudança':'mudanças',shown.length===1?'change':'changes')));tt.append(sc);
  top.append(av,tt,el('span','px-go','›'));
  const ul=el('ul','px-lines'),SHOW=4;let open=false;const draw=()=>{ul.replaceChildren();(open?shown:shown.slice(0,SHOW)).forEach((l,i)=>ul.append(li(l,kinds[i])))};draw();
  c.append(top,ul);
  if(shown.length>SHOW){const b=el('button','px-more');b.type='button';const label=()=>open?T('Mostrar menos','Show less'):T('Mais '+(shown.length-SHOW),(shown.length-SHOW)+' more');b.textContent=label();b.setAttribute('aria-expanded','false');b.onclick=()=>{open=!open;draw();b.textContent=label();b.setAttribute('aria-expanded',String(open))};c.append(b)}
  return c;
}
function listPanel(lines){
  const box=el('div','px-list');let ul=el('ul','px-lines');box.append(ul);
  for(const l of lines){if(isHead(l)){box.append(el('h3','px-sub',txt(null,l)));ul=el('ul','px-lines');box.append(ul)}else ul.append(li(txt(null,l),kind(l)))}
  [...box.querySelectorAll('ul')].forEach(u=>{if(!u.children.length)u.remove()});
  return box;
}
function legend(){const lg=el('p','px-legend');for(const k of ['b','n','a','f']){const s=el('span');s.append(icon(k),document.createTextNode(IC[k][1]));lg.append(s)}return lg}
function heroesPanel(p){
  const wrap=el('div');const tools=el('div','px-tools');
  const s=el('input','px-search');Object.assign(s,{type:'search',autocomplete:'off',placeholder:T('Buscar herói neste patch','Search a hero in this patch'),value:query});s.setAttribute('aria-label',T('Buscar herói','Search hero'));
  tools.append(s,legend());wrap.append(tools);
  const grid=el('div','px-grid');wrap.append(grid);
  const draw=()=>{grid.replaceChildren();const q=query.trim().toLowerCase();const names=heroNames(p).filter(n=>n.toLowerCase().includes(q)).sort((a,b)=>a.localeCompare(b));
    if(!names.length){grid.append(el('p','px-note',T('Nenhum herói com esse nome neste patch.','No hero with that name in this patch.')));return}
    for(const n of names)grid.append(heroCard(byName.get(n),p.heroes[n]))};
  s.oninput=()=>{query=s.value;draw()};draw();return wrap;
}
function linkOk(x){try{const u=new URL(x);return u.protocol==='https:'?u.href:''}catch{return ''}}
function articlePanel(p){
  const a=el('article','px-article');
  for(const b of p.body||[]){
    if(b.h)a.append(el('h3','px-art-h',txt(null,b.h)));
    else if(b.p){const pp=el('p','px-art-p',txt(null,b.p));a.append(pp);
      for(const l of b.links||[]){const u=linkOk(l);if(!u)continue;const ln=el('a','px-art-link',/lnk\.to|spotify|music/i.test(u)?T('Ouvir a trilha ↗','Listen ↗'):T('Abrir link ↗','Open link ↗'));ln.href=u;ln.target='_blank';ln.rel='noopener noreferrer';a.append(ln)}}
    else if(b.img){const u=safeImg(b.img);if(!u)continue;const f=el('figure','px-art-fig'),i=new Image();i.src=u;i.alt='';i.loading='lazy';i.decoding='async';i.referrerPolicy='no-referrer';i.onerror=()=>f.remove();f.append(i);a.append(f)}
  }
  return a;
}
const TIER_AT={1:'7:00',2:'14:00',3:'21:00',4:'28:00'};
const SLOT={weapon:T('Arma','Weapon'),vitality:T('Vitalidade','Vitality'),spirit:T('Espírito','Spirit')};
function evItems(){
  if(!EV||!EV.items)return [];
  return EV.items.filter(i=>EVT[i.cls]).map(i=>Object.assign({},i,EVT[i.cls]));
}
function itemsPanel(){
  const all=evItems();if(!all.length)return null;
  const s=el('section','px-ev');
  const h=el('div','px-ev-head');
  h.append(el('h2','px-h',T('Os '+all.length+' itens do Broker','All '+all.length+' Broker items')));
  h.append(el('p','px-ev-sub',T('De graça, 1 por fase. Escolha 1 entre 3 quando a barraca abrir.','Free, one per stage. Pick 1 of 3 when the booth opens.')));
  s.append(h);
  const tb=el('div','px-ev-tiers');tb.setAttribute('role','tablist');
  [1,2,3,4].forEach(t=>{const n=all.filter(i=>i.tier===t).length;const b=el('button','px-ev-tier'+(t===evTier?' is-on':''));b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(t===evTier));
    b.append(el('b',null,'Tier '+t),el('span',null,TIER_AT[t]+' · '+n));b.onclick=()=>{evTier=t;draw()};tb.append(b)});
  const fl=el('div','px-ev-slots');
  [['all',T('Todos','All')],['weapon',SLOT.weapon],['vitality',SLOT.vitality],['spirit',SLOT.spirit]].forEach(([k,l])=>{const b=el('button','px-ev-slot s-'+k+(k===evSlot?' is-on':''),l);b.type='button';b.setAttribute('aria-pressed',String(k===evSlot));b.onclick=()=>{evSlot=k;draw()};fl.append(b)});
  const grid=el('div','px-ev-grid');
  s.append(tb,fl,grid);
  function draw(){
    tb.querySelectorAll('.px-ev-tier').forEach((b,k)=>{const on=k+1===evTier;b.classList.toggle('is-on',on);b.setAttribute('aria-selected',String(on))});
    fl.querySelectorAll('.px-ev-slot').forEach(b=>{const on=b.classList.contains('s-'+evSlot);b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',String(on))});
    grid.replaceChildren();
    const list=all.filter(i=>i.tier===evTier&&(evSlot==='all'||i.slot===evSlot)).sort((a,b)=>String(a.slot).localeCompare(String(b.slot))||a.name.localeCompare(b.name));
    for(const i of list){
      const c=el('article','px-evi s-'+(i.slot||'x'));
      const im=new Image();im.alt='';im.loading='lazy';im.decoding='async';im.src=i.img;im.onerror=()=>{im.replaceWith(el('span','px-evi-mono',i.name.slice(0,2).toUpperCase()))};
      const ic=el('span','px-evi-ic');ic.append(im);
      const tx=el('div','px-evi-tx');
      const top=el('div','px-evi-top');top.append(el('b',null,i.name));
      if(i.active)top.append(el('em','px-evi-tag',T('Ativo','Active')));
      tx.append(top,el('p',null,EN?i.en:i.pt));
      const tags=(i.tags||[]).map(t=>t==='team'?T('1 por time','1 per team'):T('Fora do Street Brawl','Not in Street Brawl'));
      if(tags.length)tx.append(el('small',null,tags.join(' · ')));
      c.append(ic,tx);grid.append(c);
    }
  }
  draw();return s;
}
function eventPanel(p){
  const box=el('div','px-evwrap');
  if(p.body&&p.body.length)box.append(articlePanel(p));
  const ip=EV&&EV.event&&EV.event.patch===p.id?itemsPanel():null;if(ip)box.append(ip);
  if(!box.children.length){
    const e=el('div','px-event');const t=el('div');
    t.append(el('h3',null,T('Post de evento, sem mudanças de balanceamento','Event post, no balance changes')));
    t.append(el('p',null,T('Esse post é sobre um evento ou novidade do jogo: heróis, itens e regras continuam iguais.','This post covers an event or game news: heroes, items and rules stay the same.')));
    e.append(t);box.append(e);
  }
  const url=safeUrl(p.url);if(url){const a=el('a','px-src',T('Post original na Steam ↗','Original post on Steam ↗'));a.href=url;a.target='_blank';a.rel='noopener noreferrer';box.append(a)}
  return box;
}
function tabs(p){
  const list=[['heroes',T('Heróis','Heroes'),heroNames(p).length],['items',T('Itens','Items'),(p.items||[]).filter(l=>!isHead(l)).length],['general',T('Geral','General'),(p.general||[]).filter(l=>!isHead(l)).length]].filter(x=>x[2]>0);
  const wrap=el('section','px-content');
  if(!list.length){wrap.append(eventPanel(p));return wrap}
  if(!list.some(x=>x[0]===tab))tab=list[0][0];
  const bar=el('div','px-tabs');bar.id='px-tabs';bar.setAttribute('role','tablist');
  for(const [k,label,n] of list){const b=el('button','px-tab'+(k===tab?' is-on':''));b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(k===tab));b.append(document.createTextNode(label),el('em',null,String(n)));b.onclick=()=>{tab=k;render()};bar.append(b)}
  wrap.append(bar);
  const panel=el('div','px-panel');panel.setAttribute('role','tabpanel');
  panel.append(tab==='heroes'?heroesPanel(p):listPanel(tab==='items'?p.items:p.general));
  wrap.append(panel);return wrap;
}
function render(){
  root.replaceChildren();const p=cur;if(!p){root.append(el('p','pn-status',T('Nenhum patch disponível ainda.','No patches available yet.')));return}
  tr=trAll[p.id]||[];tags=tagsAll[p.id]||[];
  const lay=el('div','px-layout');const main=el('div','px-main');
  main.append(spotlight(p),tabs(p));
  lay.append(main,history());root.append(lay);
}
async function enrich(){const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),6000);try{const r=await fetch('https://api.deadlock-api.com/v1/assets/heroes?language=english',{signal:ctl.signal});if(!r.ok)return;const raw=await r.json();if(!Array.isArray(raw))return;for(const h of raw){const im=h.images||{};const src=['icon_hero_card_webp','icon_image_small_webp','icon_hero_card','icon_image_small'].map(k=>im[k]).find(v=>typeof v==='string'&&v.startsWith('https://'));if(src)images.set(h.id,src)}render()}catch{}finally{clearTimeout(t)}}
async function init(){
  document.getElementById('pn-eyebrow').textContent='PATCH NOTES';document.getElementById('pn-title').textContent=T('O que mudou no jogo','What changed in the game');document.getElementById('pn-lead').textContent=T('Cada atualização do Deadlock, herói por herói.','Every Deadlock update, hero by hero.');if(EN)document.title='Deadlock patch notes | Deadlove';
  try{const [hs,pj,pal,ptj,tgj,evj,evt]=await Promise.all([get('heroes.json'),get('data/patches.json'),get('hero-palettes.json').catch(()=>({})),get('data/patches-pt.json').catch(()=>null),get('data/patches-tags.json').catch(()=>null),get('data/event-items.json').catch(()=>null),get('data/event-items-text.json').catch(()=>null)]);
    EV=evj;EVT=(evt&&evt.items)||{};
    for(const h of hs.heroes||[])byName.set(h.name,h);palettes=(pal&&pal.heroes)||{};
    for(const [id,arr] of Object.entries((ptj&&ptj.patches)||{}))trAll[id]=(Array.isArray(arr)?arr:[]).filter(e=>e&&e.k&&e.pt).map(e=>({k:norm(e.k),pt:e.pt}));
    for(const [id,arr] of Object.entries((tgj&&tgj.patches)||{}))tagsAll[id]=(Array.isArray(arr)?arr:[]).filter(e=>e&&e.k&&e.t).map(e=>({k:norm(e.k),t:e.t}));
    patches=(pj.patches||[]).filter(x=>x&&x.id&&Number.isFinite(x.date)).sort((a,b)=>b.date-a.date);
    const want=new URLSearchParams(location.search).get('p');cur=patches.find(x=>x.id===want)||patches[0]||null;render();enrich()
  }catch(e){root.replaceChildren(el('p','pn-status',T('Não foi possível carregar os patch notes agora.','Could not load the patch notes right now.')));console.warn(e)}
}
init()})();
