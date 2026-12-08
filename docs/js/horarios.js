// Tela de Horários de Ônibus. Dados FICTÍCIOS (src/data/linhas.json, embutidos no HTML no build).
// Rota no hash: #linha=R06&dia=sab&sentido=volta — permite compartilhar o link e usar o botão Voltar do navegador.
(function () {
  var DIAS = { util: 'Dias úteis', sab: 'Sábado', dom: 'Domingo e feriados' };
  var estado = document.getElementById('estado');
  var vistaLista = document.getElementById('vista-lista');
  var detalhe = document.getElementById('detalhe');
  var titulo = document.getElementById('titulo-pagina');
  var TITULO_BASE = document.title;
  var LINHAS = [];

  // ---- Estados de carregamento e erro ----
  function mostrarErro(msg) {
    estado.className = 'aviso erro'; estado.hidden = false;
    estado.textContent = msg + ' ';
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-sec'; b.textContent = 'Tentar novamente';
    b.addEventListener('click', function () { window.location.reload(); });
    estado.appendChild(b);
    vistaLista.hidden = true; detalhe.hidden = true;
  }
  try {
    LINHAS = JSON.parse(document.getElementById('dados-linhas').textContent);
    if (!Array.isArray(LINHAS) || !LINHAS.length) throw new Error('vazio');
  } catch (e) {
    mostrarErro('Não foi possível carregar as linhas de ônibus.');
    return;
  }

  var lista = document.getElementById('lista-linhas');
  var campo = document.getElementById('busca-linha');
  var limpar = document.getElementById('limpar');
  var contagem = document.getElementById('contagem');
  var chips = document.querySelectorAll('.chip');
  var regiaoAtiva = 'todas';
  var atual = null;

  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(min) { return pad(Math.floor(min / 60) % 24) + ':' + pad(min % 60); }
  function diaAtual() { var d = new Date().getDay(); return d === 0 ? 'dom' : (d === 6 ? 'sab' : 'util'); }
  function achar(cod) { return LINHAS.filter(function (l) { return l.cod === cod; })[0]; }

  // ---- Rota (hash) ----
  function lerRota() {
    var p = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    var l = achar(p.get('linha') || '');
    return {
      linha: l || null,
      dia: DIAS[p.get('dia')] ? p.get('dia') : null,
      sentido: p.get('sentido') === 'volta' ? 'volta' : 'ida'
    };
  }
  function hashDe(cod, dia, sentido) { return '#linha=' + cod + '&dia=' + dia + '&sentido=' + sentido; }
  function navegar(hash) {
    history.pushState({ app: 1 }, '', window.location.pathname + window.location.search + hash);
    render(true);
  }

  // ---- Lista ----
  function renderLista() {
    var t = window.PMVC.termos(campo.value); // ignora "ônibus", "horário", "de"...
    var achadas = LINHAS.filter(function (l) {
      var okReg = regiaoAtiva === 'todas' || l.regiao === regiaoAtiva;
      var texto = norm([l.cod, l.bairro, l.regiao, l.passa.join(' '), l.ruas.join(' ')].join(' '));
      return okReg && t.every(function (p) { return texto.indexOf(p) !== -1; });
    });
    lista.innerHTML = '';
    achadas.forEach(function (l) {
      var li = document.createElement('li'); li.className = 'linha-card';
      var badge = document.createElement('span'); badge.className = 'badge'; badge.setAttribute('aria-hidden', 'true'); badge.textContent = l.cod;
      var h = document.createElement('h3'); h.textContent = 'Linha ' + l.cod + ' — ' + l.bairro + ' ↔ Centro';
      var p = document.createElement('p'); p.className = 'meta'; p.textContent = 'Passa por: ' + l.passa.join(', ');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.setAttribute('data-cod', l.cod);
      b.appendChild(document.createTextNode('Ver horários'));
      var so = document.createElement('span'); so.className = 'sr-only'; so.textContent = ' da linha ' + l.cod + ' ' + l.bairro; b.appendChild(so);
      li.appendChild(badge); li.appendChild(h); li.appendChild(p); li.appendChild(b);
      lista.appendChild(li);
    });
    contagem.textContent = achadas.length === 0 ? 'Nenhuma linha encontrada. Tente outro bairro, número da linha ou ponto de referência.'
      : achadas.length + (achadas.length === 1 ? ' linha encontrada' : ' linhas encontradas');
    limpar.hidden = !campo.value;
  }

  // ---- Detalhe ----
  function horariosDe(l, dia, sentido) {
    var res = { 'Manhã': [], 'Tarde': [], 'Noite': [] };
    var desloc = sentido === 'volta' ? 7 : 0; // fictício: apenas diferencia os sentidos
    for (var m = Math.round(l.ini * 60) + desloc; m <= l.fim * 60; m += l.intervalo[dia]) {
      var h = m / 60;
      res[h < 12 ? 'Manhã' : (h < 18 ? 'Tarde' : 'Noite')].push(m);
    }
    return res;
  }

  function renderTabela() {
    var l = atual;
    var dia = document.querySelector('input[name="dia"]:checked').value;
    var sent = document.querySelector('input[name="sentido"]:checked').value;
    var origem = sent === 'ida' ? l.bairro : 'Centro';
    var destino = sent === 'ida' ? 'Centro' : l.bairro;
    var grupos = horariosDe(l, dia, sent);

    var agora = new Date(), minAgora = agora.getHours() * 60 + agora.getMinutes(), proximo = null;
    if (dia === diaAtual()) {
      Object.keys(grupos).forEach(function (p) {
        grupos[p].forEach(function (m) { if (proximo === null && m >= minAgora) proximo = m; });
      });
    }
    document.getElementById('cap-tabela').textContent = 'Saídas de ' + origem + ' para ' + destino + ' — ' + DIAS[dia];
    var corpo = document.getElementById('corpo-tabela'); corpo.innerHTML = '';
    Object.keys(grupos).forEach(function (p) {
      var tr = document.createElement('tr');
      var th = document.createElement('th'); th.scope = 'row'; th.textContent = p;
      var td = document.createElement('td');
      grupos[p].forEach(function (m) {
        var s = document.createElement('span'); s.className = 'hora' + (m === proximo ? ' proximo' : ''); s.textContent = fmt(m);
        if (m === proximo) { var o = document.createElement('span'); o.className = 'sr-only'; o.textContent = ' (próximo horário)'; s.appendChild(o); }
        td.appendChild(s);
      });
      if (!grupos[p].length) td.textContent = 'Sem saídas neste período';
      tr.appendChild(th); tr.appendChild(td); corpo.appendChild(tr);
    });
    document.getElementById('resumo-prox').textContent = proximo !== null
      ? 'Próxima saída de ' + origem + ': ' + fmt(proximo) + '.'
      : (dia === diaAtual() ? 'Não há mais saídas hoje neste sentido.' : 'Horários de ' + DIAS[dia].toLowerCase() + '.');
    return { dia: dia, sentido: sent };
  }

  function preencherDetalhe(rota) {
    atual = rota.linha;
    document.getElementById('det-titulo').textContent = 'Linha ' + atual.cod + ' — ' + atual.bairro + ' ↔ Centro';
    document.getElementById('det-meta').textContent = 'Atualizado em ' + atual.atualizado + ' · ' + atual.regiao;
    document.getElementById('rot-ida').textContent = 'Saída: ' + atual.bairro + ' → Centro';
    document.getElementById('rot-volta').textContent = 'Saída: Centro → ' + atual.bairro;
    document.getElementById('dia-' + (rota.dia || diaAtual())).checked = true;
    document.getElementById(rota.sentido === 'volta' ? 'sent-volta' : 'sent-ida').checked = true;
    var ol = document.getElementById('itinerario'); ol.innerHTML = '';
    atual.ruas.forEach(function (r) { var li = document.createElement('li'); li.textContent = r; ol.appendChild(li); });
    renderTabela();
    document.title = 'Linha ' + atual.cod + ' — ' + TITULO_BASE;
  }

  // ---- Renderização por rota ----
  var codAnterior = null;
  function render(moverFoco) {
    estado.hidden = true;
    var rota = lerRota();
    if (rota.linha) {
      vistaLista.hidden = true; detalhe.hidden = false;
      preencherDetalhe(rota);
      codAnterior = rota.linha.cod;
      if (moverFoco) { document.getElementById('det-titulo').focus(); window.scrollTo(0, 0); }
    } else {
      detalhe.hidden = true; vistaLista.hidden = false;
      document.title = TITULO_BASE;
      renderLista();
      if (moverFoco) {
        var b = codAnterior && lista.querySelector('button[data-cod="' + codAnterior + '"]');
        (b || titulo).focus();
      }
    }
  }

  lista.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-cod]');
    if (b) navegar(hashDe(b.getAttribute('data-cod'), diaAtual(), 'ida'));
  });
  document.getElementById('voltar').addEventListener('click', function () {
    if (history.state && history.state.app) history.back();
    else { history.replaceState(null, '', window.location.pathname + window.location.search); render(true); }
  });
  document.querySelectorAll('input[name="dia"], input[name="sentido"]').forEach(function (r) {
    r.addEventListener('change', function () {
      var v = renderTabela(); // troca de filtro não cria nova entrada no histórico
      history.replaceState(history.state, '', window.location.pathname + window.location.search + hashDe(atual.cod, v.dia, v.sentido));
    });
  });
  window.addEventListener('popstate', function () { render(true); });
  window.addEventListener('hashchange', function () { if (!history.state || !history.state.app) render(true); });

  campo.addEventListener('input', renderLista);
  limpar.addEventListener('click', function () { campo.value = ''; renderLista(); campo.focus(); });
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      regiaoAtiva = c.getAttribute('data-regiao');
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      renderLista();
    });
  });

  // Impressão: abre o itinerário para ele sair no papel
  document.getElementById('imprimir').addEventListener('click', function () { window.print(); });
  window.addEventListener('beforeprint', function () { document.getElementById('det-itinerario').open = true; });

  var q = new URLSearchParams(window.location.search).get('q');
  if (q && window.PMVC.termos(q).length) campo.value = q;
  render(false);
})();
