// De quem é a habilidade? Ícone e descrição (sem o nome do herói), 4 opções, 10 rodadas.
(async()=>{
'use strict';
const root=document.getElementById('jg-game');if(!root||!window.JG)return;
const {T,el,heroes,portrait,skills,shuffle,store,share,toast,EN}=JG;
const ROUNDS=10;
const list=await heroes().catch(()=>[]);
if(!list.length){root.append(el('p','jg-note',T('Não deu pra carregar os heróis.','Could not load heroes.')));return}
const BEST='deadlove-habilidade-best';
let best=store.get(BEST,0),round=0,score=0,cur=null,nextP=null,locked=false,hist=[];

const head=el('div','jg-head');const rd=el('span','jg-score');const bs=el('span','jg-best');head.append(rd,bs);
const box=el('div','ab-box');
const opts=el('div','ab-opts');
const foot=el('div','ab-foot');
root.append(head,box,opts,foot);

const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function mask(text,h){
  let t=String(text||'');
  const names=[h.name,...h.name.split(/\s+/).filter(w=>w.length>3)];
  names.forEach(n=>{t=t.replace(new RegExp('\\b'+esc(n)+'\\b','gi'),'???')});
  return t;
}
async function make(){
  for(let i=0;i<6;i++){
    const h=list[Math.floor(Math.random()*list.length)];
    const ab=(await skills(h.id)).filter(a=>a.image&&a.desc);
    if(!ab.length)continue;
    const a=ab[Math.floor(Math.random()*ab.length)];
    const others=shuffle(list.filter(x=>x.id!==h.id)).slice(0,3);
    others.forEach(o=>skills(o.id));
    return {h,a,opts:shuffle([h,...others])};
  }
  return null;
}
function prefetch(){nextP=make()}
async function next(){
  locked=false;
  if(round>=ROUNDS)return over();
  round++;
  cur=await (nextP||make());prefetch();
  if(!cur){box.replaceChildren(el('p','jg-note',T('Não deu pra carregar.','Could not load.')));return}
  render();
}
function render(){
  rd.textContent=T(`Rodada ${round}/${ROUNDS} · ${score} acerto${score===1?'':'s'}`,`Round ${round}/${ROUNDS} · ${score} correct`);
  bs.textContent=T('Recorde: ','Best: ')+best+'/'+ROUNDS;
  const {h,a}=cur;
  const ic=new Image();ic.src=a.image;ic.alt='';ic.className='ab-icon';
  const name=el('b','ab-name',T('Habilidade ','Ability ')+(a.slot===4?'ult':a.slot));
  const d=el('p','ab-desc',mask(EN?a.desc.en:(a.desc.pt||a.desc.en),h));
  box.replaceChildren(ic,name,d);
  opts.replaceChildren(...cur.opts.map(o=>{const b=el('button','ab-opt');b.type='button';b.append(portrait(o),el('span',null,o.name));b.onclick=()=>answer(o,b);return b}));
  foot.replaceChildren();
}
function answer(o,btn){
  if(locked)return;locked=true;
  const ok=o.id===cur.h.id;if(ok)score++;
  hist.push(ok);
  [...opts.children].forEach((b,i)=>{b.disabled=true;if(cur.opts[i].id===cur.h.id)b.classList.add('is-right')});
  if(!ok)btn.classList.add('is-wrong');
  const nm=box.querySelector('.ab-name');nm.textContent=(EN?cur.a.name.en:cur.a.name.pt)+' · '+cur.h.name;
  rd.textContent=T(`Rodada ${round}/${ROUNDS} · ${score} acerto${score===1?'':'s'}`,`Round ${round}/${ROUNDS} · ${score} correct`);
  const nx=el('button','jg-btn jg-btn-main',round>=ROUNDS?T('Ver resultado','See result'):T('Próxima','Next'));nx.type='button';nx.onclick=next;
  foot.replaceChildren(nx);nx.focus({preventScroll:true});
}
function over(){
  if(score>best){best=score;store.set(BEST,best)}
  opts.replaceChildren();
  const r=el('div','ab-over');
  r.append(el('span','jg-kicker',T('Resultado','Result')),el('h2',null,`${score}/${ROUNDS}`),el('p',null,hist.map(x=>x?'🟩':'🟥').join('')));
  box.replaceChildren(r);
  const again=el('button','jg-btn jg-btn-main',T('Jogar de novo','Play again'));again.type='button';
  again.onclick=()=>{round=0;score=0;hist=[];next()};
  const sh=el('button','jg-btn',T('Compartilhar','Share'));sh.type='button';
  sh.onclick=async()=>{const x=await share(T(`Acertei ${score}/${ROUNDS} no "De quem é a habilidade?" do Deadlove`,`I got ${score}/${ROUNDS} on Deadlove’s "Whose ability is it?"`)+'\n'+hist.map(v=>v?'🟩':'🟥').join('')+'\n'+location.origin+location.pathname);if(x==='copied')toast(T('Copiado!','Copied!'))};
  foot.replaceChildren(again,sh);
  rd.textContent=T('Fim de jogo','Game over');bs.textContent=T('Recorde: ','Best: ')+best+'/'+ROUNDS;
}
prefetch();next();
})();
