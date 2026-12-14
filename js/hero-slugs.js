// Gerado por scripts/gerar_seo.py. Não editar à mão.
// Endereço limpo de cada herói (/herois/pocket) e redirecionamento de hero.html?hero=N.
(()=>{'use strict';
const S={"6":"abrams","77":"apollo","88":"baba","15":"bebop","72":"billy","16":"calico","81":"celeste","78":"deadman-danny","69":"the-doorman","64":"drifter","11":"dynamo","76":"graves","17":"grey-talon","13":"haze","14":"holliday","1":"infernus","20":"ivy","12":"kelvin","4":"lady-geist","31":"lash","8":"mcginnis","63":"mina","52":"mirage","18":"mo-krill","87":"nurse-harrow","67":"paige","10":"paradox","50":"pocket","84":"rat-king","79":"rem","2":"seven","19":"shiv","80":"silver","60":"sinclair","85":"solomon","65":"venator","66":"victor","3":"vindicta","86":"violet","35":"viscous","58":"vyper","25":"warden","7":"wraith","27":"yamato"};
window.HERO_SLUG=S;
window.heroUrl=(id,hash)=>(S[id]?'/herois/'+S[id]:'/hero.html?hero='+encodeURIComponent(id))+(hash||'');
if(/\/hero(\.html)?\/?$/.test(location.pathname)){
  const q=new URLSearchParams(location.search),r=q.get('hero');
  if(r&&S[r]){q.delete('hero');const s=q.toString();location.replace('/herois/'+S[r]+(s?'?'+s:'')+location.hash)}
}
})();
