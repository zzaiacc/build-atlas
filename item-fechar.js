(()=>{'use strict';
const st=document.createElement('style');
st.textContent='#pr-item #pr-item-close{z-index:5;touch-action:manipulation;-webkit-tap-highlight-color:transparent;cursor:pointer}';
document.head.append(st);
function shut(){
  const d=document.getElementById('pr-item');
  if(!d||!d.open)return;
  if(typeof d.close==='function')d.close();else d.removeAttribute('open');
}
function onX(e){
  const d=document.getElementById('pr-item');
  if(!d||!d.open)return false;
  const t=e.target;
  if(t&&t.closest&&t.closest('#pr-item-close'))return true;
  const b=document.getElementById('pr-item-close');
  if(!b)return false;
  const r=b.getBoundingClientRect();
  return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
}
document.addEventListener('pointerup',e=>{if(onX(e)){e.preventDefault();shut()}},true);
document.addEventListener('click',e=>{if(onX(e)){e.preventDefault();shut()}},true);
})();
