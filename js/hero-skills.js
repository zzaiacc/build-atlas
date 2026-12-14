(()=>{
'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=(document.documentElement.getAttribute('data-hero-page')||new URLSearchParams(location.search).get('hero'));
if(!raw||!/^[0-9]+$/.test(raw))return;
const heroId=Number(raw),EN=!!(window.I18N&&window.I18N.lang==='en'),LK=EN?'en':'pt',LOC=(window.I18N&&window.I18N.locale)||'pt-BR';
const S=EN?{title:'Abilities and upgrade order',ult:'ULT',more:'Read more',less:'Show less',order:'UPGRADE ORDER',plan:'Default plan',points:'Point',time:'Avg. time',unlock:'Unlock',tier:'Upgrade',legend:'\u25c6 unlock \u00b7 I, II, III = upgrades T1 to T3',variant:'Order',matches:'matches',wins:'win rate',community:'community',spirit:'spirit',none:'No upgrade data for this hero yet.',video:'Watch video',lang:{cooldown:'Cooldown',range:'Range',duration:'Duration',channel:'Channel',charges:'Charges',damage:'Damage'}}:{title:'Habilidades e ordem de upgrade',ult:'ULT',more:'Ler mais',less:'Ver menos',order:'ORDEM DE UPGRADE',plan:'Plano padr\u00e3o',points:'Ponto',time:'Tempo m\u00e9dio',unlock:'Desbloqueio',tier:'Upgrade',legend:'\u25c6 desbloqueio \u00b7 I, II, III = upgrades T1 a T3',variant:'Ordem',matches:'partidas',wins:'de vit\u00f3rias',community:'comunidade',spirit:'esp\u00edrito',none:'Ainda n\u00e3o h\u00e1 dados de upgrade para este her\u00f3i.',video:'Ver v\u00eddeo',lang:{cooldown:'Recarga',range:'Alcance',duration:'Dura\u00e7\u00e3o',channel:'Canaliza\u00e7\u00e3o',charges:'Cargas',damage:'Dano'}};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=(v,d=0)=>Number(v).toLocaleString(LOC,{maximumFractionDigits:d});
const MARK=['\u25c6','I','II','III'];
const mmss=s=>Math.floor(s/60)+':'+String(Math.round(s)%60).padStart(2,'0');
let data,abil=[],sec,sel='default',variant=0;
const img=a=>a.image?'<img src="'+E(a.image)+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true">':'';
function statText(s){return s.k==='damage'?N(s.v,2)+(s.s?' <small>+'+N(s.s,2)+'\u00d7 '+E(S.spirit)+'</small>':''):N(s.v,2)+E(s.u||'')}
function formatDesc(t){
let s=E(t);
s=s.replace(/\b(Inate|Innate|Inata):?\s*/gi,'<span class="sk-mode sk-mode-pass">Inata</span>');
s=s.replace(/\b(Passive|Passiva):?\s*/gi,'<span class="sk-mode sk-mode-pass">Passiva</span>');
s=s.replace(/\b(Active|Ativa):?\s*/gi,'<span class="sk-mode sk-mode-act">Ativa</span>');
s=s.replace(/\b(spirit damage|dano espiritual)\b/gi,'<b class="sk-dmg-spirit">$1</b>');
s=s.replace(/\b(weapon damage|bullet damage|dano b\u00e9lico)\b/gi,'<b class="sk-dmg-bullet">$1</b>');
s=s.replace(/\b(melee damage|dano corpo a corpo)\b/gi,'<b class="sk-dmg-melee">$1</b>');
s=s.replace(/\b(slow|desacelera\u00e7\u00e3o)\b/gi,'<b class="sk-status-slow">$1</b>');
return s}
function card(a){
const tiers=(a.tiers[LK]&&a.tiers[LK].length?a.tiers[LK]:a.tiers.en)||[];
const rawDesc=a.desc[LK]||a.desc.en||'';
const desc=rawDesc?formatDesc(rawDesc):'';
return '<article class="sk-card'+(a.slot===4?' ult':'')+'"><header><span class="sk-art">'+img(a)+'</span><div><h3>'+E(a.name[LK]||a.name.en)+'</h3>'+(a.quip[LK]||a.quip.en?'<p class="sk-quip">'+E(a.quip[LK]||a.quip.en)+'</p>':'')+'</div><span class="sk-key" aria-label="'+(a.slot===4?'Ultimate':'Slot '+a.slot)+'">'+(a.slot===4?S.ult:a.slot)+'</span></header>'
+(desc?'<p class="sk-desc">'+desc+'</p>'+(rawDesc.length>170?'<button type="button" class="sk-more" aria-expanded="false">'+S.more+'</button>':''):'')
+(a.stats.length?'<ul class="sk-stats">'+a.stats.map(s=>'<li><span>'+E(S.lang[s.k]||s.k)+'</span><b>'+statText(s)+'</b></li>').join('')+'</ul>':'')
+(tiers.length?'<ol class="sk-tiers">'+tiers.map(t=>'<li><b>T'+t.t+'</b><span>'+E(t.text)+'</span></li>').join('')+'</ol>':'')+'</article>'}
function cur(){
const def={kind:'default',orders:(data.default&&data.default.orders)||[]};
if(sel==='default')return def;
const p=data.players.find(x=>String(x.id)===String(sel));
return p&&p.orders&&p.orders.length?{kind:'player',p,orders:p.orders}:Object.assign({},def,{kind:'fallback',p});
}
function grid(o){
const ids=abil.map(a=>a.id),seen={},cell={};
o.a.forEach((id,i)=>{if(!ids.includes(id))return;seen[id]=(seen[id]||0)+1;cell[id+':'+(i+1)]=seen[id]-1});
const cols=Math.max(16,o.a.length);
let h='<div class="sk-scroll"><div class="sk-grid" style="--cols:'+cols+'" role="group" aria-label="'+E(S.order)+'"><span class="sk-corner">'+S.points+'</span>';
for(let i=1;i<=cols;i++)h+='<span class="sk-h">'+i+'</span>';
for(const a of abil){
h+='<span class="sk-rowname"><span class="sk-mini">'+img(a)+'</span><b>'+E(a.name[LK]||a.name.en)+'</b></span>';
for(let i=1;i<=cols;i++){const t=cell[a.id+':'+i];h+=t===undefined?'<span class="sk-cell"></span>':'<span class="sk-cell on t'+t+'" title="'+E((a.name[LK]||a.name.en)+' \u00b7 '+(t===0?S.unlock:S.tier+' T'+t)+(o.t&&o.t[i-1]!=null?' \u00b7 '+mmss(o.t[i-1]):''))+'">'+MARK[t]+'</span>'}}
h+='<span class="sk-corner">'+S.time+'</span>';
for(let i=1;i<=cols;i++)h+='<span class="sk-time">'+(o.t&&o.t[i-1]!=null?mmss(o.t[i-1]):'')+'</span>';
return h+'</div></div><p class="sk-legend">'+S.legend+'</p>'}
function note(c,o){
const m=o.m||0,total=(o.w||0)+(o.l||0),wr=total?N(100*o.w/total,1)+'%':'',stat=N(m)+' '+S.matches+(wr?' \u00b7 '+wr+' '+S.wins:'');
if(c.kind==='default')return EN?'Default plan: the most played order with '+E(data.heroName)+' in the last '+data.default.days+' days. '+stat+'. Most played does not mean best.':'Plano padr\u00e3o: a ordem mais jogada com '+E(data.heroName)+' nos \u00faltimos '+data.default.days+' dias. '+stat+'. Mais jogada n\u00e3o significa melhor.';
if(c.kind==='fallback')return EN?'No upgrade data for '+E(c.p.name)+'. Showing the default plan (the most played order with '+E(data.heroName)+', '+stat+').':'Sem dados de upgrade para '+E(c.p.name)+'. Mostrando o plano padr\u00e3o (a ordem mais jogada com '+E(data.heroName)+', '+stat+').';
const few=m<15?(EN?' Few matches: use it as a reference, not a rule.':' Poucas partidas: use como refer\u00eancia, n\u00e3o como regra.'):'';
return (EN?'Most played order by '+E(c.p.name)+' in the last 12 months. ':'Ordem mais jogada por '+E(c.p.name)+' nos \u00faltimos 12 meses. ')+stat+'.'+few}
function tabs(){
const b=[['default',S.plan]].concat(data.players.map(p=>[String(p.id),(p.position?'#'+p.position+' ':'')+p.name+(p.lowConfidence?' \u00b7 '+S.community:'')]));
return '<div class="sk-tabs" role="group">'+b.map(([id,t])=>'<button type="button" data-p="'+E(id)+'" aria-pressed="'+(String(sel)===id)+'" title="'+E(t)+'">'+E(t)+'</button>').join('')+'</div>'}
function drawOrder(){
const c=cur(),orders=c.orders;
if(!orders.length){sec.querySelector('.sk-order').innerHTML='<span class="sk-eyebrow">'+S.order+'</span>'+tabs()+'<p class="sk-note">'+S.none+'</p>';bind();return}
if(variant>=orders.length)variant=0;
const o=orders[variant];
sec.querySelector('.sk-order').innerHTML='<span class="sk-eyebrow">'+S.order+'</span>'+tabs()
+(orders.length>1?'<div class="sk-variants">'+orders.map((x,i)=>'<button type="button" data-v="'+i+'" aria-pressed="'+(i===variant)+'">'+S.variant+' '+(i+1)+' <small>'+N(x.m)+'</small></button>').join('')+'</div>':'')
+grid(o)+'<p class="sk-note'+(c.kind==='fallback'?' warn':'')+'">'+note(c,o)+'</p>';bind()}
function bind(){
sec.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{sel=b.dataset.p;variant=0;drawOrder()});
sec.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{variant=Number(b.dataset.v);drawOrder()});
sec.querySelectorAll('.sk-more').forEach(b=>b.onclick=()=>{const d=b.previousElementSibling,open=d.classList.toggle('open');b.textContent=open?S.less:S.more;b.setAttribute('aria-expanded',String(open))})}
function pickInitial(){
const want=window.__deadlovePlayer,ok=p=>p&&p.orders&&p.orders.length;
const a=data.players.find(p=>p.id===want&&ok(p))||data.players.find(ok);
sel=a?String(a.id):'default'}
async function palette(){
const cs=getComputedStyle(document.documentElement);if(cs.getPropertyValue('--hp').trim())return;
try{const r=await fetch('hero-palettes.json',{cache:'no-cache'});if(!r.ok)return;const p=((await r.json()).heroes||{})[String(heroId)];if(!p)return;
for(const [k,v] of [['hp',p.hp],['ha',p.ha],['hbg',p.bg],['hs1',p.s1],['hs2',p.s2]])if(v)sec.style.setProperty('--sk-'+k,v)}catch{}}
let pv=null,pvFor=null;
function ensurePv(){
if(pv)return pv;
pv=document.createElement('div');pv.className='sk-pv';pv.hidden=true;
pv.innerHTML='<div class="sk-pv-in"><video muted loop playsinline preload="auto"></video><div class="sk-pv-cap"><b></b><span></span></div></div>';
document.body.append(pv);return pv}
function pvPlace(c){
if(!pv)return;
const r=c.getBoundingClientRect(),cs=getComputedStyle(c),w=Math.min(560,innerWidth-16),h=w*9/16+46;
['--p','--a','--bg','--s2'].forEach(k=>{const v=cs.getPropertyValue(k).trim();if(v)pv.style.setProperty(k,v)});
pv.style.width=w+'px';
pv.style.left=Math.max(8,Math.min(r.left+r.width/2-w/2,innerWidth-w-8))+'px';
let top;
if(r.top-h-12>=8)top=r.top-h-12;else if(r.bottom+12+h<=innerHeight-8)top=r.bottom+12;else top=Math.max(8,innerHeight-h-8);
pv.style.top=top+'px'}
function showPv(c,a){
pvFor=c;
const localUrl='assets/ability-videos/'+heroId+'_'+a.slot+'.mp4';
const p=ensurePv(),vid=p.querySelector('video');
p.classList.remove('on');
p.querySelector('.sk-pv-cap b').textContent=a.name[LK]||a.name.en||'';
p.querySelector('.sk-pv-cap span').textContent=a.slot===4?S.ult:String(a.slot);
vid.onerror=()=>{if(pvFor===c)hidePv()};
vid.onplaying=()=>{if(pvFor!==c)return;pvPlace(c);requestAnimationFrame(()=>{if(pvFor===c)p.classList.add('on')})};
p.hidden=false;pvPlace(c);
vid.src=localUrl;vid.load();
const pr=vid.play();if(pr&&pr.catch)pr.catch(()=>{})}
function hidePv(){pvFor=null;if(pv){pv.classList.remove('on');pv.hidden=true;const vid=pv.querySelector('video');if(vid){vid.onerror=null;vid.onplaying=null;vid.pause();vid.removeAttribute('src')}}}
function warm(){
const go=()=>abil.forEach(a=>{fetch('assets/ability-videos/'+heroId+'_'+a.slot+'.mp4').catch(()=>{})});
if('requestIdleCallback' in window)requestIdleCallback(go,{timeout:4000});else setTimeout(go,1500)}
async function hasVid(a){
try{const r=await fetch('assets/ability-videos/'+heroId+'_'+a.slot+'.mp4',{method:'HEAD'});return r.ok&&(r.headers.get('content-type')||'').startsWith('video')}catch(e){return false}}
function bindPreview(){
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const st=document.createElement('style');st.textContent='.sk-pv{position:fixed;z-index:90;pointer-events:none;padding:3px;border-radius:18px;opacity:0;transition:opacity .22s ease;background:linear-gradient(135deg,var(--p,#e4cd94),var(--a,#8fb39a) 50%,var(--p,#e4cd94));box-shadow:0 0 0 1px #000,0 20px 50px #000c,0 0 38px color-mix(in srgb,var(--p,#e4cd94) 45%,transparent)}.sk-pv.on{opacity:1}.sk-pv[hidden]{display:none}.sk-pv-in{border-radius:15px;overflow:hidden;background:var(--bg,#05030a)}.sk-pv video{display:block;width:100%;aspect-ratio:16/9;object-fit:contain;background:#05030a}.sk-pv-cap{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 14px;font-size:14px;font-weight:700;letter-spacing:.05em;color:#f0eee6;background:linear-gradient(180deg,var(--s2,#1f2c26),var(--bg,#101614));border-top:1px solid color-mix(in srgb,var(--p,#e4cd94) 55%,transparent)}.sk-pv-cap b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sk-pv-cap span{flex:none;min-width:26px;padding:2px 8px;border-radius:999px;text-align:center;font-size:12px;color:var(--bg,#101614);background:var(--p,#e4cd94)}.sk-card[tabindex]:focus-visible{outline:2px solid var(--sk-ha,#e4cd94);outline-offset:2px}.sk-art{position:relative}.sk-play{position:absolute;right:-7px;bottom:-7px;width:24px;height:24px;display:grid;place-items:center;border-radius:50%;background:var(--p,#e4cd94);color:var(--bg,#101614);box-shadow:0 0 0 2px var(--bg,#101614),0 3px 10px #000a;pointer-events:none}.sk-play svg{width:12px;height:12px;fill:currentColor;margin-left:1px}.sk-card.has-video{cursor:pointer}';document.head.append(st);
const touch=matchMedia('(hover:none)').matches;
let scrolling=false,sT=0,mx=-1,my=-1;
document.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
addEventListener('scroll',()=>{
if(!pvFor)return;
scrolling=true;clearTimeout(sT);
const r=pvFor.getBoundingClientRect();
if(r.bottom<0||r.top>innerHeight){hidePv();return}
pvPlace(pvFor);
sT=setTimeout(()=>{scrolling=false;if(pvFor&&!touch){const el=document.elementFromPoint(mx,my);if(!el||!pvFor.contains(el))hidePv()}},180)},{passive:true});
addEventListener('resize',()=>{if(pvFor)pvPlace(pvFor)});
sec.querySelectorAll('.sk-card').forEach((c,i)=>{
const a=abil[i];if(!a)return;c.tabIndex=0;let t=0;
c.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;clearTimeout(t);t=setTimeout(()=>showPv(c,a),120)});
c.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;clearTimeout(t);if(scrolling)return;hidePv()});
c.addEventListener('focus',()=>{if(!touch)showPv(c,a)});c.addEventListener('blur',()=>{if(!touch)hidePv()});
const head=c.querySelector('header');
if(head&&touch)head.addEventListener('click',()=>{pvFor===c?hidePv():showPv(c,a)});
hasVid(a).then(ok=>{
if(!ok)return;
c.classList.add('has-video');
const art=c.querySelector('.sk-art');
if(art&&!art.querySelector('.sk-play')){const b=document.createElement('span');b.className='sk-play';b.setAttribute('role','img');b.setAttribute('aria-label',S.video);b.title=S.video;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';art.append(b)}})});
if(touch)document.addEventListener('click',e=>{if(!e.target.closest('.sk-card header'))hidePv()});
warm()}
async function init(){
try{const r=await fetch('data/skills/'+heroId+'.json',{cache:'no-cache'});if(!r.ok)return;
const d=await r.json();if(d.schema!==1||!Array.isArray(d.abilities)||!d.abilities.length)return;
d.players=Array.isArray(d.players)?d.players:[];try{const rs=await fetch('data/heroes/'+heroId+'.json',{cache:'no-cache'});if(rs.ok){const snap=await rs.json();const cut=Date.now()/1000-(Number(snap.selection&&snap.selection.windowDays)||60)*86400;const have=new Map(d.players.map(p=>[p.id,p]));const sync=(snap.players||[]).map(p=>({...p,builds:(p.builds||[]).filter(b=>Number(b.updated)>=cut)})).filter(p=>p.builds.length).map(p=>{const k=have.get(p.id);return Object.assign({orders:[]},k||{},{id:p.id,name:p.name,position:p.position,lowConfidence:!!p.lowConfidence})});if(sync.length)d.players=sync}}catch(e){}data=d;abil=d.abilities;
sec=document.createElement('section');sec.className='hero-skills';sec.setAttribute('aria-label',S.title);
sec.innerHTML='<div class="sk-cards">'+abil.map(card).join('')+'</div><div class="sk-order"></div>';
const host=document.querySelector('.portal-main')||document.body,foot=host.querySelector('footer');const bld=host.querySelector('.multi-pocket');if(bld)bld.after(sec);else if(foot)foot.before(sec);else host.append(sec);
await palette();pickInitial();drawOrder();bind();bindPreview();
document.addEventListener('deadlove:player',e=>{const id=String(e.detail&&e.detail.player);if(data.players.some(p=>String(p.id)===id)){sel=id;variant=0;drawOrder()}})
}catch(e){console.warn('Habilidades indispon\u00edveis.',e)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
