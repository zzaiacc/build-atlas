(()=>{
'use strict';
const EN=!!(window.I18N&&window.I18N.lang==='en'),LOC=EN?'en-US':'pt-BR';
const T=(p,e)=>EN?e:p;
const portal=document.body.dataset.portal;
const $=id=>document.getElementById(id);
async function getJson(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||9000);try{const r=await fetch(u,{signal:c.signal,cache:'no-cache'});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
const toMs=v=>{if(typeof v==='number'&&isFinite(v))return v>1e11?v:v*1000;if(typeof v==='string'&&v){const n=Date.parse(v);return isNaN(n)?null:n}return null};
function ago(t){
  const s=Math.max(0,Math.round((Date.now()-t)/1000));
  if(s<120)return T('agora há pouco','just now');
  const m=Math.round(s/60);if(m<60)return T('há '+m+' min',m+' min ago');
  const h=Math.round(m/60);if(h<48)return T('há '+h+' h',h+' h ago');
  const d=Math.round(h/24);return T('há '+d+' dias',d+' days ago');
}
const fmt=t=>new Date(t).toLocaleDateString(LOC,{day:'2-digit',month:'2-digit',year:'numeric'});
const full=t=>new Date(t).toLocaleString(LOC,{dateStyle:'short',timeStyle:'short'});
function part(parent,label,value,title){
  const s=document.createElement('span');s.append(label+' ');
  const b=document.createElement('b');b.textContent=value;s.append(b);
  if(title)s.title=title;parent.append(s);
}
async function latestPatch(){
  try{
    const j=await getJson('data/patches.json',12000);
    const p=(j.patches||[]).filter(x=>x&&x.id&&Number.isFinite(x.date)).sort((a,b)=>b.date-a.date)[0];
    return p?{title:String(p.title||''),t:p.date*1000}:null;
  }catch(e){return null}
}
async function updatedAt(){
  if($('tl-meta')){
    try{const d=await getJson('data/tierlist.json');return toMs(d.generatedAt)}catch(e){return null}
  }
  if(portal==='hero'){
    const id=(document.documentElement.getAttribute('data-hero-page')||new URLSearchParams(location.search).get('hero'));
    if(!/^[0-9]+$/.test(id||''))return null;
    try{const d=await getJson('data/rank-items/'+id+'.json',12000);return toMs(d.generatedAt||d.generated||d.updatedAt||d.updated)}catch(e){return null}
  }
  return null;
}
function anchor(){
  if($('tl-meta'))return $('tl-meta');
  if($('dr-sub'))return $('dr-sub');
  if(portal==='hero')return document.querySelector('.pr-summary');
  return null;
}
(async()=>{
  const a=anchor();if(!a)return;
  const [up,pt]=await Promise.all([updatedAt(),latestPatch()]);
  if(!up&&!pt)return;
  const p=document.createElement('p');p.className='dl-stamp';p.setAttribute('role','status');
  const dot=document.createElement('i');dot.className='dl-dot';dot.setAttribute('aria-hidden','true');p.append(dot);
  if(up){
    part(p,T('Dados atualizados','Data updated'),ago(up),full(up));
    if(Date.now()-up>48*3600*1000){p.classList.add('is-stale');part(p,'',T('podem estar desatualizados','may be out of date'))}
  }
  if(pt&&pt.title)part(p,T('Patch atual:','Current patch:'),pt.title+' · '+fmt(pt.t));
  a.after(p);
})();
})();
