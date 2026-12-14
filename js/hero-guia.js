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


// Texto com marcações: {a:N} = habilidade do slot N, {i:ID} = item. Viram tags com ícone, no idioma da página.
let REF={items:{},abil:{}};
function tag(kind,name,img){
  const t=el('span','hg-ref hg-ref-'+kind);
  if(img){const im=new Image();im.src=img;im.alt='';im.loading='lazy';im.decoding='async';t.append(im)}
  t.append(el('span',null,name));return t;
}
function rich(cls,text,tagName){
  const e=el(tagName||'p',cls);
  String(text||'').split(/(\{[ai]:\d+\})/).forEach(part=>{
    const m=/^\{([ai]):(\d+)\}$/.exec(part);
    if(!m){if(part)e.append(document.createTextNode(part));return}
    if(m[1]==='a'){const a=REF.abil[m[2]];e.append(a?tag('abil',a.name,a.img):document.createTextNode('?'))}
    else{const it=REF.items[m[2]];e.append(it?tag('item '+(it.slot||''),EN?it.en:it.pt,it.img):document.createTextNode('?'))}
  });
  return e;
}

function bullets(items,cls){const ul=el('ul',cls||'hg-bul');items.forEach(t=>ul.append(rich(null,t,'li')));return ul}

function list(cls,title,items,icon){
  const box=card(cls,title);
  const ul=el('ul','hg-list');
  items.forEach(t=>{const li=el('li');li.append(el('span','hg-ico',icon),rich(null,t,'span'));ul.append(li)});
  box.append(ul);return box;
}

function top(d){
  const c=card('hg-vibe');
  c.append(rich('hg-tagline',d.tagline));
  const tags=el('div','hg-tags');(d.tags||[]).forEach(t=>tags.append(el('span','hg-tag',t)));
  c.append(tags);return c;
}

function flags(d){
  const f=el('div','hg-grid2');
  f.append(list('hg-green',T('Faça','Do'),d.do||[],'✓'),list('hg-red',T('Evite','Avoid'),d.avoid||[],'✕'));
  return f;
}

// ---------- schema 3 ----------
// Força por fase e confrontos vêm de data/hero-matchups.json (atualizado toda semana).
// O texto do guia não traz porcentagens, pra não ficar desatualizado.
let LIVE=null;
const lvlOf=wr=>wr>=51?3:wr>=49?2:1;
function livePower(){
  const ph=LIVE&&LIVE.phases;if(!ph||!ph.early||!ph.mid||!ph.late)return null;
  const o={};['early','mid','late'].forEach(k=>o[k]={lvl:lvlOf(ph[k].wr),wr:ph[k].wr});return o;
}
function verdictOf(p){
  const v=['early','mid','late'].map(k=>p[k].lvl);
  const name={early:'early',mid:'mid',late:'late'};
  if(v.every(x=>x===3))return T('Forte o jogo todo.','Strong all game.');
  if(v.every(x=>x===1))return T('Abaixo da média nas três fases.','Below average in all three phases.');
  if(v.every(x=>x===2))return T('Na média o jogo todo.','Average all game.');
  const best=['early','mid','late'].reduce((a,k)=>p[k].wr>p[a].wr?k:a,'early');
  return T('Melhor fase: ','Best phase: ')+name[best]+'.';
}
function powerCard(g,d){
  const c=card('hg-power',T('Quando é forte','When it’s strong'));
  const live=livePower();
  const row=el('div','hg-phases3');
  [['early','Early'],['mid','Mid'],['late','Late']].forEach(([k,lab])=>{
    const v=live?live[k].lvl:((g.power||{})[k]||0);
    const box=el('div','hg-ph lvl-'+v);
    box.append(el('b',null,lab));
    const dots=el('span','hg-dots');for(let i=1;i<=3;i++)dots.append(el('i',i<=v?'on':null));
    box.append(dots,el('span','hg-ph-word',[T('Fraca','Weak'),T('Boa','Good'),T('Forte','Strong')][Math.max(0,v-1)]||''));
    if(live)box.append(el('span','hg-ph-wr',live[k].wr.toFixed(1).replace('.',EN?'.':',')+'%'));
    row.append(box);
  });
  c.append(row);
  if(live)c.append(el('p','hg-text hg-peakline',verdictOf(live)));
  else if(d.verdict)c.append(rich('hg-text hg-peakline',d.verdict));
  if(d.spike)c.append(rich('hg-text',d.spike));
  if(live)c.append(el('p','hg-live',T('Taxa de vitória por duração da partida, de todos os ranks. Atualiza toda semana.','Win rate by match length, all ranks. Updated weekly.')));
  return c;
}

