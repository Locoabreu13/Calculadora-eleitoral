/*
 * Service worker do RetotalizaJE (app instalável).
 *
 * Regras:
 * - páginas, dados do TSE e cálculos NUNCA ficam guardados no aparelho; vão sempre à rede;
 * - só os ícones do app ficam em cache;
 * - sem internet, abrir o app mostra uma tela simples de "Sem conexão".
 * Em localhost nada é guardado, para não atrapalhar o desenvolvimento.
 */
const VERSAO = 'v1'
const CACHE_ESTATICO = `retotalizaje-estatico-${VERSAO}`
const EM_DESENVOLVIMENTO = ['localhost', '127.0.0.1'].includes(self.location.hostname)

const PAGINA_OFFLINE = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#131F33">
<title>Sem conexão · RetotalizaJE</title>
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
    font-family:Inter,system-ui,-apple-system,sans-serif;background:#131F33;color:#F2EEE5;text-align:center;padding:24px;box-sizing:border-box}
  .c{max-width:320px} h1{font-size:1.25rem;margin:16px 0 8px} p{color:#A8AFBE;font-size:.95rem;line-height:1.5}
  button{margin-top:20px;border:0;border-radius:999px;padding:12px 24px;background:#D4A65A;color:#131F33;font-weight:600;font-size:1rem}
</style></head>
<body><div class="c">
  <img src="icons/retotalizaje-192.png" width="72" height="72" alt="" style="border-radius:20px">
  <h1>Sem conexão</h1>
  <p>O RetotalizaJE precisa de internet para carregar os dados oficiais do TSE e fazer os cálculos. Confira a conexão e tente de novo.</p>
  <button onclick="location.reload()">Tentar de novo</button>
</div></body></html>`

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_ESTATICO)
      .then((cache) => cache.addAll(['icons/retotalizaje-192.png']))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes
        .filter((n) => n.startsWith('retotalizaje-') && n !== CACHE_ESTATICO)
        .map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    // Com internet, a página vem direto do servidor: uma falha aqui nunca impede o sistema de abrir.
    // Só sem conexão o service worker responde, com o aviso.
    if (self.navigator.onLine !== false) return
    event.respondWith(new Response(PAGINA_OFFLINE, {
      status: 503,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    }))
    return
  }

  if (EM_DESENVOLVIMENTO || !url.pathname.includes('/icons/')) return
  event.respondWith(
    caches.open(CACHE_ESTATICO).then(async (cache) => {
      const guardado = await cache.match(request)
      if (guardado) return guardado
      const resposta = await fetch(request)
      if (resposta.ok) cache.put(request, resposta.clone())
      return resposta
    }),
  )
})
