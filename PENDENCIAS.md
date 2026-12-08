# Pendências do projeto (atualizado em 08/12/2026)

Legenda: ✅ feito na versão final · ⬜ pendente · 👥 depende de decisão do grupo

## Código

| # | Item | Situação |
|---|------|----------|
| 1 | `<h1>` sempre visível na tela de detalhe da linha | ✅ |
| 2 | URL própria por linha (`horarios.html#linha=R06&dia=sab&sentido=volta`) e botão Voltar do navegador funcionando | ✅ |
| 3 | Alto contraste cobrindo toda a interface (tema por variáveis CSS) | ✅ |
| 4 | Menu mobile fecha ao ativar um link | ✅ |
| 5 | Botão "limpar" duplicado no campo de busca | ✅ |
| 6 | Links `#` substituídos (páginas reais ou página "em breve" honesta) | ✅ |
| 7 | PDF de exemplo | 👥 trocado por botão "Imprimir tabela" (folha de estilo de impressão). Decidam se querem PDF real. |
| 8 | Página de notícias paginada e página de cada notícia | ✅ (conteúdo fictício) |
| 9 | Fotos reais nas notícias | 👥 hoje são ilustrações SVG genéricas |
| 10 | Brasão oficial da PMVC | 👥 hoje é um ícone genérico |
| 11 | Sugestões instantâneas na busca da Home | ✅ |
| 12 | Estados de carregamento e erro na tela de horários | ✅ |
| 13 | Dados reais das linhas | 👥 hoje são fictícios (`src/data/linhas.json`) |
| 14 | Favicon | ✅ |
| 15 | Cabeçalho e rodapé sem duplicação | ✅ (`build.mjs` + `src/partials`) |
| 16 | Estilo em linha removido | ✅ |
| 17 | README com execução e deploy | ✅ |

## Testes (só nesta versão final)

- ⬜ Lighthouse (Home e Horários), em desktop **e** mobile, padronizando o formato com os dados da linha de base
- ⬜ Validador W3C (Home, Horários, Notícias)
- ⬜ WAVE e axe DevTools
- ⬜ Teclado, zoom de 200%, NVDA / TalkBack, contraste (Stark) — com roteiro e prints
- ⬜ Linha de base do site original que falta: **W3C** e **axe** da PMVC

## Relatório (Google Docs)

- ⬜ Seção "Design de Interface (UI)" da Fase 3 (está só com o título)
- ⬜ Fase 4: Resultados (antes e depois)
- ⬜ Seção "Ferramentas e referências" (item 4 do enunciado)
- ⬜ Corrigir referências cruzadas entre problemas e propostas (ex.: storyboard cita O08, que não existe; breadcrumb cita N03)
- ⬜ ID `O07` aparece duas vezes na Tabela 5; coluna de impacto de `O03` está vazia
- ⬜ SEO da PMVC: 92 no texto, 90 no benchmarking
- ⬜ Storyboard do Lucas diz "uso mobile", mas o cenário é desktop com NVDA
- ⬜ Erros de digitação: "conecta.recipe.pe.gov.br", "uma possui" (persona Dona Maria)

## Entrega

- 👥 Figma: quem monta, quais telas, prints de evolução
- 👥 Identidade visual: azul e brasão oficiais ou aproximação
- 👥 Hospedagem (GitHub Pages) e quem cria o repositório
- 👥 Roteiro e divisão de falas do vídeo pitch (5 a 10 min)
- 👥 Convidar uma IA para a banca final ("algo a mais")

## Correções do protótipo incorporadas (conforme `CORRECOES.md` do protótipo, 08/12/2026)

| Correção do protótipo | Na versão final |
|---|---|
| Busca ignora palavras genéricas ("ônibus", "horário", "de"…) | ✅ `window.PMVC.termos` em `main.js`, usado em `busca.js` e `horarios.js` |
| Aviso informativo separado do erro (`.msg-info`) | ✅ `busca.js` + CSS |
| A− / A+ com nome acessível (WCAG 2.5.3), `aria-disabled` nos limites e anúncio do tamanho | ✅ `header.html`, `main.js`, CSS |
| Barra utilitária como `role="region"` e ☰ com `aria-hidden` | ✅ `header.html` |
| Painel do menu fecha ao perder o foco | ✅ `main.js` |
| Foco e destaque em verde `#a6c546` | ✅ `--focus` e `--action` |
| URL por linha e botão Voltar | já existia, com `#linha=R06&dia=sab&sentido=volta` (guarda também dia e sentido) |
| Alto contraste com textos ilegíveis | já coberto: o tema por variáveis CSS troca todas as cores de uma vez |
| Aviso para links `href="#"` | desnecessário: não há mais links `#` (viraram páginas reais ou "em breve") |
| Teste axe-core com 0 violações | ⬜ refazer na versão final |

## Validação em navegador (Chrome headless, 08/12/2026)

Rodada de verificação automática própria (script de interação via Chrome DevTools Protocol, 411 px). **Não substitui** Lighthouse, W3C, WAVE, axe, NVDA/TalkBack.

- ✅ 46 verificações passaram: busca e sugestões, A−/A+, alto contraste, menu e painéis, lista/filtros/detalhe de horários, URL por linha, botão Voltar, paginação, proteção contra HTML no parâmetro de "em breve"
- ✅ 0 erros de JavaScript/console nas 9 páginas testadas
- ✅ Sem rolagem horizontal, sem `alt` faltando, sem IDs duplicados, sem saltos de título, contraste ≥ 4,5:1 (texto comum) nas páginas testadas
- 🔧 Corrigidos nesta rodada: salto h1→h3 nas páginas de notícias, link do telefone com 31 px de altura, "☰ Menu" quebrando em duas linhas, marca de "Início" no menu desktop
- ⬜ Ainda não verificado: tablet (720–960 px), teclado real (Tab/foco) com leitor de tela, alto contraste nas páginas de notícias e "em breve", impressão da tabela
