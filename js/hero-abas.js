(()=>{'use strict';
if(document.body.dataset.portal!=='hero')return;
const main=document.querySelector('.portal-main');if(!main)return;
const EN=!!(window.I18N&&window.I18N.lang==='en');
const TABS=EN?[['guia','Guide'],['habilidades','Abilities'],['builds','Builds'],['itens','Items']]:[['guia','Guia'],['habilidades','Habilidades'],['builds','Builds'],['itens','Itens']];
const fromHash=()=>{const m=/aba=(guia|itens|builds|habilidades|ordem)/.exec(location.hash);return m?(m[1]==='ordem'?'habilidades':m[1]):null};
let cur=fromHash(),have=false,haveB=false,haveG=false;
function onColor(){
  const v=getComputedStyle(document.documentElement).getPropertyValue('--hp').trim(),m=/^#([0-9a-f]{6})$/i.exec(v);
  if(!m)return '#0b0f0d';
  const n=parseInt(m[1],16),f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)},l=.2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255);
  return 1.05/(l+.05)>(l+.05)/.055?'#ffffff':'#0b0f0d';
}
const bar=document.createElement('div');
bar.className='hh-tabs';bar.setAttribute('role','tablist');bar.setAttribute('aria-label',EN?'Hero sections':'Seções do herói');
const btns={};
TABS.forEach(([id,label])=>{
  const b=document.createElement('button');
  b.type='button';b.id='hh-tab-'+id;b.setAttribute('role','tab');b.dataset.aba=id;b.textContent=label;
  b.onclick=()=>set(id,true);
  b.onkeydown=e=>{
    const vis=TABS.map(t=>t[0]).filter(k=>!btns[k].hidden),i=vis.indexOf(id);
    let j=-1;
    if(e.key==='ArrowRight')j=(i+1)%vis.length;else if(e.key==='ArrowLeft')j=(i-1+vis.length)%vis.length;
    if(j>=0){e.preventDefault();set(vis[j],true);btns[vis[j]].focus()}
  };
  btns[id]=b;bar.append(b);
});
btns.guia.hidden=true;btns.habilidades.hidden=true;btns.builds.hidden=true;
const intro=main.querySelector('.portal-intro');
if(intro)intro.after(bar);else main.prepend(bar);
function set(id,user){
  cur=id;apply();
  if(!user)return;
  try{history.replaceState(null,'',location.pathname+location.search+'#aba='+id)}catch(e){}
  const r=bar.getBoundingClientRect();
  if(r.top<0)bar.scrollIntoView({block:'start'});
}
function apply(){
  have=!!main.querySelector('.hero-skills');
  haveB=!!main.querySelector('.bt-root');haveG=!!main.querySelector('.hg-root');
  btns.habilidades.hidden=!have;btns.builds.hidden=!haveB;btns.guia.hidden=!haveG;
  let eff=cur||(haveG?'guia':'habilidades');if(eff==='guia'&&!haveG)eff='habilidades';
  if(eff==='habilidades'&&!have)eff='itens';
  if(eff==='builds'&&!haveB)eff='itens';
  document.body.dataset.aba=eff;
  bar.style.setProperty('--tab-on',onColor());
  TABS.forEach(([id])=>{
    const on=id===eff;
    btns[id].setAttribute('aria-selected',String(on));
    btns[id].tabIndex=on?0:-1;
  });
}
let timer=0;
new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(apply,60)}).observe(main,{childList:true,subtree:true});
addEventListener('hashchange',()=>{cur=fromHash();apply()});
apply();
})();
