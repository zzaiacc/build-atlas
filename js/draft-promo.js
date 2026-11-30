(()=>{
'use strict';
const root=document.getElementById('dd-promo');
if(!root)return;
const EN=!!(window.I18N&&window.I18N.lang==='en');
const T=EN?{eb:'NEW',p:'Set the enemy team and see which items turn the game around.',cta:'Open Counter draft',c:['Up to 6 enemies','Items by priority','Fits your hero']}:{eb:'NOVO',p:'Monte o time inimigo e descubra quais itens viram o jogo.',cta:'Abrir Counter draft',c:['Até 6 inimigos','Itens por prioridade','Combina com seu herói']};
const $=id=>document.getElementById(id);
$('dd-eb').textContent=T.eb;
$('dd-p').textContent=T.p;
$('dd-cta-t').textContent=T.cta;
[...$('dd-chips').children].forEach((li,i)=>{li.textContent=T.c[i]||''});
const bg=x=>{const im=(x&&x.images)||{};return [im.background_image_webp,im.background_image].find(u=>typeof u==='string'&&u.startsWith('https://'))||''};
function load(url){return new Promise(res=>{const i=new Image();i.referrerPolicy='no-referrer';i.onload=()=>res(true);i.onerror=()=>res(false);i.src=url})}
async function run(){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);
  let list;
  try{const r=await fetch('https://api.deadlock-api.com/v1/assets/heroes?language=english',{signal:c.signal});if(!r.ok)return;list=await r.json()}catch(e){return}finally{clearTimeout(t)}
  if(!Array.isArray(list))return;
  const pool=list.filter(h=>h&&!h.disabled&&!h.in_development&&h.player_selectable===true&&bg(h));
  if(pool.length<2)return;
  const a=Math.floor(Math.random()*pool.length);
  let b=Math.floor(Math.random()*(pool.length-1));
  if(b>=a)b++;
  const left=bg(pool[a]),right=bg(pool[b]);
  const ok=await Promise.all([load(left),load(right)]);
  if(!ok[0]||!ok[1])return;
  root.querySelector('.dd-l').style.backgroundImage='url("'+left+'")';
  root.querySelector('.dd-r').style.backgroundImage='url("'+right+'")';
  requestAnimationFrame(()=>root.classList.add('is-ready'));
}
run();
})();
