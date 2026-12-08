// Gera o site estático em docs/ a partir de src/. Sem dependências: `node build.mjs`.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SRC = 'src', OUT = 'docs';
const ler = (p) => readFileSync(join(SRC, p), 'utf8');
const json = (p) => JSON.parse(ler(p));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonSeguro = (o) => JSON.stringify(o).replace(/</g, '\\u003c'); // evita fechar <script> por engano
const dataBR = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
const emBreve = (nome) => 'em-breve.html?s=' + encodeURIComponent(nome);

const servicos = json('data/servicos.json');
const linhas = json('data/linhas.json');
const noticias = json('data/noticias.json');
const POR_PAGINA = 3;

const partials = { head: ler('partials/head.html'), header: ler('partials/header.html'), footer: ler('partials/footer.html') };

// Blocos gerados a partir dos dados
const urlServico = (s) => s.url || emBreve(s.nome);
const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cardServico = (s) =>
  `<li class="card"><a href="${esc(urlServico(s))}"><span class="ico" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" focusable="false">${s.ico}</svg></span><strong>${esc(s.nome)}</strong><p>${esc(s.desc)}</p></a></li>`;
const cardsServicos = servicos.map(cardServico).join('\n          ');
const temas = [...new Set(servicos.map((s) => s.tema))];
const servicosPorTema = temas.map((t) =>
  `<section class="tema-bloco" id="${slug(t)}" aria-labelledby="h-${slug(t)}"><h2 id="h-${slug(t)}">${esc(t)}</h2><ul class="grade-servicos">${servicos.filter((s) => s.tema === t).map(cardServico).join('')}</ul></section>`).join('\n      ');
const mapaServicos = Object.fromEntries(servicos.map((s) => [s.nome, { tema: s.tema, slug: slug(s.tema) }]));
const menuServicos = temas.map((t) =>
  `<h2>${esc(t)}</h2><ul>${servicos.filter((s) => s.tema === t).map((s) => `<li><a href="${esc(urlServico(s))}">${esc(s.nome)}</a></li>`).join('')}</ul>`).join('\n              ');
const dadosBusca = [
  ...servicos.map((s) => ({ t: s.nome, tipo: 'Serviço', u: urlServico(s), k: s.kw })),
  ...linhas.map((l) => ({ t: `Linha ${l.cod} — ${l.bairro}`, tipo: 'Linha de ônibus', u: `horarios.html#linha=${l.cod}`, k: [l.bairro, l.regiao, ...l.passa].join(' ') })),
  ...noticias.map((n) => ({ t: n.titulo, tipo: 'Notícia', u: `noticia-${n.id}.html`, k: n.categoria }))
];
const cardNoticia = (n, nivel = 3) =>
  `<li class="noticia"><img src="img/noticia-${n.img}.svg" width="640" height="360" alt="${esc(n.alt)}" loading="lazy"><div class="corpo"><span class="tag">${esc(n.categoria)}</span> <time class="meta" datetime="${n.data}">· ${dataBR(n.data)}</time><h${nivel}><a href="noticia-${n.id}.html">${esc(n.titulo)}</a></h${nivel}></div></li>`;

function montar(html, meta) {
  const sub = (s) => s
    .replace(/\{\{cur:(\w+)\}\}/g, (_, k) => (meta.nav === k ? ' aria-current="page"' : ''))
    .replace(/\{\{menu_servicos\}\}/g, menuServicos)
    .replace(/\{\{title\}\}/g, esc(meta.title))
    .replace(/\{\{description\}\}/g, esc(meta.description || ''));
  let corpo = html
    .replace(/\{\{> head\}\}/g, () => sub(partials.head))
    .replace(/\{\{> header\}\}/g, () => sub(partials.header))
    .replace(/\{\{> footer\}\}/g, () => partials.footer.replace(/\{\{scripts\}\}/g, (meta.scripts || []).map((s) => `<script src="js/${s}"></script>`).join('\n  ')))
    .replace(/\{\{cards_servicos\}\}/g, () => cardsServicos)
    .replace(/\{\{cards_noticias_home\}\}/g, () => noticias.slice(0, 3).map((n) => cardNoticia(n, 3)).join('\n          '))
    .replace(/\{\{dados_busca\}\}/g, () => jsonSeguro(dadosBusca))
    .replace(/\{\{dados_linhas\}\}/g, () => jsonSeguro(linhas))
    .replace(/\{\{mapa_servicos\}\}/g, () => jsonSeguro(mapaServicos))
    .replace(/\{\{servicos_por_tema\}\}/g, () => servicosPorTema);
  return sub(corpo);
}

