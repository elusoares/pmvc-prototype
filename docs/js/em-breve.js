// Mostra o nome da área solicitada (textContent: seguro contra injeção de HTML).
(function () {
  var nome = new URLSearchParams(window.location.search).get('s');
  if (!nome) return;
  nome = nome.slice(0, 80);
  document.getElementById('nome-area').textContent = nome;
  document.getElementById('bc-nome').textContent = nome;
  // Se a área é um serviço, o breadcrumb segue o menu: Início > Serviços > Tema > Serviço
  try {
    var mapa = JSON.parse(document.getElementById('mapa-servicos').textContent);
    var info = Object.prototype.hasOwnProperty.call(mapa, nome) ? mapa[nome] : null;
    if (info) {
      document.getElementById('bc-servicos').hidden = false;
      var li = document.createElement('li');
      var link = document.createElement('a');
      link.textContent = info.tema;
      link.href = 'servicos.html#' + info.slug;
      li.appendChild(link);
      var servicosLi = document.getElementById('bc-servicos');
      servicosLi.parentNode.insertBefore(li, servicosLi.nextSibling);
    }
  } catch (e) { /* sem o mapa, mantém Início > Nome */ }
  document.title = nome + ' — em breve — Prefeitura de Vitória da Conquista (protótipo)';
})();
