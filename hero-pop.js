(()=>{'use strict';
const grid=document.getElementById('hero-grid');if(!grid)return;
const EN=!!(window.I18N&&window.I18N.lang==='en'),GUIDE=EN?'Guide':'Guia';
let gloat=new Map(),faces=new Set(),ready=false;
const pick=h=>{const im=h.images||{};return [im.hero_card_gloat_webp,im.hero_card_gloat].find(v=>typeof v==='string'&&v.startsWith('https://'))||''};
function swap(card,src,remote){
  const art=card.querySelector('.hc-art');if(!art)return;
  const im=new Image();im.alt='';im.decoding='async';if(remote)im.referrerPolicy='no-referrer';
  im.onload=()=>{if(card.isConnected){art.replaceChildren(im);card.classList.add('has-face')}};
  im.src=src;
}
function apply(card){
  const chip=card.querySelector('.hc-chip');if(chip&&chip.textContent!==GUIDE)chip.textContent=GUIDE;
  if(!ready||card.dataset.face)return;card.dataset.face='1';
  const m=/hero=(\d+)/.exec(card.getAttribute('href')||'');if(!m)return;
  const id=Number(m[1]);
  if(gloat.has(id))swap(card,gloat.get(id),true);
  else if(faces.has(id))swap(card,'assets/heroes/faces/'+id+'.webp',false);
}
function scan(){grid.querySelectorAll('a.hero-choice').forEach(apply)}
new MutationObserver(scan).observe(grid,{childList:true});
const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6000);
Promise.all([
  fetch('https://api.deadlock-api.com/v1/assets/heroes?language=english',{signal:ctl.signal}).then(r=>r.ok?r.json():[]).catch(()=>[]),
  fetch('assets/heroes/faces.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null)
]).then(([raw,f])=>{
  clearTimeout(timer);
  if(Array.isArray(raw))for(const h of raw){const u=pick(h);if(u&&Number.isInteger(h.id))gloat.set(h.id,u)}
  if(f&&Array.isArray(f.ids))faces=new Set(f.ids);
  ready=true;scan();
});
scan();
})();
