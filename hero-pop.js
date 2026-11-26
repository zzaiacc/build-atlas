(()=>{'use strict';
const grid=document.getElementById('hero-grid');if(!grid)return;
let ids=new Set();
function apply(card){
  if(card.dataset.face)return;card.dataset.face='1';
  if(!card.classList.contains('is-ready'))return;
  const m=/hero=(\d+)/.exec(card.getAttribute('href')||'');
  if(!m||!ids.has(Number(m[1])))return;
  const art=card.querySelector('.hc-art');if(!art)return;
  const im=new Image();im.alt='';im.decoding='async';
  im.onload=()=>{if(!card.isConnected)return;art.replaceChildren(im);card.classList.add('has-face')};
  im.src='assets/heroes/faces/'+m[1]+'.webp';
}
function scan(){if(ids.size)grid.querySelectorAll('a.hero-choice').forEach(apply)}
new MutationObserver(scan).observe(grid,{childList:true});
fetch('assets/heroes/faces.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&Array.isArray(j.ids)){ids=new Set(j.ids);scan()}}).catch(()=>{});
})();
