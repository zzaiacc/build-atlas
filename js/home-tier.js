(()=>{'use strict';
const link=document.querySelector('.home-tier--card'),box=document.getElementById('ht-faces');
if(!link||!box)return;
const API='https://api.deadlock-api.com/v1/assets/heroes?language=english';
async function getJson(u,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{signal:c.signal,cache:'no-cache'});if(!r.ok)throw new Error(String(r.status));return await r.json()}finally{clearTimeout(t)}}
async function run(){
  let d,list;
  try{[d,list]=await Promise.all([getJson('data/tierlist.json',8000),getJson(API,8000)])}catch(e){return}
  if(!Array.isArray(list)||!d||!d.bands)return;
  const key=d.bands.all?'all':(d.bandOrder||[])[0],band=d.bands[key];
  if(!band||!Array.isArray(band.heroes))return;
  const img=new Map();
  for(const h of list){
    if(!h||!Number.isInteger(h.id)||h.disabled||h.in_development||h.player_selectable!==true)continue;
    const im=h.images||{};
    const u=['icon_hero_card_webp','selection_image_webp','icon_image_small_webp','icon_hero_card','icon_image_small'].map(k=>im[k]).find(v=>typeof v==='string'&&v.startsWith('https://'));
    if(u)img.set(h.id,u);
  }
  const top=band.heroes.filter(h=>h.matches>=300&&h.wins<=h.matches&&img.has(h.id)).sort((a,b)=>b.wins/b.matches-a.wins/a.matches).slice(0,5);
  for(const h of top){
    const f=document.createElement('span');f.className='ht-face';
    const i=document.createElement('img');i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';i.src=img.get(h.id);i.onerror=()=>f.remove();
    f.append(i);box.append(f);
  }
}
run();
})();
