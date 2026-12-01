# Uso dos JSONs do repositorio

Gerado automaticamente. "USADO PELO SITE" = algum .js, .html ou .css cita o arquivo. 
"SO SCRIPTS/CI" = so scripts Python ou workflows citam. "PROVAVEL" = achei so parte do nome. 
"SEM REFERENCIA" = ninguem cita; nao apaga sozinho.

| Situacao | Tamanho (KB) | Arquivo | Citado por |
|---|---:|---|---|
| SEM REFERENCIA | 9.3 | scripts/textos_itens_en/h6.json | - |
| SEM REFERENCIA | 7.3 | scripts/textos_itens_en/h6_lote3b.json | - |
| SEM REFERENCIA | 4.4 | scripts/textos_itens_en/h6_lote3.json | - |
| SO SCRIPTS/CI | 1235.3 | data/counters/ (44 arquivos) | .github/workflows/counters.yml |
| SO SCRIPTS/CI | 100.6 | data/auditoria/habilidades-probe.json | .github/workflows/sonda-habilidades.yml, scripts/sonda_habilidades.py |
| SO SCRIPTS/CI | 90.3 | scripts/guias/ (9 arquivos) | .github/workflows/guias-en.yml, .github/workflows/guias-herois.yml, scripts/guias_en.py |
| SO SCRIPTS/CI | 78.0 | scripts/guias/en/ (8 arquivos) | .github/workflows/guias-en.yml, scripts/guias_en.py |
| SO SCRIPTS/CI | 67.1 | data/probe/openapi-builds.json | scripts/sonda_builds.py |
| SO SCRIPTS/CI | 65.3 | scripts/textos_itens/ (9 arquivos) | .github/workflows/ligar-guias-manuais.yml, LEIA-ME.txt, README.md, scripts/guias_manuais.py |
| SO SCRIPTS/CI | 36.9 | scripts/perfis/ (23 arquivos) | .github/workflows/aplicar-perfis.yml, .github/workflows/novo-heroi.yml, scripts/montar-temas.py, scripts/novo_heroi.py |
| SO SCRIPTS/CI | 13.8 | data/probe/amostras.json | .github/workflows/sonda-habilidades.yml, scripts/sonda_builds.py, scripts/sonda_habilidades.py |
| SO SCRIPTS/CI | 11.7 | scripts/novos/ (19 arquivos) | .github/workflows/novo-heroi.yml, scripts/novo_heroi.py |
| SO SCRIPTS/CI | 10.1 | data/auditoria/guias.json | .github/workflows/guias-herois.yml |
| SO SCRIPTS/CI | 4.3 | data/auditoria/celeste.json | .github/workflows/guias-celeste.yml |
| SO SCRIPTS/CI | 1.1 | scripts/herois-ativos.json | .github/workflows/counters.yml, .github/workflows/herois-diario.yml, .github/workflows/novo-heroi.yml, .github/workflows/piloto-rank.yml |
| SO SCRIPTS/CI | 0.0 | scripts/rostos.json | .github/workflows/heroi-miniaturas.yml, scripts/miniaturas.py |
| PROVAVEL (nome parcial no site) | 57.3 | data/probe/build-stats.json | .github/workflows/sonda-build-stats.yml, js/hero-top5.js, scripts/melhor_build.py, scripts/sonda_build_stats.py |
| USADO PELO SITE | 3566.1 | data/ (11 arquivos) | .github/workflows/aplicar-ajustes-stepper.yml, .github/workflows/auditar-guias.yml, .github/workflows/auditoria-lote-b.yml, .github/workflows/cards-herois.yml |
| USADO PELO SITE | 3254.7 | data/heroes/ (44 arquivos) | .github/workflows/guias-celeste.yml, .github/workflows/guias-herois.yml, .github/workflows/melhor-build.yml, LEIA-ME.txt |
| USADO PELO SITE | 2365.3 | data/rank-items/ (88 arquivos) | .github/workflows/piloto-rank.yml, js/data-stamp.js, js/draft.js, js/piloto-rank.js |
| USADO PELO SITE | 1645.7 | data/top-builds/ (44 arquivos) | js/hero-top5.js, scripts/top_builds.py |
| USADO PELO SITE | 247.9 | data/skills/ (44 arquivos) | .github/workflows/habilidades-extra.yml, .github/workflows/habilidades.yml, js/counter-guide.js, js/draft-skills.js |
| USADO PELO SITE | 8.2 | i18n/en.json | .github/workflows/banner.yml, .github/workflows/cards-herois.yml, .github/workflows/guias-en.yml, .github/workflows/i18n.yml |
| USADO PELO SITE | 4.2 | hero-palettes.json | .github/workflows/cards-herois.yml, js/draft.js, js/hero-portal.js, js/hero-skills.js |
| USADO PELO SITE | 1.9 | heroes.json | .github/workflows/apagar-png-herois.yml, .github/workflows/aplicar-perfis.yml, .github/workflows/guias-celeste.yml, .github/workflows/guias-en.yml |
| USADO PELO SITE | 0.1 | i18n/languages.json | .github/workflows/i18n.yml, js/i18n.js, js/site-nav.js |
| USADO PELO SITE | 0.0 | assets/heroes/faces.json | .github/workflows/heroi-miniaturas.yml, js/hero-pop.js, scripts/miniaturas.py |
