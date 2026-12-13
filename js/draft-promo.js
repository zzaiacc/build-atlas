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
const src=id=>'assets/heroes/'+id+'.webp';
function analyze(url){
  return new Promise(res=>{
    const i=new Image();
    i.onload=()=>{
      try{
        const W=i.naturalWidth,H=i.naturalHeight,s=Math.min(1,512/Math.max(W,H)),w=Math.max(2,Math.round(W*s)),h=Math.max(2,Math.round(H*s));
        const c=document.createElement('canvas');c.width=w;c.height=h;
        const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,w,h);
        const d=x.getImageData(0,0,w,h).data,a=(px,py)=>d[(py*w+px)*4+3];
        const corners=[a(1,1),a(w-2,1),a(1,h-2),a(w-2,h-2),a(w>>1,1)];
        if(corners.filter(v=>v<24).length<4){res({kind:'art',img:i});return}
        let minX=w,minY=h,maxX=-1,maxY=-1;
        for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
          if(d[(yy*w+xx)*4+3]>40){if(xx<minX)minX=xx;if(xx>maxX)maxX=xx;if(yy<minY)minY=yy;if(yy>maxY)maxY=yy}
        }
        if(maxX<0||maxY<0){res({kind:'art',img:i});return}
        const k=1/s;
        res({kind:'cut',img:i,sx:Math.max(0,Math.floor(minX*k)),sy:Math.max(0,Math.floor(minY*k)),sw:Math.min(W,Math.ceil((maxX-minX+1)*k)),sh:Math.min(H,Math.ceil((maxY-minY+1)*k))});
      }catch(e){res({kind:'art',img:i})}
    };
    i.onerror=()=>res(null);
    i.src=url;
  });
}
function build(m,side){
  if(m.kind==='cut'){
    const sc=Math.min(1,900/m.sh),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(m.sw*sc));c.height=Math.max(1,Math.round(m.sh*sc));
    c.getContext('2d').drawImage(m.img,m.sx,m.sy,m.sw,m.sh,0,0,c.width,c.height);
    c.className='dd-ch dd-cut '+side;c.setAttribute('aria-hidden','true');
    return c;
  }
  const i=m.img;
  i.className='dd-ch dd-art '+side;i.alt='';i.setAttribute('aria-hidden','true');i.draggable=false;
  return i;
}
async function run(){
  const order=IDS.slice().sort(()=>Math.random()-.5);
  const cuts=[],arts=[];
  let i=0;
  for(let round=0;round<3&&i<order.length&&cuts.length<2&&arts.length<2;round++){
    const batch=order.slice(i,i+2);i+=batch.length;
    const rs=await Promise.all(batch.map(id=>analyze(src(id))));
    rs.forEach(r=>{if(r)(r.kind==='cut'?cuts:arts).push(r)});
  }
  const pool=cuts.length>=2?cuts:arts.length>=2?arts:cuts.concat(arts);
  if(pool.length<2)return;
  root.prepend(build(pool[0],'dd-cr'),build(pool[1],'dd-cl'));
  requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.add('is-ready')));
}
run();
})();
