(()=>{'use strict';
const header=document.querySelector('body>header');
if(!header||header.querySelector('.site-nav'))return;
const I=window.I18N;
const EN=!!(I&&I.lang==='en');
const ICONS={
'index.html':'<path d="M12 3C8.7 3 6 5.6 6 9v3l-2 7h5l1 2h4l1-2h5l-2-7V9c0-3.4-2.7-6-6-6z"/><circle cx="12" cy="10" r="1.6" fill="currentColor" stroke="none"/>',
'itens.html':'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
'draft.html':'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
'tierlist.html':'<circle cx="12" cy="6" r="3"/><path d="M3 21h18M5 21v-5h4v5M9 21v-8h6v8M15 21v-3h4v3"/>',
'jogos.html':'<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor" stroke="none"/><circle cx="18" cy="14" r="1" fill="currentColor" stroke="none"/>',
'patches.html':'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>'
};
const FLAGS={
'pt-BR':'<rect width="24" height="16" rx="2" fill="#009c3b"/><path d="M12 2.2 21.4 8 12 13.8 2.6 8z" fill="#ffdf00"/><circle cx="12" cy="8" r="3.2" fill="#002776"/>',
'en':'<rect width="24" height="16" rx="2" fill="#b22234"/>'+[1,3,5,7,9,11].map(k=>'<rect y="'+(k*1.23).toFixed(2)+'" width="24" height="1.23" fill="#fff"/>').join('')+'<rect width="10" height="8.6" rx="1" fill="#3c3b6e"/>'
};
const flag=code=>'<svg class="flag" viewBox="0 0 24 16" aria-hidden="true">'+(FLAGS[code]||'<rect width="24" height="16" rx="2" fill="#4b3787"/>')+'</svg>';
const CHEV='<svg class="lc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const LINKS=[['index.html#heroes','Heróis','Heroes'],['itens.html','Itens','Items'],['draft.html','Counter draft','Counter draft'],['tierlist.html','Tier list','Tier list'],['jogos.html','Joguinhos','Mini games'],['patches.html','Patch notes','Patch notes']];
// Submenus. Para adicionar um joguinho novo, é só colocar mais uma linha aqui.
const SUB={'jogos.html':[
['jogo-heroi-do-dia.html','Herói do Dia','Daily Hero','<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17.2v.1"/>'],
['jogo-maior-menor.html','Maior ou Menor','Higher or Lower','<path d="M7 20V9M3.5 12.5 7 9l3.5 3.5M17 4v11M13.5 11.5 17 15l3.5-3.5"/>'],
['jogo-habilidade.html','De quem é a habilidade?','Whose ability is it?','<path d="M12 3l2.4 5.3 5.6.6-4.2 3.8 1.2 5.6L12 15.4 6.9 18.3l1.2-5.6L3.9 8.9l5.7-.6z"/>'],
['jogo-roleta.html','Roleta de Desafios','Challenge Roulette','<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7"/>'],
['jogos.html#tierlist','Monte sua tier list','Make your tier list','<path d="M4 5h4M4 12h4M4 19h4"/><rect x="10" y="3" width="10" height="4" rx="1"/><rect x="10" y="10" width="7" height="4" rx="1"/><rect x="10" y="17" width="4" height="4" rx="1"/>']
]};
window.DL_GAMES=SUB['jogos.html'];
const seg=s=>(s.split('/').pop()||'index').replace(/\.html$/,'')||'index';
const here=seg(location.pathname);
const st=document.createElement('style');st.textContent='#heroes{scroll-margin-top:16px}';document.head.append(st);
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
  const path=href.split('#')[0];
  const a=document.createElement('a');
  a.href=href;
  a.innerHTML='<svg class="ni" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICONS[path]+'</svg><span></span>';
  a.lastChild.textContent=EN?en:pt;
  if(here===seg(path))a.setAttribute('aria-current','page');
  const sub=SUB[path];
  if(sub){
    // item com submenu: abre ao passar o mouse (computador) e aparece aberto no menu do celular
    const wrap=document.createElement('div');wrap.className='nav-drop';
    a.setAttribute('aria-haspopup','true');
    a.insertAdjacentHTML('beforeend',CHEV);
    const ul=document.createElement('div');ul.className='nav-sub';
    ul.setAttribute('aria-label',EN?en:pt);
    for(const [shref,spt,sen,sico] of sub){
      const s2=document.createElement('a');s2.href=shref;s2.className='nav-sub-link';
      s2.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+sico+'</svg><span></span>';
      s2.lastChild.textContent=EN?sen:spt;
      ul.append(s2);
    }
    wrap.append(a,ul);list.append(wrap);continue;
  }
  list.append(a);
}
const langs=()=>I&&typeof I.languages==='function'?Object.entries(I.languages()):[['pt-BR',{name:'Português (Brasil)'}],['en',{name:'English'}]];
const cur=(I&&I.lang)||'pt-BR';
const nameOf=code=>{const f=langs().find(x=>x[0]===code);return(f&&f[1]&&f[1].name)||code};
const box=document.createElement('div');
box.className='site-nav-lang';
const trig=document.createElement('button');
trig.type='button';
trig.className='lang-trigger';
trig.setAttribute('aria-haspopup','listbox');
trig.setAttribute('aria-expanded','false');
trig.setAttribute('aria-label',(EN?'Language: ':'Idioma: ')+nameOf(cur));
trig.innerHTML=flag(cur)+'<span class="lc-short"></span><span class="lc-full"></span>'+CHEV;
trig.querySelector('.lc-short').textContent=cur.split('-')[0].toUpperCase();
trig.querySelector('.lc-full').textContent=nameOf(cur);
const menu=document.createElement('ul');
menu.className='lang-menu';
menu.setAttribute('role','listbox');
menu.setAttribute('aria-label',EN?'Language':'Idioma');
const fill=()=>{
  menu.textContent='';
  for(const [code,info] of langs()){
    const li=document.createElement('li');
    li.setAttribute('role','presentation');
    const b=document.createElement('button');
    b.type='button';
    b.className='lang-opt';
    b.setAttribute('role','option');
    b.setAttribute('aria-selected',String(code===cur));
    b.dataset.code=code;
    b.innerHTML=flag(code)+'<span></span>';
    b.lastChild.textContent=(info&&info.name)||code;
    b.addEventListener('click',()=>{closeLang();if(I&&code!==I.lang)I.set(code)});
    li.append(b);
    menu.append(li);
  }
};
const opts=()=>[...menu.querySelectorAll('.lang-opt')];
const openLang=()=>{fill();box.classList.add('open');trig.setAttribute('aria-expanded','true');setTimeout(()=>{const o=opts();(o.find(x=>x.dataset.code===cur)||o[0]).focus()},30)};
const closeLang=focus=>{box.classList.remove('open');trig.setAttribute('aria-expanded','false');if(focus)trig.focus()};
trig.addEventListener('click',()=>box.classList.contains('open')?closeLang():openLang());
trig.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();openLang()}});
menu.addEventListener('keydown',e=>{const o=opts(),i=o.indexOf(document.activeElement);if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeLang(true)}else if(e.key==='ArrowDown'){e.preventDefault();o[(i+1)%o.length].focus()}else if(e.key==='ArrowUp'){e.preventDefault();o[(i-1+o.length)%o.length].focus()}else if(e.key==='Tab')closeLang()});
document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))closeLang()});
box.append(trig,menu);
list.append(box);
nav.append(btn,list);
header.append(nav);
const label=open=>btn.setAttribute('aria-label',EN?(open?'Close menu':'Open menu'):(open?'Fechar menu':'Abrir menu'));
const set=open=>{nav.classList.toggle('is-open',open);btn.setAttribute('aria-expanded',String(open));label(open);if(!open)closeLang()};
label(false);
btn.addEventListener('click',()=>set(!nav.classList.contains('is-open')));
document.addEventListener('pointerdown',e=>{if(nav.classList.contains('is-open')&&!nav.contains(e.target))set(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open')&&!box.classList.contains('open')){set(false);btn.focus()}});
list.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
})();
(()=>{
  if(!document.querySelector('body>header'))return;
  if(!document.querySelector('link[href*="discord-card.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='css/discord-card.css?v=2';document.head.append(l)}
  if(!document.querySelector('script[src*="discord-card.js"]')){const s=document.createElement('script');s.src='js/discord-card.js?v=2';s.defer=true;document.head.append(s)}
})();
// Rodapé do site: monta o mesmo rodapé em todas as páginas.
(()=>{'use strict';
const f=document.querySelector('body footer, main footer');
if(!f||f.classList.contains('site-footer'))return;
const EN=!!(window.I18N&&window.I18N.lang==='en');
const T=(pt,en)=>EN?en:pt;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const link=(href,txt,cls)=>{const a=el('a',cls,txt);a.href=href;return a};
f.textContent='';
f.classList.add('site-footer');
const top=el('div','sf-top');
const brand=el('div','sf-brand');
const home=link('index.html','', 'sf-logo');home.setAttribute('aria-label','Deadlove');
const mk=new Image();mk.src='assets/logo-deadlove.svg';mk.alt='';mk.className='sf-mark';mk.loading='lazy';const nm=new Image();nm.src='assets/logoname-deadlove.svg';nm.alt='Deadlove';nm.className='sf-name';nm.loading='lazy';home.append(mk,nm);
brand.append(home,el('p','sf-tag',T('Builds, guias e counters de Deadlock com dados de partidas reais.','Deadlock builds, guides and counters from real match data.')));
const col=(title,items)=>{const c=el('div','sf-col');c.append(el('span','sf-h',title));const u=el('div','sf-links');items.forEach(([h,t])=>u.append(link(h,t)));c.append(u);return c};
const cols=el('div','sf-cols');
cols.append(
  col(T('Explorar','Explore'),[['index.html#heroes',T('Heróis','Heroes')],['itens.html',T('Itens','Items')],['draft.html','Counter draft'],['tierlist.html','Tier list'],['patches.html','Patch notes']]),
  col(T('Joguinhos','Mini games'),(window.DL_GAMES||[]).map(([h,pt,en])=>[h,T(pt,en)]))
);
const com=el('div','sf-col');com.append(el('span','sf-h',T('Comunidade','Community')));
const dc=link('https://discord.gg/m7JECUuM2W','Discord','sf-discord');dc.target='_blank';dc.rel='noopener';
dc.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.6 5.3A17 17 0 0 0 15.4 4l-.5 1a15.7 15.7 0 0 0-5.8 0l-.5-1a17 17 0 0 0-4.2 1.3C1.7 9.3 1 13.2 1.3 17a17 17 0 0 0 5.2 2.6l1.1-1.7a11 11 0 0 1-1.7-.8l.4-.3a12.2 12.2 0 0 0 11.4 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.7a17 17 0 0 0 5.2-2.6c.4-4.5-.7-8.3-3.1-11.7zM8.5 14.7c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1zm7 0c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1z"/></svg>');
com.append(dc);cols.append(com);
top.append(brand,cols);
const bot=el('div','sf-bottom');
bot.append(el('span','sf-legal','© '+new Date().getFullYear()+' Deadlove · '+T('Projeto independente, sem vínculo com a Valve.','Independent project, not affiliated with Valve.')));
const leg=el('div','sf-legal-links');leg.append(link('privacidade.html',T('Privacidade','Privacy')),link('termos.html',T('Termos','Terms')));
bot.append(leg);
f.append(top,bot);
})();
