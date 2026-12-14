/**
 * Gera os ícones do app instalável (PWA) na pasta icons/.
 * Desenho: a balança da tela de login, em dourado, sobre o azul-marinho do sistema.
 * Uso: node scripts/gerar-icones-app.mjs [pasta-destino]
 * Precisa do pacote @napi-rs/canvas (npm i --no-save @napi-rs/canvas).
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { createCanvas, Path2D } = require(process.env.CANVAS_PATH || '@napi-rs/canvas')

const FUNDO = '#131F33'
const DOURADO = '#D4A65A'

// Mesma balança do cartão de login (app.html), em grade 24x24.
const CAMINHOS = [
  'M12 3v18',
  'M5 21h14',
  'M4 7h16',
  'M4 7l-3 6a4 4 0 0 0 6 0L4 7z',
  'M20 7l-3 6a4 4 0 0 0 6 0L20 7z',
]

/** `area` é a fração do lado que o desenho ocupa (o ícone "maskable" do Android precisa de margem maior). */
function desenhar(tamanho, area, comAnel) {
  const canvas = createCanvas(tamanho, tamanho)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = FUNDO
  ctx.fillRect(0, 0, tamanho, tamanho)

  const raio = (tamanho * area) / 2
  if (comAnel) {
    ctx.strokeStyle = DOURADO
    ctx.globalAlpha = 0.45
    ctx.lineWidth = Math.max(1, tamanho / 90)
    ctx.beginPath()
    ctx.arc(tamanho / 2, tamanho / 2, raio, 0, Math.PI * 2)
    ctx.stroke()
    ctx.globalAlpha = 1
  }

  const lado = raio * (comAnel ? 1.15 : 1.7)
  const escala = lado / 24
  ctx.save()
  ctx.translate(tamanho / 2 - lado / 2, tamanho / 2 - lado / 2)
  ctx.scale(escala, escala)
  ctx.strokeStyle = DOURADO
  ctx.lineWidth = tamanho <= 32 ? 2.2 : 1.6
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const d of CAMINHOS) ctx.stroke(new Path2D(d))
  ctx.restore()
  return canvas.toBuffer('image/png')
}

const destino = process.argv[2] || join(process.cwd(), 'icons')
mkdirSync(destino, { recursive: true })
const arquivos = [
  ['retotalizaje-192.png', 192, 0.8, true],
  ['retotalizaje-512.png', 512, 0.8, true],
  ['retotalizaje-maskable-512.png', 512, 0.6, true],
  ['retotalizaje-180.png', 180, 0.8, true],
  ['favicon-32.png', 32, 0.9, false],
]
for (const [nome, tamanho, area, anel] of arquivos) {
  writeFileSync(join(destino, nome), desenhar(tamanho, area, anel))
  console.log(join(destino, nome))
}
