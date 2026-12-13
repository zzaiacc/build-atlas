// Página do herói: aba "Guia" com vibe, como jogar, fases do jogo e pico de poder.
// Conteúdo em data/guides/<id>.json (pt e en). Se o herói não tem guia, a aba não aparece.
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
const pct=v=>(EN?v.toFixed(1):v.toFixed(1).replace('.',','))+'%';

function curveCard(c){
  const box=el('div','hg-card hg-curve');
  box.append(el('h3','hg-h',T('Quando bate mais forte','When they hit hardest')));
  const rows=[['short',T('Partida curta','Short game'),T('menos de 25 min','under 25 min')],['mid',T('Partida média','Mid-length'),'25–35 min'],['long',T('Partida longa','Long game'),T('mais de 35 min','35+ min')]];
  const vals=rows.map(r=>c[r[0]]);
  const best=Math.max(...vals);
  const lo=44,hi=58; // escala do gráfico
  const bars=el('div','hg-bars');
  rows.forEach(([k,lab,sub])=>{
    const v=c[k];
    const r=el('div','hg-bar'+(v===best?' is-best':''));
    const name=el('div','hg-bar-lab');name.append(el('b',null,lab),el('span',null,sub));
    const track=el('div','hg-track');const fill=el('div','hg-fill');
    fill.style.setProperty('--w',Math.max(4,Math.min(100,(v-lo)/(hi-lo)*100))+'%');
    track.append(fill);
    const num=el('div','hg-num',pct(v));
    r.append(name,track,num);bars.append(r);
  });
  box.append(bars);
  const s=c.source&&c.source[L];
  if(s)box.append(el('p','hg-src',s));
  return box;
}

function list(cls,title,items,icon){
  const box=el('div','hg-card '+cls);
  box.append(el('h3','hg-h',title));
  const ul=el('ul','hg-list');
  items.forEach(t=>{const li=el('li');li.append(el('span','hg-ico',icon),el('span',null,t));ul.append(li)});
  box.append(ul);return box;
}

function build(g){
  const d=g[L]||g.pt;if(!d)return null;
  const root=el('section','hg-root');root.setAttribute('aria-label',T('Guia do herói','Hero guide'));

  // vibe
  const vibe=el('div','hg-card hg-vibe');
  vibe.append(el('span','hg-eyebrow',T('A vibe','The vibe')));
  vibe.append(el('h2','hg-tagline',d.tagline));
  vibe.append(el('p','hg-text',d.vibe));
  const tags=el('div','hg-tags');(d.tags||[]).forEach(t=>tags.append(el('span','hg-tag',t)));
  vibe.append(tags);
  if(d.tldr){const tl=el('p','hg-tldr');tl.append(el('b',null,'TL;DR '),document.createTextNode(d.tldr));vibe.append(tl)}

  // pico + curva
  const peak=el('div','hg-card hg-peak');
  peak.append(el('span','hg-eyebrow',T('Pico de poder','Power spike')));
  peak.append(el('h3','hg-peak-lab',d.peak.label));
  peak.append(el('p','hg-text',d.peak.text));
  const grid=el('div','hg-grid2');grid.append(peak);
  if(g.curve)grid.append(curveCard(g.curve));

  // como jogar
  const how=el('div','hg-card hg-how');
  how.append(el('h3','hg-h',T('Como jogar','How to play')));
  const ol=el('ol','hg-steps');(d.howto||[]).forEach(t=>ol.append(el('li',null,t)));
  how.append(ol);

  // fases
  const ph=el('div','hg-card hg-phases');
  ph.append(el('h3','hg-h',T('Fase por fase','Phase by phase')));
  const tl=el('div','hg-timeline');
  (d.phases||[]).forEach((p,i)=>{
    const step=el('div','hg-phase');
    step.append(el('span','hg-dot',String(i+1)));
    const body=el('div','hg-phase-body');body.append(el('b',null,p.t),el('p',null,p.d));
    step.append(body);tl.append(step);
  });
  ph.append(tl);

  const flags=el('div','hg-grid2');
  flags.append(list('hg-green',T('Green flags','Green flags'),d.green||[],'✓'),list('hg-red',T('Red flags','Red flags'),d.red||[],'✕'));

  root.append(vibe,grid,how,ph,flags);
  const up=g.updated?new Date(g.updated+'T12:00:00Z'):null;
  if(up)root.append(el('p','hg-src hg-foot',T('Guia atualizado em ','Guide updated ')+up.toLocaleDateString(EN?'en-US':'pt-BR',{day:'2-digit',month:'short',year:'numeric'})));
  return root;
}

fetch('data/guides/'+id+'.json',{cache:'no-cache'})
  .then(r=>r.ok?r.json():null)
  .then(g=>{
    if(!g||g.heroId!==id)return;
    const root=build(g);if(!root)return;
    const bar=main.querySelector('.hh-tabs');
    (bar||main.querySelector('.portal-intro')||main.firstChild).after(root);
  })
  .catch(()=>{});
})();
