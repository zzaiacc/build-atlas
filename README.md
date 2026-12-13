# Deadlove

Site de builds de Deadlock. Cada herói tem uma página (`hero.html?hero=ID`) com as builds dos jogadores do topo do ranking, fichas e guias dos itens e as habilidades. Projeto independente, sem vínculo com a Valve.

## Publicação

Site estático publicado no Cloudflare (configuração em `wrangler.jsonc`). A raiz pública é a pasta do repositório; o que não deve ir para o ar está em `.assetsignore`. Sem credenciais no navegador.

## Estrutura

| Pasta / arquivo | O que tem |
|---|---|
| `*.html` | Páginas: `index`, `hero`, `itens`, `tierlist`, `draft`, `patches`, `termos`, `privacidade` |
| `css/`, `js/` | Estilos e scripts das páginas |
| `assets/` | Logo, fontes, imagens dos heróis (`heroes/`, em WebP), tipografia dos nomes e vídeos das habilidades (`ability-videos/ID_SLOT.mp4`) |
| `data/` | JSONs lidos pelo site, gerados pelos workflows. `data/auditoria/` guarda só logs e não vai para o ar |
| `i18n/` | Traduções (inglês) |
| `scripts/` | Scripts Python dos workflows. Textos escritos à mão dos itens: `scripts/textos_itens/` (pt) e `scripts/textos_itens_en/` (en) |
| `heroes.json`, `hero-palettes.json` | Lista de heróis e cores de cada um |

## Workflows (`.github/workflows/`)

**Diários:** `herois-diario` (builds de cada herói), `habilidades`, `guias-en`, `counters`, `tierlist`, `piloto-rank` (itens por rank), `top-builds`, `top-players`, `melhor-build`, `patch-notes` + `traduzir-patches`, `discord-daily-build`.

**Rodar à mão quando precisar:**
- `novo-heroi`: prepara um herói novo.
- `cortar-marca`: corta a marca d'água de vídeos em `assets/ability-videos/`.
- `ligar-guias-manuais` / `ligar-guias-manuais-en`: levam os textos escritos à mão para os guias.
- `tipografia`, `heroi-miniaturas`, `png-para-webp`: processam imagens novas (também rodam sozinhos quando os arquivos mudam).
- `discord-postar-regras`: posta as regras no Discord.

Quando uma consulta falha, os workflows mantêm os últimos dados válidos.

## Seleção dos jogadores

Para cada herói, o script pega jogadores dos rankings regionais e os ordena por patente, uso e taxa de vitória recentes. Só entram builds atualizadas na janela configurada (60 dias por padrão). Quando faltam builds, entram autores da comunidade, marcados como menos confiáveis.

## Identidade

Logo cósmico em `assets/logo-deadlove.svg` e `assets/favicon-deadlove.svg`. Não alterar os símbolos oficiais de itens, almas, heróis e ranks.

## Limitações

- Builds públicas não comprovam uso em partida nem identidade pessoal.
- Nomes e efeitos dos itens vêm em inglês do catálogo da API; a tradução ainda está pendente.
- Itens sem texto escrito à mão mostram um aviso de que a análise ainda não foi escrita.
