import { CROPS } from '../content/economy.ts'
import { growth } from '../logic/economy.ts'
import type { Save } from '../logic/state.ts'
import { frameCount, image } from './assets.ts'
import { BUILDINGS, COLS, NPCS, PLAZA, PLOTS, ROWS, TILE, TREES, door } from './map.ts'

export type Player = { x: number; y: number; dir: 'up' | 'down' | 'left' | 'right'; moving: boolean }
const T = TILE
const DOOR_SHIFT: Record<string, number> = { casa: 8, escuela: 24, fonda: 24, quiosco: 24 }

type View = { w: number; h: number; scale: number }

/** Esquina superior izquierda de la cámara, en píxeles del mundo. */
export function camera(view: View, p: Player, focus?: { x: number; y: number } | null) {
  const cam = (at: number, size: number, max: number) => (max < size ? (max - size) / 2 : Math.max(0, Math.min(max - size, at - size / 2)))
  const vw = view.w / view.scale, vh = view.h / view.scale
  // Conversando, quien habla sube a la parte alta para que las opciones no lo tapen.
  if (focus) return { x: cam(focus.x * T, vw, COLS * T), y: focus.y * T - vh * 0.36 }
  return { x: cam(p.x * T, vw, COLS * T), y: cam(p.y * T, vh, ROWS * T) }
}

export function draw(ctx: CanvasRenderingContext2D, view: View, p: Player, s: Save, now: number, focus?: { x: number; y: number } | null) {
  const vw = view.w / view.scale, vh = view.h / view.scale
  const { x: cx, y: cy } = camera(view, p, focus)
  ctx.setTransform(view.scale, 0, 0, view.scale, -Math.round(cx * view.scale), -Math.round(cy * view.scale))
  ctx.fillStyle = '#12624f'
  ctx.fillRect(cx, cy, vw, vh)

  // Suelo (colores planos = PLACEHOLDER hasta recibir los tiles).
  const ground = (id: string, color: string, x: number, y: number, w: number, h: number) => {
    const img = image(id)
    if (!img) { ctx.fillStyle = color; ctx.fillRect(x * T, y * T, w * T, h * T); return }
    if (img.width > T * 2) { // textura grande y repetible: 2 px de imagen por px del mundo
      const pattern = ctx.createPattern(img, 'repeat')!
      pattern.setTransform(new DOMMatrix().scale(0.5))
      ctx.fillStyle = pattern
      ctx.fillRect(x * T, y * T, w * T, h * T)
      return
    }
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) ctx.drawImage(img, (x + i) * T, (y + j) * T, T, T)
  }
  ground('terrain.grass', '#7dbb5e', 0, 0, COLS, ROWS)
  ground('terrain.road', '#d6b98a', 0, 6, COLS, 2)
  ground('terrain.road', '#d6b98a', 0, 16, COLS, 1)
  ground('terrain.road', '#d6b98a', 11, 7, 2, 7)
  ground('terrain.plaza', '#e8d9b5', PLAZA.x, PLAZA.y, PLAZA.w, PLAZA.h)

  const soil = image('terrain.soil')
  for (const plot of PLOTS) {
    if (soil) ctx.drawImage(soil, plot.x * T - 4, plot.y * T - 4, T + 8, T + 8)
    else ground('terrain.soil', '#8d5a3a', plot.x, plot.y, 1, 1)
  }

  // Objetos ordenados por su base para que el jugador pase por detrás o delante.
  const things: { base: number; draw: () => void }[] = []
  // Cultivos: su base queda a media parcela para que el jugador pase por delante.
  PLOTS.forEach((plot, i) => {
    const c = s.plots[i]
    if (!c) return
    things.push({ base: (plot.y + 0.5) * T, draw: () => {
      const g = growth(s, i, now), stage = g >= 1 ? 2 : g >= 0.5 ? 1 : 0
      const img = image(`crop.${c.crop}`)
      if (img) {
        const fw = img.width / frameCount(`crop.${c.crop}`), w = T * 1.4, hh = w * img.height / fw
        ctx.drawImage(img, stage * fw, 0, fw, img.height, (plot.x - 0.2) * T, (plot.y + 1) * T - 6 - hh, w, hh)
        if (g >= 1) label(ctx, '✓', (plot.x + 0.85) * T, (plot.y + 1) * T - 10, '#ffe08a')
      } else label(ctx, (g >= 1 ? '✓ ' : '') + CROPS[c.crop].hanzi, (plot.x + 0.5) * T, (plot.y + 0.62) * T, g >= 1 ? '#ffe08a' : '#fff')
      if (g < 1) {
        ctx.fillStyle = '#ffe08a'
        ctx.fillRect(plot.x * T + 6, (plot.y + 1) * T - 5, (T - 12) * g, 4)
      }
    } })
  })
  for (const b of BUILDINGS) things.push({ base: (b.y + b.h) * T, draw: () => {
    const img = image(b.asset)
    const d = door(b)
    let top = b.y * T
    if (img) {
      const w = b.w * T, hh = img.height * (w / img.width)
      top = (b.y + b.h) * T - hh
      // La puerta pintada puede no estar justo en la casilla de entrada.
      ctx.drawImage(img, b.x * T + (DOOR_SHIFT[b.id] ?? 0), top, w, hh)
    } else {
      box(ctx, b.x * T, b.y * T, b.w * T, b.h * T, 'PLACEHOLDER')
      ctx.fillStyle = '#2c2420'
      ctx.fillRect(d.x * T + 10, d.y * T + 8, T - 20, T - 8)
    }
    label(ctx, `${b.zh} · ${b.es}`, (b.x + b.w / 2) * T, top + (img ? 2 : 18))
  } })
  for (const [x, y] of TREES) things.push({ base: (y + 1) * T, draw: () => {
    const img = image('veg.tree')
    if (img) {
      const hh = T * 2.2, w = hh * img.width / img.height
      ctx.drawImage(img, (x + 0.5) * T - w / 2, (y + 1) * T - hh, w, hh)
    }
    else box(ctx, x * T + 4, y * T + 4, T - 8, T - 8, 'árbol')
  } })
  // Los vecinos respiran en su sitio y miran hacia el jugador cuando se acerca.
  for (const n of NPCS) things.push({ base: (n.y + 1) * T, draw: () => {
    const dx = p.x - n.x - 0.5, dy = p.y - n.y - 0.5
    const dir = Math.hypot(dx, dy) > 3 ? 'down' : Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'
    character(ctx, n.who, dir, (now + n.x * 400) % 2400 < 1800 ? 0 : 2, (n.x + 0.5) * T, (n.y + 1) * T)
  } })
  things.push({ base: p.y * T + 6, draw: () => {
    const col = p.moving ? [1, 0, 3, 2][Math.floor(now / 140) % 4] : now % 2400 < 1800 ? 0 : 2
    character(ctx, 'wawa', p.dir, col, p.x * T, p.y * T + 6)
  } })
  things.sort((a, b) => a.base - b.base).forEach((t) => t.draw())
}

