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
const IDS=[1,2,3,4,6,7,8,10,11,12,13,14,15,16,17,18,19,20,25,27,31,35,50,52,58,60,63,64,65,66,67,69,72,76,77,78,79,80,81,84,85,86,87,88];
const src=id=>'assets/heroes/'+id+'.png';
function load(url){return new Promise(res=>{const i=new Image();i.onload=()=>res(true);i.onerror=()=>res(false);i.src=url})}
function mk(cls,url){const i=document.createElement('img');i.className='dd-ch '+cls;i.alt='';i.decoding='async';i.draggable=false;i.src=url;return i}
async function run(){
  for(let tries=0;tries<3;tries++){
    const a=Math.floor(Math.random()*IDS.length);
    let b=Math.floor(Math.random()*(IDS.length-1));
    if(b>=a)b++;
    const left=src(IDS[a]),right=src(IDS[b]);
    const ok=await Promise.all([load(left),load(right)]);
    if(!ok[0]||!ok[1])continue;
    root.prepend(mk('dd-cr',right),mk('dd-cl',left));
    requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.add('is-ready')));
    return;
  }
}
run();
})();
