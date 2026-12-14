(()=>{
'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=(document.documentElement.getAttribute('data-hero-page')||new URLSearchParams(location.search).get('hero'));
if(!raw||!/^[0-9]+$/.test(raw))return;
const id=Number(raw),EN=!!(window.I18N&&window.I18N.lang==='en');
const T=EN?{src:'Video: Deadlock News',title:'Open this hero on Deadlock News'}:{src:'V\u00eddeo: Deadlock News',title:'Ver este her\u00f3i na Deadlock News'};
const st=document.createElement('style');
st.textContent='.sk-credit{align-self:flex-start;font-size:12px;color:var(--mut,#b9c2b4);text-decoration:none;border-bottom:1px dotted currentColor}.sk-credit:hover,.sk-credit:focus-visible{color:var(--sk-ha,#e4cd94);outline:0}';
document.head.append(st);
const slug=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
async function hasVideo(slot){
try{const r=await fetch('assets/ability-videos/'+id+'_'+slot+'.mp4',{method:'HEAD'});return r.ok&&(r.headers.get('content-type')||'').startsWith('video')}catch(e){return false}}
async function run(){
let name=null;
try{const r=await fetch('heroes.json',{cache:'no-cache'});const j=await r.json();name=((j.heroes||[]).find(h=>h.id===id)||{}).name||null}catch(e){}
if(!name)return;
const url='https://deadlocknews.org/heroes/'+slug(name)+'/';
for(const card of document.querySelectorAll('.sk-card')){
const k=card.querySelector('.sk-key');if(!k||card.querySelector('.sk-credit'))continue;
const m=(k.getAttribute('aria-label')||'').match(/\d+/),slot=m?Number(m[0]):4;
if(!(await hasVideo(slot)))continue;
const a=document.createElement('a');a.className='sk-credit';a.href=url;a.target='_blank';a.rel='noopener';a.title=T.title;a.textContent=T.src+' \u2197';
card.append(a)}}
const start=()=>{const t=Date.now(),iv=setInterval(()=>{if(document.querySelector('.sk-card')){clearInterval(iv);run()}else if(Date.now()-t>15000)clearInterval(iv)},300)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