function pagina(nome, html) { writeFileSync(join(OUT, nome), html); }
function meta(html) {
  const m = html.match(/^<!--meta (\{.*?\}) -->\s*/s);
  if (!m) throw new Error('Página sem bloco <!--meta {...} -->');
  return [JSON.parse(m[1]), html.slice(m[0].length)];
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const d of ['css', 'js', 'img']) cpSync(join(SRC, d), join(OUT, d), { recursive: true });
writeFileSync(join(OUT, '.nojekyll'), '');

// Páginas simples
for (const f of readdirSync(join(SRC, 'pages'))) {
  const [m, html] = meta(ler('pages/' + f));
  pagina(f, montar(html, m));
}

// Notícias paginadas (links compartilháveis: noticias.html, noticias-2.html, ...)
const total = Math.ceil(noticias.length / POR_PAGINA);
const [mLista, tLista] = meta(ler('templates/noticias.html'));
for (let p = 1; p <= total; p++) {
  const itens = noticias.slice((p - 1) * POR_PAGINA, p * POR_PAGINA).map((n) => cardNoticia(n, 2)).join('\n          ');
  const href = (n) => (n === 1 ? 'noticias.html' : `noticias-${n}.html`);
  const nav = Array.from({ length: total }, (_, i) => i + 1).map((n) =>
    `<li>${n === p ? `<span class="pag atual" aria-current="page"><span class="sr-only">Página </span>${n}</span>` : `<a class="pag" href="${href(n)}"><span class="sr-only">Página </span>${n}</a>`}</li>`).join('');
  const prev = p > 1 ? `<a class="pag" href="${href(p - 1)}" rel="prev">← Anterior</a>` : '';
  const next = p < total ? `<a class="pag" href="${href(p + 1)}" rel="next">Próxima →</a>` : '';
  const html = tLista.replace('{{itens}}', () => itens).replace('{{paginacao}}', () => `${prev}<ol class="pag-lista">${nav}</ol>${next}`).replace('{{pagina}}', String(p)).replace('{{total}}', String(total));
  pagina(href(p), montar(html, { ...mLista, title: p === 1 ? mLista.title : `${mLista.title} — página ${p}` }));
}

// Página de cada notícia
const [mNot, tNot] = meta(ler('templates/noticia.html'));
for (const n of noticias) {
  const html = tNot
    .replace(/\{\{n_titulo\}\}/g, () => esc(n.titulo)).replace(/\{\{n_cat\}\}/g, () => esc(n.categoria))
    .replace(/\{\{n_data\}\}/g, dataBR(n.data)).replace(/\{\{n_iso\}\}/g, n.data)
    .replace(/\{\{n_img\}\}/g, String(n.img)).replace(/\{\{n_alt\}\}/g, () => esc(n.alt))
    .replace(/\{\{n_corpo\}\}/g, () => n.corpo.map((p) => `<p>${esc(p)}</p>`).join('\n          '));
  pagina(`noticia-${n.id}.html`, montar(html, { ...mNot, title: n.titulo, description: n.resumo }));
}
console.log(`Site gerado em ${OUT}/ (${readdirSync(OUT).filter((f) => f.endsWith('.html')).length} páginas HTML)`);
