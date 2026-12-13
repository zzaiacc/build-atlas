// Counter draft: fogo de partículas em volta do card "Seu herói", na cor do herói (--hc).
// As labaredas nascem na borda do card, sobem balançando e somem. O card fica por cima e esconde o miolo.
(()=>{
'use strict';
const board=document.getElementById('dr-board');
if(!board||!window.requestAnimationFrame)return;
const REDUCED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
if(REDUCED)return;

const PAD=26;            // espaço em volta do card onde o fogo pode aparecer (px)
const TOP_EXTRA=14;      // espaço extra em cima, onde as labaredas sobem
let slot=null,canvas=null,ctx=null,raf=0,parts=[],sprites=null,color='',W=0,H=0,cw=0,ch=0,dpr=1,visible=true,last=0,acc=0;

function hexToRgb(c){
  const m=/^#?([0-9a-f]{6})$/i.exec((c||'').trim());
  if(!m)return null;const n=parseInt(m[1],16);return[n>>16&255,n>>8&255,n&255];
}
function mix(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*t))}
function sprite(rgb,soft){
  const s=64,c=document.createElement('canvas');c.width=c.height=s;
  const g=c.getContext('2d'),r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
  r.addColorStop(0,`rgba(${rgb},1)`);r.addColorStop(soft,`rgba(${rgb},.55)`);r.addColorStop(1,`rgba(${rgb},0)`);
  g.fillStyle=r;g.fillRect(0,0,s,s);return c;
}
function buildSprites(hex){
  const base=hexToRgb(hex)||[255,138,31];
  // núcleo quase branco -> cor do herói -> cor escura (fumaça colorida)
  sprites=[
    sprite(mix(base,[255,255,255],.45).join(','),.3),
    sprite(mix(base,[255,255,255],.15).join(','),.35),
    sprite(base.join(','),.45),
    sprite(mix(base,[0,0,0],.45).join(','),.5),
  ];
}

// Ponto de nascimento na borda: mais em cima, menos nos lados, nada embaixo
function spawn(){
  const r=Math.random();let x,y;
  if(r<.58){x=PAD+Math.random()*cw;y=PAD+TOP_EXTRA+Math.random()*4}
  else if(r<.79){x=PAD-1+Math.random()*3;y=PAD+TOP_EXTRA+Math.random()*ch*.82}
  else{x=PAD+cw-2+Math.random()*3;y=PAD+TOP_EXTRA+Math.random()*ch*.82}
  const side=x<PAD+2?-1:x>PAD+cw-2?1:0;
  const depth=side?(1-(y-PAD-TOP_EXTRA)/ch):1; // menor quanto mais baixo nos lados
  return{
    x,y,side,
    vx:side*(.15+Math.random()*.35)+(Math.random()-.5)*.25,
    vy:-(.5+Math.random()*.9)*(.5+.5*depth),
    life:0,max:16+Math.random()*24*depth,
    size:(3.5+Math.random()*5)*(.55+.45*depth),
    seed:Math.random()*1000,
  };
}

function resize(){
  if(!slot||!canvas)return;
  const b=slot.querySelector('.dr-slot-btn');if(!b)return;
  cw=b.offsetWidth;ch=b.offsetHeight;
  W=cw+PAD*2;H=ch+PAD*2+TOP_EXTRA;
  dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
  canvas.style.width=W+'px';canvas.style.height=H+'px';
  canvas.style.left=(-PAD)+'px';canvas.style.top=(-PAD-TOP_EXTRA)+'px';
  ctx.setTransform(dpr,0,0,dpr,0,0);
}

function frame(t){
  raf=0;
  if(!slot||!slot.isConnected){stop();return}
  const dt=Math.min(50,last?t-last:16)/16.67;last=t;
  // cor do herói pode mudar quando troca o herói
  const hc=getComputedStyle(slot).getPropertyValue('--hc').trim()||'#ff8a1f';
  if(hc!==color){color=hc;buildSprites(hc)}
  // quantidade de partículas proporcional ao tamanho do card
  acc+=dt*(cw+ch)*.024;
  while(acc>=1){parts.push(spawn());acc--}
  if(parts.length>420)parts.splice(0,parts.length-420);
  ctx.clearRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter';
  const time=t*.001;
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];p.life+=dt;
    const k=p.life/p.max;
    if(k>=1){parts.splice(i,1);continue}
    // balanço orgânico: duas ondas com fases diferentes
    const sway=Math.sin(time*5.3+p.seed)*.35+Math.sin(time*9.1+p.seed*1.7)*.18;
    p.x+=(p.vx+sway*(.4+k))*dt;
    p.y+=p.vy*dt*(1+k*.6);
    p.vx*=.985;
    const s=p.size*(1-k*.75);
    // nasce quente (claro) e esfria até a cor escura
    const idx=k<.18?0:k<.42?1:k<.72?2:3;
    const a=(k<.12?k/.12:1)*(1-k)*.7;
    ctx.globalAlpha=a;
    ctx.drawImage(sprites[idx],p.x-s*.8,p.y-s*1.6,s*1.6,s*3.2);
  }
  ctx.globalAlpha=1;
  if(visible)raf=requestAnimationFrame(frame);
}

function start(){if(!raf&&visible&&!document.hidden){last=0;raf=requestAnimationFrame(frame)}}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0}

const io='IntersectionObserver' in window?new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);visible?start():stop()}):null;

function attach(){
  const s=board.querySelector('.dr-me .dr-slot.is-on');
  if(s===slot&&canvas&&canvas.isConnected)return;
  stop();parts=[];acc=0;
  if(io&&slot)io.unobserve(slot);
  slot=s;canvas=null;
  if(!slot)return;
  canvas=document.createElement('canvas');
  canvas.className='dr-fire';canvas.setAttribute('aria-hidden','true');
  ctx=canvas.getContext('2d');
  slot.prepend(canvas);
  slot.classList.add('has-fire');
  resize();
  if(io)io.observe(slot);
  start();
}

new MutationObserver(attach).observe(board,{childList:true,subtree:true});
window.addEventListener('resize',()=>{resize()},{passive:true});
document.addEventListener('visibilitychange',()=>{document.hidden?stop():start()});
attach();
})();
