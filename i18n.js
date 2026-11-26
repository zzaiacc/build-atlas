(()=>{'use strict';
const KEY='deadlove-lang',DEFAULT='pt-BR';
const root=document.documentElement;
let manifest={'pt-BR':{name:'Português (Brasil)',locale:'pt-BR',source:true},'en':{name:'English',locale:'en-US',file:'i18n/en.json'}};
function stored(){try{return localStorage.getItem(KEY)}catch{return null}}
const asked=new URLSearchParams(location.search).get('lang');
function chosen(){return [asked,stored()].find(v=>v&&manifest[v])||DEFAULT}
let lang=chosen();
if(asked&&manifest[asked]){try{localStorage.setItem(KEY,asked)}catch{}}
const I18N=window.I18N={lang,locale:manifest[lang].locale,languages:()=>manifest,
  set(next){if(!manifest[next])return;try{localStorage.setItem(KEY,next)}catch{}const u=new URL(location.href);u.searchParams.delete('lang');location.href=u.href}};
root.lang=I18N.locale;
let ex={},pats=[],active=false;
const SKIP=/^(SCRIPT|STYLE|NOSCRIPT|CODE|TEXTAREA)$/;
const ATTRS=['placeholder','title','aria-label','alt'];
const norm=s=>s.replace(/\s+/g,' ');
function tr(s){const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s);const core=norm(m[2]);if(!core)return s;let out=ex[core];if(out===undefined){for(const [re,rep] of pats){if(re.test(core)){out=core.replace(re,rep);break}}}return out===undefined?s:m[1]+out+m[3]}
I18N.translate=tr;
const seen=new WeakMap();
function text(n){if(n.parentElement&&SKIP.test(n.parentElement.tagName))return;if(seen.get(n)===n.data)return;const v=tr(n.data);if(v!==n.data)n.data=v;seen.set(n,n.data)}
function attrs(el){for(const a of ATTRS){const v=el.getAttribute&&el.getAttribute(a);if(v){const t=tr(v);if(t!==v)el.setAttribute(a,t)}}}
function walk(node){if(node.nodeType===3){text(node);return}if(node.nodeType!==1||SKIP.test(node.tagName))return;attrs(node);for(const c of node.childNodes)walk(c)}
function apply(){if(!active)return;walk(root);const d=tr(document.title);if(d!==document.title)document.title=d;const meta=document.querySelector('meta[name="description"]');if(meta){const t=tr(meta.content);if(t!==meta.content)meta.content=t}}
function observe(){new MutationObserver(list=>{if(!active)return;for(const m of list){if(m.type==='characterData')text(m.target);else if(m.type==='attributes')attrs(m.target);else for(const n of m.addedNodes)walk(n)}const d=tr(document.title);if(d!==document.title)document.title=d}).observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS})}
function selector(){if(document.getElementById('lang-switch'))return;const pt=lang==='pt-BR';const st=document.createElement('style');st.textContent='.lang-bar{display:flex;justify-content:flex-end;max-width:1240px;margin:0 auto;padding:12px 24px 0}.lang-switch{display:flex;align-items:center;gap:10px;min-height:48px;padding:0 12px;border:1px solid var(--hl2,rgba(255,255,255,.28));border-radius:8px;background:linear-gradient(145deg,var(--hs2,#1b2926),var(--hs1,#16221f));color:#f0eee6}.lang-switch small{margin:0;color:var(--ha,var(--gold,#d6bf81));font-size:11px;letter-spacing:1px}.lang-switch select{background:transparent;color:inherit;border:0;padding:6px 2px;font:inherit;font-weight:650;cursor:pointer}.lang-switch select option{background:#16221f;color:#f0eee6}.hero-switcher{display:flex;align-items:flex-start;gap:12px}.hero-switcher .multi-picker{flex:1 1 280px;min-width:0}.hero-switcher .lang-switch{margin-left:auto;flex:none}@media(max-width:600px){.lang-bar{padding:12px 14px 0}.lang-switch small{display:none}.lang-switch{padding:0 8px}.hero-switcher .multi-picker{flex-basis:150px}}';document.head.append(st);const bar=document.createElement('div');bar.className='lang-bar';const l=document.createElement('label');l.id='lang-switch';l.className='lang-switch';const tag=document.createElement('small');tag.textContent=pt?'IDIOMA':'LANGUAGE';const sel=document.createElement('select');sel.setAttribute('aria-label',pt?'Idioma':'Language');for(const [code,info] of Object.entries(manifest)){const o=document.createElement('option');o.value=code;o.textContent=info.name;o.selected=code===lang;sel.append(o)}sel.onchange=()=>I18N.set(sel.value);l.append(tag,sel);bar.append(l);const host=document.querySelector('header');if(host)host.after(bar);else document.body.prepend(bar);const dock=()=>{const sw=document.querySelector('.hero-switcher');if(!sw)return false;if(!sw.contains(l)){sw.append(l);bar.hidden=true}return true};if(!dock()){const mo=new MutationObserver(()=>{if(dock())mo.disconnect()});mo.observe(document.body,{childList:true});setTimeout(()=>mo.disconnect(),10000)}}
async function load(){try{const r=await fetch('i18n/languages.json',{cache:'no-cache'});if(r.ok){const m=await r.json();if(m&&typeof m==='object'){manifest=m;lang=chosen();I18N.lang=lang;I18N.locale=(manifest[lang]||{}).locale||'pt-BR';root.lang=I18N.locale}}}catch{}
  const info=manifest[lang]||{};if(info.file){try{const r=await fetch(info.file,{cache:'no-cache'});if(r.ok){const d=await r.json();ex=Object.fromEntries(Object.entries(d.exact||{}).map(([k,v])=>[norm(k),v]));pats=(d.patterns||[]).map(([a,b])=>[new RegExp(a),b]);active=true}}catch(e){console.warn('Tradução indisponível',e)}}}
const hide=document.createElement('style');hide.textContent='html.i18n-wait body{visibility:hidden}';
if(lang!==DEFAULT){root.classList.add('i18n-wait');document.head.append(hide)}
const reveal=()=>{root.classList.remove('i18n-wait')};setTimeout(reveal,1500);
const ready=load().then(()=>{const go=()=>{apply();observe();selector();reveal()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go,{once:true});else go()});
})();
