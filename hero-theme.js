(()=>{'use strict';
const T={50:'#0c1710',81:'#130e22',6:'#180e09',77:'#1a0a0d',88:'#15151c',15:'#180f09',16:'#180916',72:'#181209',78:'#180f09',76:'#070d09',11:'#181009',64:'#180909',69:'#181209',13:'#180f09',20:'#180f09',1:'#180d09',12:'#091518',14:'#181009',17:'#091817',31:'#180d09',4:'#091812',67:'#091814',8:'#091218',60:'#090d18'};window.__readyHeroes=Object.keys(T).map(Number);
const p=location.pathname;let id=null;
if(/\/pocket(\.html)?\/?$/.test(p))id=50;
else if(/\/(hero|piloto-abrams)(\.html)?\/?$/.test(p)){const r=new URLSearchParams(location.search).get('hero');if(r&&/^[0-9]+$/.test(r))id=Number(r)}
if(!T[id])return;
document.documentElement.dataset.hero=String(id);
let m=document.querySelector('meta[name="theme-color"]');
if(!m){m=document.createElement('meta');m.name='theme-color';document.head.append(m)}
m.content=T[id];
})();
