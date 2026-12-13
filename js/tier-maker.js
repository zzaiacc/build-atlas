// Joguinhos: monte sua tier list. Título livre (o tema), heróis nas tiers S a D.
// Celular: toque no herói e depois na tier. Computador: também dá pra arrastar.
// Salva no aparelho, gera link para compartilhar e baixa a lista como imagem.
(()=>{
'use strict';
const root=document.getElementById('tm');
if(!root)return;
const EN=!!(window.I18N&&window.I18N.lang==='en');
const T=(pt,en)=>EN?en:pt;
const API='https://api.deadlock-api.com/v1/assets/heroes?language=english';
const KEY='deadlove-tiermaker';
const TIERS=[
  {k:'S',c:'#ff6b81'},{k:'A',c:'#ffa45c'},{k:'B',c:'#ffd966'},{k:'C',c:'#8fdc7a'},{k:'D',c:'#6fb6ff'}
];
const IDEAS=EN
  ?['Strongest right now','Most annoying to face','Most fun to play','Best for beginners','Best looking']
  :['Mais fortes agora','Mais chatos de enfrentar','Mais divertidos de jogar','Melhores pra iniciante','Mais bonitos'];

let heroes=[],byId=new Map(),pics=new Map();
let state={t:'',r:{S:[],A:[],B:[],C:[],D:[]}};
let picked=null; // id do herói selecionado (toque)

const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};

// ---------- estado ----------
function clean(s){
  const out={t:typeof s.t==='string'?s.t.slice(0,80):'',r:{}};
  const seen=new Set();
  for(const {k} of TIERS){
    out.r[k]=(Array.isArray(s.r&&s.r[k])?s.r[k]:[]).map(Number).filter(id=>byId.has(id)&&!seen.has(id)&&seen.add(id));
  }
  return out;
}
function fromHash(){
  const h=location.hash.slice(1);if(!h)return null;
  const p=new URLSearchParams(h);if(!p.has('tl'))return null;
  const s={t:p.get('t')||'',r:{}};
  for(const {k} of TIERS)s.r[k]=(p.get(k)||'').split('.').filter(Boolean);
  return s;
}
function toHash(){
  const p=new URLSearchParams();p.set('tl','1');
  if(state.t)p.set('t',state.t);
  for(const {k} of TIERS)if(state.r[k].length)p.set(k,state.r[k].join('.'));
  return '#'+p.toString();
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function load(){
  const h=fromHash();
  if(h)return clean(h);
  try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s)return clean(s)}catch(e){}
  return clean({});
}
const placed=()=>new Set(TIERS.flatMap(({k})=>state.r[k]));
function where(id){for(const {k} of TIERS)if(state.r[k].includes(id))return k;return null}
function move(id,tier,beforeId){
  for(const {k} of TIERS){const i=state.r[k].indexOf(id);if(i>=0)state.r[k].splice(i,1)}
  if(tier){
    const arr=state.r[tier];
    const at=beforeId!=null?arr.indexOf(beforeId):-1;
    at>=0?arr.splice(at,0,id):arr.push(id);
  }
  picked=null;save();render();
}

// ---------- montagem da tela ----------
const head=el('div','tm-head');
const lab=el('label','tm-lab',T('Tema da sua tier list','Your tier list theme'));lab.htmlFor='tm-title';
const title=el('input','tm-title');title.id='tm-title';title.maxLength=80;title.autocomplete='off';
title.placeholder=T('Ex.: Mais chatos de enfrentar','E.g. Most annoying to face');
const ideas=el('div','tm-ideas');
IDEAS.forEach(t=>{const b=el('button','tm-idea',t);b.type='button';b.onclick=()=>{state.t=t;title.value=t;save();syncTitle()};ideas.append(b)});
head.append(lab,title,ideas);

const hint=el('p','tm-hint');
const board=el('div','tm-board');
const rows={};
TIERS.forEach(({k,c})=>{
  const row=el('div','tm-row');row.style.setProperty('--tc',c);row.dataset.tier=k;
  const tag=el('div','tm-tag',k);
  const drop=el('div','tm-drop');drop.dataset.tier=k;
  row.append(tag,drop);board.append(row);rows[k]=drop;
  row.addEventListener('click',e=>{if(picked!=null&&!e.target.closest('.tm-hero'))move(picked,k)});
});

const poolWrap=el('div','tm-poolwrap');
const poolLab=el('div','tm-lab tm-poollab');
const pool=el('div','tm-pool');pool.dataset.tier='';
poolWrap.append(poolLab,pool);
poolWrap.addEventListener('click',e=>{if(picked!=null&&!e.target.closest('.tm-hero')&&where(picked))move(picked,null)});

const bar=el('div','tm-bar');
const bImg=el('button','tm-btn tm-btn-main',T('Baixar imagem','Download image'));
const bLink=el('button','tm-btn',T('Copiar link','Copy link'));
const bClear=el('button','tm-btn tm-btn-ghost',T('Limpar','Clear'));
[bImg,bLink,bClear].forEach(b=>b.type='button');
bar.append(bImg,bLink,bClear);
const toast=el('div','tm-toast');toast.setAttribute('role','status');

