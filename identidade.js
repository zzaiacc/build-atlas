(() => {
'use strict';
const SOUL_URL='https://assets-bucket.deadlock-api.com/assets-api-res/icons/hud/icons/icon_soul.svg';
function replaceSoul(svg){
 if(!svg.isConnected)return;
 const image=document.createElement('img');
 image.className='soul game-soul';image.src=SOUL_URL;image.alt='';
 image.setAttribute('aria-hidden','true');image.referrerPolicy='no-referrer';image.decoding='async';
 image.addEventListener('error',()=>{const text=document.createElement('span');text.className='soul-fallback';text.textContent='almas';image.replaceWith(text)},{once:true});
 svg.replaceWith(image);
}
function scan(node){
 if(!(node instanceof Element))return;
 if(node.matches('.souls svg.soul,.cost svg.soul'))replaceSoul(node);
 node.querySelectorAll('.souls svg.soul,.cost svg.soul').forEach(replaceSoul);
}
scan(document.body);
const observer=new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)scan(node)});
observer.observe(document.body,{childList:true,subtree:true});
})();
