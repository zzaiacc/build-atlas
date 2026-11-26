(()=>{'use strict';
const grid=document.getElementById('hero-grid');if(!grid)return;
let ids=new Set();
function apply(card){
  if(card.dataset.pop)return;card.dataset.pop='1';
  if(!card.classList.contains('is-ready'))return;
  const m=/hero=(\d+)/.exec(card.getAttribute('href')||'');
  if(!m||!ids.has(Number(m[1])))return;
  const im=new Image();im.className='hc-pop';im.alt='';im.decoding='async';
  im.onload=()=>{if(!card.isConnected)return;card.classList.add('has-pop');card.append(im)};
  im.src='assets/heroes/thumbs/'+m[1]+'.webp';
}
function scan(){if(ids.size)grid.querySelectorAll('a.hero-choice').forEach(apply)}
new MutationObserver(scan).observe(grid,{childList:true});
fetch('assets/heroes/cutouts.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&Array.isArray(j.ids)){ids=new Set(j.ids);scan()}}).catch(()=>{});
})();
