(()=>{'use strict';
const header=document.querySelector('body>header');
if(!header||header.querySelector('.site-nav'))return;
const EN=!!(window.I18N&&window.I18N.lang==='en');
const LINKS=[['tierlist.html','Tier list','Tier list']];
const here=location.pathname.split('/').pop()||'index.html';
const nav=document.createElement('nav');
nav.className='site-nav';
nav.setAttribute('aria-label',EN?'Menu':'Menu');
for(const [href,pt,en] of LINKS){
  const a=document.createElement('a');
  a.href=href;
  a.textContent=EN?en:pt;
  if(here===href)a.setAttribute('aria-current','page');
  nav.append(a);
}
header.append(nav);
})();
