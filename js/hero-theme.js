(()=>{'use strict';
const T={50:'#0c1710',81:'#130e22',6:'#090e18',77:'#1a0a0d',88:'#15151c',15:'#180f09',16:'#180916',72:'#181209',78:'#180f09',76:'#070d09',11:'#181009',64:'#180909',69:'#181209',13:'#180f09',20:'#0c120e',1:'#180d09',12:'#091518',14:'#181009',17:'#091817',31:'#10111a',4:'#091812',67:'#091814',8:'#091218',60:'#090d18',2:'#181308',3:'#0b0d17',7:'#170b10',10:'#170a10',18:'#17100b',19:'#180a0b',25:'#0d1018',27:'#0c0d1a',35:'#0c170b',52:'#160b17',58:'#17120b',63:'#0a0a0b',65:'#170d0b',66:'#0d170b',79:'#0b1017',80:'#0f1113',84:'#170f0b',85:'#0a130d',86:'#120a1c',87:'#170d0b'};window.__readyHeroes=Object.keys(T).map(Number);
const p=location.pathname;let id=null;
if(/\/pocket(\.html)?\/?$/.test(p))id=50;
else if(document.documentElement.getAttribute('data-hero-page'))id=Number(document.documentElement.getAttribute('data-hero-page'));
else if(/\/(hero)(\.html)?\/?$/.test(p)){const r=(document.documentElement.getAttribute('data-hero-page')||new URLSearchParams(location.search).get('hero'));if(r&&/^[0-9]+$/.test(r))id=Number(r)}
if(!T[id])return;
document.documentElement.dataset.hero=String(id);
if(document.readyState==='loading')document.write('<link rel="stylesheet" href="css/hero-theme-novos.css?v=2">');
let m=document.querySelector('meta[name="theme-color"]');
if(!m){m=document.createElement('meta');m.name='theme-color';document.head.append(m)}
m.content=T[id];
})();
