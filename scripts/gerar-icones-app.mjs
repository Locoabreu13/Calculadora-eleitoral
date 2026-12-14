/**
 * Gera os ícones do app instalável (PWA) na pasta icons/.
 * Desenho: um plenário em dourado sobre o azul-marinho, com uma cadeira em destaque
 * (a vaga que muda na retotalização).
 * Uso: node scripts/gerar-icones-app.mjs [pasta-destino]
 * Precisa do pacote @napi-rs/canvas (npm i --no-save @napi-rs/canvas).
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { createCanvas } = require(process.env.CANVAS_PATH || '@napi-rs/canvas')

const FUNDO = '#131F33'
const DOURADO = '#D4A65A'

const DESTAQUE = '#F4EFE4'

// Fileiras do plenário na grade de 512: [raio, número de cadeiras, raio da cadeira].
const COMPLETO = [[92, 5, 18], [140, 7, 18], [188, 9, 18]]
// Para o ícone da aba do navegador: menos cadeiras, maiores.
const REDUZIDO = [[100, 3, 40], [196, 5, 40]]

/** `escala` encolhe o desenho para o ícone "maskable" do Android, que corta as bordas. */
function desenhar(tamanho, escala = 1, filas = COMPLETO) {
  const canvas = createCanvas(tamanho, tamanho)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = FUNDO
  ctx.fillRect(0, 0, tamanho, tamanho)

  ctx.translate(tamanho / 2, tamanho / 2)
  ctx.scale((tamanho / 512) * escala, (tamanho / 512) * escala)
  const [raioMaior] = filas[filas.length - 1]
  const base = raioMaior / 2 // centraliza o meio-círculo

  filas.forEach(([raio, n, cadeira], f) => {
    for (let i = 0; i < n; i++) {
      const angulo = Math.PI - (Math.PI * i) / (n - 1)
      const destaque = f === filas.length - 1 && i === n - 3 + (n < 6 ? 1 : 0)
      ctx.beginPath()
      ctx.arc(raio * Math.cos(angulo), base - raio * Math.sin(angulo), destaque ? cadeira * 1.28 : cadeira, 0, Math.PI * 2)
      ctx.fillStyle = destaque ? DESTAQUE : DOURADO
      ctx.fill()
    }
  })
  return canvas.toBuffer('image/png')
}

const destino = process.argv[2] || join(process.cwd(), 'icons')
mkdirSync(destino, { recursive: true })
const arquivos = [
  ['retotalizaje-192.png', 192],
  ['retotalizaje-512.png', 512],
  ['retotalizaje-maskable-512.png', 512, 0.82],
  ['retotalizaje-180.png', 180],
  ['favicon-32.png', 32, 1.05, REDUZIDO],
]
for (const [nome, tamanho, escala, filas] of arquivos) {
  writeFileSync(join(destino, nome), desenhar(tamanho, escala, filas))
  console.log(join(destino, nome))
}
