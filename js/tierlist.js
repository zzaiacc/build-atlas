(()=>{'use strict';
const EN=!!(window.I18N&&window.I18N.lang==='en'),T=(p,e)=>EN?e:p,LOC=EN?'en-US':'pt-BR';
const API='https://api.deadlock-api.com/v1/',DAYS=7,MIN=300,FLOOR=50,TOPN=5;
const CUTS=[['S',53.5],['A',51.5],['B',49.5],['C',47.5],['D',-100]];
const RANKS=['Initiate','Seeker','Acolyte','Sentinel','Mystic','Ritualist','Emissary','Oracle','Phantom','Ascendant','Eternus'];
const BANDS=[{k:'all',label:T('Todos','All')}];
for(let t=11;t>=1;t--){
  const n=RANKS[t-1];
  if(t>1&&t<11)BANDS.push({k:'t'+t+'p',label:n+' +',rank:n.toLowerCase(),tier:t,lo:t*10,hi:116});
  BANDS.push({k:'t'+t,label:n,rank:n.toLowerCase(),tier:t,lo:t*10,hi:t*10+9});
}
const BYKEY=new Map(BANDS.map(b=>[b.k,b]));
const TABS=[['tier','Tier list'],['top',T('Mais vitórias','Highest win rate')],['bottom',T('Menos vitórias','Lowest win rate')]];
const $=id=>document.getElementById(id);
const root=$('tl-root'),meta=$('tl-meta'),bandsEl=$('tl-bands'),tabsEl=$('tl-tabs');
const nf=new Intl.NumberFormat(LOC);
const pc=x=>x.toLocaleString(LOC,{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
const MATCHES=T(' partidas',' matches'),NODATA=T('Sem dados para esta faixa.','No data for this rank.'),LOADING=T('Carregando…','Loading…');
const tierOf=wr=>CUTS.find(c=>wr>=c[1])[0];
let data=null,band='all',tab='tier',token=0,ddBtn=null,ddList=null;
const names=new Map(),images=new Map(),rankImg=new Map();
function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
function localize(){
  if(!EN)return;
  document.title='Deadlock tier list by rank | Deadlove';
  const h=document.querySelector('.tl-intro h1');if(h)h.textContent='Tier list by rank';
  bandsEl.setAttribute('aria-label','Rank');tabsEl.setAttribute('aria-label','View');
  const f=document.querySelector('footer');
  if(!f)return;
  const t=f.firstChild;
  if(t&&t.nodeType===3)t.textContent='Deadlove · Independent project, not affiliated with Valve · ';
  f.querySelectorAll('a').forEach(a=>{const m={'index.html':'Home','privacidade.html':'Privacy','termos.html':'Terms'}[a.getAttribute('href')];if(m)a.textContent=m});
}
async function getJson(url,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||15000);try{const r=await fetch(url,{signal:c.signal,cache:'no-cache'});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
const rowsOf=j=>Array.isArray(j)?j:(j&&(j.data||j.results))||[];
function clean(rows){return rows.filter(r=>r&&Number.isInteger(r.hero_id)&&Number.isInteger(r.matches)&&Number.isInteger(r.wins)&&r.matches>0&&r.wins<=r.matches).map(r=>({id:r.hero_id,matches:r.matches,wins:r.wins}))}
async function fetchBand(k){
  const b=BYKEY.get(k),since=data&&data.since?data.since:Math.floor(Date.now()/1000)-DAYS*86400;
  let q='min_unix_timestamp='+since;if(b&&b.lo!==undefined)q+='&min_average_badge='+b.lo+'&max_average_badge='+b.hi;
  const hs=clean(rowsOf(await getJson(API+'analytics/hero-stats?'+q,25000)));
  if(hs.length<5)throw new Error('poucos dados');
  return {heroes:hs};
}
async function loadData(){
  try{const d=await getJson('data/tierlist.json');if(d&&d.schema===1&&d.bands&&d.bands.all)return d}catch(e){}
  const since=Math.floor(Date.now()/1000)-DAYS*86400;
  const d={schema:1,since,days:DAYS,bands:{},live:true};data=d;
  d.bands.all=await fetchBand('all');
  return d;
}
async function ensureBand(k){
  if(data.bands[k]&&data.bands[k].heroes)return true;
  try{data.bands[k]=await fetchBand(k);return true}catch(e){return false}
}
async function loadNames(){
  try{const j=await getJson('heroes.json');(j.heroes||[]).forEach(h=>{if(Number.isInteger(h.id)&&h.name)names.set(h.id,h.name);if(typeof h.image==='string'&&h.image.startsWith('https://'))images.set(h.id,h.image)})}catch(e){}
  try{const j=await getJson(API+'assets/heroes?language=english',8000);if(Array.isArray(j))j.forEach(h=>{if(!h||!Number.isInteger(h.id)||h.disabled||h.in_development||h.player_selectable!==true)return;const im=h.images||{};const u=['icon_hero_card_webp','selection_image_webp','icon_image_small_webp','icon_hero_card','icon_image_small'].map(k=>im[k]).find(v=>typeof v==='string'&&v.startsWith('https://'));if(u)images.set(h.id,u);if(!names.has(h.id)&&h.name)names.set(h.id,h.name)})}catch(e){}
  try{const j=await getJson(API+'assets/ranks',8000);if(Array.isArray(j))j.forEach(r=>{if(!r||typeof r.name!=='string')return;const im=r.images||{};const u=['small_webp','small','large_webp','large'].map(k=>im[k]).find(v=>typeof v==='string'&&v.startsWith('https://'));if(u){rankImg.set(r.name.toLowerCase(),u);if(Number.isInteger(r.tier))rankImg.set('tier'+r.tier,u)}})}catch(e){}
}
function face(id,name){
  const w=el('span','tl-face');
  const mono=()=>w.replaceChildren(el('span','tl-mono',name.slice(0,2).toUpperCase()));
  const u=images.get(id);if(!u){mono();return w}
  const i=document.createElement('img');i.src=u;i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';i.onerror=mono;w.append(i);return w;
}
const total=k=>{const b=data.bands[k];return b&&b.heroes?b.heroes.reduce((s,h)=>s+h.matches,0):0};
function minFor(){
  const a=total('all'),t=total(band);
  if(band==='all'||!a||!t)return MIN;
  return Math.max(FLOOR,Math.min(MIN,Math.round(MIN*t/a)));
}
function rows(){
  const b=data.bands[band];if(!b||!Array.isArray(b.heroes))return null;
  return b.heroes.filter(h=>names.has(h.id)).map(h=>({id:h.id,name:names.get(h.id),m:h.matches,wr:h.wins/h.matches*100}));
}
const href=r=>window.heroUrl?heroUrl(r.id):'hero.html?hero='+r.id;
function chip(r){
  const a=el('a','tl-chip');a.href=href(r);a.title=r.name+' · '+pc(r.wr)+' · '+nf.format(r.m)+MATCHES;
  a.append(face(r.id,r.name),el('b','',r.name),el('small','',pc(r.wr)));return a;
}
function row(cls,label,list,empty){
  const s=el('section','tl-row '+cls),body=el('div','tl-chips');
  if(!list.length)body.append(el('span','tl-empty',empty));
  list.forEach(r=>body.append(chip(r)));
  s.append(el('div','tl-label',label),body);root.append(s);
}
function renderTier(rs,min){
  const ok=rs.filter(r=>r.m>=min),few=rs.filter(r=>r.m<min).sort((a,b)=>b.m-a.m);
  CUTS.forEach(([t])=>row('t-'+t,t,ok.filter(r=>tierOf(r.wr)===t).sort((a,b)=>b.wr-a.wr),'—'));
  if(few.length)row('t-few','?',few,'');
}
function renderTop(rs,asc,min){
  const ok=rs.filter(r=>r.m>=min).sort((a,b)=>asc?a.wr-b.wr:b.wr-a.wr).slice(0,TOPN);
  if(!ok.length){root.append(el('p','tl-msg',T('Sem dados nesta faixa.','No data in this rank.')));return}
  const ol=el('ol','tl-top');
  ok.forEach((r,i)=>{
    const li=el('li','tl-top-item'),a=el('a','tl-top-link');a.href=href(r);
    const who=el('span','tl-who');who.append(el('b','',r.name),el('small','',nf.format(r.m)+MATCHES));
    const bar=el('span','tl-bar'),f=document.createElement('i');f.style.width=Math.max(2,Math.min(100,(r.wr-40)/20*100))+'%';bar.append(f);
    a.append(el('span','tl-pos',String(i+1)),face(r.id,r.name),who,el('span','tl-wr'+(asc?' low':''),pc(r.wr)),bar);
    li.append(a);ol.append(li);
  });
  root.append(ol);
}
function render(){
  root.replaceChildren();
  const rs=rows();
  if(!rs||!rs.length){meta.textContent=NODATA;return}
  const min=minFor(),d=data.days||DAYS;
  meta.textContent=EN?('Last '+d+' days · minimum '+nf.format(min)+' matches per hero'):('Últimos '+d+' dias · mínimo de '+nf.format(min)+' partidas por herói');
  if(tab==='tier')renderTier(rs,min);else renderTop(rs,tab==='bottom',min);
}
function iconFor(b){
  const u=b.rank&&(rankImg.get(b.rank)||rankImg.get('tier'+b.tier));
  if(!u)return null;
  const i=document.createElement('img');i.className='tl-dd-icon';i.src=u;i.alt='';i.referrerPolicy='no-referrer';i.onerror=()=>i.remove();return i;
}
function paintButton(){
  const b=BYKEY.get(band),ic=iconFor(b);
  ddBtn.replaceChildren();
  if(ic)ddBtn.append(ic);
  ddBtn.append(el('span','tl-dd-label',b.label),el('span','tl-dd-caret','▾'));
  ddList.querySelectorAll('li').forEach(li=>li.setAttribute('aria-selected',String(li.dataset.k===band)));
}
function closeDd(focus){ddList.hidden=true;ddBtn.setAttribute('aria-expanded','false');if(focus)ddBtn.focus()}
function openDd(){
  ddList.hidden=false;ddBtn.setAttribute('aria-expanded','true');
  const cur=ddList.querySelector('li[aria-selected="true"]')||ddList.firstChild;cur.focus();cur.scrollIntoView({block:'nearest'});
}
async function choose(k){
  band=k;paintButton();closeDd(true);
  const my=++token;
  if(!(data.bands[k]&&data.bands[k].heroes)){root.replaceChildren();meta.textContent=LOADING}
  const ok=await ensureBand(k);
  if(my!==token)return;
  if(!ok){root.replaceChildren();meta.textContent=NODATA;return}
  render();
}
function buildDropdown(){
  const wrap=el('div','tl-dd');
  ddBtn=el('button','tl-dd-btn');ddBtn.type='button';ddBtn.setAttribute('aria-haspopup','listbox');ddBtn.setAttribute('aria-expanded','false');ddBtn.setAttribute('aria-label',T('Elo','Rank'));
  ddList=el('ul','tl-dd-list');ddList.setAttribute('role','listbox');ddList.hidden=true;
  BANDS.forEach(b=>{
    const li=el('li','tl-dd-opt');li.setAttribute('role','option');li.tabIndex=-1;li.dataset.k=b.k;
    const ic=iconFor(b);if(ic)li.append(ic);
    li.append(el('span','tl-dd-label',b.label));
    li.onclick=()=>choose(b.k);
    li.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(b.k)}
      else if(e.key==='ArrowDown'){e.preventDefault();(li.nextElementSibling||li).focus()}
      else if(e.key==='ArrowUp'){e.preventDefault();(li.previousElementSibling||li).focus()}
      else if(e.key==='Escape'){e.preventDefault();closeDd(true)}
      else if(e.key==='Tab')closeDd(false);
    };
    ddList.append(li);
  });
  ddBtn.onclick=()=>{ddList.hidden?openDd():closeDd(false)};
  ddBtn.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();openDd()}};
  document.addEventListener('click',e=>{if(!wrap.contains(e.target)&&!ddList.hidden)closeDd(false)});
  wrap.append(ddBtn,ddList);bandsEl.append(wrap);
  paintButton();
}
function sync(){
  tabsEl.querySelectorAll('button').forEach(x=>{const on=x.dataset.k===tab;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1});
}
function controls(){
  buildDropdown();
  TABS.forEach(([k,l])=>{const x=el('button','tl-tab',l);x.type='button';x.setAttribute('role','tab');x.dataset.k=k;x.onclick=()=>{tab=k;sync();render()};tabsEl.append(x)});
  sync();
}
(async()=>{
  localize();
  meta.textContent=LOADING;
  try{
    const r=await Promise.all([loadData(),loadNames()]);data=r[0];
    controls();render();
  }catch(e){meta.textContent=T('Não foi possível carregar os dados agora.','Could not load the data right now.')}
})();
})();
