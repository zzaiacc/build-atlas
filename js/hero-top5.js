(()=>{
'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=new URLSearchParams(location.search).get('hero');
if(!raw||!/^[0-9]+$/.test(raw))return;
const heroId=Number(raw);
const EN=!!(window.I18N&&window.I18N.lang==='en');
const T=(pt,en)=>EN?en:pt;
const LOC=(window.I18N&&window.I18N.locale)||'pt-BR';
const API='https://api.deadlock-api.com/v1/';
const SOUL='assets/soul.svg';
const DIV=['','I','II','III','IV','V','VI'];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let data=null,rows=[],sel=0,root=null,names=null;
const pct=(w,m)=>m>0?(w/m*100).toLocaleString(LOC,{minimumFractionDigits:1,maximumFractionDigits:1})+'%':'—';
const nm=i=>(names&&names.get(i.id))||i.name;
const ranked=p=>Number.isInteger(p.position);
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
const cell=(v,l)=>'<div class="bt-stat"><b>'+E(v)+'</b><span>'+E(l)+'</span></div>';
function listHtml(){
  return rows.map((r,i)=>'<li><button type="button" class="bt-row" data-i="'+i+'" aria-pressed="'+(i===sel)+'"><span class="bt-pos">'+(ranked(r.p)?r.p.position:'·')+'</span>'+rankImg(r.p)+'<span class="bt-who"><b>'+E(r.p.name)+'</b><small>'+E(rankName(r.p)||T('Comunidade','Community'))+'</small></span><span class="bt-wr">'+pct(r.st.wins,r.st.matches)+'</span></button></li>').join('');
}
function detailHtml(){
  const r=rows[sel],b=r.b,st=r.st,meta=data.bestBuildMeta||{},days=meta.days||30,min=meta.minMatches||10;
  const items=itemsOf(b);
  const lowFb=r.fb&&st.matches<min;
  const grid=items.map(i=>'<li class="bt-item '+E(i.category||'')+'" tabindex="0" data-iid="'+E(i.id)+'" data-cost="'+E(i.cost==null?'':i.cost)+'" aria-label="'+E(nm(i))+'"><span class="bt-art">'+(i.image?'<img src="'+E(i.image)+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true">':'')+'</span><span class="bt-nm">'+E(nm(i))+'</span><span class="bt-cost"><img src="'+SOUL+'" alt="" onerror="this.hidden=true">'+(i.cost==null?'':Number(i.cost).toLocaleString(LOC))+'</span></li>').join('');
  return '<div class="bt-head"><h3>'+E(b.name||T('Build','Build'))+'</h3><p>'+E(r.p.name)+' · '+(ranked(r.p)?'#'+r.p.position+' '+T('mundial','global'):T('autor da comunidade','community author'))+(rankName(r.p)?' · '+E(rankName(r.p)):'')+'</p></div>'
    +'<div class="bt-stats">'+cell(pct(st.wins,st.matches),T('vitórias','win rate'))+cell(String(st.matches),T('partidas','matches'))+cell(String(st.players||'—'),T('jogadores','players'))+cell(String(days),T('dias','days'))+'</div>'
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
  const meta=data.bestBuildMeta||{},days=meta.days||30,min=meta.minMatches||10;
  const at=meta.at?new Date(meta.at).toLocaleDateString(LOC):'';
  const hasFb=rows.some(r=>r.fb&&!ranked(r.p)||r.fb&&r.st.matches<min);
  root.innerHTML='<h2 class="bt-title">'+(rows.some(r=>!ranked(r.p))?T('Top jogadores e comunidade','Top players and community'):T('Top 5 mundial','Global top 5'))+' · '+E(data.heroName)+'</h2>'
    +'<div class="bt-layout"><ul class="bt-list">'+listHtml()+'</ul><div class="bt-detail">'+detailHtml()+'</div></div>'
    +'<p class="bt-foot">'+T('Uma build por jogador: a de melhor taxa de vitórias com amostra confiável (mínimo de '+min+' partidas nos últimos '+days+' dias). A taxa conta todas as partidas de quem usou a build, não só as do autor.','One build per player: the one with the best win rate on a reliable sample (at least '+min+' matches in the last '+days+' days). The rate counts every match played with the build, not only the author\'s.')+(hasFb?' '+T('Este herói tem poucos jogadores no ranking, então a lista é completada com autores de builds da comunidade, marcados com “·”.','This hero has few ranked players, so the list is completed with community build authors, marked with “·”.'):'')+(at?' '+T('Atualizado em ','Updated ')+at+'.':'')+'</p>';
  root.querySelectorAll('.bt-row').forEach(b=>b.onclick=()=>{sel=Number(b.dataset.i);render()});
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
async function init(){
  try{
    const res=await fetch('data/heroes/'+heroId+'.json',{cache:'no-cache'});
    if(!res.ok)return;
    const d=await res.json();
    if(d.schema!==1||!Array.isArray(d.players)||!d.items)return;
    const top=d.players.filter(ranked).sort((a,b)=>a.position-b.position);
    const com=d.players.filter(p=>!ranked(p)).sort((a,b)=>(b.score||0)-(a.score||0));
    data=d;
    rows=top.concat(com).map(mk).filter(Boolean).slice(0,5);
    if(!rows.length)return;
    const anchor=document.querySelector('.portal-main .pr-summary')||document.querySelector('.portal-main footer');
    if(!anchor)return;
    root=document.createElement('section');
    root.className='bt-root';
    root.setAttribute('aria-label','Builds');
    anchor.before(root);
    render();loadNames();
  }catch(e){console.warn('Aba Builds indisponível.',e)}
}
init();
})();
