(()=>{
'use strict';
if(!document.body.classList.contains('draft-page'))return;
const EN=!!(window.I18N&&window.I18N.lang==='en'),LK=EN?'en':'pt',LOC=EN?'en-US':'pt-BR';
const LAB=EN?{cooldown:'Cooldown',range:'Range',duration:'Duration',channel:'Channel',charges:'Charges',damage:'Damage',ult:'ULT',spirit:'spirit'}:{cooldown:'Recarga',range:'Alcance',duration:'Duração',channel:'Canalização',charges:'Cargas',damage:'Dano',ult:'ULT',spirit:'espírito'};
const TR={'Rebuttal':'Refutação','Healbane':'Maldição Anticura','Reactive Barrier':'Barreira Reativa','Toxic Bullets':'Balas Tóxicas','Decay':'Degeneração','Counterspell':'Contrafeitiço','Warp Stone':'Pedra Errática','Cursed Relic':'Relíquia Amaldiçoada','Slowing Hex':'Feitiço Desacelerador','Dispel Magic':'Dissipador de Magias','Knockdown':'Nocaute','Indomitable':'Indomável','Suppressor':'Supressão','Disarming Hex':'Feitiço Desarmante','Silence Wave':'Onda Silenciadora','Monster Rounds':'Munição Mata-Monstro','Ricochet':'Ricochete','Metal Skin':'Pele de Aço','Debuff Reducer':'Redutor de Maléficios','Enduring Speed':'Velocidade Resiliente','Unstoppable':'Irrefreável','Ethereal Shift':'Troca Etérea','Crippling Headshot':'Tiro Debilitante na Cabeça','Spirit Resilience':'Resiliência Espiritual','Spellbreaker':'Quebra-Magias','Divine Barrier':'Barreira Divina','Tankbuster':'Antitanque','Siphon Bullets':'Balas Absorventes','Cold Front':'Frente Fria','Weakening Headshot':'Tiro Desconcertante','Phantom Strike':'Ataque Fantasma'};
const isW=c=>!!c&&/[\p{L}\p{N}]/u.test(c);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const AB=new WeakMap(),skills=new Map(),maps=new Map(),ids=new Map(),loading=new Map();
let pop=null,curEl=null,timer=null,raf=0;
async function getJson(u){const c=new AbortController(),t=setTimeout(()=>c.abort(),10000);try{const r=await fetch(u,{signal:c.signal,cache:'no-cache'});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
function ensure(id){
  if(!loading.has(id))loading.set(id,getJson('data/skills/'+id+'.json').then(d=>d&&d.schema===1&&Array.isArray(d.abilities)?d.abilities:[]).catch(()=>[]).then(v=>{skills.set(id,v);return v}));
  return loading.get(id);
}
function mapFor(id){
  if(maps.has(id))return maps.get(id);
  const map=new Map();
  for(const a of skills.get(id)||[]){
    if(!a||!a.name)continue;
    for(const n of [a.name.en,a.name.pt]){if(typeof n==='string'&&n.length>2)map.set(n.replace(/\u2019/g,"'"),a)}
  }
  const names=[...map.keys()].sort((x,y)=>y.length-x.length);
  const m=names.length?{map,names}:null;
  maps.set(id,m);
  return m;
}
function abEl(a,fallback){
  const name=(a.name&&(a.name[LK]||a.name.en))||fallback;
  const s=el('span','cg-ab');
  s.tabIndex=0;s.setAttribute('aria-label',name);
  if(typeof a.image==='string'&&a.image.startsWith('https://')){
    const i=document.createElement('img');i.src=a.image;i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';i.onerror=()=>{i.hidden=true};s.append(i);
  }
  s.append(document.createTextNode(name));
  AB.set(s,a);
  return s;
}
function rich(text,m){
  const f=document.createDocumentFragment();
  const t=text.replace(/\u2019/g,"'");
  let buf='',i=0;
  while(i<text.length){
    let hit=null;
    if(!isW(text[i-1])){
      for(const n of m.names){if(t.startsWith(n,i)&&!isW(text[i+n.length])){hit=n;break}}
    }
    if(hit){
      if(buf){f.append(document.createTextNode(buf));buf=''}
      f.append(abEl(m.map.get(hit),text.slice(i,i+hit.length)));
      i+=hit.length;
    }else{buf+=text[i];i++}
  }
  if(buf)f.append(document.createTextNode(buf));
  return f;
}
function statText(s){
  const o={maximumFractionDigits:2},v=Number(s.v).toLocaleString(LOC,o);
  if(s.k==='damage')return v+(s.s?' +'+Number(s.s).toLocaleString(LOC,o)+'× '+LAB.spirit:'');
  return v+(s.u||'');
}
function place(t){
  if(!pop||pop.hidden)return;
  const r=t.getBoundingClientRect(),g=10,m=8;
  pop.style.left='0px';pop.style.top='0px';
  const w=pop.offsetWidth,h=pop.offsetHeight,vw=window.innerWidth,vh=window.innerHeight;
  let x=r.left+r.width/2-w/2,y=r.bottom+g;
  if(y+h>vh-m)y=r.top-g-h;
  x=Math.min(Math.max(m,x),Math.max(m,vw-w-m));
  y=Math.min(Math.max(m,y),Math.max(m,vh-h-m));
  pop.style.left=Math.round(x)+'px';pop.style.top=Math.round(y)+'px';
}
function showAb(t){
  const a=AB.get(t);
  if(!a)return;
  if(!pop){pop=el('div','cg-pop');pop.setAttribute('role','tooltip');pop.hidden=true;document.body.append(pop)}
  curEl=t;
  const name=(a.name&&(a.name[LK]||a.name.en))||t.textContent;
  const head=el('div','cg-pop-head');
  if(typeof a.image==='string'&&a.image.startsWith('https://')){
    const i=document.createElement('img');i.src=a.image;i.alt='';i.referrerPolicy='no-referrer';i.onerror=()=>{i.hidden=true};head.append(i);
  }
  const info=el('div','cg-pop-info');
  info.append(el('strong','',name));
  if(a.slot===4)info.append(el('span','cg-pop-chip',LAB.ult));
  head.append(info);
  const kids=[head];
  const desc=a.desc&&(a.desc[LK]||a.desc.en);
  if(desc)kids.push(el('p','cg-pop-desc',desc));
  if(Array.isArray(a.stats)&&a.stats.length){
    const ul=el('ul','cg-pop-stats');
    a.stats.forEach(s=>{const li=el('li');li.append(el('span','',LAB[s.k]||s.k),el('b','',statText(s)));ul.append(li)});
    kids.push(ul);
  }
  pop.replaceChildren(...kids);
  pop.hidden=false;place(t);
}
function hidePop(){clearTimeout(timer);curEl=null;if(pop)pop.hidden=true}
const hit=e=>e.target&&e.target.closest?e.target.closest('.cg-ab'):null;
document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse')return;
  const t=hit(e);if(!t||t===curEl)return;
  clearTimeout(timer);timer=setTimeout(()=>showAb(t),80);
});
document.addEventListener('pointerout',e=>{
  if(e.pointerType!=='mouse')return;
  const t=hit(e);if(!t)return;
  if(e.relatedTarget&&t.contains(e.relatedTarget))return;
  hidePop();
});
document.addEventListener('focusin',e=>{const t=hit(e);if(t)showAb(t)});
document.addEventListener('focusout',e=>{if(hit(e))hidePop()});
document.addEventListener('click',e=>{
  const t=hit(e);
  if(t&&(e.pointerType==='touch'||e.pointerType==='pen')){if(curEl===t)hidePop();else showAb(t);return}
  if(!t)hidePop();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePop()});
window.addEventListener('scroll',hidePop,true);
window.addEventListener('resize',hidePop);
function enhance(){
  const root=document.getElementById('dr-res');
  if(!root)return;
  if(!EN)root.querySelectorAll('.dr-nm b:not([data-t])').forEach(b=>{b.dataset.t='1';const n=b.textContent;if(TR[n])b.textContent=TR[n]});
  root.querySelectorAll('.dr-why-row p:not([data-a])').forEach(p=>{
    p.dataset.a='1';
    const b=p.firstElementChild,id=b?ids.get(b.textContent.trim()):null;
    if(!id)return;
    ensure(id).then(()=>{
      const m=mapFor(id);
      if(!m||!p.isConnected)return;
      [...p.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.replaceWith(rich(n.nodeValue,m)));
    });
  });
}
const queue=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;enhance()})};
async function init(){
  try{const j=await getJson('heroes.json');(j.heroes||[]).forEach(h=>{if(h&&Number.isInteger(h.id)&&h.name)ids.set(h.name,h.id)})}catch(e){return}
  const root=document.getElementById('dr-res');
  if(!root)return;
  new MutationObserver(queue).observe(root,{childList:true,subtree:true});
  enhance();
}
init();
})();
