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

function curveCard(c,peak){
  const box=el('div','hg-card hg-curve');
  box.append(el('h3','hg-h',T('Quando é forte','When it’s strong')));
  if(peak)box.append(el('p','hg-text hg-peakline',peak));
  if(c){
    const rows=[['short',T('Até 25 min','Under 25 min')],['mid','25–35 min'],['long',T('Mais de 35 min','35+ min')]];
    const best=Math.max(...rows.map(r=>c[r[0]]));
    const lo=44,hi=58;
    const bars=el('div','hg-bars');
    rows.forEach(([k,lab])=>{
      const v=c[k];
      const r=el('div','hg-bar'+(v===best?' is-best':''));
      const track=el('div','hg-track');const fill=el('div','hg-fill');
      fill.style.setProperty('--w',Math.max(4,Math.min(100,(v-lo)/(hi-lo)*100))+'%');
      track.append(fill);
      r.append(el('div','hg-bar-lab',lab),track,el('div','hg-num',pct(v)));bars.append(r);
    });
    box.append(bars);
    box.append(el('p','hg-src',T('Taxa de vitória por duração da partida, últimos 7 dias.','Win rate by match length, last 7 days.')));
  }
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

  const top=el('div','hg-card hg-vibe');
  top.append(el('p','hg-tagline',d.tagline));
  const tags=el('div','hg-tags');(d.tags||[]).forEach(t=>tags.append(el('span','hg-tag',t)));
  top.append(tags);

  const how=el('div','hg-card hg-how');
  how.append(el('h3','hg-h',T('Habilidades','Abilities')));
  const ol=el('ol','hg-steps');(d.howto||[]).forEach(t=>ol.append(el('li',null,t)));
  how.append(ol);

  const ph=el('div','hg-card hg-phases');
  ph.append(el('h3','hg-h',T('Durante a partida','During the match')));
  const tl=el('div','hg-timeline');
  (d.phases||[]).forEach((p,i)=>{
    const step=el('div','hg-phase');
    step.append(el('span','hg-dot',String(i+1)));
    const body=el('div','hg-phase-body');body.append(el('b',null,p.t),el('p',null,p.d));
    step.append(body);tl.append(step);
  });
  ph.append(tl);

  const flags=el('div','hg-grid2');
  flags.append(list('hg-green',T('Faça','Do'),d.do||[],'✓'),list('hg-red',T('Evite','Avoid'),d.avoid||[],'✕'));

  root.append(top,curveCard(g.curve,d.peak),how,ph,flags);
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
