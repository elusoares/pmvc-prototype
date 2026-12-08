// Comportamentos compartilhados: menu acessível, ajuste de fonte, alto contraste, validação de busca.
(function () {
  var html = document.documentElement;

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

  var niveis = ['', 'fonte-grande', 'fonte-maior'];
  function nivelAtual() {
    for (var i = 1; i < niveis.length; i++) if (html.classList.contains(niveis[i])) return i;
    return 0;
  }
  function ajustarFonte(delta) {
    var n = Math.max(0, Math.min(niveis.length - 1, nivelAtual() + delta));
    niveis.forEach(function (c) { if (c) html.classList.remove(c); });
    if (niveis[n]) html.classList.add(niveis[n]);
    try { localStorage.setItem('fonte', niveis[n]); } catch (e) {}
  }
  var menos = document.getElementById('fonte-menos'), mais = document.getElementById('fonte-mais');
  if (menos) menos.addEventListener('click', function () { ajustarFonte(-1); });
  if (mais) mais.addEventListener('click', function () { ajustarFonte(1); });

  // Menu mobile
  var btnMenu = document.getElementById('btn-menu');
  var nav = document.getElementById('nav-principal');
  if (btnMenu && nav) {
    btnMenu.addEventListener('click', function () {
      var aberto = nav.classList.toggle('aberto');
      btnMenu.setAttribute('aria-expanded', aberto);
    });
  }

  // Fecha o menu mobile ao ativar um link de navegação
  if (nav && btnMenu) {
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.classList.contains('aberto')) {
        nav.classList.remove('aberto');
        btnMenu.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Painéis expansíveis (clique / Enter / Espaço — nunca só hover). aria-expanded + aria-controls.
  var botoes = document.querySelectorAll('.nav-lista button[aria-controls]');
  function fechar(b) {
    b.setAttribute('aria-expanded', 'false');
    document.getElementById(b.getAttribute('aria-controls')).hidden = true;
  }
  botoes.forEach(function (b) {
    b.addEventListener('click', function () {
      var abrir = b.getAttribute('aria-expanded') !== 'true';
      botoes.forEach(fechar);
      if (abrir) {
        b.setAttribute('aria-expanded', 'true');
        document.getElementById(b.getAttribute('aria-controls')).hidden = false;
      }
    });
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
    var erro = document.getElementById('erro-busca');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var termo = campo.value.trim();
      if (!termo) {
        erro.hidden = false;
        campo.setAttribute('aria-invalid', 'true');
        campo.focus();
        return;
      }
      erro.hidden = true;
      campo.removeAttribute('aria-invalid');
      // Protótipo: serviços de transporte levam à tela de horários; demais ficam como demonstração.
      if (/[ôo]nibus|linha|hor[áa]rio|bairro|R\d\d|D\d\d/i.test(termo)) {
        window.location.href = 'horarios.html?q=' + encodeURIComponent(termo);
      } else {
        erro.hidden = false;
        erro.textContent = 'Protótipo: a busca completa só está implementada para "Horários de ônibus". Tente "ônibus" ou o nome de um bairro.';
      }
    });
    campo.addEventListener('input', function () {
      if (campo.value.trim()) { erro.hidden = true; campo.removeAttribute('aria-invalid'); }
    });
  }
})();
