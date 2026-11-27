(()=>{
'use strict';
if(!document.body||document.body.dataset.portal!=='hero')return;
const raw=new URLSearchParams(location.search).get('hero');
if(!raw||!/^[0-9]+$/.test(raw))return;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let ids=null,queued=false;
const style=document.createElement('style');
style.textContent='.guia-extra ul{margin:.35rem 0 0;padding-left:1.15rem}.guia-extra li{margin:.3rem 0}.guia-extra a{color:inherit;text-decoration:underline;text-underline-offset:2px}';
document.head.append(style);
const list=a=>'<ul>'+a.join('')+'</ul>';
function scan(){
queued=false;
if(!ids)return;
const dlg=document.querySelector('dialog[open]');
const pane=dlg&&dlg.querySelector('[data-pane="guide"]');
if(!pane||pane.querySelector('.guia-extra'))return;
const name=dlg.querySelector('h2')?.textContent;
const id=ids[name];
const g=window.__itemGuides?.heroes?.[raw]?.[id];
if(!g||!g.manual)return;
const parts=[];
if(Array.isArray(g.dados)&&g.dados.length)parts.push('<div class="guide-block"><h3>DADOS DO JOGO E DO TOP 5</h3>'+list(g.dados.map(t=>'<li>'+E(t)+'</li>'))+'</div>');
if(g.inferencia)parts.push('<div class="guide-block"><h3>LEITURA DO DEADLOVE (INFERÊNCIA)</h3><p>'+E(g.inferencia)+'</p></div>');
if(Array.isArray(g.fontes)&&g.fontes.length)parts.push('<div class="guide-block"><h3>FONTES</h3>'+list(g.fontes.map(f=>'<li>'+(/^https:\/\//.test(f.u||'')?'<a href="'+E(f.u)+'" target="_blank" rel="noopener noreferrer">'+E(f.t)+'</a>':E(f.t))+'</li>'))+'</div>');
if(!parts.length)return;
const box=document.createElement('div');
box.className='guia-extra';
box.innerHTML=parts.join('');
const note=pane.querySelector(':scope > .source-note');
if(note)pane.insertBefore(box,note);else pane.append(box);
}
function schedule(){
if(queued)return;
queued=true;
requestAnimationFrame(scan);
}
fetch('data/heroes/'+raw+'.json').then(r=>r.ok?r.json():null).then(j=>{
if(!j||!j.items)return;
ids={};
for(const [id,it] of Object.entries(j.items))if(it&&it.name&&ids[it.name]==null)ids[it.name]=id;
schedule();
}).catch(()=>{});
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
})();
