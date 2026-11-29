(()=>{'use strict';
const header=document.querySelector('body>header');
if(!header||header.querySelector('.site-nav'))return;
const EN=!!(window.I18N&&window.I18N.lang==='en');
const LINKS=[['index.html','Her\u00f3is','Heroes',false],['tierlist.html','Tier list','Tier list',true],['patches.html','Patch notes','Patch notes',false]];
const seg=s=>(s.split('/').pop()||'index').replace(/\.html$/,'')||'index';
const here=seg(location.pathname);
const nav=document.createElement('nav');
nav.className='site-nav';
nav.setAttribute('aria-label','Menu');
const btn=document.createElement('button');
btn.type='button';
btn.className='site-nav-toggle';
btn.setAttribute('aria-expanded','false');
btn.setAttribute('aria-controls','site-nav-list');
btn.innerHTML='<span></span><span></span><span></span>';
const list=document.createElement('div');
list.className='site-nav-list';
list.id='site-nav-list';
for(const [href,pt,en,hot] of LINKS){
  const a=document.createElement('a');
  a.href=href;
  a.textContent=EN?en:pt;
  if(hot)a.className='is-hot';
  if(here===seg(href))a.setAttribute('aria-current','page');
  list.append(a);
}
const I=window.I18N;
const langs=I&&typeof I.languages==='function'?Object.entries(I.languages()):[];
if(I&&langs.length>1){
  const box=document.createElement('div');
  box.className='site-nav-lang';
  box.setAttribute('role','group');
  box.setAttribute('aria-label',EN?'Language':'Idioma');
  box.append(Object.assign(document.createElement('span'),{className:'site-nav-lang-label',textContent:EN?'Language':'Idioma'}));
  for(const [code,info] of langs){
    const b=document.createElement('button');
    b.type='button';
    b.textContent=(info&&info.name)||code;
    if(code===I.lang)b.setAttribute('aria-current','true');
    b.addEventListener('click',()=>{if(code!==I.lang)I.set(code)});
    box.append(b);
  }
  list.append(box);
}
nav.append(btn,list);
header.append(nav);
const label=open=>btn.setAttribute('aria-label',EN?(open?'Close menu':'Open menu'):(open?'Fechar menu':'Abrir menu'));
const set=open=>{nav.classList.toggle('is-open',open);btn.setAttribute('aria-expanded',String(open));label(open)};
label(false);
btn.addEventListener('click',()=>set(!nav.classList.contains('is-open')));
document.addEventListener('pointerdown',e=>{if(nav.classList.contains('is-open')&&!nav.contains(e.target))set(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open')){set(false);btn.focus()}});
list.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
})();
