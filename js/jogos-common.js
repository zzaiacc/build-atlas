// Base dos joguinhos: heróis, retratos, idioma, sorteio diário e utilitários.
(()=>{
'use strict';
const EN=!!(window.I18N&&window.I18N.lang==='en');
const T=(pt,en)=>EN?en:pt;
const API='https://api.deadlock-api.com/v1/assets/heroes?language=english';
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};

async function getJson(u,ms){
  const ac=new AbortController();const t=setTimeout(()=>ac.abort(),ms||9000);
  try{const r=await fetch(u,{signal:ac.signal});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(t)}
}

// Heróis do site com traços, dificuldade e retratos da API (com a arte local como reserva)
let heroP=null;
function heroes(){
  if(heroP)return heroP;
  heroP=(async()=>{
    const [h,tr,df]=await Promise.all([getJson('heroes.json'),getJson('data/hero-traits.json').catch(()=>null),getJson('data/hero-difficulty.json').catch(()=>null)]);
    const list=(h.heroes||[]).filter(x=>Number.isInteger(x.id)&&x.name).sort((a,b)=>a.name.localeCompare(b.name)).map(x=>({
      id:x.id,name:x.name,
      traits:(tr&&tr.heroes&&tr.heroes[x.id]&&(EN?tr.heroes[x.id].e:tr.heroes[x.id].t))||[],
      diff:(df&&df.heroes&&df.heroes[x.id])||null,
      card:null,gloat:null,crit:null,art:'assets/heroes/'+x.id+'.webp',color:null
    }));
    const by=new Map(list.map(x=>[x.id,x]));
    try{
      const a=await getJson(API,9000);
      if(Array.isArray(a))a.forEach(h=>{
        const x=by.get(h.id);if(!x)return;const im=h.images||{};
        const ok=v=>typeof v==='string'&&v.startsWith('https://')?v:null;
        x.card=ok(im.icon_hero_card_webp)||ok(im.icon_hero_card);
        x.gloat=ok(im.hero_card_gloat_webp)||ok(im.hero_card_gloat);
        x.crit=ok(im.hero_card_critical_webp)||ok(im.hero_card_critical);
        x.small=ok(im.icon_image_small_webp)||ok(im.icon_image_small);
        x.color=h.colors&&h.colors.style_hex||null;
      });
    }catch(e){}
    return list;
  })();
  return heroP;
}

// Retrato: <img> com o card da API; se não tiver, recorta a arte local no rosto
function portrait(h,kind){
  const box=el('span','jg-pic');
  const src=(kind&&h[kind])||h.card;
  const im=new Image();im.alt='';im.decoding='async';im.loading='lazy';
  if(src){im.src=src}else{im.src=h.art;box.classList.add('is-art')}
  im.onerror=()=>{if(!box.classList.contains('is-art')){box.classList.add('is-art');im.src=h.art}};
  box.append(im);return box;
}

const skillCache=new Map();
function skills(id){
  if(!skillCache.has(id))skillCache.set(id,getJson('data/skills/'+id+'.json').then(s=>(s.abilities||[]).slice().sort((a,b)=>a.slot-b.slot)).catch(()=>[]));
  return skillCache.get(id);
}

// Sorteio com semente (o mesmo para todo mundo no mesmo dia)
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function dayNumber(){ // dia no horário de Brasília, contado a partir de 13/12/2026
  const now=new Date(Date.now()-3*3600e3);
  const d=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate());
  return Math.floor((d-Date.UTC(2026,11,13))/864e5)+1;
}
function shuffle(arr,r){const a=arr.slice();const f=r||Math.random;for(let i=a.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

async function share(text){
  try{
    if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({text});return true}
    await navigator.clipboard.writeText(text);return 'copied';
  }catch(e){return false}
}
let toastT=0;
function toast(msg){
  let t=document.querySelector('.jg-toast');
  if(!t){t=el('div','jg-toast');t.setAttribute('role','status');document.body.append(t)}
  t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200);
}

if(EN)document.querySelectorAll('[data-en]').forEach(e=>{e.textContent=e.dataset.en});
window.JG={EN,T,el,getJson,heroes,portrait,skills,rng,dayNumber,shuffle,store,share,toast};
})();
