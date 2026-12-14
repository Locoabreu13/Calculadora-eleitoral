/*
 * Soma os partidos de uma mesma federação antes de entregar os dados ao motor.
 * Só age quando o campo "Federação" foi preenchido em dois ou mais partidos
 * (os dados carregados do TSE já vêm somados). Não altera o motor de cálculo.
 */
(function (raiz) {
  // Grafia usada pelo TSE (a Cascata reconhece essas siglas).
  var CONHECIDAS = ['PT/PC do B/PV', 'PSOL/REDE', 'PSDB/CIDADANIA', 'UNIÃO/PP', 'PRD/SOLIDARIEDADE'];

  function chave(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '').toUpperCase();
  }
  function assinatura(siglas) { return siglas.map(chave).sort().join(); }
  function siglaDaFederacao(siglas) {
    var alvo = assinatura(siglas);
    return CONHECIDAS.find(function (c) { return assinatura(c.split('/')) === alvo; }) || siglas.join('/');
  }
  function soma(lista, campo) { return lista.reduce(function (t, p) { return t + (p[campo] || 0); }, 0); }

  function agrupar(partidos, cassacoes) {
    var grupos = new Map();
    partidos.forEach(function (p) {
      var k = chave(p.federacao);
      if (!k) return;
      if (!grupos.has(k)) grupos.set(k, []);
      grupos.get(k).push(p);
    });

    var somados = new Map(), absorvidos = new Set(), novaSigla = new Map();
    var federacoes = [], sozinhos = [];
    grupos.forEach(function (membros) {
      if (membros.length < 2) { sozinhos.push(membros[0].sigla); return; }
      var sigla = siglaDaFederacao(membros.map(function (p) { return p.sigla; }));
      somados.set(membros[0], {
        sigla: sigla,
        nome: membros[0].federacao,
        votosNominais: soma(membros, 'votosNominais'),
        votosLegenda: soma(membros, 'votosLegenda'),
        candidatos: membros.flatMap(function (p) {
          return (p.candidatos || []).map(function (c) { return Object.assign({}, c, { partido: c.partido || p.sigla }); });
        }),
        federacao: membros[0].federacao,
      });
      membros.forEach(function (p, i) { novaSigla.set(chave(p.sigla), sigla); if (i) absorvidos.add(p); });
      federacoes.push(sigla);
    });

    return {
      partidos: partidos.filter(function (p) { return !absorvidos.has(p); })
        .map(function (p) { return somados.get(p) || p; }),
      // A cassação de um membro passa a apontar para a federação.
      cassacoes: (cassacoes || []).map(function (c) {
        var nova = novaSigla.get(chave(c.partido));
        return nova ? Object.assign({}, c, { partido: nova }) : c;
      }),
      federacoes: federacoes,
      sozinhos: sozinhos,
    };
  }

  // Mesma troca de sigla para quem lê as cassações direto da tela (Cascata).
  function cassacoesDoFormulario(cassacoes) {
    var partidos = Array.from(document.querySelectorAll('.partido-card')).map(function (card) {
      return {
        sigla: (card.querySelector('.partido-sigla') || {}).value || '',
        federacao: (card.querySelector('.partido-federacao') || {}).value || '',
      };
    });
    return agrupar(partidos, cassacoes).cassacoes;
  }

  var api = { agrupar: agrupar, cassacoesDoFormulario: cassacoesDoFormulario };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Federacoes = api;
})(this);
