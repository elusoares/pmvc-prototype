// Dados FICTÍCIOS das linhas + busca compartilhada entre a Home e a tela de horários.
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

  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  // Palavras genéricas que o cidadão costuma digitar mas que não identificam uma linha.
  var GENERICAS = ['horario', 'horarios', 'onibus', 'linha', 'linhas', 'itinerario', 'itinerarios',
    'de', 'do', 'da', 'dos', 'das', 'para', 'no', 'na', 'o', 'a', 'e', 'bairro', 'consultar', 'ver', 'qual', 'que', 'passa'];

  function termos(q) {
    return norm(q).split(/[^a-z0-9]+/).filter(function (t) { return t && GENERICAS.indexOf(t) === -1; });
  }

  function textoDa(l) { return norm([l.cod, l.bairro, l.regiao, l.passa.join(' '), l.ruas.join(' ')].join(' ')); }

  // Uma linha combina quando TODAS as palavras significativas aparecem em algum dado dela.
  function buscar(q, regiao) {
    var t = termos(q || '');
    return LINHAS.filter(function (l) {
      var okReg = !regiao || regiao === 'todas' || l.regiao === regiao;
      var texto = textoDa(l);
      return okReg && t.every(function (p) { return texto.indexOf(p) !== -1; });
    });
  }

  // O termo fala de transporte? (ex.: "ônibus", "horário de ônibus")
  function eTransporte(q) { return /\b(onibus|linhas?|horarios?|itinerarios?|transporte)\b/.test(norm(q)); }

  window.PMVC = { LINHAS: LINHAS, norm: norm, termos: termos, buscar: buscar, eTransporte: eTransporte };
})();