root.append(head,hint,board,bar,poolWrap,toast);

function syncTitle(){root.classList.toggle('has-title',!!state.t)}
title.addEventListener('input',()=>{state.t=title.value.trim();save();syncTitle()});

function heroEl(id){
  const h=byId.get(id);
  const b=el('button','tm-hero');b.type='button';b.dataset.id=id;
  b.setAttribute('aria-label',h.name);b.title=h.name;b.draggable=true;
  const src=pics.get(id);
  if(src){const im=new Image();im.src=src;im.alt='';im.loading='lazy';im.decoding='async';im.draggable=false;b.append(im)}
  else b.append(el('span','tm-ini',h.name.slice(0,2).toUpperCase()));
  b.append(el('span','tm-name',h.name));
  if(picked===id)b.classList.add('is-picked');
  b.addEventListener('click',e=>{
    e.stopPropagation();
    if(picked===id){picked=null;render();return}
    // com outro herói selecionado, tocar num herói já na tier coloca antes dele
    if(picked!=null&&where(id)){move(picked,where(id),id);return}
    picked=id;render();
  });
  b.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move';b.classList.add('is-drag')});
  b.addEventListener('dragend',()=>b.classList.remove('is-drag'));
  return b;
}
// arrastar (computador)
[...Object.values(rows),pool].forEach(zone=>{
  zone.addEventListener('dragover',e=>{e.preventDefault();zone.classList.add('is-over')});
  zone.addEventListener('dragleave',()=>zone.classList.remove('is-over'));
  zone.addEventListener('drop',e=>{
    e.preventDefault();zone.classList.remove('is-over');
    const id=Number(e.dataTransfer.getData('text/plain'));if(!byId.has(id))return;
    const tgt=e.target.closest('.tm-hero');
    const before=tgt&&tgt.parentElement===zone?Number(tgt.dataset.id):null;
    move(id,zone.dataset.tier||null,before===id?null:before);
  });
});

function render(){
  const used=placed();
  for(const {k} of TIERS){
    const z=rows[k];z.replaceChildren(...state.r[k].map(heroEl));
    z.parentElement.classList.toggle('is-target',picked!=null);
  }
  const left=heroes.filter(h=>!used.has(h.id));
  pool.replaceChildren(...left.map(h=>heroEl(h.id)));
  poolLab.textContent=left.length
    ?T(`Heróis pra ranquear · faltam ${left.length}`,`Heroes to rank · ${left.length} left`)
    :T('Todos os heróis ranqueados 🎉','All heroes ranked 🎉');
  poolWrap.classList.toggle('is-target',picked!=null&&!!where(picked));
  const name=picked!=null?byId.get(picked).name:'';
  hint.textContent=picked!=null
    ?T(`Agora toque na tier pra colocar ${name}`,`Now tap a tier to place ${name}`)
    :T('Toque num herói e depois na tier. No computador dá pra arrastar.','Tap a hero, then a tier. On desktop you can drag.');
  hint.classList.toggle('is-active',picked!=null);
  root.classList.toggle('is-picking',picked!=null);
}

let tt=0;
function say(msg){toast.textContent=msg;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),2200)}

bClear.onclick=()=>{
  if(!placed().size&&!state.t)return;
  if(!confirm(T('Limpar a tier list inteira?','Clear the whole tier list?')))return;
  state=clean({});title.value='';picked=null;save();syncTitle();render();
  history.replaceState(null,'',location.pathname+location.search);
};
bLink.onclick=async()=>{
  const url=location.origin+location.pathname+toHash();
  try{
    if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:state.t||T('Minha tier list','My tier list'),url});return}
    await navigator.clipboard.writeText(url);say(T('Link copiado!','Link copied!'));
  }catch(e){if(e&&e.name!=='AbortError'){prompt(T('Copie o link:','Copy the link:'),url)}}
};

