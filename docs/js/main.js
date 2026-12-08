// Comportamentos compartilhados: preferências de leitura e menu acessível.
(function () {
  var html = document.documentElement;

  // Região de anúncios para leitores de tela (status, sem roubar o foco)
  var anuncio = document.createElement('div');
  anuncio.className = 'sr-only';
  anuncio.setAttribute('role', 'status');
  document.body.appendChild(anuncio);
  function anunciar(t) { anuncio.textContent = ''; setTimeout(function () { anuncio.textContent = t; }, 50); }

  // Busca compartilhada entre páginas: palavras genéricas não identificam um item
  // ("horário de ônibus no Brasil" deve achar a linha do Brasil).
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var GENERICAS = ['horario', 'horarios', 'onibus', 'linha', 'linhas', 'itinerario', 'itinerarios',
    'de', 'do', 'da', 'dos', 'das', 'para', 'no', 'na', 'o', 'a', 'e', 'bairro', 'consultar', 'ver', 'qual', 'que', 'passa'];
  function termos(q) {
    return norm(q).split(/[^a-z0-9]+/).filter(function (t) { return t && GENERICAS.indexOf(t) === -1; });
  }
  window.PMVC = { norm: norm, termos: termos };

  // Preferências lembradas no navegador
  try {
    if (localStorage.getItem('contraste') === '1') html.classList.add('alto-contraste');
    var f = localStorage.getItem('fonte');
    if (f) html.classList.add(f);
  } catch (e) { /* armazenamento indisponível: segue sem lembrar */ }

  var btnContraste = document.getElementById('btn-contraste');
  if (btnContraste) {
    btnContraste.setAttribute('aria-pressed', String(html.classList.contains('alto-contraste')));
    btnContraste.addEventListener('click', function () {
      var on = html.classList.toggle('alto-contraste');
      btnContraste.setAttribute('aria-pressed', String(on));
      try { localStorage.setItem('contraste', on ? '1' : '0'); } catch (e) {}
    });
  }

  var niveis = ['', 'fonte-grande', 'fonte-maior'];
  function nivelAtual() {
    for (var i = 1; i < niveis.length; i++) if (html.classList.contains(niveis[i])) return i;
    return 0;
  }
  var nomes = ['padrão', 'grande', 'maior'];
  var menos = document.getElementById('fonte-menos'), mais = document.getElementById('fonte-mais');
  // Nos limites o botão fica aria-disabled (continua focável e anunciado)
  function atualizarBotoesFonte() {
    var n = nivelAtual();
    if (menos) menos.setAttribute('aria-disabled', String(n === 0));
    if (mais) mais.setAttribute('aria-disabled', String(n === niveis.length - 1));
  }
  function ajustarFonte(delta) {
    var atual = nivelAtual();
    var n = Math.max(0, Math.min(niveis.length - 1, atual + delta));
    if (n === atual) { anunciar('O texto já está no tamanho ' + nomes[n] + '.'); return; }
    niveis.forEach(function (c) { if (c) html.classList.remove(c); });
    if (niveis[n]) html.classList.add(niveis[n]);
    try { localStorage.setItem('fonte', niveis[n]); } catch (e) {}
    atualizarBotoesFonte();
    anunciar('Tamanho do texto: ' + nomes[n] + '.');
  }
  if (menos) menos.addEventListener('click', function () { ajustarFonte(-1); });
  if (mais) mais.addEventListener('click', function () { ajustarFonte(1); });
  atualizarBotoesFonte();

  // Menu mobile
  var btnMenu = document.getElementById('btn-menu');
  var nav = document.getElementById('nav-principal');
  if (btnMenu && nav) {
    btnMenu.addEventListener('click', function () {
      btnMenu.setAttribute('aria-expanded', String(nav.classList.toggle('aberto')));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('aberto')) {
        nav.classList.remove('aberto');
        btnMenu.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Painéis expansíveis: clique / Enter / Espaço (nunca só hover)
  var botoes = document.querySelectorAll('.nav-lista button[aria-controls]');
  function fechar(b) {
    b.setAttribute('aria-expanded', 'false');
    document.getElementById(b.getAttribute('aria-controls')).hidden = true;
  }
  botoes.forEach(function (b) {
    // Fecha quando o foco sai do item (ex.: Tab para o próximo item do menu)
    b.parentNode.addEventListener('focusout', function (e) {
      if (b.getAttribute('aria-expanded') === 'true' && e.relatedTarget && !b.parentNode.contains(e.relatedTarget)) fechar(b);
    });
    b.addEventListener('click', function () {
      var abrir = b.getAttribute('aria-expanded') !== 'true';
      botoes.forEach(fechar);
      if (abrir) {
        b.setAttribute('aria-expanded', 'true');
        document.getElementById(b.getAttribute('aria-controls')).hidden = false;
      }
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav-lista')) botoes.forEach(fechar);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var aberto = document.querySelector('.nav-lista button[aria-expanded="true"]');
    if (aberto) { fechar(aberto); aberto.focus(); }
    else if (nav && nav.classList.contains('aberto') && btnMenu) {
      nav.classList.remove('aberto'); btnMenu.setAttribute('aria-expanded', 'false'); btnMenu.focus();
    }
  });
})();
