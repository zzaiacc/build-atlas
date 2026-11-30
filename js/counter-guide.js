(()=>{'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=new URLSearchParams(location.search).get('hero');
if(!raw||!/^[0-9]+$/.test(raw))return;
const heroId=Number(raw);
const API='https://api.deadlock-api.com/v1/assets/items?language=english';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const norm=s=>String(s||'').toLowerCase().replace(/^the\s+/,'').replace(/[^a-z0-9]+/g,'');
const nf=new Intl.NumberFormat('pt-BR');
async function getJson(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||8000);try{const r=await fetch(u,{signal:c.signal,cache:'no-cache'});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
function slot(x){const s=String(x.item_slot_type||'').toLowerCase();return s==='armor'?'vitality':(s==='weapon'||s==='vitality'||s==='spirit'?s:'')}
function pic(x){const u=x&&(x.image_webp||x.image);return typeof u==='string'&&u.startsWith('https://')?u:''}
function tile(name,cost,x){
  const li=el('li','bt-item'+(x&&slot(x)?' '+slot(x):''));
  li.setAttribute('aria-label',name);
  if(x){li.tabIndex=0;li.dataset.iid=String(x.id);li.dataset.cost=String(cost)}
  const art=el('span','bt-art'),u=pic(x);
  if(u){const i=document.createElement('img');i.src=u;i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';i.onerror=()=>{i.hidden=true};art.append(i)}
  const c=el('span','bt-cost'),s=document.createElement('img');s.src='assets/soul.svg';s.alt='';s.onerror=()=>{s.hidden=true};
  c.append(s,document.createTextNode(nf.format(cost)));
  li.append(art,el('span','bt-nm',name),c);
  return li;
}
async function run(){
  const list=document.getElementById('pr-list');
  if(!list)return;
  const [g,hs,items]=await Promise.all([getJson('data/counter-guide.json'),getJson('heroes.json'),getJson(API,10000).catch(()=>null)]);
  const hero=(hs.heroes||[]).find(h=>h&&h.id===heroId);
  if(!hero||!g||!g.heroes)return;
  const key=Object.keys(g.heroes).find(k=>norm(k)===norm(hero.name));
  if(!key)return;
  const e=g.heroes[key];
  const byName=new Map();
  if(Array.isArray(items))for(const x of items){
    if(!x||typeof x.id!=='number'||!x.name||x.disabled)continue;
    const k=norm(x.name),old=byName.get(k);
    if(!old||(!old.cost&&x.cost))byName.set(k,x);
  }
  const sec=el('section','cg-root');
  sec.setAttribute('aria-labelledby','cg-title');
  const h2=el('h2','cg-title','How to counter');h2.id='cg-title';
  sec.append(h2,el('p','cg-sub','Itens que respondem ao que '+hero.name+' faz de melhor.'));
  const threat=el('div','cg-threat');
  threat.append(el('b','','Cuidado com'),el('p','',e.m));
  sec.append(threat);
  const rows=el('div','cg-rows');
  (e.i||[]).forEach(r=>{
    const row=el('div','cg-row'),ul=el('ul','bt-items cg-one');
    ul.append(tile(r[1],r[0],byName.get(norm(r[1]))));
    row.append(ul,el('p','cg-why',r[2]));
    rows.append(row);
  });
  if(rows.childElementCount)sec.append(rows);
  else sec.append(el('p','cg-empty','Sem item específico validado para este herói.'));
  if(e.tip){const t=el('div','cg-tip');t.append(el('b','','Dica de jogo'),el('p','',e.tip));sec.append(t)}
  if(e.note)sec.append(el('p','cg-note',e.note));
  list.after(sec);
}
run().catch(()=>{});
})();
