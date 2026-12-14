// Maior ou Menor: dois heróis, você escolhe quem tem o número maior (vitória ou partidas jogadas).
(async()=>{
'use strict';
const root=document.getElementById('jg-game');if(!root||!window.JG)return;
const {T,el,heroes,portrait,getJson,shuffle,store,share,toast,EN}=JG;
const [list,tl]=await Promise.all([heroes().catch(()=>[]),getJson('data/tierlist.json').catch(()=>null)]);
const band=tl&&tl.bands&&tl.bands.all;
if(!list.length||!band){root.append(el('p','jg-note',T('Não deu pra carregar os dados.','Could not load the data.')));return}
const stat=new Map(band.heroes.filter(x=>x.matches>1000).map(x=>[x.id,{wr:x.wins/x.matches*100,m:x.matches}]));
const pool=list.filter(h=>stat.has(h.id));
const MODES=[
  {k:'wr',q:T('Quem tem a MAIOR taxa de vitória?','Who has the HIGHER win rate?'),fmt:v=>(EN?v.toFixed(1):v.toFixed(1).replace('.',','))+'%'},
  {k:'m',q:T('Quem é MAIS jogado?','Who is played MORE?'),fmt:v=>new Intl.NumberFormat(EN?'en-US':'pt-BR').format(v)+T(' partidas',' matches')}
];
const BEST='deadlove-maior-menor-best';
let best=store.get(BEST,0),score=0,pair=null,mode=null,locked=false;

const head=el('div','jg-head');
const sc=el('span','jg-score');const bs=el('span','jg-best');head.append(sc,bs);
const q=el('h2','hl-q');
const arena=el('div','hl-arena');
const foot=el('div','hl-foot');
const days=tl.days||7;
const note=el('p','jg-note',T(`Dados de todos os ranks, últimos ${days} dias.`,`All ranks, last ${days} days.`));
root.append(head,q,arena,foot,note);

function next(){
  locked=false;
  mode=MODES[Math.random()<.5?0:1];
  let a,b,tries=0;
  do{[a,b]=shuffle(pool).slice(0,2);tries++}while(tries<20&&Math.abs(stat.get(a.id)[mode.k]-stat.get(b.id)[mode.k])<(mode.k==='wr'?.15:2000));
  pair=[a,b];render();
}
function card(h,i){
  const b=el('button','hl-card');b.type='button';
  b.append(portrait(h),el('b','hl-name',h.name),el('span','hl-val','?'));
  b.onclick=()=>choose(i);return b;
}
function render(){
  sc.textContent=T('Pontos: ','Score: ')+score;bs.textContent=T('Recorde: ','Best: ')+best;
  q.textContent=mode.q;
  const vs=el('span','hl-vs','VS');
  arena.replaceChildren(card(pair[0],0),vs,card(pair[1],1));
  foot.replaceChildren();
}
function choose(i){
  if(locked)return;locked=true;
  const v=pair.map(h=>stat.get(h.id)[mode.k]);
  const win=v[i]>=v[1-i];
  [...arena.querySelectorAll('.hl-card')].forEach((c,j)=>{
    c.querySelector('.hl-val').textContent=mode.fmt(v[j]);
    c.classList.add(v[j]>=v[1-j]?'is-high':'is-low');
    if(j===i)c.classList.add(win?'is-right':'is-wrong');
    c.disabled=true;
  });
  if(win){
    score++;if(score>best){best=score;store.set(BEST,best)}
    sc.textContent=T('Pontos: ','Score: ')+score;bs.textContent=T('Recorde: ','Best: ')+best;
    setTimeout(next,1300);
  }else{
    const over=el('div','hl-over');
    over.append(el('b',null,T(`Fim de jogo: ${score} ponto${score===1?'':'s'}`,`Game over: ${score} point${score===1?'':'s'}`)));
    const again=el('button','jg-btn jg-btn-main',T('Jogar de novo','Play again'));again.type='button';again.onclick=()=>{score=0;next()};
    const sh=el('button','jg-btn',T('Compartilhar','Share'));sh.type='button';
    sh.onclick=async()=>{const r=await share(T(`Fiz ${score} pontos no Maior ou Menor do Deadlove. Consegue mais?`,`I scored ${score} in Deadlove’s Higher or Lower. Can you beat it?`)+'\n'+location.origin+location.pathname);if(r==='copied')toast(T('Copiado!','Copied!'))};
    over.append(again,sh);foot.append(over);
  }
}
next();
})();