// ---------- imagem ----------
function loadImg(src,cors){
  return new Promise(res=>{const im=new Image();if(cors)im.crossOrigin='anonymous';im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src});
}
async function heroPic(id){
  // retrato da API (precisa de CORS para o canvas); se não der, usa a arte local recortada no rosto
  const api=pics.get(id);
  if(api){
    const im=await loadImg(api,true);
    if(im){try{const c=document.createElement('canvas');c.width=c.height=2;c.getContext('2d').drawImage(im,0,0,2,2);c.getContext('2d').getImageData(0,0,1,1);return{im,local:false}}catch(e){}}
  }
  const im=await loadImg('assets/heroes/'+id+'.webp',false);
  return im?{im,local:true}:null;
}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
async function exportImage(){
  if(!placed().size){say(T('Coloque pelo menos um herói numa tier','Place at least one hero in a tier'));return}
  bImg.disabled=true;const old=bImg.textContent;bImg.textContent=T('Gerando…','Generating…');
  try{
    await (document.fonts&&document.fonts.ready);
    const W=1080,PAD=40,TAG=104,CELL=104,GAP=8,PER=Math.floor((W-PAD*2-TAG-16+GAP)/(CELL+GAP));
    const ids=[...placed()];
    const imgs=new Map(await Promise.all(ids.map(async id=>[id,await heroPic(id)])));
    const rowsH=TIERS.map(({k})=>Math.max(1,Math.ceil(state.r[k].length/PER))*(CELL+GAP)-GAP+16);
    const H=PAD+120+rowsH.reduce((a,b)=>a+b+10,0)+70;
    const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    const bg=g.createRadialGradient(W/2,0,40,W/2,0,H);bg.addColorStop(0,'#24163f');bg.addColorStop(.6,'#0f0a1d');bg.addColorStop(1,'#08060f');
    g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.textAlign='center';g.fillStyle='#c4b5fd';g.font="700 20px 'Josefin Sans',system-ui,sans-serif";
    g.fillText('TIER LIST · DEADLOCK',W/2,PAD+22);
    g.fillStyle='#f6efe0';g.font="700 46px 'Josefin Sans',system-ui,sans-serif";
    let t=state.t||T('Minha tier list','My tier list');
    while(g.measureText(t).width>W-PAD*2&&t.length>4)t=t.slice(0,-2)+'…';
    g.fillText(t,W/2,PAD+82);
    let y=PAD+120;
    TIERS.forEach(({k,c:col},i)=>{
      const h=rowsH[i];
      g.fillStyle='rgba(255,255,255,.04)';rr(g,PAD,y,W-PAD*2,h,14);g.fill();
      g.fillStyle=col;rr(g,PAD,y,TAG,h,14);g.fill();
      g.fillStyle='#120c1f';g.font="700 52px 'Josefin Sans',system-ui,sans-serif";g.textBaseline='middle';
      g.fillText(k,PAD+TAG/2,y+h/2+3);g.textBaseline='alphabetic';
      state.r[k].forEach((id,j)=>{
        const x=PAD+TAG+16+(j%PER)*(CELL+GAP),yy=y+8+Math.floor(j/PER)*(CELL+GAP);
        g.save();rr(g,x,yy,CELL,CELL,12);g.clip();
        g.fillStyle='#1d1530';g.fillRect(x,yy,CELL,CELL);
        const p=imgs.get(id);
        if(p){
          const im=p.im;
          if(p.local){ // arte inteira: recorta um quadrado no alto, onde fica o rosto
            const s=Math.min(im.width,im.height)*.62;g.drawImage(im,(im.width-s)/2,im.height*.06,s,s,x,yy,CELL,CELL);
          }else{
            const s=Math.min(im.width,im.height);g.drawImage(im,(im.width-s)/2,0,s,s,x,yy,CELL,CELL);
          }
        }
        g.restore();
        g.strokeStyle=col+'aa';g.lineWidth=2;rr(g,x+1,yy+1,CELL-2,CELL-2,11);g.stroke();
      });
      y+=h+10;
    });
    g.fillStyle='#8f83b5';g.font="600 22px 'Source Sans 3',system-ui,sans-serif";
    g.fillText(T('Monte a sua em deadlove.app','Make yours at deadlove.app'),W/2,H-30);
    const blob=await new Promise(r=>c.toBlob(r,'image/png'));
    const name=(state.t||'tier-list').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'tier-list';
    const file=new File([blob],'deadlove-'+name+'.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})&&matchMedia('(pointer:coarse)').matches){
      try{await navigator.share({files:[file],title:state.t||T('Minha tier list','My tier list')});return}catch(e){if(e&&e.name==='AbortError')return}
    }
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;document.body.append(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);
    say(T('Imagem baixada!','Image downloaded!'));
  }catch(e){say(T('Não deu pra gerar a imagem','Could not create the image'))}
  finally{bImg.disabled=false;bImg.textContent=old}
}
bImg.onclick=exportImage;

// ---------- dados ----------
async function getJson(u,ms){
  const ac=new AbortController();const t=setTimeout(()=>ac.abort(),ms||8000);
  try{const r=await fetch(u,{signal:ac.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}
}
(async()=>{
  try{
    const j=await getJson('heroes.json',8000);
    heroes=(j.heroes||[]).filter(h=>Number.isInteger(h.id)&&h.name).sort((a,b)=>a.name.localeCompare(b.name));
  }catch(e){root.append(el('p','tm-hint',T('Não deu pra carregar os heróis.','Could not load heroes.')));return}
  heroes.forEach(h=>byId.set(h.id,h));
  state=load();title.value=state.t;syncTitle();render();
  if(fromHash())save();
  try{
    const a=await getJson(API,9000);
    if(Array.isArray(a))a.forEach(h=>{
      const im=h&&h.images||{};
      const u=[im.icon_hero_card_webp,im.icon_hero_card].find(v=>typeof v==='string'&&v.startsWith('https://'));
      if(u&&byId.has(h.id))pics.set(h.id,u);
    });
    render();
  }catch(e){}
})();
addEventListener('hashchange',()=>{const h=fromHash();if(h){state=clean(h);title.value=state.t;syncTitle();picked=null;save();render()}});
})();
