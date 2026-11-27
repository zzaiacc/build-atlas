(()=>{
'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=new URLSearchParams(location.search).get('hero');
if(!raw||!/^[0-9]+$/.test(raw))return;
let ready=false,total=0,counts={},byName={},obs=null,queued=false;
const isEN=()=>!!(window.I18N&&window.I18N.lang==='en');
const pickBuild=p=>(p.builds||[]).find(b=>!/^Copy of|test|cosmetic/i.test(b.name))||(p.builds||[])[0];
const levelOf=n=>n>=total?'all':n>=Math.ceil(total*0.6)?'high':'low';
function decorate(){
if(!ready)return;
const root=document.querySelector('.multi-pocket');
if(!root)return;
if(obs)obs.disconnect();
root.querySelectorAll('.tile').forEach(t=>{
if(t.querySelector('.cons-badge'))return;
const name=t.querySelector('strong')?.textContent;
const id=byName[name];
if(id==null)return;
const n=counts[id]||0;
const b=document.createElement('span');
b.className='cons-badge';
b.dataset.level=levelOf(n);
b.textContent=n+'/'+total;
b.title=isEN()?('In the main build of '+n+' of '+total+' players'):('Aparece na build principal de '+n+' de '+total+' jogadores');
t.append(b);
});
const tools=root.querySelector('.tools');
if(tools&&!root.querySelector('.cons-legend')){
const p=document.createElement('p');
p.className='cons-legend';
p.textContent=isEN()?('N/'+total+' = how many of the '+total+' players on this page have the item in their main build.'):('N/'+total+' = em quantos dos '+total+' jogadores desta página o item aparece na build principal.');
tools.after(p);
}
if(obs)obs.observe(document.body,{childList:true,subtree:true});
}
function schedule(){
if(queued)return;
queued=true;
requestAnimationFrame(()=>{queued=false;decorate()});
}
async function init(){
try{
const r=await fetch('data/heroes/'+raw+'.json',{cache:'no-cache'});
if(!r.ok)return;
const s=await r.json();
if(s.schema!==1||!s.players?.length||!s.items)return;
const cutoff=Date.now()/1000-(Number(s.selection&&s.selection.windowDays)||60)*86400;
const players=s.players.map(p=>({...p,builds:(p.builds||[]).filter(b=>Number(b.updated)>=cutoff)})).filter(p=>p.builds.length);
if(!players.length)return;
total=players.length;
for(const p of players){
const b=pickBuild(p);
const ids=new Set((b.groups||[]).flatMap(g=>g.items||[]));
for(const id of ids)counts[id]=(counts[id]||0)+1;
}
for(const [id,it] of Object.entries(s.items))if(it&&it.name&&byName[it.name]==null)byName[it.name]=id;
ready=true;
obs=new MutationObserver(schedule);
obs.observe(document.body,{childList:true,subtree:true});
schedule();
}catch(e){console.warn('Consenso indisponivel.',e)}
}
init();
})();