/** Hoja 4x4. Filas: frente, izquierda, derecha, espalda. Columnas: reposo, paso, respiración, paso. */
function character(ctx: CanvasRenderingContext2D, who: string, dir: Player['dir'], col: number, x: number, base: number) {
  const sheet = image(`char.${who}.sheet`)
  if (!sheet) return box(ctx, x - 16, base - 40, 32, 40, '?')
  const cell = sheet.width / 4, row = { down: 0, left: 1, right: 2, up: 3 }[dir]
  ctx.drawImage(sheet, col * cell, row * cell, cell, cell, x - 36, base - 71, 72, 72)
}

function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, text: string) {
  ctx.fillStyle = '#aab6bb'
  ctx.fillRect(x, y, w, h)
  ctx.setLineDash([6, 4])
  ctx.strokeStyle = '#2c2420'
  ctx.lineWidth = 2
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4)
  ctx.setLineDash([])
  ctx.fillStyle = '#2c2420'
  ctx.font = '9px system-ui'
  ctx.textAlign = 'center'
  ctx.fillText(text, x + w / 2, y + h / 2 + 3)
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color = '#fff') {
  ctx.font = '600 13px system-ui, "Noto Sans SC"'
  ctx.textAlign = 'center'
  const w = ctx.measureText(text).width + 10
  ctx.fillStyle = 'rgba(44,36,32,.78)'
  ctx.fillRect(x - w / 2, y - 13, w, 18)
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
}
