(()=>{'use strict';
const header=document.querySelector('body>header');
if(!header||header.querySelector('.site-nav'))return;
const EN=!!(window.I18N&&window.I18N.lang==='en');
const ICONS={
'index.html':'<path d="M12 3C8.7 3 6 5.6 6 9v3l-2 7h5l1 2h4l1-2h5l-2-7V9c0-3.4-2.7-6-6-6z"/><circle cx="12" cy="10" r="1.6" fill="currentColor" stroke="none"/>',
'tierlist.html':'<circle cx="12" cy="6" r="3"/><path d="M3 21h18M5 21v-5h4v5M9 21v-8h6v8M15 21v-3h4v3"/>',
'patches.html':'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>'
};
const LINKS=[['index.html','Her\u00f3is','Heroes'],['tierlist.html','Tier list','Tier list'],['patches.html','Patch notes','Patch notes']];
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
for(const [href,pt,en] of LINKS){
  const a=document.createElement('a');
  a.href=href;
  a.innerHTML='<svg class="ni" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICONS[href]+'</svg><span></span>';
  a.lastChild.textContent=EN?en:pt;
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
