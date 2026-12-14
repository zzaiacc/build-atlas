(()=>{
'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=(document.documentElement.getAttribute('data-hero-page')||new URLSearchParams(location.search).get('hero'));
if(!raw||!/^[0-9]+$/.test(raw))return;
const heroId=Number(raw);
const EN=!!(window.I18N&&window.I18N.lang==='en');
const T=(pt,en)=>EN?en:pt;
const LOC=(window.I18N&&window.I18N.locale)||'pt-BR';
const API='https://api.deadlock-api.com/v1/';
const SOUL='assets/soul.svg';
const DIV=['','I','II','III','IV','V','VI'];
const REG={Europe:T('Europa','Europe'),Asia:T('Ásia','Asia'),NAmerica:T('América do Norte','North America'),SAmerica:T('América do Sul','South America'),Oceania:'Oceania'};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let data=null,rows=[],rowsP=[],sel=0,root=null,names=null,tv=null,tp=null,mode='builds';
const flt={tier:null,days:null,sort:'score'};
const KEY='dl-bt-flt';
const SORTS={
  score:(a,b)=>b.score-a.score||b.matches-a.matches,
  matches:(a,b)=>b.matches-a.matches||b.score-a.score,
  wr:(a,b)=>b.wins/b.matches-a.wins/a.matches||b.matches-a.matches
};
const prof=new Map();
const pct=(w,m)=>m>0?(w/m*100).toLocaleString(LOC,{minimumFractionDigits:1,maximumFractionDigits:1})+'%':'—';
const nm=i=>(names&&names.get(i.id))||i.name;
const ranked=p=>Number.isInteger(p.position);
const gen=n=>!n||/^Autor \d+$/.test(n);
const dn=r=>{const n=prof.get(String(r.p.id))||r.p.name;return gen(n)?'':n};
const who=r=>dn(r)||T('Autor da comunidade','Community author');
const minOf=()=>(data.bestBuildMeta||{}).minMatches||10;
const reliable=r=>ranked(r.p)&&r.st.matches>=minOf();
function loadFlt(){
  try{
    const s=JSON.parse(localStorage.getItem(KEY)||'null');
    if(!s)return;
    if(typeof s.sort==='string'&&SORTS[s.sort])flt.sort=s.sort;
    if(Number.isInteger(s.tier))flt.tier=s.tier;
    if(Number.isInteger(s.days))flt.days=s.days;
  }catch(e){}
}
function saveFlt(){try{localStorage.setItem(KEY,JSON.stringify(flt))}catch(e){}}
function pick(p){
  const bb=p.bestBuild||null,list=p.builds||[];
  const b=(bb&&list.find(x=>x.id===bb.id))||null;
  return b?{b,st:bb}:null;
}
function mk(p){
  const pk=(!p.lowConfidence&&p.bestBuild)?pick(p):null;
  if(pk)return {p,...pk};
  const b=(p.builds||[]).find(x=>(x.groups||[]).some(g=>(g.items||[]).length));
  if(!b)return null;
  const s=p.stats||{};
  return {p,b,st:{wins:s.wins||0,matches:s.matches||0,players:null},fb:true};
}
async function popular(){
  const res=await fetch(API+'analytics/hero-build-stats?hero_ids='+heroId+'&min_matches=10');
  if(!res.ok)return [];
  const a=await res.json();
  if(!Array.isArray(a))return [];
  const top=a.filter(x=>x&&x.hero_build_id&&x.matches>0).sort((x,y)=>y.matches-x.matches).slice(0,5);
  const out=await Promise.all(top.map(async s=>{
    try{
      const rb=await fetch(API+'builds/'+heroId+'/'+s.hero_build_id);
      if(!rb.ok)return null;
      let j=await rb.json();if(Array.isArray(j))j=j[0];
      const h=j&&(j.hero_build||j);
      const cats=h&&h.details&&h.details.mod_categories;
      if(!Array.isArray(cats))return null;
      const groups=cats.map(c=>({name:c.name||'',optional:!!c.optional,items:(c.mods||[]).map(m=>m.ability_id).filter(Boolean)}));
      if(!groups.some(g=>g.items.length))return null;
      return {p:{id:h.author_account_id,name:'',position:null,rank:null},b:{id:s.hero_build_id,name:h.name,groups},st:{wins:s.wins||0,matches:s.matches||0,players:s.players},pop:true};
    }catch(e){return null}
  }));
  return out.filter(Boolean);
}
async function topReal(){
  try{
    const r=await fetch('data/top-builds/'+heroId+'.json',{cache:'no-cache'});
    if(!r.ok)return null;
    const t=await r.json();
    if(!t||!t.items)return null;
    if(t.schema===2&&t.views&&t.builds&&Object.keys(t.views).length)return t;
    if(t.schema===1&&t.meta&&Array.isArray(t.builds)&&t.builds.length){
      const k=t.meta.minAvgBadge+'-'+t.meta.days,b={};
      t.builds.forEach(x=>{b[String(x.id)]={name:x.name,author:x.author,groups:x.groups}});
      const v={badge:t.meta.minAvgBadge,tier:t.meta.tier,days:t.meta.days,minMatches:t.meta.minMatches,rows:t.builds.map(x=>({id:x.id,matches:x.matches,wins:x.wins,players:x.players,score:x.score}))};
      return {schema:2,heroName:t.heroName,items:t.items,builds:b,def:k,at:t.meta.at,views:{[k]:v}};
    }
    return null;
  }catch(e){return null}
}
async function topPlayers(){
  try{
    const r=await fetch('data/top-players/'+heroId+'.json',{cache:'no-cache'});
    if(!r.ok)return null;
    const t=await r.json();
    if(!t||t.schema!==1||!Array.isArray(t.players)||!t.players.length||!t.items)return null;
    return t;
  }catch(e){return null}
}
function buildPlayerRows(){
  rowsP=tp.players.map(p=>{
    const b=(p.builds||[])[0];
    return b?{p:{id:p.id,name:p.name||'',position:p.worldPos,rank:p.rank||null,region:p.region},b:{id:b.id,name:b.name,groups:b.groups},st:{wins:p.wins,matches:p.matches,players:null}}:null;
  }).filter(Boolean);
}
function viewKey(){
  const vs=tv.views,keys=Object.keys(vs);
  if(flt.tier!=null&&flt.days!=null&&vs[flt.tier+'-'+flt.days])return flt.tier+'-'+flt.days;
  const d=flt.days!=null?keys.filter(k=>vs[k].days===flt.days):[];
  const pool=d.length?d:keys;
  const same=flt.tier!=null?pool.find(k=>vs[k].badge===flt.tier):null;
  return same||(vs[tv.def]&&pool.includes(tv.def)?tv.def:pool[0]);
}
function applyView(){
  const v=tv.views[viewKey()];
  flt.tier=v.badge;flt.days=v.days;
  data.topMeta={days:v.days,tier:v.tier,minMatches:v.minMatches,at:tv.at};
  rows=v.rows.slice().sort(SORTS[flt.sort]||SORTS.score).map(x=>{
    const b=tv.builds[String(x.id)];
    return b?{p:{id:b.author,name:'',position:null,rank:null},b:{id:x.id,name:b.name,groups:b.groups},st:{wins:x.wins,matches:x.matches,players:x.players},pop:true,top:true}:null;
  }).filter(Boolean);
  if(sel>=rows.length)sel=0;
}
function setMode(){
  if(mode==='players'&&tp){
    rows=rowsP;
    data.topMeta={days:tp.statsDays,players:true,at:tp.at};
  }else{
    mode='builds';
    applyView();
  }
  sel=0;
}
function seg(f,label,opts,cur){
  if(opts.length<2&&f!=='sort')return '';
  const id='bt-l-'+f;
  return '<div class="bt-fg"><span class="bt-fl" id="'+id+'">'+E(label)+'</span><div class="bt-seg" role="group" aria-labelledby="'+id+'">'
    +opts.map(o=>'<button type="button" data-f="'+f+'" data-v="'+E(o[0])+'" aria-pressed="'+(String(o[0])===String(cur))+'"'+(o[2]?' title="'+E(o[2])+'"':'')+'>'+E(o[1])+'</button>').join('')
    +'</div></div>';
}
function filtersHtml(){
  const modeSeg=(tv&&tp)?seg('mode',T('Ver','View'),[['players',T('Top jogadores','Top players')],['builds',T('Melhores builds','Best builds')]],mode):'';
  let f='';
  if(tv&&mode==='builds'){
    const all=Object.keys(tv.views).map(k=>tv.views[k]);
    const days=[...new Set(all.map(v=>v.days))].sort((a,b)=>a-b);
    const tiers=[...new Map(all.filter(v=>v.days===flt.days).map(v=>[v.badge,v.tier])).entries()].sort((a,b)=>a[0]-b[0]);
    const sorts=[['score',T('Melhores','Best'),T('Ajustado à amostra: poucas partidas não bastam para subir na lista.','Sample-adjusted: a handful of matches is not enough to rank high.')],['matches',T('Mais usadas','Most used')],['wr',T('Taxa de vitórias','Win rate')]];
    f=seg('tier','Rank',tiers.map(t=>[t[0],t[1]+'+']),flt.tier)
      +seg('days',T('Período','Period'),days.map(d=>[d,T(d+' dias',d+' days')]),flt.days)
      +seg('sort',T('Ordenar','Sort'),sorts,flt.sort);
  }
  return (modeSeg||f)?'<div class="bt-filters">'+modeSeg+f+'</div>':'';
}
function itemsOf(b){
  const seen=new Set(),out=[];
  for(const g of b.groups||[])for(const id of g.items||[]){
    if(seen.has(id))continue;seen.add(id);
    const i=data.items[String(id)];
    if(i&&i.name)out.push(i.id!=null?i:Object.assign({id:id},i));
  }
  return out.sort((a,c)=>(a.cost??1e9)-(c.cost??1e9));
}
function rankName(p){
  const r=p.rank;if(!r||!r.badge)return '';
  return ((data.rankNames||{})[String(r.tier)]||('Tier '+r.tier))+' '+(DIV[r.subrank]||r.subrank);
}
function rankImg(p){
  const r=p.rank;if(!r||!r.badge)return '';
  return '<img class="bt-rank" src="'+API+'assets/ranks/'+r.tier+'/'+r.subrank+'/image?format=webp" alt="" loading="lazy" onerror="this.hidden=true">';
}
const regOf=p=>(p.region&&REG[p.region])?REG[p.region]:'';
const cell=(v,l)=>'<div class="bt-stat"><b>'+E(v)+'</b><span>'+E(l)+'</span></div>';
function listHtml(){
  return rows.map((r,i)=>'<li><button type="button" class="bt-row" data-i="'+i+'" aria-pressed="'+(i===sel)+'"><span class="bt-pos">'+(ranked(r.p)?r.p.position:(r.pop?i+1:'·'))+'</span>'+rankImg(r.p)+'<span class="bt-who"><b>'+E(who(r))+'</b><small>'+E(r.pop?r.st.matches+' '+T('partidas','matches'):((rankName(r.p)||T('Comunidade','Community'))+(regOf(r.p)?' · '+regOf(r.p):'')))+'</small></span><span class="bt-wr">'+pct(r.st.wins,r.st.matches)+'</span></button></li>').join('');
}
function detailHtml(){
  const r=rows[sel],b=r.b,st=r.st,meta=data.topMeta||data.bestBuildMeta||{},days=meta.days||30,min=minOf();
  const items=itemsOf(b);
  const lowFb=r.fb&&st.matches<min;
  const grid=items.map(i=>'<li class="bt-item '+E(i.category||'')+'" tabindex="0" data-iid="'+E(i.id)+'" data-cost="'+E(i.cost==null?'':i.cost)+'" aria-label="'+E(nm(i))+'"><span class="bt-art">'+(i.image?'<img src="'+E(i.image)+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true">':'')+'</span><span class="bt-nm">'+E(nm(i))+'</span><span class="bt-cost"><img src="'+SOUL+'" alt="" onerror="this.hidden=true">'+(i.cost==null?'':Number(i.cost).toLocaleString(LOC))+'</span></li>').join('');
  return '<div class="bt-head"><h3>'+E(b.name||T('Build','Build'))+'</h3><p>'+E(who(r))+' · '+(ranked(r.p)?'#'+r.p.position+' '+T('mundial','global'):(r.top?'#'+(sel+1):(r.pop?T('mais usada','most used')+' #'+(sel+1):T('autor da comunidade','community author'))))+(rankName(r.p)?' · '+E(rankName(r.p)):'')+(regOf(r.p)?' · '+E(regOf(r.p)):'')+'</p></div>'
    +'<div class="bt-stats">'+cell(pct(st.wins,st.matches),T('vitórias','win rate'))+cell(String(st.matches),T('partidas','matches'))+(regOf(r.p)?cell(regOf(r.p),T('região','region')):cell(String(st.players||'—'),T('jogadores','players')))+cell(String(days),T('dias','days'))+'</div>'
    +(lowFb?'<p class="bt-warn">'+T('Build de autor da comunidade, sem estatística confiável: poucas ou nenhuma partida registrada.','Community author build without reliable stats: few or no recorded matches.')+'</p>':(st.lowSample?'<p class="bt-warn">'+T('Amostra pequena: poucas partidas registradas para esta build.','Small sample: few recorded matches for this build.')+'</p>':''))
    +'<div class="bt-id"><span>'+T('ID da build','Build ID')+'</span><code>'+E(b.id)+'</code><button type="button" class="bt-copy" data-id="'+E(b.id)+'">'+T('Copiar ID','Copy ID')+'</button></div>'
    +'<ul class="bt-items">'+grid+'</ul>';
}
function bindCopy(){
  const btn=root.querySelector('.bt-copy');if(!btn)return;
  btn.onclick=async()=>{
    const id=btn.dataset.id;let ok=false;
    try{await navigator.clipboard.writeText(id);ok=true}catch(e){
      const t=document.createElement('textarea');t.value=id;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();
      try{ok=document.execCommand('copy')}catch(e2){}t.remove();
    }
    btn.textContent=ok?T('Copiado!','Copied!'):T('Selecione e copie','Select and copy');
    btn.classList.toggle('ok',ok);
    setTimeout(()=>{btn.textContent=T('Copiar ID','Copy ID');btn.classList.remove('ok')},2000);
  };
}
function render(){
  if(sel>=rows.length)sel=0;
  const tm=data.topMeta||null;
  const pm=!!(tm&&tm.players);
  const meta=tm||data.bestBuildMeta||{},days=meta.days||30,min=minOf();
  const at=meta.at?new Date(meta.at).toLocaleDateString(LOC):'';
  const isPop=rows.some(r=>r.pop);
  const hasFb=rows.some(r=>r.fb&&!ranked(r.p)||r.fb&&r.st.matches<min);
  const foot=pm?T('Ranking das cinco regiões somadas, por rank e posição regional. Só entram jogadores com build publicada recentemente e partidas com o herói nos últimos '+days+' dias; os demais são pulados, por isso a posição pode passar de 5.','Five regions combined, ordered by rank and regional position. Only players with a recently published build and matches with the hero in the last '+days+' days are included; others are skipped, so a position can go beyond 5.'):(tm?T('Partidas ranqueadas dos últimos '+days+' dias em lobbies '+tm.tier+'+ (mínimo de '+tm.minMatches+' partidas por build).','Ranked matches from the last '+days+' days in '+tm.tier+'+ lobbies (at least '+tm.minMatches+' matches per build).'):(isPop?T('Este herói não tem jogadores do ranking com estatística confiável, então mostramos as builds mais usadas dele, em número de partidas nos últimos '+days+' dias, com o criador de cada build.','This hero has no ranked players with reliable stats, so we show its most used builds by number of matches in the last '+days+' days, with each build\'s creator.'):T('Uma build por jogador: a de melhor taxa de vitórias com amostra confiável (mínimo de '+min+' partidas nos últimos '+days+' dias). A taxa conta todas as partidas de quem usou a build, não só as do autor.','One build per player: the one with the best win rate on a reliable sample (at least '+min+' matches in the last '+days+' days). The rate counts every match played with the build, not only the author\'s.')+(hasFb?' '+T('Este herói tem poucos jogadores no ranking, então a lista é completada com autores de builds da comunidade, marcados com “·”.','This hero has few ranked players, so the list is completed with community build authors, marked with “·”.'):'')));
  const title=pm?T('Top jogadores do mundo','World top players'):(tm?T('Melhores builds no alto elo','Best high-elo builds'):(isPop?T('Builds mais usadas','Most used builds'):(rows.some(r=>!ranked(r.p))?T('Top jogadores e comunidade','Top players and community'):T('Top jogadores do ranking','Top ranked players'))));
  root.innerHTML='<h2 class="bt-title">'+title+' · '+E(data.heroName)+'</h2>'
    +filtersHtml()
    +'<div class="bt-layout"><ul class="bt-list">'+listHtml()+'</ul><div class="bt-detail">'+detailHtml()+'</div></div>'
    +'<p class="bt-foot">'+foot+(at?' '+T('Atualizado em ','Updated ')+at+'.':'')+'</p>';
  root.querySelectorAll('.bt-row').forEach(b=>b.onclick=()=>{sel=Number(b.dataset.i);render()});
  root.querySelectorAll('.bt-seg button').forEach(b=>b.onclick=()=>{
    const f=b.dataset.f,v=b.dataset.v;
    if(f==='mode'){mode=v;setMode();render();loadProfiles()}
    else{
      if(f==='sort')flt.sort=v;else flt[f]=Number(v);
      sel=0;applyView();saveFlt();render();
    }
    const again=root.querySelector('.bt-seg button[data-f="'+f+'"][aria-pressed="true"]');if(again)again.focus();
  });
  bindCopy();
}
async function loadNames(){
  const lang=(window.I18N&&window.I18N.lang)||'pt-BR';
  if(lang!=='pt-BR')return;
  try{
    const res=await fetch(API+'assets/items?language=brazilian');
    const a=await res.json();
    names=new Map(a.filter(x=>x&&typeof x.id==='number'&&typeof x.name==='string'&&x.name).map(x=>[x.id,x.name]));
    render();
  }catch(e){}
}
async function loadProfiles(){
  const ids=[...new Set(rows.map(r=>r.p.id).filter(Boolean))].filter(i=>!prof.has(String(i)));
  if(!ids.length)return;
  try{
    const res=await fetch(API+'players/steam?account_ids='+ids.join(','));
    if(!res.ok)return;
    const a=await res.json();
    if(!Array.isArray(a))return;
    for(const x of a){
      const id=x&&(x.account_id!=null?x.account_id:x.accountId);
      const n=x&&(x.personaname||x.persona_name||x.name);
      if(id!=null&&n)prof.set(String(id),String(n));
    }
    render();
  }catch(e){}
}
async function init(){
  try{
    const res=await fetch('data/heroes/'+heroId+'.json',{cache:'no-cache'});
    if(!res.ok)return;
    const d=await res.json();
    if(d.schema!==1||!Array.isArray(d.players)||!d.items)return;
    const [tb,pl]=await Promise.all([topReal(),topPlayers()]);
    data=d;
    if(tb||pl)data=Object.assign({},d,{items:Object.assign({},d.items,tb&&tb.items,pl&&pl.items)});
    if(tb){loadFlt();tv=tb;applyView();if(!rows.length)tv=null}
    if(pl){tp=pl;buildPlayerRows();if(!rowsP.length)tp=null}
    if(tv||tp){
      mode=tp?'players':'builds';
      setMode();
    }else{
      data=d;
      const top=d.players.filter(ranked).sort((a,b)=>a.position-b.position);
      const com=d.players.filter(p=>!ranked(p)).sort((a,b)=>(b.score||0)-(a.score||0));
      rows=top.concat(com).map(mk).filter(Boolean).slice(0,5);
      if(!rows.some(reliable)){
        try{const pop=await popular();if(pop.length)rows=pop}catch(e){}
      }
    }
    if(!rows.length)return;
    const anchor=document.querySelector('.portal-main .pr-summary')||document.querySelector('.portal-main footer');
    if(!anchor)return;
    root=document.createElement('section');
    root.className='bt-root';
    root.setAttribute('aria-label','Builds');
    anchor.before(root);
    render();loadNames();loadProfiles();
  }catch(e){console.warn('Aba Builds indisponível.',e)}
}
init();
})();
