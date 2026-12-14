(()=>{'use strict';
if(document.body.dataset.portal!=='hero')return;
const raw=(document.documentElement.getAttribute('data-hero-page')||new URLSearchParams(location.search).get('hero'));
if(!raw||!/^[0-9]+$/.test(raw))return;
const heroId=Number(raw),EN=!!(window.I18N&&window.I18N.lang==='en'),LOC=(window.I18N&&window.I18N.locale)||'pt-BR',LK=EN?'en':'pt';
const S=EN?{common:'Most common',max:'Maxes first',matches:'matches',wins:'win rate',legend:'◆ unlock · I, II, III = upgrades T1 to T3',none:'No upgrade data for this hero yet.',label:'Upgrade order',ult:'ULT'}:{common:'Mais comum',max:'Maximiza primeiro',matches:'partidas',wins:'de vitórias',legend:'◆ desbloqueio · I, II, III = upgrades T1 a T3',none:'Ainda não há dados de upgrade para este herói.',label:'Ordem de upgrade',ult:'ULT'};
const E=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
const N=(v,d=0)=>Number(v).toLocaleString(LOC,{maximumFractionDigits:d});
const MARK=['◆','I','II','III'];
const mmss=s=>Math.floor(s/60)+':'+String(Math.round(s)%60).padStart(2,'0');
function onColor(){
  const v=getComputedStyle(document.documentElement).getPropertyValue('--hp').trim(),m=/^#([0-9a-f]{6})$/i.exec(v);
  if(!m)return '#0b0f0d';
  const n=parseInt(m[1],16),f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)},l=.2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255);
  return 1.05/(l+.05)>(l+.05)/.055?'#ffffff':'#0b0f0d';
}
function waitFor(sel){
  return new Promise(res=>{
    const f=()=>document.querySelector(sel);
    if(f())return res(f());
    const mo=new MutationObserver(()=>{const x=f();if(x){mo.disconnect();res(x)}});
    mo.observe(document.body,{childList:true,subtree:true});
    setTimeout(()=>{mo.disconnect();res(f())},20000);
  });
}
const nm=a=>a.name[LK]||a.name.en;
const img=a=>a.image?'<img src="'+E(a.image)+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true">':'';
async function init(){
  let d;
  try{const r=await fetch('data/skills/'+heroId+'.json',{cache:'no-cache'});if(!r.ok)return;d=await r.json()}catch(e){return}
  if(!d||d.schema!==1||!Array.isArray(d.abilities)||!d.abilities.length)return;
  const host=await waitFor('.hero-skills .sk-order');
  if(!host)return;
  const byId=new Map(d.abilities.map(a=>[a.id,a]));
  const dOrder=(d.default&&Array.isArray(d.default.orders)&&d.default.orders[0])||null;
  const opts=[];
  if(dOrder)opts.push({key:'default',label:S.common,o:dOrder});
  const sec=document.createElement('div');
  sec.className='sk-ord2';sec.setAttribute('aria-label',S.label);sec.style.setProperty('--tab-on',onColor());
  host.after(sec);
  const sel=opts.length?opts[0].key:'';
  function steps(o){
    const cnt={},out=[];
    o.a.forEach((id,i)=>{
      const a=byId.get(id);if(!a)return;
      const t=cnt[id]||0;cnt[id]=t+1;
      out.push({n:i+1,a,t,time:o.t&&o.t[i]!=null?o.t[i]:null});
    });
    return out;
  }
  function note(o){
    const m=o.m||0,tot=(o.w||0)+(o.l||0),wr=tot?N(100*o.w/tot,1)+'%':'',stat=N(m)+' '+S.matches+(wr?' · '+wr+' '+S.wins:'');
    const days=(d.default&&d.default.days)||90,h=E(d.heroName||'');
    return (EN?'Most played order with '+h+' in the last '+days+' days. ':'Ordem mais jogada com '+h+' nos últimos '+days+' dias. ')+stat+'.'+(EN?' Most played does not mean best.':' Mais jogada não significa melhor.');
  }
  function draw(){
    const opt=opts.find(x=>x.key===sel);
    if(!opt){sec.innerHTML='<p class="so-note">'+S.none+'</p>';return}
    const o=opt.o,st=steps(o),mf=st.find(s=>s.t===3&&s.a.slot!==4);
    let h='';
    h+='<ul class="so-key">'+d.abilities.map(a=>'<li><span class="so-ic">'+img(a)+'</span>'+E(nm(a))+'</li>').join('')+'</ul>';
    if(mf)h+='<p class="so-max">'+S.max+': <b>'+E(nm(mf.a))+'</b></p>';
    h+='<ol class="so-list">'+st.map(s=>{
      const title=nm(s.a)+' · '+(s.t===0?'◆':'T'+s.t)+(s.time!=null?' · '+mmss(s.time):'');
      return '<li class="so-s s'+Math.min(s.t,3)+(s.a.slot===4?' ult':'')+'" title="'+E(title)+'"><span class="so-n">'+s.n+'</span><span class="so-ic">'+img(s.a)+'</span><span class="so-nm">'+E(nm(s.a))+'</span><span class="so-mk">'+(MARK[s.t]||'+')+'</span>'+(s.time!=null?'<span class="so-tm">'+mmss(s.time)+'</span>':'')+'</li>';
    }).join('')+'</ol>';
    h+='<p class="so-note">'+note(o)+'</p><p class="so-note">'+S.legend+'</p>';
    sec.innerHTML=h;
  }
  draw();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
