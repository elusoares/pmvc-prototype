# Redesign acessível do portal da Prefeitura de Vitória da Conquista (versão final)

Projeto da pós-graduação em Desenvolvimento Web. Redesign centrado no cidadão, com foco em
design de interação, de navegação e de interface. **Não é o site oficial da Prefeitura**;
todo o conteúdo (linhas, horários e notícias) é fictício.

## Escopo
- Página inicial (busca com sugestões, serviços mais acessados, notícias)
- Horários e itinerários de ônibus (busca, filtros, dia, sentido, tabela e itinerário)
- Notícias (lista paginada e página de cada notícia)
- Declaração de acessibilidade e mapa do site
- As demais áreas levam a uma página de aviso ("em breve")

## Como rodar
Requer Node.js (sem dependências).

```bash
node build.mjs                    # gera o site estático em docs/
cd docs && python3 -m http.server 8765
# abra http://localhost:8765
```

## Estrutura
- `src/pages` e `src/templates`: páginas; `src/partials`: cabeçalho, rodapé e `<head>` (fonte única)
- `src/data`: serviços, linhas de ônibus e notícias (JSON)
- `src/css`, `src/js`, `src/img`: estilos, scripts e imagens
- `docs/`: saída gerada (HTML estático, o que o validador W3C e o Lighthouse avaliam)
- `PENDENCIAS.md`: lista de pendências do projeto

Depois de mudar qualquer arquivo em `src/`, rode `node build.mjs` de novo.

## Publicação (GitHub Pages)
Em *Settings → Pages*, escolha a branch principal e a pasta `/docs`. Os caminhos são relativos,
então funciona em subpasta (`usuario.github.io/repositorio/`).

## Decisões de acessibilidade
- Link "Ir para o conteúdo principal" como primeiro elemento focável
- Um `<h1>` por página, hierarquia de títulos sem saltos
- Menu e sugestões da busca operáveis só pelo teclado (`aria-expanded`, `aria-controls`, combobox/listbox)
- Foco sempre visível; alvos de toque de pelo menos 44px
- Tabela de horários com `<th scope>`; itinerário em lista ordenada
- Alto contraste e ajuste de fonte nativos (não dependem de plugin), com preferência lembrada
- URL por linha (`horarios.html#linha=R06&dia=sab&sentido=volta`) e botão Voltar do navegador funcionando
- Respeita `prefers-reduced-motion`; sem carrossel automático

## Testes
Ainda não executados nesta versão. Ver a seção "Testes" em `PENDENCIAS.md`.
