(()=>{
'use strict';
const page=document.body.dataset.portal;
if(page!=='hero'&&page!=='pocket')return;
const READY=new Set(window.__readyHeroes||[50,81]);
const route=id=>'hero.html?hero='+encodeURIComponent(id);
const raw=new URLSearchParams(location.search).get('hero');
const current=page==='pocket'?50:(raw&&/^[0-9]+$/.test(raw)?Number(raw):null);
const key=x=>String(x).normalize('NFD').toLowerCase().replace(/[^a-z0-9 ]/g,'');
const style=document.createElement('style');
style.textContent='.hero-navigation{display:none!important}.hero-switcher{max-width:1240px;margin:0 auto;padding:18px 24px 0}.hero-switcher .multi-picker{max-width:340px}.hero-search{position:sticky;top:0;width:100%;margin:0 0 6px;padding:10px 12px;color:#eee9cf;background:#16251a;border:1px solid #5a6b45;border-radius:8px}.hero-option{display:flex!important;justify-content:space-between;align-items:center;gap:10px}.hero-option small{color:#d6bf81;font-size:10px;letter-spacing:1px}.hero-empty-list{padding:12px;color:#a8b7b7}@media(max-width:600px){.hero-switcher{padding:14px 14px 0}.hero-switcher .multi-picker{max-width:none}}.multi-picker summary{display:flex;align-items:center;gap:10px;min-height:44px;list-style:none}.multi-picker summary::-webkit-details-marker{display:none}.multi-picker summary small{display:block;flex:none;padding-right:10px;border-right:1px solid #ffffff2b;line-height:1.2}.multi-picker summary span{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:700}.multi-picker summary:after{content:"";flex:none;width:8px;height:8px;margin:-3px 2px 0 0;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .2s}.multi-picker[open]>summary:after{transform:rotate(-135deg);margin-top:3px}.multi-menu button{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px}.multi-menu button>*{margin:0}.multi-menu button>:first-child{flex:1 1 auto;min-width:0}@media(prefers-reduced-motion:reduce){.multi-picker summary:after{transition:none}}';
document.head.append(style);
document.querySelector('.hero-navigation')?.remove();
fetch('heroes.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('catalogo');return r.json()}).then(data=>{
if(data.schema!==1||!Array.isArray(data.heroes))return;
const heroes=data.heroes.filter(h=>Number.isInteger(h.id)&&typeof h.name==='string'&&h.name.trim()).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
if(!heroes.length)return;
const nav=document.createElement('nav');nav.className='hero-switcher';nav.setAttribute('aria-label','Selecionar herói');
const d=document.createElement('details');d.className='multi-picker';
const cur=heroes.find(h=>h.id===current);
const s=document.createElement('summary');const label=document.createElement('small');label.textContent='HERÓI';const value=document.createElement('span');value.textContent=cur?cur.name:'Escolha um herói';s.append(label,value);
const menu=document.createElement('div');menu.className='multi-menu';
const search=document.createElement('input');search.type='search';search.className='hero-search';search.placeholder='Buscar herói';search.setAttribute('aria-label','Buscar herói');
const list=document.createElement('div');
function draw(){list.replaceChildren();const q=key(search.value.trim());let n=0;for(const h of heroes){if(!key(h.name).includes(q))continue;n++;const b=document.createElement('button');b.type='button';b.className='hero-option';b.setAttribute('aria-pressed',String(h.id===current));const t=document.createElement('span');t.textContent=h.name;b.append(t);if(READY.has(h.id)){const m=document.createElement('small');m.textContent='BUILDS';b.append(m)}b.onclick=()=>{if(h.id!==current)location.href=route(h.id);else d.open=false};list.append(b)}if(!n){const p=document.createElement('p');p.className='hero-empty-list';p.textContent='Nenhum herói encontrado.';list.append(p)}}
search.oninput=draw;menu.append(search,list);d.append(s,menu);
d.addEventListener('toggle',()=>{if(d.open){search.value='';draw();if(window.matchMedia('(pointer:fine)').matches)setTimeout(()=>search.focus(),0)}});
d.addEventListener('keydown',e=>{if(e.key==='Escape'){d.open=false;s.focus()}});
document.addEventListener('pointerdown',e=>{if(d.open&&!d.contains(e.target))d.open=false});
nav.append(d);document.querySelector('header')?.after(nav);draw();
}).catch(error=>console.warn('Seletor de heróis indisponível.',error));
})();
