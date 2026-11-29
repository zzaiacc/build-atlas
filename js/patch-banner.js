(()=>{'use strict';
const EN=!!(window.I18N&&window.I18N.lang==='en'),DAYS=7;
async function run(){const main=document.querySelector('.portal-main');if(!main)return;let j;try{const r=await fetch('data/patches.json',{cache:'no-cache'});if(!r.ok)return;j=await r.json()}catch{return}
const p=(j.patches||[]).filter(x=>x&&x.id&&Number.isFinite(x.date)).sort((a,b)=>b.date-a.date)[0];if(!p)return;const age=Date.now()/1000-p.date;if(age<-86400||age>DAYS*86400)return;
const a=document.createElement('a');a.className='pn-banner';a.href='patches.html?p='+encodeURIComponent(p.id);
const pill=document.createElement('span');pill.className='pn-pill';pill.textContent=EN?'New':'Novo';
const box=document.createElement('span');box.className='pn-banner-text';const s=document.createElement('strong');s.textContent=EN?'New patch is out':'Saiu patch novo';const d=document.createElement('span');d.textContent=p.title+' · '+new Date(p.date*1000).toLocaleDateString(EN?'en-US':'pt-BR',{day:'numeric',month:'long'});box.append(s,d);
a.append(pill,box);a.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');main.prepend(a)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run()})();
