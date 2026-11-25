const PLAYERS=[{name:'lymriee',account_id:1130169492},{name:'blue space',account_id:839036325},{name:'Friiedys',account_id:299442935},{name:'Lickel',account_id:1041277404}];
export default async function handler(request){
 if(request.method!=='GET')return new Response('Method not allowed',{status:405,headers:{Allow:'GET'}});
 const started_at=new Date().toISOString();
 const players=await Promise.all(PLAYERS.map(async player=>{
  const url=new URL('https://api.deadlock-api.com/v1/builds');
  for(const [key,value]of Object.entries({hero_id:50,author_id:player.account_id,only_latest:true,limit:100}))url.searchParams.set(key,String(value));
  const result={...player,source_url:url.href,requested_at:new Date().toISOString()};
  try{
   const response=await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(8000)});
   result.http_status=response.status;
   if(!response.ok)return {...result,status:'http_error',builds:[],error:'A API respondeu HTTP '+response.status};
   const text=await response.text();
   if(text.length>4000000)return {...result,status:'response_too_large',builds:[],error:'Resposta acima do limite de coleta.'};
   const data=JSON.parse(text);
   if(!Array.isArray(data))return {...result,status:'schema_error',builds:[],error:'Formato inesperado: a lista de builds não foi recebida.'};
   const builds=data.filter(entry=>{
    const b=entry?.hero_build;
    return b&&b.hero_id===50&&b.author_account_id===player.account_id&&!b.development_build&&Array.isArray(b.details?.mod_categories)&&b.details.mod_categories.some(c=>Array.isArray(c.mods)&&c.mods.some(m=>Number.isInteger(m.ability_id)));
   });
   return {...result,status:builds.length?'candidates_found':'no_matching_build_in_response',returned_count:data.length,possibly_truncated:data.length>=100,builds};
  }catch(error){return {...result,status:'request_failed',builds:[],error:error?.name==='TimeoutError'?'Tempo limite na consulta à API.':'Não foi possível obter ou interpretar a resposta da API.'}}
 }));
 const payload={schema_version:1,purpose:'Coleta de builds candidatas dos outros quatro jogadores de Pocket; não publica ou seleciona builds automaticamente.',hero_id:50,started_at,completed_at:new Date().toISOString(),identity_note:'Contas candidatas da coleta enviada. Correspondência de author_account_id não comprova identidade pessoal nem uso da build nas partidas.',selection_note:'Resultados limitados a 100 registros por conta. Falha de consulta ou lista sem correspondência não prova inexistência de build pública.',players};
 const body=JSON.stringify(payload);
 if(body.length>4500000)return Response.json({error:'Coleta excedeu o limite de tamanho. Nenhuma build foi publicada.'},{status:502});
 const complete=players.every(p=>p.status==='candidates_found');
 return new Response(body,{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=0, must-revalidate','Netlify-CDN-Cache-Control':complete?'public, s-maxage=600':'public, s-maxage=60','X-Content-Type-Options':'nosniff'}});
}
