// Tela de Horários de Ônibus. Dados FICTÍCIOS (js/dados-linhas.js).
(function () {
  var LINHAS = window.PMVC.LINHAS;
  var DIAS = { util: 'Dias úteis', sab: 'Sábado', dom: 'Domingo e feriados' };

  var lista = document.getElementById('lista-linhas');
  var campo = document.getElementById('busca-linha');
  var limpar = document.getElementById('limpar');
  var contagem = document.getElementById('contagem');
  var chips = document.querySelectorAll('.chip');
  var vistaLista = document.getElementById('vista-lista');
  var detalhe = document.getElementById('detalhe');
  var regiaoAtiva = 'todas';
  var atual = null;
  var ultimoCod = null;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(min) { return pad(Math.floor(min / 60) % 24) + ':' + pad(min % 60); }

  function renderLista() {
    var achadas = window.PMVC.buscar(campo.value.trim(), regiaoAtiva);
    lista.innerHTML = '';
    achadas.forEach(function (l) {
      var li = document.createElement('li');
      li.className = 'linha-card';
      li.innerHTML =
        '<span class="badge" aria-hidden="true">' + l.cod + '</span>' +
        '<h3>Linha ' + l.cod + ' — ' + l.bairro + ' ↔ Centro</h3>' +
        '<p class="meta">Passa por: ' + l.passa.join(', ') + '</p>' +
        '<button type="button" class="btn" data-cod="' + l.cod + '">Ver horários <span class="sr-only">da linha ' + l.cod + ' ' + l.bairro + '</span></button>';
      lista.appendChild(li);
    });
    contagem.textContent = achadas.length === 0 ? 'Nenhuma linha encontrada. Tente outro bairro, número da linha ou ponto de referência.'
      : achadas.length + (achadas.length === 1 ? ' linha encontrada' : ' linhas encontradas');
    limpar.hidden = !campo.value;
  }

  function horariosDe(l, dia, sentido) {
    var res = { Manhã: [], Tarde: [], Noite: [] };
    var deslocamento = sentido === 'volta' ? 7 : 0; // minutos, apenas para diferenciar os sentidos
    for (var m = Math.round(l.ini * 60) + deslocamento; m <= l.fim * 60; m += l.int[dia]) {
      var h = m / 60;
      var per = h < 12 ? 'Manhã' : (h < 18 ? 'Tarde' : 'Noite');
      res[per].push(m);
    }
    return res;
  }

  function diaAtual() {
    var d = new Date().getDay();
    return d === 0 ? 'dom' : (d === 6 ? 'sab' : 'util');
  }

  function renderDetalhe() {
    var l = atual;
    var dia = document.querySelector('input[name="dia"]:checked').value;
    var sent = document.querySelector('input[name="sentido"]:checked').value;
    var origem = sent === 'ida' ? l.bairro : 'Centro';
    var destino = sent === 'ida' ? 'Centro' : l.bairro;
    var grupos = horariosDe(l, dia, sent);

    var agora = new Date();
    var minAgora = agora.getHours() * 60 + agora.getMinutes();
    var proximo = null;
    if (dia === diaAtual()) {
      Object.keys(grupos).forEach(function (p) {
        grupos[p].forEach(function (m) { if (proximo === null && m >= minAgora) proximo = m; });
      });
    }

    document.getElementById('cap-tabela').textContent = 'Saídas de ' + origem + ' para ' + destino + ' — ' + DIAS[dia];
    var corpo = document.getElementById('corpo-tabela');
    corpo.innerHTML = '';
    Object.keys(grupos).forEach(function (p) {
      var tr = document.createElement('tr');
      var th = document.createElement('th'); th.scope = 'row'; th.textContent = p;
      var td = document.createElement('td');
      grupos[p].forEach(function (m) {
        var s = document.createElement('span');
        s.className = 'hora' + (m === proximo ? ' proximo' : '');
        s.textContent = fmt(m);
        if (m === proximo) {
          var oculto = document.createElement('span'); oculto.className = 'sr-only'; oculto.textContent = ' (próximo horário)';
          s.appendChild(oculto);
        }
        td.appendChild(s);
      });
      if (!grupos[p].length) td.textContent = 'Sem saídas neste período';
      tr.appendChild(th); tr.appendChild(td); corpo.appendChild(tr);
    });

    document.getElementById('resumo-prox').textContent = proximo !== null
      ? 'Próxima saída de ' + origem + ': ' + fmt(proximo) + '.'
      : (dia === diaAtual() ? 'Não há mais saídas hoje neste sentido.' : 'Horários de ' + DIAS[dia].toLowerCase() + '.');
  }

  // Mostra o detalhe. Não mexe no histórico (quem chama decide).
  function mostrarDetalhe(cod) {
    atual = LINHAS.filter(function (l) { return l.cod === cod; })[0];
    if (!atual) return false;
    ultimoCod = cod;
    document.getElementById('det-titulo').textContent = 'Linha ' + atual.cod + ' — ' + atual.bairro + ' ↔ Centro';
    document.getElementById('det-meta').textContent = 'Atualizado em dez/2026 · ' + atual.regiao;
    document.getElementById('rot-ida').textContent = 'Saída: ' + atual.bairro + ' → Centro';
    document.getElementById('rot-volta').textContent = 'Saída: Centro → ' + atual.bairro;
    document.getElementById('dia-' + diaAtual()).checked = true; // pré-seleciona o dia de hoje
    document.getElementById('sent-ida').checked = true;
    var ol = document.getElementById('itinerario');
    ol.innerHTML = '';
    atual.ruas.forEach(function (r) { var li = document.createElement('li'); li.textContent = r; ol.appendChild(li); });
    document.getElementById('det-pdf-linha').textContent = ' da linha ' + atual.cod;
    renderDetalhe();
    vistaLista.hidden = true;
    detalhe.hidden = false;
    document.title = 'Linha ' + atual.cod + ' — Horários de Ônibus — Prefeitura de Vitória da Conquista (protótipo)';
    window.scrollTo(0, 0);
    document.getElementById('det-titulo').focus();
    return true;
  }

  function mostrarLista() {
    detalhe.hidden = true;
    vistaLista.hidden = false;
    document.title = TITULO_LISTA;
    var b = ultimoCod && lista.querySelector('button[data-cod="' + ultimoCod + '"]');
    if (b) b.focus(); else document.getElementById('titulo-pagina').focus();
  }

  var TITULO_LISTA = document.title;

  // Cada linha tem endereço próprio (#linha-R06): o botão Voltar do celular volta para a lista
  // e o link da linha pode ser compartilhado.
  function codDoHash() { var m = /^#linha-([A-Za-z0-9]+)$/.exec(location.hash); return m ? m[1].toUpperCase() : null; }

  lista.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-cod]');
    if (!b) return;
    var cod = b.getAttribute('data-cod');
    history.pushState({ cod: cod }, '', '#linha-' + cod);
    mostrarDetalhe(cod);
  });
  document.getElementById('voltar').addEventListener('click', function () {
    if (history.state && history.state.cod) history.back(); // volta pela pilha, como o botão do navegador
    else { history.replaceState(null, '', location.pathname + location.search); mostrarLista(); }
  });
  window.addEventListener('popstate', function () {
    var cod = codDoHash();
    if (cod && mostrarDetalhe(cod)) return;
    mostrarLista();
  });

  document.querySelectorAll('input[name="dia"], input[name="sentido"]').forEach(function (r) { r.addEventListener('change', renderDetalhe); });
  campo.addEventListener('input', renderLista);
  limpar.addEventListener('click', function () { campo.value = ''; renderLista(); campo.focus(); });
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      regiaoAtiva = c.getAttribute('data-regiao');
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      renderLista();
    });
  });
  document.getElementById('titulo-pagina').setAttribute('tabindex', '-1');

  // Termo vindo da busca da Home: só preenche o campo se tiver algo além de palavras genéricas
  // ("ônibus", "horário de ônibus" mostram todas as linhas em vez de "nenhuma encontrada").
  var inicial = new URLSearchParams(window.location.search).get('q');
  if (inicial && window.PMVC.termos(inicial).length) campo.value = inicial;
  renderLista();

  // Abriu direto o link de uma linha (ex.: compartilhado por WhatsApp)
  var codInicial = codDoHash();
  if (codInicial) mostrarDetalhe(codInicial);
})();
