// Página do herói: aba "Guia". Conteúdo em data/guides/<id>.json (pt e en).
// schema 3: guia de main (força por fase, build com itens, cada habilidade com quando usar, lanes).
// schema 2: guia curto (frase, habilidades, fases, faça/evite).
// Se o herói não tem guia, a aba não aparece.
(()=>{
'use strict';
if(document.body.dataset.portal!=='hero')return;
const main=document.querySelector('.portal-main');
const id=Number(new URLSearchParams(location.search).get('hero'));
if(!main||!Number.isInteger(id))return;
const EN=!!(window.I18N&&window.I18N.lang==='en');
const L=EN?'en':'pt';
const T=(pt,en)=>EN?en:pt;

const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const card=(cls,title)=>{const c=el('div','hg-card '+(cls||''));if(title)c.append(el('h3','hg-h',title));return c};

function bullets(items,cls){const ul=el('ul',cls||'hg-bul');items.forEach(t=>ul.append(el('li',null,t)));return ul}

function list(cls,title,items,icon){
  const box=card(cls,title);
  const ul=el('ul','hg-list');
  items.forEach(t=>{const li=el('li');li.append(el('span','hg-ico',icon),el('span',null,t));ul.append(li)});
  box.append(ul);return box;
}

function top(d){
  const c=card('hg-vibe');
  c.append(el('p','hg-tagline',d.tagline));
  const tags=el('div','hg-tags');(d.tags||[]).forEach(t=>tags.append(el('span','hg-tag',t)));
  c.append(tags);return c;
}

function flags(d){
  const f=el('div','hg-grid2');
  f.append(list('hg-green',T('Faça','Do'),d.do||[],'✓'),list('hg-red',T('Evite','Avoid'),d.avoid||[],'✕'));
  return f;
}

// ---------- schema 3 ----------
function powerCard(g,d){
  const c=card('hg-power',T('Quando é forte','When it’s strong'));
  const p=g.power||{};
  const row=el('div','hg-phases3');
  [['early','Early'],['mid','Mid'],['late','Late']].forEach(([k,lab])=>{
    const v=p[k]||0;
    const box=el('div','hg-ph lvl-'+v);
    box.append(el('b',null,lab));
    const dots=el('span','hg-dots');for(let i=1;i<=3;i++)dots.append(el('i',i<=v?'on':null));
    box.append(dots,el('span','hg-ph-word',[T('Fraca','Weak'),T('Boa','Good'),T('Forte','Strong')][Math.max(0,v-1)]||''));
    row.append(box);
  });
  c.append(row);
  if(d.verdict)c.append(el('p','hg-text hg-peakline',d.verdict));
  if(d.spike)c.append(el('p','hg-text',d.spike));
  return c;
}

function buildCard(g,d,items){
  const c=card('hg-build',T('Build','Build'));
  const labels=d.buildLabels||{};
  (g.build||[]).forEach(step=>{
    const row=el('div','hg-brow'+(step.k==='spike'?' is-spike':''));
    row.append(el('span','hg-blab',labels[step.k]||step.k));
    const icons=el('div','hg-items');
    step.items.forEach(iid=>{
      const it=items.get(iid);
      const b=el('div','hg-item');b.title=it?it.name:'';
      if(it&&it.image){const im=new Image();im.src=it.image;im.alt='';im.loading='lazy';b.append(im)}
      b.append(el('span',null,it?it.name:'?'));
      if(it)b.classList.add('cat-'+(it.category||'x'));
      icons.append(b);
    });
    row.append(icons);c.append(row);
  });
  if(d.buildNote)c.append(el('p','hg-note',d.buildNote));
  return c;
}

function abilityCard(a,img){
  const c=el('div','hg-card hg-abil');
  const head=el('div','hg-abil-head');
  if(img){const im=new Image();im.src=img;im.alt='';im.loading='lazy';im.className='hg-abil-ic';head.append(im)}
  head.append(el('h3','hg-abil-name',a.name));
  c.append(head);
  if(a.facts&&a.facts.length)c.append(bullets(a.facts,'hg-facts'));
  if(a.effects){
    const fx=el('div','hg-fx');
    a.effects.forEach((e,i)=>{
      const b=el('div','hg-eff fx-'+i);
      b.append(el('b',null,e.name),el('span','hg-eff-fact',e.fact),el('p',null,e.when));
      fx.append(b);
    });
    c.append(fx);
  }
  if(a.when&&a.when.length){c.append(el('span','hg-sub',T('Quando usar','When to use')));c.append(bullets(a.when))}
  return c;
}

function matchCard(d){
  const m=d.matchups;if(!m)return null;
  const c=card('hg-match',T('Lane','Lane'));
  const row=(lab,names,cls)=>{const r=el('div','hg-mrow '+cls);r.append(el('span','hg-mlab',lab));const w=el('div','hg-tags');names.forEach(n=>w.append(el('span','hg-tag',n)));r.append(w);return r};
  if(m.hard)c.append(row(T('Lanes difíceis','Hard lanes'),m.hard,'is-hard'));
  if(m.good)c.append(row(T('Bons parceiros','Good teammates'),m.good,'is-good'));
  return c;
}

function build3(g,d,items,icons){
  const root=el('section','hg-root');root.setAttribute('aria-label',T('Guia do herói','Hero guide'));
  root.append(top(d),powerCard(g,d),buildCard(g,d,items));
  if(d.opener){const o=card('hg-opener');o.append(el('span','hg-sub',T('Combo','Combo')),el('p','hg-text',d.opener));root.append(o)}
  const ab=el('div','hg-abils');
  (d.abilities||[]).forEach((a,i)=>ab.append(abilityCard(a,icons[i])));
  root.append(ab);
  const mc=matchCard(d);if(mc)root.append(mc);
  root.append(flags(d));
  return root;
}

// ---------- schema 2 ----------
function build2(g,d){
  const root=el('section','hg-root');root.setAttribute('aria-label',T('Guia do herói','Hero guide'));
  root.append(top(d));
  if(d.peak){const c=card('hg-power',T('Quando é forte','When it’s strong'));c.append(el('p','hg-text hg-peakline',d.peak));root.append(c)}
  const how=card('hg-how',T('Habilidades','Abilities'));
  const ol=el('ol','hg-steps');(d.howto||[]).forEach(t=>ol.append(el('li',null,t)));how.append(ol);
  const ph=card('hg-phases',T('Durante a partida','During the match'));
  const tl=el('div','hg-timeline');
  (d.phases||[]).forEach((p,i)=>{
    const step=el('div','hg-phase');step.append(el('span','hg-dot',String(i+1)));
    const body=el('div','hg-phase-body');body.append(el('b',null,p.t),el('p',null,p.d));
    step.append(body);tl.append(step);
  });
  ph.append(tl);
  root.append(how,ph,flags(d));
  return root;
}

async function getJson(u){try{const r=await fetch(u,{cache:'no-cache'});return r.ok?await r.json():null}catch(e){return null}}

(async()=>{
  const g=await getJson('data/guides/'+id+'.json');
  if(!g||g.heroId!==id)return;
  const d=g[L]||g.pt;if(!d)return;
  let root;
  if(g.schema>=3){
    const [ri,sk]=await Promise.all([getJson('data/rank-items/'+id+'.json'),getJson('data/skills/'+id+'.json')]);
    const items=new Map();
    Object.values(ri&&ri.bands||{}).forEach(b=>(b.items||[]).forEach(it=>{if(!items.has(it.id))items.set(it.id,it)}));
    const icons=(sk&&sk.abilities||[]).slice().sort((a,b)=>a.slot-b.slot).map(a=>a.image);
    root=build3(g,d,items,icons);
  }else root=build2(g,d);
  const bar=main.querySelector('.hh-tabs');
  (bar||main.querySelector('.portal-intro')||main.firstChild).after(root);
})();
})();
