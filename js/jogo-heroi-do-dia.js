// Herói do Dia: um herói por dia, igual para todo mundo. Só vale digitar o nome (sem lista pra clicar).
// 6 tentativas. A arte começa num zoom enorme, cinza e borrada, e abre a cada erro. Dicas, nesta ordem:
// vida e dano da arma no nível 1 → recarga de 2 habilidades → uma fala → uma tag → nome da ult.
(async()=>{
'use strict';
const root=document.getElementById('jg-game');if(!root||!window.JG)return;
const {T,el,heroes,portrait,skills,rng,dayNumber,shuffle,store,share,toast,EN}=JG;
const MAX=6;
const list=await heroes().catch(()=>[]);
if(!list.length){root.append(el('p','jg-note',T('Não deu pra carregar os heróis.','Could not load heroes.')));return}
const day=dayNumber();
const order=shuffle(list.map(h=>h.id).sort((a,b)=>a-b),rng(20261214));
const ans=list.find(h=>h.id===order[(day-1+order.length*100)%order.length]);
const abil=await skills(ans.id);
const R=rng(day*7919+ans.id);
const KEY='deadlove-deadle';
const all=store.get(KEY,{});
let st=all['d'+day]||{g:[],done:false,won:false};
const stats=store.get(KEY+'-stats',{played:0,wins:0,streak:0,best:0,last:0});
const byId=new Map(list.map(h=>[h.id,h]));

// ---------- nomes: só aceita o que foi digitado ----------
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')
  .replace(/&/g,' ').replace(/\b(the|and|e)\b/g,' ').replace(/[^a-z0-9]/g,'');
const names=new Map();list.forEach(h=>names.set(norm(h.name),h.id));
function lev(a,b){const m=a.length,n=b.length;const d=Array.from({length:m+1},(_,i)=>[i]);for(let j=1;j<=n;j++)d[0][j]=j;
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
function findHero(txt){
  const q=norm(txt);if(!q)return null;
  if(names.has(q))return names.get(q);
  if(q.length>=5){let best=null,bd=2;names.forEach((id,n)=>{const d=lev(q,n);if(d<bd){bd=d;best=id}});if(bd<=1)return best}
  return null;
}

// ---------- texto das dicas sem entregar o nome ----------
const masks=[ans.name,...ans.name.split(/\s*&\s*|\s+/)].filter(w=>w&&w.length>2&&!/^the$/i.test(w));
const mask=s=>masks.reduce((t,w)=>t.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),'???'),String(s||''));
const L=o=>o?(EN?o.en:o.pt)||o.en||'':'';
const ab=n=>abil.find(x=>x.slot===n);
const nonUlt=abil.filter(x=>x.slot<4);
const quipAb=nonUlt.length?nonUlt[Math.floor(R()*nonUlt.length)]:null;
const ult=ab(4);
const diffVal=typeof ans.diff==='object'&&ans.diff?(ans.diff.v||ans.diff.level||ans.diff.d):ans.diff;

function clue(label,body,icon){
  const c=el('div','dd-clue');c.append(el('b',null,label));
  if(icon){const im=new Image();im.src=icon;im.alt='';im.className='dd-ab';c.append(im)}
  if(body)c.append(el('span',null,body));
  return c;
}
// ícones da dica de nível 1, nas cores do jogo (vitalidade verde, arma laranja)
const ICON_HP='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.4 2.5h1.8c.8-1.4 2.3-2.5 4.4-2.5 3.7 0 5.8 3.7 4.3 7.2C19.5 16.4 12 21 12 21z"/></svg>';
const ICON_GUN='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 7h17l1-2h2v5h-3l-.6 1.5H13l-1 2.5h-2l-1.4 5.5c-.2.9-1.1 1.5-2 1.5H4.4c-.9 0-1.5-.9-1.2-1.8L5.3 12H4a2 2 0 0 1-2-2V7zm9.4 4.5H9.6l-.5 2h1.5z"/></svg>';
const ICON_CD='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M12 7v5l3 2M9 2h6M12 4a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/></svg>';
const ICON_QUOTE='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 18c0-4.5 1.4-8 5.6-10.5l1 1.6C8.3 10.6 7.4 12.3 7.3 14H10v6H4v-2zm10 0c0-4.5 1.4-8 5.6-10.5l1 1.6c-2.3 1.5-3.2 3.2-3.3 4.9H20v6h-6v-2z"/></svg>';
const ICON_TAG='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 4a1 1 0 0 1 1-1h7.6a2 2 0 0 1 1.4.6l7.8 7.8a2 2 0 0 1 0 2.8l-6.6 6.6a2 2 0 0 1-2.8 0L3.6 13A2 2 0 0 1 3 11.6V4zm5 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/></svg>';
const ICON_ULT='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.6 6.3 6.8.5-5.2 4.4 1.6 6.6L12 16.3 6.2 19.8l1.6-6.6L2.6 8.8l6.8-.5z"/></svg>';
function stat(kind,svg,val,label){const s=el('span','dd-stat dd-'+kind);s.title=label;s.setAttribute('aria-label',label+': '+val);
  const i=el('i');i.innerHTML=svg;s.append(i,el('b',null,val));return s}
// dica liberada depois de N erros (0 = já no começo, junto com o zoom)
const quiz=((await JG.getJson('data/hero-quiz.json').catch(()=>null))||{}).heroes||{};
const Q=quiz[ans.id]||{};
const num=(v,d)=>Number(v).toLocaleString(EN?'en-US':'pt-BR',{maximumFractionDigits:d==null?2:d});
const cdOf=a=>{const c=a&&(a.stats||[]).find(x=>x.k==='cooldown');return c&&c.v>0?c.v:null};
const withCd=shuffle(abil.filter(a=>cdOf(a)),R).slice(0,2);
const line=(Q.lines&&Q.lines.length)?Q.lines[Math.floor(R()*Q.lines.length)]:null;
const tags=((Q.tags&&(EN?Q.tags.en:Q.tags.pt))||ans.traits||[]);
const tag=tags.length?tags[Math.floor(R()*tags.length)]:'?';
const gun=Q.bullet?num(Q.bullet*(Q.pellets||1),1):'?'; // dano total do tiro (soma os projéteis)
// dica liberada depois de N erros (nada de dica antes do 1º erro)
const clues=[
  [1,()=>{const c=clue(T('Nível 1','Level 1'));const row=el('div','dd-stats');
    row.append(stat('hp',ICON_HP,Q.hp?num(Q.hp,0):'?',T('Vida','Health')),stat('gun',ICON_GUN,gun,T('Dano da arma','Weapon damage')));
    c.append(row);return c}],
  [2,()=>{const c=clue(T('Recarga de duas habilidades','Two ability cooldowns'));const row=el('div','dd-stats');
    if(!withCd.length)row.append(el('span',null,'?'));
    withCd.slice().sort((x,y)=>x.slot-y.slot).forEach(a=>{const s=stat('cd',ICON_CD,num(cdOf(a),1)+' s',T('Recarga da habilidade ','Cooldown of ability ')+a.slot);
      const k=el('em','dd-slot',a.slot===4?'ULT':String(a.slot));s.prepend(k);row.append(s)});
    c.append(row);return c}],
  [3,()=>{const c=clue(T('Uma fala do herói','A voice line'));const t=line?mask(line):(quipAb?mask(L(quipAb.quip)):'?');
    const q=el('blockquote','dd-quote');const i=el('i');i.innerHTML=ICON_QUOTE;q.append(i,el('p',null,t));c.append(q);return c}],
  [4,()=>{const c=clue(T('Uma das tags dele','One of the hero’s tags'));const row=el('div','dd-stats');row.append(stat('tag',ICON_TAG,tag,T('Tag','Tag')));c.append(row);return c}],
  [5,()=>{const c=clue(T('Nome da ult','Ult name'));const row=el('div','dd-stats');const s=stat('ult',ICON_ULT,ult?L(ult.name):'?',T('Ult','Ult'));row.append(s);c.append(row);return c}],
];
// zoom da arte por número de erros: escala, borrão, cinza
const Z=[[6,1.2,1],[5.3,1,1],[4.5,.8,1],[3.5,.4,.7],[2.5,0,.3],[1.7,0,0]];

// ---------- montagem ----------
const head=el('div','jg-head');
head.append(el('span','jg-day',T('Dia','Day')+' #'+day),el('span','jg-tries'));
const zoom=el('div','dd-zoom');const zimg=new Image();zimg.alt='';zimg.src=ans.art;zoom.append(zimg);
const cluesBox=el('div','dd-clues');
const form=el('form','dd-form');form.autocomplete='off';
const input=el('input','jg-search');
Object.assign(input,{type:'text',placeholder:T('Escreva o nome do herói','Type the hero name'),autocomplete:'off',spellcheck:false,enterKeyHint:'send'});
input.setAttribute('autocapitalize','off');input.setAttribute('autocorrect','off');input.setAttribute('aria-label',T('Nome do herói','Hero name'));
const go=el('button','jg-btn jg-btn-main',T('Chutar','Guess'));go.type='submit';
form.append(input,go);
const msg=el('p','dd-msg');msg.setAttribute('aria-live','polite');
const guessBox=el('div','dd-guesses');
const end=el('div','dd-end');
root.append(head,zoom,cluesBox,form,msg,guessBox,end);

// ponto do zoom: um pedaço sólido da arte (o PNG tem fundo transparente), sorteado pelo dia
let fx=50,fy=40;
zimg.addEventListener('load',()=>{
  try{
    const N=48,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');
    const w=zimg.naturalWidth,h=zimg.naturalHeight,s=N/Math.max(w,h),dw=w*s,dh=h*s,ox=(N-dw)/2,oy=(N-dh)/2;
    g.drawImage(zimg,ox,oy,dw,dh);const a=g.getImageData(0,0,N,N).data;
    const op=(x,y)=>a[(y*N+x)*4+3]>220;const pts=[];
    for(let y=4;y<N-4;y++)for(let x=4;x<N-4;x++){let ok=true;for(let dy=-3;dy<=3&&ok;dy++)for(let dx=-3;dx<=3;dx++)if(!op(x+dx,y+dy)){ok=false;break}if(ok)pts.push([x,y])}
    if(pts.length){const p=pts[Math.floor(R()*pts.length)];fx=(p[0]+.5)/N*100;fy=(p[1]+.5)/N*100}
  }catch(e){}
  paintZoom();zoom.classList.add('ready');
},{once:true});
function paintZoom(){
  const wrong=st.g.filter(id=>id!==ans.id).length;
  const [z,b,gr]=st.done?[1,0,0]:Z[Math.min(wrong,Z.length-1)];
  const lim=50-50/z,cl=v=>Math.max(-lim,Math.min(lim,v));
  const tx=z>1?cl(50-fx):0,ty=z>1?cl(50-fy):0;
  zimg.style.transform=`scale(${z}) translate(${tx}%,${ty}%)`;
  zimg.style.filter=`blur(${b}px) grayscale(${gr})`;
}

function save(){all['d'+day]=st;store.set(KEY,all)}
function finish(won){
  st.done=true;st.won=won;save();
  if(stats.last!==day){
    stats.played++;if(won){stats.wins++;stats.streak=stats.last===day-1?stats.streak+1:1;stats.best=Math.max(stats.best,stats.streak)}else stats.streak=0;
    stats.last=day;store.set(KEY+'-stats',stats);
  }
}
function say(t,bad){msg.textContent=t;msg.classList.toggle('bad',!!bad);if(bad){form.classList.remove('shake');void form.offsetWidth;form.classList.add('shake')}}
form.addEventListener('submit',e=>{
  e.preventDefault();if(st.done)return;
  const txt=input.value.trim();if(!txt)return;
  const id=findHero(txt);
  if(id==null)return say(T('Não tem herói com esse nome no Deadlock. Confere a escrita.','No Deadlock hero by that name. Check the spelling.'),true);
  if(st.g.includes(id))return say(T(`Você já tentou ${byId.get(id).name}.`,`You already tried ${byId.get(id).name}.`),true);
  input.value='';say('');
  st.g.push(id);
  if(id===ans.id)finish(true);else if(st.g.length>=MAX)finish(false);else save();
  render();
  if(!st.done){say(T('Errou. Abriu mais uma dica.','Wrong. One more clue unlocked.'));input.focus()}
});

function render(){
  const wrong=st.g.filter(id=>id!==ans.id).length;
  head.lastChild.textContent=st.done?'':T(`Tentativa ${Math.min(st.g.length+1,MAX)} de ${MAX}`,`Guess ${Math.min(st.g.length+1,MAX)} of ${MAX}`);
  paintZoom();
  const open=clues.filter(([n])=>st.done||wrong>=n);
  cluesBox.replaceChildren(...open.map(([,f],i)=>{const c=f();c.style.setProperty('--i',i);return c}));
  guessBox.replaceChildren(...st.g.map(id=>{const h=byId.get(id);const r=el('div','dd-g '+(id===ans.id?'ok':'no'));r.append(portrait(h,'small'),el('span',null,h.name),el('i',null,id===ans.id?'✓':'✕'));return r}));
  form.hidden=st.done;
  end.replaceChildren();
  if(st.done){
    msg.textContent='';
    const card=el('div','dd-result '+(st.won?'win':'lose'));
    card.append(portrait(ans,st.won?'gloat':'crit'));
    const txt=el('div');
    txt.append(el('span','jg-kicker',st.won?T(`Acertou em ${st.g.length}!`,`Got it in ${st.g.length}!`):T('Não foi dessa vez','Not this time')),el('h2',null,ans.name));
    const link=el('a','jg-link',T('Ver guia e builds','See guide and builds'));link.href=window.heroUrl?heroUrl(ans.id):'hero.html?hero='+ans.id;
    txt.append(link);card.append(txt);
    const sts=el('div','jg-stats');
    [[stats.played,T('Jogos','Played')],[stats.played?Math.round(stats.wins/stats.played*100)+'%':'0%',T('Vitórias','Wins')],[stats.streak,T('Sequência','Streak')],[stats.best,T('Recorde','Best')]].forEach(([v,l])=>{const s=el('div');s.append(el('b',null,String(v)),el('span',null,l));sts.append(s)});
    const btn=el('button','jg-btn jg-btn-main',T('Compartilhar','Share'));btn.type='button';
    btn.onclick=async()=>{
      const sq=st.g.map(id=>id===ans.id?'🟩':'🟥').join('');
      const r=await share(`Deadlove · ${T('Herói do Dia','Daily Hero')} #${day} ${st.won?st.g.length:'X'}/${MAX}\n${sq}\n${location.origin}${location.pathname}`);
      if(r==='copied')toast(T('Resultado copiado!','Result copied!'));
    };
    end.append(card,sts,btn,el('p','jg-note',T('Herói novo todo dia à meia-noite (horário de Brasília). Falas: Deadlock Wiki.','A new hero every day at midnight (Brasília time). Voice lines: Deadlock Wiki.')));
  }
}
render();
})();
