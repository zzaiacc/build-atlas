(()=>{'use strict';
const API='https://api.deadlock-api.com/v1/',DAYS=30,MIN=300,TOPN=5;
const CUTS=[['S',53.5],['A',51.5],['B',49.5],['C',47.5],['D',-100]];
const LIVE=[['all','Todos os ranks',null,null],['low','Baixo: Obscurus a Sentinel',0,49],['mid','Médio: Mystic a Emissary',50,79],['high','Alto: Oracle a Eternus',80,116]];
const TABS=[['tier','Tier list'],['top','Mais vitórias'],['bottom','Menos vitórias']];
const $=id=>document.getElementById(id);
const root=$('tl-root'),meta=$('tl-meta'),bandsEl=$('tl-bands'),tabsEl=$('tl-tabs');
const nf=new Intl.NumberFormat('pt-BR');
const pc=x=>x.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
const tierOf=wr=>CUTS.find(c=>wr>=c[1])[0];
let data=null,band='all',tab='tier';const names=new Map(),images=new Map();
function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
async function getJson(url,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||15000);try{const r=await fetch(url,{signal:c.signal,cache:'no-cache'});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
const rowsOf=j=>Array.isArray(j)?j:(j&&(j.data||j.results))||[];
function clean(rows){return rows.filter(r=>r&&Number.isInteger(r.hero_id)&&Number.isInteger(r.matches)&&Number.isInteger(r.wins)&&r.matches>0&&r.wins<=r.matches).map(r=>({id:r.hero_id,matches:r.matches,wins:r.wins}))}
async function live(){
  const since=Math.floor(Date.now()/1000)-DAYS*86400,bands={},order=[];
  for(const [k,label,lo,hi] of LIVE){
    let q='min_unix_timestamp='+since;if(lo!==null)q+='&min_average_badge='+lo+'&max_average_badge='+hi;
    try{const hs=clean(rowsOf(await getJson(API+'analytics/hero-stats?'+q,25000)));if(hs.length>=10){bands[k]={label,heroes:hs};order.push(k)}}catch(e){}
  }
  if(!order.length)throw new Error('sem dados');
  return {schema:1,since,days:DAYS,bandOrder:order,bands,live:true};
}
async function loadData(){
  try{const d=await getJson('data/tierlist.json');if(d&&d.schema===1&&d.bands&&Array.isArray(d.bandOrder)&&d.bandOrder.length)return d}catch(e){}
  return live();
}
async function loadNames(){
  try{const j=await getJson('heroes.json');(j.heroes||[]).forEach(h=>{if(Number.isInteger(h.id)&&h.name)names.set(h.id,h.name);if(typeof h.image==='string'&&h.image.startsWith('https://'))images.set(h.id,h.image)})}catch(e){}
  try{const j=await getJson(API+'assets/heroes?language=english',8000);if(Array.isArray(j))j.forEach(h=>{if(!h||!Number.isInteger(h.id)||h.disabled||h.in_development||h.player_selectable!==true)return;const im=h.images||{};const u=['icon_hero_card_webp','selection_image_webp','icon_image_small_webp','icon_hero_card','icon_image_small'].map(k=>im[k]).find(v=>typeof v==='string'&&v.startsWith('https://'));if(u)images.set(h.id,u);if(!names.has(h.id)&&h.name)names.set(h.id,h.name)})}catch(e){}
}
function face(id,name){
  const w=el('span','tl-face');
  const mono=()=>w.replaceChildren(el('span','tl-mono',name.slice(0,2).toUpperCase()));
  const u=images.get(id);if(!u){mono();return w}
  const i=document.createElement('img');i.src=u;i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';i.onerror=mono;w.append(i);return w;
}
function rows(){
  const b=data.bands[band];if(!b||!Array.isArray(b.heroes))return null;
  const tot=b.heroes.reduce((s,h)=>s+h.matches,0)||1;
  return b.heroes.filter(h=>names.has(h.id)).map(h=>({id:h.id,name:names.get(h.id),m:h.matches,wr:h.wins/h.matches*100,pick:h.matches/tot*100}));
}
const href=r=>'hero.html?hero='+r.id;
function chip(r){
  const a=el('a','tl-chip');a.href=href(r);a.title=r.name+' · '+pc(r.wr)+' · '+nf.format(r.m)+' partidas';
  a.append(face(r.id,r.name),el('b','',r.name),el('small','',pc(r.wr)));return a;
}
function row(cls,label,list,empty){
  const s=el('section','tl-row '+cls),body=el('div','tl-chips');
  if(!list.length)body.append(el('span','tl-empty',empty));
  list.forEach(r=>body.append(chip(r)));
  s.append(el('div','tl-label',label),body);root.append(s);
}
function renderTier(rs){
  const ok=rs.filter(r=>r.m>=MIN),few=rs.filter(r=>r.m<MIN).sort((a,b)=>b.m-a.m);
  CUTS.forEach(([t])=>row('t-'+t,t,ok.filter(r=>tierOf(r.wr)===t).sort((a,b)=>b.wr-a.wr),'Nenhum herói'));
  if(few.length)row('t-few','?',few,'');
  const n=el('p','tl-note','Tiers pela taxa de vitórias: S a partir de 53,5%, A de 51,5%, B de 49,5%, C de 47,5% e D abaixo disso. A linha com "?" tem menos de '+MIN+' partidas e não entra no cálculo.');
  root.append(n);
}
function renderTop(rs,asc){
  const ok=rs.filter(r=>r.m>=MIN).sort((a,b)=>asc?a.wr-b.wr:b.wr-a.wr).slice(0,TOPN);
  if(!ok.length){root.append(el('p','tl-msg','Sem heróis com amostra suficiente nesta faixa.'));return}
  const ol=el('ol','tl-top');
  ok.forEach((r,i)=>{
    const li=el('li','tl-top-item'),a=el('a','tl-top-link');a.href=href(r);
    const who=el('span','tl-who');who.append(el('b','',r.name),el('small','',nf.format(r.m)+' partidas · '+pc(r.pick)+' das escolhas'));
    const bar=el('span','tl-bar'),f=document.createElement('i');f.style.width=Math.max(2,Math.min(100,(r.wr-40)/20*100))+'%';bar.append(f);
    a.append(el('span','tl-pos',String(i+1)),face(r.id,r.name),who,el('span','tl-wr'+(asc?' low':''),pc(r.wr)),bar);
    li.append(a);ol.append(li);
  });
  root.append(ol);
}
function render(){
  root.replaceChildren();
  const rs=rows();
  if(!rs||!rs.length){meta.textContent='Sem dados para esta faixa.';return}
  meta.textContent='Últimos '+(data.days||DAYS)+' dias'+(data.since?', desde '+new Date(data.since*1000).toLocaleDateString('pt-BR'):'')+' · '+rs.length+' heróis · mínimo de '+MIN+' partidas por herói';
  if(tab==='tier')renderTier(rs);else renderTop(rs,tab==='bottom');
}
function sync(){
  bandsEl.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.k===band)));
  tabsEl.querySelectorAll('button').forEach(x=>{const on=x.dataset.k===tab;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1});
}
function controls(){
  data.bandOrder.forEach(k=>{
    const b=data.bands[k];if(!b)return;
    const i=b.label.indexOf(': '),x=el('button','tl-band');x.type='button';x.dataset.k=k;
    x.append(el('b','',i>0?b.label.slice(0,i):b.label));if(i>0)x.append(el('small','',b.label.slice(i+2)));
    x.onclick=()=>{band=k;sync();render()};bandsEl.append(x);
  });
  TABS.forEach(([k,l])=>{const x=el('button','tl-tab',l);x.type='button';x.setAttribute('role','tab');x.dataset.k=k;x.onclick=()=>{tab=k;sync();render()};tabsEl.append(x)});
  sync();
}
(async()=>{
  meta.textContent='Carregando…';
  try{
    const r=await Promise.all([loadData(),loadNames()]);data=r[0];
    if(!data.bands[band])band=data.bandOrder[0];
    controls();render();
  }catch(e){meta.textContent='Não foi possível carregar os dados agora. Tente de novo mais tarde.'}
})();
})();
