// Comportamentos compartilhados: menu acessível, ajuste de fonte, alto contraste, validação de busca,
// e aviso para links de páginas que não fazem parte do protótipo.
(function () {
  var html = document.documentElement;

  // Região de anúncios para leitores de tela (status, sem roubar o foco)
  var anuncio = document.createElement('div');
  anuncio.className = 'sr-only';
  anuncio.setAttribute('role', 'status');
  document.body.appendChild(anuncio);
  function anunciar(t) { anuncio.textContent = ''; setTimeout(function () { anuncio.textContent = t; }, 50); }

  // Preferências persistidas
  try {
    if (localStorage.getItem('contraste') === '1') html.classList.add('alto-contraste');
    var f = localStorage.getItem('fonte');
    if (f) html.classList.add(f);
  } catch (e) { /* armazenamento indisponível */ }

  var btnContraste = document.getElementById('btn-contraste');
  if (btnContraste) {
    btnContraste.setAttribute('aria-pressed', html.classList.contains('alto-contraste'));
    btnContraste.addEventListener('click', function () {
      var on = html.classList.toggle('alto-contraste');
      btnContraste.setAttribute('aria-pressed', on);
      try { localStorage.setItem('contraste', on ? '1' : '0'); } catch (e) {}
    });
  }

  // Ajuste de fonte: 3 níveis. Nos limites o botão fica aria-disabled (continua focável e anunciado).
  var niveis = ['', 'fonte-grande', 'fonte-maior'];
  var nomes = ['padrão', 'grande', 'maior'];
  var menos = document.getElementById('fonte-menos'), mais = document.getElementById('fonte-mais');
  function nivelAtual() {
    for (var i = 1; i < niveis.length; i++) if (html.classList.contains(niveis[i])) return i;
    return 0;
  }
  function atualizarBotoesFonte() {
    var n = nivelAtual();
    if (menos) menos.setAttribute('aria-disabled', n === 0 ? 'true' : 'false');
    if (mais) mais.setAttribute('aria-disabled', n === niveis.length - 1 ? 'true' : 'false');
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
      var aberto = nav.classList.toggle('aberto');
      btnMenu.setAttribute('aria-expanded', aberto);
    });
    // Fecha o menu mobile ao ativar um link de navegação
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('aberto')) {
        nav.classList.remove('aberto');
        btnMenu.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Painéis expansíveis (clique / Enter / Espaço — nunca só hover). aria-expanded + aria-controls.
  var botoes = document.querySelectorAll('.nav-lista button[aria-controls]');
  function painelDe(b) { return document.getElementById(b.getAttribute('aria-controls')); }
  function fechar(b) { b.setAttribute('aria-expanded', 'false'); painelDe(b).hidden = true; }
  botoes.forEach(function (b) {
    b.addEventListener('click', function () {
      var abrir = b.getAttribute('aria-expanded') !== 'true';
      botoes.forEach(fechar);
      if (abrir) { b.setAttribute('aria-expanded', 'true'); painelDe(b).hidden = false; }
    });
    // Fecha quando o foco sai do item (ex.: Tab para o próximo item do menu)
    b.parentNode.addEventListener('focusout', function (e) {
      if (b.getAttribute('aria-expanded') === 'true' && !b.parentNode.contains(e.relatedTarget) && e.relatedTarget) fechar(b);
    });
  });
  // Fecha ao clicar fora
  document.addEventListener('click', function (e) {
    botoes.forEach(function (b) { if (!b.parentNode.contains(e.target)) fechar(b); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var aberto = document.querySelector('.nav-lista button[aria-expanded="true"]');
    if (aberto) { fechar(aberto); aberto.focus(); }
    else if (nav && nav.classList.contains('aberto') && btnMenu) {
      nav.classList.remove('aberto'); btnMenu.setAttribute('aria-expanded', 'false'); btnMenu.focus();
    }
  });

  // Busca da Home: prevenção de erro (campo vazio não navega)
  var form = document.getElementById('form-busca');
  if (form) {
    var campo = document.getElementById('q');
    var msg = document.getElementById('erro-busca');
    var MSG_VAZIO = 'Digite uma palavra-chave ou escolha um serviço abaixo.';
    function mostrar(texto, tipo) {
      msg.textContent = texto;
      msg.className = tipo === 'erro' ? 'msg-erro' : 'msg-info';
      msg.hidden = false;
      if (tipo === 'erro') campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var termo = campo.value.trim();
      if (!termo) { mostrar(MSG_VAZIO, 'erro'); campo.focus(); return; }
      msg.hidden = true;
      campo.removeAttribute('aria-invalid');
      // Protótipo: termos de transporte, bairros, códigos de linha e pontos de referência levam à tela de horários.
      var P = window.PMVC;
      var temTermo = P && P.termos(termo).length;
      if (P && (P.eTransporte(termo) || (temTermo && P.buscar(termo).length))) {
        window.location.href = 'horarios.html?q=' + encodeURIComponent(termo);
      } else {
        mostrar('Neste protótipo, a busca funciona para horários de ônibus: tente "ônibus", um bairro (ex.: Brasil) ou o número da linha (ex.: R09).', 'info');
      }
    });
    campo.addEventListener('input', function () {
      if (campo.value.trim()) { msg.hidden = true; campo.removeAttribute('aria-invalid'); }
    });
  }

  // Links de páginas fora do escopo do protótipo (href="#"): em vez de recarregar a página sem aviso,
  // informa o usuário (heurística: visibilidade do estado do sistema).
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.hidden = true;
  document.body.appendChild(toast);
  var timer;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#"]');
    if (!a) return;
    e.preventDefault();
    toast.textContent = '“' + a.textContent.trim() + '” não faz parte deste protótipo acadêmico.';
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(function () { toast.hidden = true; }, 4000);
  });
})();
