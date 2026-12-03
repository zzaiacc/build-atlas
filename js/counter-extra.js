(()=>{'use strict';
const EN=!!(window.I18N&&window.I18N.lang==='en');
const TXT=EN?{tip:'Tip against ',close:'Close'}:{tip:'Dica contra ',close:'Fechar'};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^the\s+/,'').replace(/[^a-z0-9]+/g,'');
const NONE=/^Nenhum counter de item validado[^.]*\.\s*/;
const of=window.fetch.bind(window);
let P=null,PE=null,PW=null,GM=null;
const loadJson=u=>of(u,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
const loadExtra=()=>P||(P=loadJson('data/counter-extra.json'));
const loadEn=()=>EN?(PE||(PE=loadJson('data/counter-en.json'))):Promise.resolve(null);
const loadWhy=()=>PW||(PW=loadJson('data/counter-why.json'));
function merge(g,x){
  const keys=Object.keys(g.heroes);
  Object.keys(x.heroes).forEach(k=>{
    let gk=keys.find(q=>norm(q)===norm(k));
    if(!gk){gk=k;g.heroes[k]={m:'',i:[]}}
    const e=g.heroes[gk],add=x.heroes[k];
    const have=new Set((e.i||[]).map(r=>norm(r[1])));
    const fresh=(add.i||[]).filter(r=>!have.has(norm(r[1]))).map(r=>[r[0],r[1],r[2],1]);
    if(fresh.length){
      e.i=(e.i||[]).concat(fresh).sort((a,b)=>a[0]-b[0]);
      if(e.tip)e.tip=e.tip.replace(NONE,'');
    }
    if(add.d)e.tip=e.tip?e.tip+' '+add.d:add.d;
  });
  return g;
}
function localize(g,en){
  const keys=Object.keys(en.heroes||{});
  Object.keys(g.heroes).forEach(k=>{
    const e=g.heroes[k],tk=keys.find(q=>norm(q)===norm(k)),t=tk&&en.heroes[tk];
    (e.i||[]).forEach(r=>{
      const own=t&&t.i&&t.i[r[1]];
      if(own)r[2]=own;
      else if(r[3]&&en.items&&en.items[r[1]])r[2]=en.items[r[1]];
    });
    if(!t)return;
    if(t.m)e.m=t.m;
    if(t.note)e.note=t.note;
    const tip=[t.tip,t.d].filter(Boolean).join(' ');
    if(tip)e.tip=tip;
  });
}
function applyWhy(g,w){
  const m=w&&w[EN?'en':'pt'];
  if(!m)return;
  const keys=Object.keys(m);
  Object.keys(g.heroes).forEach(k=>{
    const hk=keys.find(q=>norm(q)===norm(k));
    if(!hk)return;
    const t=m[hk];
    (g.heroes[k].i||[]).forEach(r=>{if(r[3]&&t[r[1]])r[2]=t[r[1]]});
  });
}
window.fetch=function(input,init){
  const u=typeof input==='string'?input:((input&&input.url)||'');
  if(!/data\/counter-guide\.json/.test(u))return of(input,init);
  return Promise.all([of(input,init),loadExtra(),loadEn(),loadWhy()]).then(async([r,x,en,w])=>{
    if(!r.ok)return r;
    try{
      let g=await r.clone().json();
      if(x&&x.heroes)g=merge(g,x);
      if(en&&en.heroes)localize(g,en);
      applyWhy(g,w);
      GM=g;
      return new Response(JSON.stringify(g),{status:200,headers:{'Content-Type':'application/json'}});
    }catch(e){return r}
  });
};
let dlg=null;
function openTip(name,text){
  if(!dlg){
    dlg=document.createElement('dialog');dlg.className='dr-tipdlg';
    dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
    document.body.append(dlg);
  }
  const h=document.createElement('h3');h.textContent=TXT.tip+name;
  const p=document.createElement('p');p.textContent=text;
  const b=document.createElement('button');b.type='button';b.className='dr-tipclose';b.textContent=TXT.close;
  b.onclick=()=>dlg.close();
  dlg.replaceChildren(h,p,b);
  if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
}
function mark(){
  if(!GM)return;
  document.querySelectorAll('#dr-board .dr-slot.is-foe.is-on').forEach(w=>{
    if(w.querySelector('.dr-i'))return;
    const n=w.querySelector('.dr-slot-name');if(!n)return;
    const k=Object.keys(GM.heroes).find(q=>norm(q)===norm(n.textContent));
    const t=k&&GM.heroes[k].tip;
    if(!t)return;
    const b=document.createElement('button');
    b.type='button';b.className='dr-i';b.textContent='i';
    b.setAttribute('aria-label',TXT.tip+n.textContent);
    b.onclick=ev=>{ev.stopPropagation();openTip(n.textContent,t)};
    w.append(b);
  });
}
function start(){
  const board=document.getElementById('dr-board');
  if(!board)return;
  new MutationObserver(mark).observe(board,{childList:true,subtree:true});
  mark();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
