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
  set(next){if(!manifest[next])return;try{localStorage.setItem(KEY,next)}catch{}const u=new URL(location.href);u.searchParams.delete('lang');if(u.href===location.href)location.reload();else location.replace(u.href)}};
addEventListener('pageshow',e=>{const s=stored();if(e.persisted&&s&&manifest[s]&&s!==lang)location.reload()});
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
function selector(){/*hdr*/
if(document.getElementById('lang-switch'))return;
const pt=lang==='pt-BR';
const st=document.createElement('style');
st.textContent=`.lang-switch{position:relative;display:flex;align-items:center;gap:10px;align-self:center;margin-left:auto;min-height:44px;color:#f0eee6}
.lang-switch small{margin:0;color:var(--ha,var(--gold,#d6bf81));font-size:11px;font-weight:700;letter-spacing:1.5px}
.lang-btn{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 12px 0 10px;border:1px solid var(--hl2,rgba(255,255,255,.28));border-radius:10px;background:linear-gradient(145deg,var(--hs2,#1b2926),var(--hs1,#16221f));color:inherit;font:inherit;font-weight:650;cursor:pointer;transition:border-color .15s,box-shadow .15s}
.lang-btn:hover{border-color:var(--ha,var(--gold,#d6bf81))}
.lang-btn:focus-visible{outline:2px solid var(--ha,var(--gold,#d6bf81));outline-offset:2px}
.lang-btn svg{width:18px;height:18px;flex:none}
.lang-btn .chev{width:14px;height:14px;opacity:.75;transition:transform .2s}
.lang-switch.open .chev{transform:rotate(180deg)}
.lang-switch.open .lang-btn{border-color:var(--ha,var(--gold,#d6bf81));box-shadow:0 0 0 3px rgba(214,191,129,.16)}
.lang-menu{position:absolute;top:calc(100% + 6px);right:0;z-index:60;min-width:210px;margin:0;padding:6px;list-style:none;border:1px solid var(--hl2,rgba(255,255,255,.28));border-radius:12px;background:var(--hs1,#16221f);box-shadow:0 18px 40px rgba(0,0,0,.45);opacity:0;visibility:hidden;transform:translateY(-6px);transition:opacity .15s,transform .15s,visibility .15s}
.lang-switch.open .lang-menu{opacity:1;visibility:visible;transform:none}
.lang-opt{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:10px 12px;border:0;border-radius:8px;background:transparent;color:#f0eee6;font:inherit;text-align:left;cursor:pointer}
.lang-opt:hover,.lang-opt:focus-visible{background:rgba(255,255,255,.08);outline:0}
.lang-opt[aria-selected=true]{color:var(--ha,var(--gold,#d6bf81));font-weight:700}
.lang-opt .tick{width:16px;height:16px;opacity:0}
.lang-opt[aria-selected=true] .tick{opacity:1}
@media(max-width:600px){.lang-switch small{display:none}}
@media(prefers-reduced-motion:reduce){.lang-btn,.lang-menu,.lang-btn .chev{transition:none}}`;
document.head.append(st);
const GLOBE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z"/></svg>';
const CHEV='<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const TICK='<svg class="tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const box=document.createElement('div');box.id='lang-switch';box.className='lang-switch';
const tag=document.createElement('small');tag.textContent=pt?'IDIOMA':'LANGUAGE';
const nameOf=code=>((manifest[code]||{}).name)||code;
const btn=document.createElement('button');btn.type='button';btn.className='lang-btn';btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label',(pt?'Idioma: ':'Language: ')+nameOf(lang));
btn.innerHTML=GLOBE+'<span class="lang-cur"></span>'+CHEV;btn.querySelector('.lang-cur').textContent=nameOf(lang);
const menu=document.createElement('ul');menu.className='lang-menu';menu.setAttribute('role','listbox');menu.setAttribute('aria-label',pt?'Idioma':'Language');
const opts=[];
for(const code of Object.keys(manifest)){const li=document.createElement('li');li.setAttribute('role','presentation');const b=document.createElement('button');b.type='button';b.className='lang-opt';b.setAttribute('role','option');b.setAttribute('aria-selected',String(code===lang));b.dataset.code=code;b.innerHTML='<span></span>'+TICK;b.firstChild.textContent=nameOf(code);b.onclick=()=>{close();if(code!==lang)I18N.set(code)};li.append(b);menu.append(li);opts.push(b)}
function open(){box.classList.add('open');btn.setAttribute('aria-expanded','true');setTimeout(()=>(opts.find(o=>o.dataset.code===lang)||opts[0]).focus(),30)}
function close(focus){box.classList.remove('open');btn.setAttribute('aria-expanded','false');if(focus)btn.focus()}
btn.onclick=()=>box.classList.contains('open')?close():open();
btn.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open()}});
menu.addEventListener('keydown',e=>{const i=opts.indexOf(document.activeElement);if(e.key==='Escape'){e.preventDefault();close(true)}else if(e.key==='ArrowDown'){e.preventDefault();opts[(i+1)%opts.length].focus()}else if(e.key==='ArrowUp'){e.preventDefault();opts[(i-1+opts.length)%opts.length].focus()}else if(e.key==='Home'){e.preventDefault();opts[0].focus()}else if(e.key==='End'){e.preventDefault();opts[opts.length-1].focus()}else if(e.key==='Tab')close()});
document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))close()});
box.append(tag,btn,menu);
const host=document.querySelector('header');if(host)host.append(box);else{const bar=document.createElement('div');bar.style.cssText='display:flex;padding:12px 24px 0';bar.append(box);document.body.prepend(bar)}}
async function load(){try{const r=await fetch('i18n/languages.json',{cache:'no-cache'});if(r.ok){const m=await r.json();if(m&&typeof m==='object'){manifest=m;lang=chosen();I18N.lang=lang;I18N.locale=(manifest[lang]||{}).locale||'pt-BR';root.lang=I18N.locale}}}catch{}
  const info=manifest[lang]||{};if(info.file){try{const r=await fetch(info.file,{cache:'no-cache'});if(r.ok){const d=await r.json();ex=Object.fromEntries(Object.entries(d.exact||{}).map(([k,v])=>[norm(k),v]));pats=(d.patterns||[]).map(([a,b])=>[new RegExp(a),b]);active=true}}catch(e){console.warn('Tradução indisponível',e)}}}
const hide=document.createElement('style');hide.textContent='html.i18n-wait body{visibility:hidden}';
if(lang!==DEFAULT){root.classList.add('i18n-wait');document.head.append(hide)}
const reveal=()=>{root.classList.remove('i18n-wait')};setTimeout(reveal,1500);
const ready=load().then(()=>{const go=()=>{apply();observe();selector();reveal()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go,{once:true});else go()});
})();
