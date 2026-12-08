// Tela de Horários de Ônibus. Dados FICTÍCIOS para o protótipo.
(function () {
  var LINHAS = [
    { cod: 'R06', bairro: 'Senhorinha Cairo', regiao: 'Zona Leste', passa: ['Av. Brumado', 'Posto de Saúde Senhorinha Cairo', 'Terminal Central'],
      ruas: ['Rua Senhorinha Cairo', 'Av. Brumado', 'Rua Gerson Sales', 'Praça do Posto de Saúde', 'Av. Lauro de Freitas', 'Terminal Central'],
      ini: 5.5, fim: 22.5, int: { util: 20, sab: 30, dom: 60 } },
    { cod: 'R09', bairro: 'Brasil', regiao: 'Zona Oeste', passa: ['Av. Juracy Magalhães', 'Posto de Saúde do Brasil', 'Centro'],
      ruas: ['Rua Brasil', 'Av. Juracy Magalhães', 'Posto de Saúde do Brasil', 'Rua Francisco Santos', 'Praça Tancredo Neves', 'Centro'],
      ini: 5, fim: 23, int: { util: 15, sab: 25, dom: 50 } },
    { cod: 'D33', bairro: 'Candeias', regiao: 'Zona Oeste', passa: ['Av. Olívia Flores', 'Shopping Boulevard', 'Centro'],
      ruas: ['Rua das Palmeiras', 'Av. Olívia Flores', 'Shopping Boulevard', 'Av. Régis Pacheco', 'Rua Siqueira Campos', 'Centro'],
      ini: 5.5, fim: 22, int: { util: 20, sab: 30, dom: 60 } },
    { cod: 'S01', bairro: 'Hospital Municipal', regiao: 'Linha Saúde', passa: ['Terminal Central', 'Hospital Municipal', 'UPA'],
      ruas: ['Terminal Central', 'Av. Lauro de Freitas', 'Rua da UPA', 'Hospital Municipal'],
      ini: 6, fim: 20, int: { util: 30, sab: 40, dom: 60 } },
    { cod: 'V12', bairro: 'Cercadinho (distrito)', regiao: 'Distritos', passa: ['BR-116', 'Entroncamento do Cercadinho', 'Terminal Central'],
      ruas: ['Povoado Cercadinho', 'BR-116', 'Entroncamento do Cercadinho', 'Av. Brumado', 'Terminal Central'],
      ini: 6, fim: 18, int: { util: 60, sab: 90, dom: 120 } }
  ];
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
  var ultimoBotao = null;

  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(min) { return pad(Math.floor(min / 60) % 24) + ':' + pad(min % 60); }

  function renderLista() {
    var q = norm(campo.value.trim());
    var achadas = LINHAS.filter(function (l) {
      var okReg = regiaoAtiva === 'todas' || l.regiao === regiaoAtiva;
      var texto = norm([l.cod, l.bairro, l.regiao, l.passa.join(' '), l.ruas.join(' ')].join(' '));
      return okReg && (!q || texto.indexOf(q) !== -1);
    });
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
    contagem.textContent = achadas.length === 0 ? 'Nenhuma linha encontrada. Tente outro bairro ou número.'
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

  function abrirDetalhe(cod) {
    atual = LINHAS.filter(function (l) { return l.cod === cod; })[0];
    document.getElementById('det-titulo').textContent = 'Linha ' + atual.cod + ' — ' + atual.bairro + ' ↔ Centro';
    document.getElementById('det-meta').textContent = 'Atualizado em dez/2026 · ' + atual.regiao;
    document.getElementById('rot-ida').textContent = 'Saída: ' + atual.bairro + ' → Centro';
    document.getElementById('rot-volta').textContent = 'Saída: Centro → ' + atual.bairro;
    document.getElementById('dia-' + diaAtual()).checked = true; // pré-seleciona o dia de hoje
    document.getElementById('sent-ida').checked = true;
    var ol = document.getElementById('itinerario');
    ol.innerHTML = '';
    atual.ruas.forEach(function (r) { var li = document.createElement('li'); li.textContent = r; ol.appendChild(li); });
    document.getElementById('link-pdf').setAttribute('aria-label', 'Baixar tabela completa da linha ' + atual.cod + ' (PDF, 420 KB)');
    renderDetalhe();
    vistaLista.hidden = true;
    detalhe.hidden = false;
    document.getElementById('det-titulo').focus();
    window.scrollTo(0, 0);
  }

  function voltar() {
    detalhe.hidden = true;
    vistaLista.hidden = false;
    if (ultimoBotao && document.body.contains(ultimoBotao)) ultimoBotao.focus();
    else document.getElementById('titulo-pagina').focus();
  }

  lista.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-cod]');
    if (b) { ultimoBotao = b; abrirDetalhe(b.getAttribute('data-cod')); }
  });
  document.getElementById('voltar').addEventListener('click', voltar);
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
  document.getElementById('link-pdf').addEventListener('click', function (e) { e.preventDefault(); });
  document.getElementById('titulo-pagina').setAttribute('tabindex', '-1');

  var inicial = new URLSearchParams(window.location.search).get('q');
  if (inicial) campo.value = inicial;
  renderLista();
})();
