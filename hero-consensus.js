(()=>{
'use strict';
if(!document.body||document.body.dataset.portal!=='hero')return;
const raw=new URLSearchParams(location.search).get('hero');
if(!raw||!/^[0-9]+$/.test(raw))return;
const isEN=()=>!!(window.I18N&&window.I18N.lang==='en');
const pickBuild=p=>(p.builds||[]).find(b=>!/^Copy of|test|cosmetic/i.test(b.name))||(p.builds||[])[0];
const hint=n=>{n=String(n||'').toLowerCase();if(/late|luxury|endgame/.test(n))return 2;if(/early|lane|opening|start/.test(n))return 0;if(/mid/.test(n))return 1;return null};
const lowMed=a=>{const s=[...a].sort((x,y)=>x-y);return s[(s.length-1)>>1]};
let ready=false,total=0,req={},cnt={},phase={},byName={},tags=null,obs=null,queued=false;
function analyze(s){
const cutoff=Date.now()/1000-(Number(s.selection&&s.selection.windowDays)||60)*86400;
const players=(s.players||[]).map(p=>({...p,builds:(p.builds||[]).filter(b=>Number(b.updated)>=cutoff)})).filter(p=>p.builds.length&&!p.lowConfidence);
if(players.length<2||!s.items)return null;
const r={},c={},pos={},pe={},pa={};
for(const p of players){
const b=pickBuild(p),flat=[],first={},must=new Set();
for(const g of b.groups||[])for(const id of g.items||[]){
if(first[id]===undefined){first[id]=flat.length;flat.push(id)}
const ix=first[id],h=hint(g.name),v=h!==null?h:(ix<=6?0:ix<=14?1:2);
const box=g.optional?pa:pe;
(box[id]=box[id]||[]).push(v);
if(!g.optional)must.add(id);
}
flat.forEach((id,i)=>{c[id]=(c[id]||0)+1;(pos[id]=pos[id]||[]).push(flat.length>1?i/(flat.length-1):0)});
must.forEach(id=>{r[id]=(r[id]||0)+1});
}
const n=players.length,hi=Math.ceil(n*0.6),lo=Math.ceil(n*0.4),many=Math.ceil(n*0.8);
const avg=id=>pos[id].reduce((a,b)=>a+b,0)/pos[id].length;
const known=id=>!!s.items[String(id)];
const rank=Object.keys(c).map(Number).filter(known).sort((a,b)=>((r[b]||0)-(r[a]||0))||(c[b]-c[a])||(avg(a)-avg(b)));
const core=rank.filter(id=>(r[id]||0)>=lo).slice(0,8);
if(!core.length)return null;
const rec=rank.filter(id=>(r[id]||0)>=hi&&!core.includes(id));
const placed=new Set([...core,...rec]);
const sit=rank.filter(id=>!placed.has(id)&&((r[id]||0)>=lo||c[id]>=many));
const ph={};
for(const id of rank){
const arr=(pe[id]&&pe[id].length)?pe[id]:(pa[id]||[1]);
const cost=Number(s.items[String(id)].cost)||0;
ph[id]=Math.max(lowMed(arr),cost>=6400?2:cost>=3200?1:0);
}
let matches=0,wins=0,from=0,to=0,upd=0;
for(const p of players){
if(p.stats){matches+=Number(p.stats.matches)||0;wins+=Number(p.stats.wins)||0;from=from?Math.min(from,Number(p.stats.from)||from):Number(p.stats.from)||0;to=Math.max(to,Number(p.stats.to)||0)}
for(const b of p.builds)upd=Math.max(upd,Number(b.updated)||0);
}
const syn={id:0,name:isEN()?'Top '+n+' consensus':'Consenso do Top '+n,builds:[{id:0,name:isEN()?'consensus':'consenso',version:1,updated:upd,groups:[{name:'Core',optional:false,items:core},{name:'One of',optional:false,items:rec},{name:'Situation',optional:true,items:sit}]}],buildsAt:players[0].buildsAt,errors:[],lowConfidence:false,rank:{badge:0,tier:0,subrank:0},stats:{matches,wins,from,to}};
total=n;req=r;cnt=c;phase=ph;byName={};
for(const [id,it] of Object.entries(s.items))if(it&&it.name&&byName[it.name]==null)byName[it.name]=id;
window.__deadloveConsensus={total:n,req:r,cnt:c,phase:ph,core,rec,sit};
ready=true;
return {...s,players:[syn,...s.players]};
}
const nativeFetch=window.fetch.bind(window);
const pattern=new RegExp('data/heroes/'+raw+'\\.json');
window.fetch=function(input,init){
const url=typeof input==='string'?input:(input&&input.url)||'';
if(!pattern.test(url))return nativeFetch(input,init);
const fromBuilds=/hero-builds/.test(new Error().stack||'');
return nativeFetch(input,init).then(async res=>{
if(!res.ok||!fromBuilds)return res;
try{
const out=analyze(await res.clone().json());
if(!out)return res;
schedule();
return new Response(JSON.stringify(out),{status:200,headers:{'Content-Type':'application/json'}});
}catch(e){return res}
});
};
nativeFetch('data/item-tags.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{tags=(j&&j.heroes&&j.heroes[raw])||null;schedule()}).catch(()=>{});
const FREQ={pt:['Sempre','Quase sempre','Frequente','Às vezes','Opcional'],en:['Always','Almost always','Often','Sometimes','Optional']};
function freq(r,n,en){
const L=FREQ[en?'en':'pt'];
if(r>=n)return {k:'all',t:L[0]};
if(r>=Math.ceil(n*0.8))return {k:'high',t:L[1]};
if(r>=Math.ceil(n*0.6))return {k:'mid',t:L[2]};
if(r>0)return {k:'low',t:L[3]};
return {k:'opt',t:L[4]};
}
const TAGS=[['controle','Contra controle (stun, silêncio, lentidão)','Against crowd control'],['cura','Contra cura','Against healing'],['arma','Contra dano de arma','Against weapon damage'],['espirito','Contra dano de habilidade','Against spirit damage'],['mobilidade','Contra quem corre ou pula em você','Against mobile enemies'],['vida','Contra times de muita vida','Against high-health teams'],['reforco','Reforço da build','Build boost'],['outros','Outros','Other']];
function firstSentence(t){
const m=/^.*?[.!?](?=\s|$)/.exec(t||'');
let s=(m?m[0]:String(t||'')).trim();
if(s.length>90)s=s.slice(0,87).trimEnd()+'…';
return s;
}
function groupGrid(grid,keyOf,defs){
if(!grid||grid.dataset.consGrouped)return;
const tiles=[...grid.querySelectorAll(':scope > .tile')];
if(tiles.length<2)return;
const keys=defs.map(d=>d.key),buckets={};
keys.forEach(k=>{buckets[k]=[]});
for(const t of tiles){
let k=keyOf(t);
if(!keys.includes(k))k=keys[keys.length-1];
buckets[k].push(t);
}
const wrap=document.createElement('div');
wrap.className='cons-groups';
for(const d of defs){
if(!buckets[d.key].length)continue;
const sec=document.createElement('div'),h=document.createElement('h4'),g=document.createElement('div');
sec.className='cons-group';
h.textContent=d.label;
g.className='grid';
g.dataset.consGrouped='1';
buckets[d.key].forEach(t=>g.append(t));
sec.append(h,g);
wrap.append(sec);
}
grid.dataset.consGrouped='1';
grid.style.display='none';
grid.after(wrap);
}
function decorate(){
if(!ready)return;
const root=document.querySelector('.multi-pocket');
if(!root)return;
if(obs)obs.disconnect();
const en=isEN(),cons=window.__deadlovePlayer===0;
if(cons)document.body.dataset.consensus='1';else delete document.body.dataset.consensus;
const hi=Math.ceil(total*0.6);
const guides=(window.__itemGuides&&window.__itemGuides.heroes&&window.__itemGuides.heroes[raw])||{};
root.querySelectorAll('.tile').forEach(t=>{
if(t.querySelector('.cons-meta'))return;
const name=t.querySelector('strong')?.textContent;
const id=byName[name];
const r=req[id]||0,c=cnt[id]||0;
if(id==null||!c)return;
t.dataset.consId=id;
const f=freq(r,total,en);
const m=document.createElement('span'),b=document.createElement('b');
m.className='cons-meta';
b.className='cons-freq';
b.dataset.level=f.k;
b.textContent=f.t+(r>0?' · '+r+'/'+total:'');
m.title=r>0?(en?'Essential in the build of '+r+' of '+total+' players; listed in '+c+' of '+total:'Essencial na build de '+r+' de '+total+' jogadores; presente em '+c+' de '+total):(en?'Only in optional groups, in '+c+' of '+total+' builds':'Só em grupos opcionais, em '+c+' de '+total+' builds');
m.append(b);
const g=guides[String(id)];
if(cons&&g&&g.manual&&g.when){
const w=document.createElement('span');
w.className='cons-when';
w.textContent=firstSentence(g.when);
m.append(w);
}
t.append(m);
});
const tools=root.querySelector('.tools');
if(tools&&!root.querySelector('.cons-legend')){
const p=document.createElement('p');
p.className='cons-legend';
p.textContent=en?('Frequency = how many of the '+total+' players have the item in the essential groups of their build (not marked optional). "Optional" = only in optional groups.'):('Frequência = em quantos dos '+total+' jogadores o item está nos grupos essenciais da build (os que o autor não marcou como opcionais). "Opcional" = só aparece em grupos opcionais.');
tools.after(p);
}
const legend=root.querySelector('.cons-legend');
if(cons&&legend&&!root.querySelector('.cons-note')){
const p=document.createElement('p');
p.className='cons-note';
p.textContent=en?('Core: the 8 items most players mark as essential, grouped by the phase when they are usually bought. Can be good: essential for '+hi+' or more. Depends on the game: grouped by the situation where it helps (tags written by hand).'):('Core: os 8 itens que mais jogadores marcam como essenciais, agrupados pela fase em que costumam ser comprados. Pode ser bom: essencial para '+hi+' ou mais. Depende do jogo: agrupado pela situação em que ajuda (marcações feitas à mão).');
legend.after(p);
}
const lock=root.querySelector('.multi-rank-lockup');
if(cons&&lock&&!lock.dataset.cons){
lock.dataset.cons='1';
lock.replaceChildren();
const sp=document.createElement('span'),st=document.createElement('strong'),sm=document.createElement('small');
st.textContent=en?'World ranking':'Ranking mundial';
sm.textContent=en?'Main builds of the players':'Builds principais dos jogadores';
sp.append(st,sm);
lock.append(sp);
}
if(cons){
const coreGrid=root.querySelector('.route-panel.core .grid');
groupGrid(coreGrid,t=>{const p=phase[t.dataset.consId];return p===undefined?1:p},[{key:0,label:en?'Early (lane)':'Começo (lane)'},{key:1,label:en?'Mid':'Meio'},{key:2,label:en?'Late':'Fim'}]);
if(tags){
const sitGrid=root.querySelector('.route-panel.situational .grid');
groupGrid(sitGrid,t=>tags[t.dataset.consId]||'outros',TAGS.map(x=>({key:x[0],label:en?x[2]:x[1]})));
}
}
if(obs)obs.observe(document.body,{childList:true,subtree:true});
}
function schedule(){
if(queued)return;
queued=true;
requestAnimationFrame(()=>{queued=false;decorate()});
}
obs=new MutationObserver(schedule);
obs.observe(document.body,{childList:true,subtree:true});
})();
