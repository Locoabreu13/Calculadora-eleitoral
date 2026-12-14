// App instalável (PWA): registra o service worker e cuida do botão "Instalar o app".
// Sem service worker o site continua funcionando normalmente no navegador.

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {})
  })
}

const jaInstalado = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
const ehIphone = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

let pedidoInstalacao = null
window.addEventListener('beforeinstallprompt', (evento) => {
  // Chrome e Edge (Android e computador): guardamos o pedido para o nosso botão.
  evento.preventDefault()
  pedidoInstalacao = evento
})

function mostrarInstrucoes() {
  const caixa = document.getElementById('instalar-ajuda')
  if (!caixa) return
  const texto = caixa.querySelector('[data-instrucao]')
  if (texto) {
    texto.textContent = ehIphone
      ? 'No Safari, toque em Compartilhar (o quadrado com a seta para cima) e depois em "Adicionar à Tela de Início".'
      : 'Abra o menu do navegador (⋮ ou ⋯) e escolha "Instalar" ou "Adicionar à tela inicial". No Safari do Mac: Arquivo → Adicionar ao Dock.'
  }
  caixa.hidden = false
}

document.addEventListener('DOMContentLoaded', () => {
  const botao = document.getElementById('instalar-app')
  if (!botao) return
  if (jaInstalado) { botao.hidden = true; return }
  botao.addEventListener('click', async () => {
    if (pedidoInstalacao) {
      pedidoInstalacao.prompt()
      await pedidoInstalacao.userChoice.catch(() => null)
      pedidoInstalacao = null
      return
    }
    mostrarInstrucoes()
  })
  document.getElementById('instalar-ajuda-fechar')?.addEventListener('click', () => {
    document.getElementById('instalar-ajuda').hidden = true
  })
})

window.addEventListener('appinstalled', () => {
  const botao = document.getElementById('instalar-app')
  if (botao) botao.hidden = true
})
