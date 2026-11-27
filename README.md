# Deadlove

Site de builds de Deadlock. Cada herói tem uma página (`hero.html?hero=ID`) com as builds dos jogadores do topo do ranking, fichas e guias dos itens e as habilidades. Projeto independente, sem vínculo com a Valve.

## Publicação

Site estático publicado no Cloudflare Pages. A raiz pública é a pasta do repositório (`zzaiacc/build-atlas`). Sem credenciais no navegador.

## Dados

- `data/heroes/ID.json`: jogadores, builds e itens de cada herói, gerados por `scripts/atualizar-heroi.py` a partir da API pública deadlock-api.com.
- Workflow `herois-diario.yml`: roda todo dia às 09h47 UTC e também pode ser rodado à mão. Quando uma consulta falha, mantém os últimos dados válidos.
- `data/item-guides.json` e `data/item-guides.en.json`: guias dos itens. Os textos escritos à mão ficam em `scripts/textos_itens/` (português) e `scripts/textos_itens_en/` (inglês) e entram nos guias por workflows próprios.
- `heroes.json` lista os heróis. `patches.html` mostra os patch notes.

## Seleção dos jogadores

Para cada herói, o script pega jogadores dos rankings regionais e os ordena por patente, uso e taxa de vitória recentes. Só entram builds atualizadas na janela configurada (60 dias por padrão). Quando faltam builds, entram autores da comunidade, marcados como menos confiáveis.

## Limitações

- Builds públicas não comprovam uso em partida nem identidade pessoal.
- Nomes e efeitos dos itens vêm em inglês do catálogo da API; a tradução ainda está pendente.
- Itens sem texto escrito à mão mostram um aviso de que a análise ainda não foi escrita.
