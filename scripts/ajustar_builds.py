import re, sys
from pathlib import Path

p = Path('hero-builds.js')
s = p.read_text(encoding='utf-8')
if 'build-copy' in s:
    print('ja aplicado')
    sys.exit(0)

pat = re.compile(r"const about=document\.createElement\('details'\);.*?root\.append\(about\);", re.S)
if len(pat.findall(s)) != 1:
    sys.exit('Bloco Sobre esta build nao encontrado')
OLD_END = 'root.append(tools,groups);drawGroups(groups)}'
if s.count(OLD_END) != 1:
    sys.exit('Fim de render() nao encontrado')

NEW_ID = r"""const ENB=!!(window.I18N&&window.I18N.lang==='en');
const idRow=document.createElement('div');idRow.className='build-id';
const idLabel=document.createElement('span');idLabel.className='build-id-label';idLabel.textContent=ENB?'Build ID':'ID da build';
const idVal=document.createElement('code');idVal.textContent=String(build.id);
const copy=document.createElement('button');copy.type='button';copy.className='build-copy';copy.textContent=ENB?'Copy ID':'Copiar ID';
copy.onclick=async()=>{const id=String(build.id);let ok=false;try{await navigator.clipboard.writeText(id);ok=true}catch(e){const t=document.createElement('textarea');t.value=id;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch(e2){}t.remove()}copy.textContent=ok?(ENB?'Copied!':'Copiado!'):(ENB?'Select and copy':'Selecione e copie');copy.classList.toggle('ok',ok);setTimeout(()=>{copy.textContent=ENB?'Copy ID':'Copiar ID';copy.classList.remove('ok')},2000)};
idRow.append(idLabel,idVal,copy);
const idHint=document.createElement('small');idHint.className='build-id-hint';idHint.textContent=ENB?'In game: open the Build Browser and paste the ID in the search box.':'No jogo: abra o Build Browser e cole o ID na busca.';
root.append(idRow,idHint);"""

NEW_END = r"""root.append(tools,groups);drawGroups(groups);const stale2=(player.errors?.length||data.errors?.length||Date.now()-Date.parse(player.buildsAt||0)>36*3600000);const foot=document.createElement('p');foot.className='build-foot';foot.textContent=(ENB?'The order shown is a Deadlove recommendation, not a sequence observed in matches. Data refreshed daily; last attempt: ':'A ordem exibida é uma recomendação do Deadlove, não uma sequência observada em partidas. Dados atualizados diariamente; última tentativa: ')+date(data.attemptAt)+'.'+(stale2?(ENB?' Some lookups failed; the last valid records were kept.':' Algumas consultas falharam; mantivemos os últimos registros válidos.'):'');root.append(foot)}"""

s = pat.sub(lambda m: NEW_ID, s, count=1)
s = s.replace(OLD_END, NEW_END, 1)
p.write_text(s, encoding='utf-8')
print('aplicado')
