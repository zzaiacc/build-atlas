(()=>{
'use strict';
if(!document.body||document.body.dataset.portal!=='hero')return;
const raw=new URLSearchParams(location.search).get('hero');
if(!raw||!/^[0-9]+$/.test(raw))return;
const isEN=()=>!!(window.I18N&&window.I18N.lang==='en');
const pickBuild=p=>(p.builds||[]).find(b=>!/^Copy of|test|cosmetic/i.test(b.name))||(p.builds||[])[0];
let ready=false,total=0,req={},cnt={},byName={},obs=null,queued=false;
function analyze(s){
const cutoff=Date.now()/1000-(Number(s.selection&&s.selection.windowDays)||60)*86400;
const players=(s.players||[]).map(p=>({...p,builds:(p.builds||[]).filter(b=>Number(b.updated)>=cutoff)})).filter(p=>p.builds.length&&!p.lowConfidence);
if(players.length<2||!s.items)return null;
const r={},c={},pos={};
for(const p of players){
const b=pickBuild(p),flat=[],seen=new Set(),must=new Set();
for(const g of b.groups||[])for(const id of g.items||[]){
if(!seen.has(id)){seen.add(id);flat.push(id)}
if(!g.optional)must.add(id);
}
flat.forEach((id,i)=>{c[id]=(c[id]||0)+1;(pos[id]=pos[id]||[]).push(flat.length>1?i/(flat.length-1):0)});
must.forEach(id=>{r[id]=(r[id]||0)+1});
}
const n=players.length,hi=Math.ceil(n*0.6),lo=Math.ceil(n*0.4),many=Math.ceil(n*0.8);
const avg=id=>pos[id].reduce((a,b)=>a+b,0)/pos[id].length;
const known=id=>!!s.items[String(id)];
const rank=Object.keys(c).map(Number).filter(known).sort((a,b)=>((r[b]||0)-(r[a]||0))||(c[b]-c[a])||(avg(a)-avg(b)));
const core=rank.filter(id=>(r[id]||0)>=hi).slice(0,4);
if(!core.length)return null;
const rec=rank.filter(id=>(r[id]||0)>=hi&&!core.includes(id));
const placed=new Set([...core,...rec]);
const sit=rank.filter(id=>!placed.has(id)&&((r[id]||0)>=lo||c[id]>=many));
let matches=0,wins=0,from=0,to=0,upd=0;
for(const p of players){
if(p.stats){matches+=Number(p.stats.matches)||0;wins+=Number(p.stats.wins)||0;from=from?Math.min(from,Number(p.stats.from)||from):Number(p.stats.from)||0;to=Math.max(to,Number(p.stats.to)||0)}
for(const b of p.builds)upd=Math.max(upd,Number(b.updated)||0);
}
const syn={id:0,name:isEN()?'Top '+n+' consensus':'Consenso do Top '+n,builds:[{id:0,name:isEN()?'consensus':'consenso',version:1,updated:upd,groups:[{name:'Core',optional:false,items:core},{name:'One of',optional:false,items:rec},{name:'Situation',optional:true,items:sit}]}],buildsAt:players[0].buildsAt,errors:[],lowConfidence:false,rank:{badge:0,tier:0,subrank:0},stats:{matches,wins,from,to}};
total=n;req=r;cnt=c;byName={};
for(const [id,it] of Object.entries(s.items))if(it&&it.name&&byName[it.name]==null)byName[it.name]=id;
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
function decorate(){
if(!ready)return;
const root=document.querySelector('.multi-pocket');
if(!root)return;
if(obs)obs.disconnect();
const en=isEN(),cons=window.__deadlovePlayer===0;
if(cons)document.body.dataset.consensus='1';else delete document.body.dataset.consensus;
const hi=Math.ceil(total*0.6);
root.querySelectorAll('.tile').forEach(t=>{
if(t.querySelector('.cons-badge'))return;
const name=t.querySelector('strong')?.textContent;
const id=byName[name];
const r=req[id]||0,c=cnt[id]||0;
if(id==null||!c)return;
const b=document.createElement('span');
b.className='cons-badge';
b.dataset.level=r>=total?'all':r>=hi?'high':'low';
b.textContent=r>0?r+'/'+total:(en?'opt.':'opc.');
b.title=r>0?(en?'Essential in the build of '+r+' of '+total+' players; listed in '+c+' of '+total:'Essencial na build de '+r+' de '+total+' jogadores; presente em '+c+' de '+total):(en?'Only in optional groups, in '+c+' of '+total+' builds':'Só em grupos opcionais, em '+c+' de '+total+' builds');
t.append(b);
});
const tools=root.querySelector('.tools');
if(tools&&!root.querySelector('.cons-legend')){
const p=document.createElement('p');
p.className='cons-legend';
p.textContent=en?('N/'+total+' = how many of the '+total+' players have the item in the essential groups of their build (not marked optional). "opt." = only in optional groups.'):('N/'+total+' = em quantos dos '+total+' jogadores o item está nos grupos essenciais da build (os que o autor não marcou como opcionais). "opc." = só aparece em grupos opcionais.');
tools.after(p);
}
const legend=root.querySelector('.cons-legend');
if(cons&&legend&&!root.querySelector('.cons-note')){
const p=document.createElement('p');
p.className='cons-note';
p.textContent=en?('Core: the 4 items most players mark as essential (ties go to whoever buys earlier). Can be good: essential for '+hi+' or more. Depends on the game: the rest that shows up in several builds. Based on the main builds of the '+total+' ranked players.'):('Core: os 4 itens que mais jogadores marcam como essenciais (empate vai para quem compra mais cedo). Pode ser bom: essencial para '+hi+' ou mais. Depende do jogo: o resto que aparece em várias builds. Baseado nas builds principais dos '+total+' jogadores do ranking.');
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
