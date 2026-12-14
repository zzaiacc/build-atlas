// Herói do Dia: um herói por dia, igual para todo mundo. 6 tentativas; cada erro revela uma dica nova.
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
const KEY='deadlove-deadle';
const all=store.get(KEY,{});
let st=all['d'+day]||{g:[],done:false,won:false};
const stats=store.get(KEY+'-stats',{played:0,wins:0,streak:0,best:0,last:0});

const byId=new Map(list.map(h=>[h.id,h]));
const dname=v=>v?[T('Muito fácil','Very easy'),T('Fácil','Easy'),T('Média','Medium'),T('Difícil','Hard'),T('Muito difícil','Very hard')][Math.max(0,Math.min(4,v-1))]:'?';
const diffVal=typeof ans.diff==='object'&&ans.diff?(ans.diff.v||ans.diff.level||ans.diff.d):ans.diff;

// Dicas, da mais difícil pra mais fácil
const clues=[
  ()=>{const c=el('div','dd-clue');c.append(el('b',null,T('Dificuldade','Difficulty')),el('span',null,dname(diffVal)+(diffVal?' ('+diffVal+'/5)':'')));return c},
  ()=>{const a=abil.find(x=>x.slot===1);const c=el('div','dd-clue');c.append(el('b',null,T('Habilidade 1','Ability 1')));if(a&&a.image){const im=new Image();im.src=a.image;im.alt='';im.className='dd-ab';c.append(im)}return c},
  ()=>{const c=el('div','dd-clue');c.append(el('b',null,T('Traços','Traits')),el('span',null,ans.traits.join(' · ')||'?'));return c},
  ()=>{const a=abil.find(x=>x.slot===4);const c=el('div','dd-clue');c.append(el('b',null,'Ult'));if(a&&a.image){const im=new Image();im.src=a.image;im.alt='';im.className='dd-ab';c.append(im)}return c},
  ()=>{const c=el('div','dd-clue dd-sil');c.append(el('b',null,T('Silhueta','Silhouette')));const im=new Image();im.src=ans.art;im.alt='';c.append(im);return c},
  ()=>{const a=abil.find(x=>x.slot===4);const c=el('div','dd-clue');c.append(el('b',null,T('Nome da ult','Ult name')),el('span',null,a?(EN?a.name.en:a.name.pt):'?'));return c},
];

const head=el('div','jg-head');
head.append(el('span','jg-day',T('Dia','Day')+' #'+day),el('span','jg-tries'));
const cluesBox=el('div','dd-clues');
const guessBox=el('div','dd-guesses');
const pick=el('div','dd-pick');
const search=el('input','jg-search');search.type='search';search.placeholder=T('Digite o nome do herói…','Type a hero name…');search.autocomplete='off';
const grid=el('div','dd-grid');
pick.append(search,grid);
const end=el('div','dd-end');
root.append(head,cluesBox,guessBox,pick,end);

function save(){all['d'+day]=st;store.set(KEY,all)}
function finish(won){
  st.done=true;st.won=won;save();
  if(stats.last!==day){
    stats.played++;if(won){stats.wins++;stats.streak=stats.last===day-1?stats.streak+1:1;stats.best=Math.max(stats.best,stats.streak)}else stats.streak=0;
    stats.last=day;store.set(KEY+'-stats',stats);
  }
}
function guess(id){
  if(st.done||st.g.includes(id))return;
  st.g.push(id);
  if(id===ans.id)finish(true);else if(st.g.length>=MAX)finish(false);else save();
  render();
}
function render(){
  const wrong=st.g.filter(id=>id!==ans.id).length;
  const shown=st.done?clues.length:Math.min(clues.length,wrong+1);
  head.lastChild.textContent=st.done?'':T(`Tentativa ${Math.min(st.g.length+1,MAX)} de ${MAX}`,`Guess ${Math.min(st.g.length+1,MAX)} of ${MAX}`);
  cluesBox.replaceChildren(...clues.slice(0,shown).map((f,i)=>{const c=f();c.style.setProperty('--i',i);return c}));
  guessBox.replaceChildren(...st.g.map(id=>{const h=byId.get(id);const r=el('div','dd-g '+(id===ans.id?'ok':'no'));r.append(portrait(h,'small'),el('span',null,h.name),el('i',null,id===ans.id?'✓':'✕'));return r}));
  pick.hidden=st.done;
  if(!st.done)filter();
  end.replaceChildren();
  if(st.done){
    const card=el('div','dd-result '+(st.won?'win':'lose'));
    card.append(portrait(ans,st.won?'gloat':'crit'));
    const txt=el('div');
    txt.append(el('span','jg-kicker',st.won?T('Acertou!','You got it!'):T('Não foi dessa vez','Not this time')),el('h2',null,ans.name));
    const link=el('a','jg-link',T('Ver guia e builds','See guide and builds'));link.href='hero.html?hero='+ans.id;
    txt.append(link);card.append(txt);
    const sts=el('div','jg-stats');
    [[stats.played,T('Jogos','Played')],[stats.played?Math.round(stats.wins/stats.played*100)+'%':'0%',T('Vitórias','Wins')],[stats.streak,T('Sequência','Streak')],[stats.best,T('Recorde','Best')]].forEach(([v,l])=>{const s=el('div');s.append(el('b',null,String(v)),el('span',null,l));sts.append(s)});
    const btn=el('button','jg-btn jg-btn-main',T('Compartilhar','Share'));btn.type='button';
    btn.onclick=async()=>{
      const sq=st.g.map(id=>id===ans.id?'🟩':'🟥').join('');
      const r=await share(`Deadlove · ${T('Herói do Dia','Daily Hero')} #${day} ${st.won?st.g.length:'X'}/${MAX}\n${sq}\n${location.origin}${location.pathname}`);
      if(r==='copied')toast(T('Resultado copiado!','Result copied!'));
    };
    end.append(card,sts,btn,el('p','jg-note',T('Um herói novo todo dia à meia-noite (horário de Brasília).','A new hero every day at midnight (Brasília time).')));
  }
}
function filter(){
  const q=search.value.trim().toLowerCase();
  const items=list.filter(h=>!st.g.includes(h.id)&&(!q||h.name.toLowerCase().includes(q)));
  grid.replaceChildren(...items.map(h=>{const b=el('button','dd-hero');b.type='button';b.title=h.name;b.append(portrait(h),el('span',null,h.name));b.onclick=()=>{search.value='';guess(h.id)};return b}));
}
search.addEventListener('input',filter);
search.addEventListener('keydown',e=>{if(e.key==='Enter'){const b=grid.querySelector('.dd-hero');if(b)b.click()}});
render();
})();
