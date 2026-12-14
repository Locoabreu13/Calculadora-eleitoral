// Barra de navegação do celular. Usa as mesmas funções dos menus do computador
// (voltarDashboard, dashGoCalc, abrirPerfilDropdown); não muda nenhum cálculo.
(function () {
  var barra = document.getElementById('nav-celular');
  if (!barra) return;

  var telaAuth = document.getElementById('tela-auth');
  var telaCompra = document.getElementById('tela-compra');
  var telaPainel = document.getElementById('tela-dashboard');
  var telaCascata = document.getElementById('tela-cascata');

  function visivel(el) { return !!el && el.style.display !== 'none' && getComputedStyle(el).display !== 'none'; }

  // Mostra a barra só com o usuário dentro do sistema (fora do login e da tela de compra).
  function atualizar() {
    var dentro = !visivel(telaAuth) && !visivel(telaCompra);
    barra.hidden = !dentro;
    document.body.classList.toggle('com-nav-celular', dentro);
    var atual = visivel(telaCascata) ? 'calculo'
      : visivel(telaPainel) ? (document.getElementById('dsec-estudos')?.classList.contains('dash-sec-active') ? 'estudos' : 'painel')
      : 'calculo';
    barra.querySelectorAll('button[data-ir]').forEach(function (b) {
      b.classList.toggle('ativo', b.dataset.ir === atual);
      if (b.dataset.ir === atual) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }

  function fecharCascata() {
    if (visivel(telaCascata)) document.getElementById('btn-cascata-voltar-calculo-rail')?.click();
  }

  function irPainel(secao) {
    fecharCascata();
    if (typeof window.voltarDashboard === 'function') window.voltarDashboard();
    var alvo = document.querySelector('.dash-nav-item[data-sec="' + secao + '"]');
    if (alvo) alvo.click();
    window.scrollTo(0, 0);
  }

  barra.addEventListener('click', function (e) {
    var botao = e.target.closest('button[data-ir]');
    if (!botao) return;
    var ir = botao.dataset.ir;
    if (ir === 'painel') irPainel('home');
    else if (ir === 'estudos') irPainel('estudos');
    else if (ir === 'calculo') {
      if (!visivel(telaCascata) && typeof window.dashGoCalc === 'function') window.dashGoCalc();
      window.scrollTo(0, 0);
    } else if (ir === 'conta' && typeof window.abrirPerfilDropdown === 'function') {
      window.abrirPerfilDropdown({ stopPropagation: function () {}, currentTarget: botao });
    }
    setTimeout(atualizar, 50);
  });

  // As telas mudam por estilo (display); observamos para manter a barra certa.
  var observador = new MutationObserver(atualizar);
  [telaAuth, telaCompra, telaPainel, telaCascata].forEach(function (el) {
    if (el) observador.observe(el, { attributes: true, attributeFilter: ['style', 'class'] });
  });
  document.querySelectorAll('.dash-sec').forEach(function (el) {
    observador.observe(el, { attributes: true, attributeFilter: ['class'] });
  });
  atualizar();

  // No celular, cada partido novo entra com a lista de candidatos fechada
  // (o botão "Candidatos" continua abrindo). Sem isso a tela passa de 30 alturas.
  var app = document.getElementById('app');
  if (app) new MutationObserver(function (mudancas) {
    if (!window.matchMedia('(max-width: 600px)').matches) return;
    mudancas.forEach(function (m) {
      m.addedNodes.forEach(function (no) {
        var lista = no.querySelector && no.querySelector('.candidatos-wrapper');
        if (lista) lista.style.display = 'none';
      });
    });
  }).observe(app, { childList: true, subtree: true });
})();
