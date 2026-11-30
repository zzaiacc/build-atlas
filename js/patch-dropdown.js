(()=>{'use strict';
const root=document.getElementById('pn-root');
if(!root)return;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function upgrade(sel){
  if(sel.dataset.dd)return;
  sel.dataset.dd='1';
  const opts=[...sel.options];
  if(!opts.length)return;
  const wrap=el('div','pn-dd');
  const btn=el('button','pn-dd-btn');
  btn.type='button';
  btn.setAttribute('aria-haspopup','listbox');
  btn.setAttribute('aria-expanded','false');
  btn.setAttribute('aria-label',sel.getAttribute('aria-label')||'Patch');
  const cur=el('span','pn-dd-cur');
  const ul=el('ul','pn-dd-list');
  ul.setAttribute('role','listbox');
  ul.hidden=true;
  let idx=Math.max(0,sel.selectedIndex);
  cur.textContent=opts[idx].textContent;
  btn.append(cur,el('span','pn-dd-chev'));
  const items=opts.map((o,i)=>{
    const li=el('li','',o.textContent);
    li.setAttribute('role','option');
    li.tabIndex=-1;
    li.setAttribute('aria-selected',String(i===idx));
    if(i===idx)li.className='is-on';
    li.addEventListener('click',()=>pick(i));
    ul.append(li);
    return li;
  });
  function open(){ul.hidden=false;btn.setAttribute('aria-expanded','true');items[idx].focus();items[idx].scrollIntoView({block:'nearest'})}
  function close(back){ul.hidden=true;btn.setAttribute('aria-expanded','false');if(back)btn.focus()}
  function pick(i){
    close(true);
    if(i===sel.selectedIndex)return;
    sel.selectedIndex=i;
    sel.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function go(i){idx=Math.max(0,Math.min(items.length-1,i));items[idx].focus();items[idx].scrollIntoView({block:'nearest'})}
  btn.addEventListener('click',()=>{if(ul.hidden)open();else close(true)});
  btn.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open()}});
  ul.addEventListener('keydown',e=>{
    const k=e.key;
    if(k==='ArrowDown'){e.preventDefault();go(idx+1)}
    else if(k==='ArrowUp'){e.preventDefault();go(idx-1)}
    else if(k==='Home'){e.preventDefault();go(0)}
    else if(k==='End'){e.preventDefault();go(items.length-1)}
    else if(k==='Enter'||k===' '){e.preventDefault();pick(idx)}
    else if(k==='Escape'){e.preventDefault();close(true)}
    else if(k==='Tab')close(false);
  });
  const outside=e=>{
    if(!wrap.isConnected){document.removeEventListener('pointerdown',outside);return}
    if(!ul.hidden&&!wrap.contains(e.target))close(false);
  };
  document.addEventListener('pointerdown',outside);
  wrap.append(btn,ul);
  sel.hidden=true;
  sel.after(wrap);
}
function scan(){const s=root.querySelector('select.pn-select');if(s)upgrade(s)}
new MutationObserver(scan).observe(root,{childList:true,subtree:true});
scan();
})();