// tipos de detalhe: combo/tech, como jogar contra, interação com item
const KIND={combo:T('Combo','Combo'),vs:T('Como enfrentar','Counter'),item:T('Item','Item')};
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
      b.append(el('b',null,e.name),rich('hg-eff-fact',e.fact,'span'),rich(null,e.when));
      fx.append(b);
    });
    c.append(fx);
  }
  if(a.when&&a.when.length){c.append(el('span','hg-sub',T('Quando usar','When to use')));c.append(bullets(a.when))}
  if(a.pro&&a.pro.length){
    // detalhes de main: interações e o nível da habilidade que muda o combo
    const box=el('div','hg-pro');
    const h=el('span','hg-pro-h');h.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.4 5.6 6 .5-4.6 3.9 1.4 5.9L12 14.8 6.8 17.9l1.4-5.9L3.6 8.1l6-.5z"/></svg>';h.append(document.createTextNode(T('Detalhe de main','Main tip')));
    box.append(h);
    a.pro.forEach(p=>{const r=el('div','hg-pro-row'+(p.k?' k-'+p.k:''));if(p.lvl){const lv=el('span','hg-lvl');lv.append(el('i',null,String(p.lvl)));lv.title=T('A partir do nível ','From level ')+p.lvl+T(' da habilidade',' of the ability');r.append(lv)}else r.append(el('span','hg-lvl is-any'));const tx=rich('hg-pro-t',p.t,'p');if(KIND[p.k]){const b=el('span','hg-kind',KIND[p.k]);tx.prepend(b)}r.append(tx);box.append(r)});
    c.append(box);
  }
  return c;
}

function matchCard(d){
  const m=d.matchups||{};
  const lh=LIVE&&LIVE.hard&&LIVE.hard.length?LIVE.hard.slice(0,3):null;
  const le=LIVE&&LIVE.easy&&LIVE.easy.length?LIVE.easy.slice(0,3):null;
  if(!lh&&!m.hard&&!m.note)return null;
  const c=card('hg-match',T('Confrontos','Matchups'));
  const row=(lab,list,cls)=>{const r=el('div','hg-mrow '+cls);r.append(el('span','hg-mlab',lab));const w=el('div','hg-tags');list.forEach(n=>{const t=el('span','hg-tag',typeof n==='string'?n:n.name);if(typeof n!=='string'){t.append(el('small','hg-mwr',' '+n.wr.toFixed(0)+'%'));t.title=T('Sua taxa de vitória contra ele','Your win rate against them')}w.append(t)});r.append(w);return r};
  const hard=lh||m.hard, easy=le||m.good;
  if(hard)c.append(row(T('Mais difíceis','Hardest'),hard,'is-hard'));
  if(easy)c.append(row(T('Mais fáceis','Easiest'),easy,'is-good'));
  if(m.note)c.append(rich('hg-note',m.note));
  return c;
}

function build3(g,d){
  const root=el('section','hg-root');root.setAttribute('aria-label',T('Guia do herói','Hero guide'));
  root.append(top(d),powerCard(g,d));
  if(d.opener){const o=card('hg-opener');o.append(el('span','hg-sub',T('Combo','Combo')),rich('hg-text',d.opener));root.append(o)}
  const ab=el('div','hg-abils');
  (d.abilities||[]).forEach((a,i)=>ab.append(abilityCard(a,(REF.abil[i+1]||{}).img)));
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
    const [names,sk,mu]=await Promise.all([getJson('data/item-names.json'),getJson('data/skills/'+id+'.json'),getJson('data/hero-matchups.json')]);
    LIVE=mu&&mu.heroes&&mu.heroes[String(id)]||null;
    REF.items=(names&&names.items)||{};
    (sk&&sk.abilities||[]).forEach(a=>{REF.abil[a.slot]={name:(a.name&&a.name[L])||(a.name&&a.name.en)||'',img:a.image}});
    root=build3(g,d);
  }else root=build2(g,d);
  const bar=main.querySelector('.hh-tabs');
  (bar||main.querySelector('.portal-intro')||main.firstChild).after(root);
})();
})();
