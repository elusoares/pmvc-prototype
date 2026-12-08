// Busca da Home: validação de campo vazio + sugestões instantâneas (padrão ARIA combobox/listbox).
(function () {
  var form = document.getElementById('form-busca');
  var dadosEl = document.getElementById('dados-busca');
  if (!form || !dadosEl) return;

  var campo = document.getElementById('q');
  var erro = document.getElementById('erro-busca');
  var lista = document.getElementById('sugestoes');
  var status = document.getElementById('sug-status');
  var MSG_VAZIO = 'Digite uma palavra-chave ou escolha um serviço abaixo.';
  var itens = [];
  try { itens = JSON.parse(dadosEl.textContent); } catch (e) { itens = []; }
  var ordemTipo = { 'Serviço': 0, 'Linha de ônibus': 1, 'Notícia': 2 };
  var atual = []; var ativo = -1;

  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  function buscar(termo) {
    var q = norm(termo.trim());
    if (!q) return [];
    // Palavras genéricas ("ônibus", "horário", "de"...) são ignoradas, a menos que sejam tudo o que há
    var partes = window.PMVC.termos(termo);
    if (!partes.length) partes = q.split(/\s+/);
    return itens.filter(function (i) {
      var texto = norm(i.t + ' ' + (i.k || ''));
      return partes.every(function (p) { return texto.indexOf(p) !== -1; });
    }).sort(function (a, b) { return ordemTipo[a.tipo] - ordemTipo[b.tipo]; }).slice(0, 6);
  }

  function mostrarMsg(texto, tipo) {
    erro.textContent = texto;
    erro.className = tipo === 'erro' ? 'msg-erro' : 'msg-info';
    erro.hidden = false;
    if (tipo === 'erro') campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid');
  }
  function fecharLista() {
    lista.hidden = true; campo.setAttribute('aria-expanded', 'false');
    campo.removeAttribute('aria-activedescendant'); ativo = -1;
  }
  function marcar(n) {
    var opcoes = lista.querySelectorAll('[role="option"]');
    opcoes.forEach(function (o, i) { o.setAttribute('aria-selected', i === n ? 'true' : 'false'); });
    ativo = n;
    if (n >= 0) { campo.setAttribute('aria-activedescendant', opcoes[n].id); opcoes[n].scrollIntoView({ block: 'nearest' }); }
    else campo.removeAttribute('aria-activedescendant');
  }
  function mostrar() {
    atual = buscar(campo.value);
    lista.innerHTML = '';
    if (!atual.length) { fecharLista(); status.textContent = campo.value.trim() ? 'Nenhuma sugestão encontrada.' : ''; return; }
    atual.forEach(function (i, n) {
      var li = document.createElement('li');
      li.id = 'sug-' + n; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false');
      var t = document.createElement('span'); t.textContent = i.t;
      var s = document.createElement('small'); s.textContent = i.tipo;
      li.appendChild(t); li.appendChild(s);
      li.addEventListener('mousedown', function (e) { e.preventDefault(); }); // mantém o foco no campo
      li.addEventListener('click', function () { window.location.href = i.u; });
      lista.appendChild(li);
    });
    lista.hidden = false; campo.setAttribute('aria-expanded', 'true'); ativo = -1;
    status.textContent = atual.length + (atual.length === 1 ? ' sugestão disponível' : ' sugestões disponíveis') + '. Use as setas para cima e para baixo.';
  }

  campo.addEventListener('input', function () {
    if (campo.value.trim()) { erro.hidden = true; campo.removeAttribute('aria-invalid'); }
    mostrar();
  });
  campo.addEventListener('keydown', function (e) {
    var aberta = !lista.hidden;
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!aberta) mostrar(); if (atual.length) marcar((ativo + 1) % atual.length); }
    else if (e.key === 'ArrowUp' && aberta) { e.preventDefault(); marcar(ativo <= 0 ? atual.length - 1 : ativo - 1); }
    else if (e.key === 'Escape' && aberta) { e.preventDefault(); fecharLista(); }
    else if (e.key === 'Enter' && aberta && ativo >= 0) { e.preventDefault(); window.location.href = atual[ativo].u; }
  });
  campo.addEventListener('blur', fecharLista);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var termo = campo.value.trim();
    if (!termo) {
      mostrarMsg(MSG_VAZIO, 'erro'); campo.focus(); return;
    }
    var achados = buscar(termo);
    if (achados.length) { window.location.href = achados[0].u; return; }
    mostrarMsg('Nenhum resultado para "' + termo + '". Tente outra palavra, como "ônibus", "IPTU" ou o nome de um bairro.', 'info');
    campo.focus();
  });
})();
