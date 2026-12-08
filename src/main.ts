import './style.css'
import { MAX_ENERGY } from './content/economy.ts'
import { tick } from './logic/economy.ts'
import { load, persist } from './logic/state.ts'
import { endTalk, placeBubbles, talkFocus, talking } from './ui/bubbles.ts'
import { chat } from './ui/chat.ts'
import { close, h, isOpen, onOpen, open, toast } from './ui/dom.ts'
import { kiosk, lessonList, talk, type Ctx } from './ui/learn.ts'
import { modelButton } from './ui/model.ts'
import { bag, crops, missions, plotAction, shop } from './ui/panels.ts'
import { loadAssets } from './world/assets.ts'
import { BUILDINGS, NPCS, TILE, solid, tapped, targetAt, type Place, type Target } from './world/map.ts'
import { findPath } from './world/path.ts'
import { camera, draw, type Player } from './world/render.ts'

const s = load(localStorage, Date.now())
const player: Player = { x: s.pos.x, y: s.pos.y, dir: 'down', moving: false }
const hud = document.getElementById('hud')!
const prompt = document.getElementById('prompt')!

function paintHud() {
  const text = [`🪙 ${s.coins}`, `⚡ ${s.energy}/${MAX_ENERGY}`, `学 ${s.xp} XP`]
  if (hud.textContent !== text.join('')) hud.replaceChildren(...text.map((t) => h('span', {}, t)))
}
function save() {
  s.pos = { x: player.x, y: player.y }
  try { persist(localStorage, s) } catch { toast('No se pudo guardar: revisa el espacio del teléfono.') }
  paintHud()
}
const c: Ctx = { s, save }

const NAMES: Record<Place, string> = {
  escuela: '鹰鹰 Yīngyīng', fonda: '懒懒 Lǎnlǎn', minisuper: '嘴嘴 Zuǐzuǐ', casa: '家 · Tu casa', quiosco: '报刊亭',
}
function visit(id: Place) {
  if (id === 'quiosco') return kiosk(c)
  const extra = id === 'minisuper' && s.lessons.includes('compras') ? [h('button', { class: 'primary', onclick: () => shop(c) }, 'Abrir la tienda (semillas y ventas)')] : []
  if (NPCS.some((n) => n.id === id)) extra.push(h('button', { class: 'ghost', onclick: () => chat(c, id) }, '💬 Conversar libremente'))
  talk(c, id, NAMES[id], extra)
}
function use(t: Target) {
  if (t.kind === 'plot') plotAction(c, t.index)
  else visit(t.id)
}
const busy = () => isOpen() || talking()
onOpen(endTalk)
function act() {
  if (busy()) return
  const t = targetAt(player.x, player.y)
  if (t) use(t)
}

// Controles
const held = new Set<string>()
const KEYS: Record<string, Player['dir']> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { endTalk(); return close() }
  if (busy()) return
  const dir = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]
  if (dir) { held.add(dir); e.preventDefault() }
  else if ((e.key === 'e' || e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); act() }
})
addEventListener('keyup', (e) => held.delete(KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]))

// Toque: camina hasta ahí (y usa lo tocado). Mantener o deslizar: camina hacia el dedo.
let route: { x: number; y: number }[] = []
let arrive: Target | null = null
let finger: { id: number; x: number; y: number; sx: number; sy: number; at: number; drag: boolean } | null = null
const stop = () => { held.clear(); route = []; arrive = null; finger = null }
const toWorld = (clientX: number, clientY: number) => {
  const cam = camera(view, player), k = view.w / innerWidth / view.scale
  return { x: (clientX * k + cam.x) / TILE, y: (clientY * k + cam.y) / TILE }
}

document.getElementById('prompt')!.addEventListener('click', act)
document.getElementById('menu')!.addEventListener('click', () => {
  stop()
  const item = (text: string, panel: (c: Ctx) => void) => h('button', { class: 'row', onclick: () => panel(c) }, h('b', {}, text))
  open('Menú', [item('Lecciones', lessonList), item('Misiones', missions), item('Mochila', bag), item('Cultivos', crops), modelButton()])
})

// Lienzo
const canvas = document.getElementById('world') as HTMLCanvasElement
const ctx = canvas.getContext('2d', { alpha: false })!
const view = { w: 0, h: 0, scale: 1 }
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 3)
  view.w = canvas.width = Math.round(innerWidth * dpr)
  view.h = canvas.height = Math.round(innerHeight * dpr)
  view.scale = dpr * Math.max(0.8, Math.min(1.4, Math.min(innerWidth, innerHeight) / (9 * TILE)))
}
canvas.addEventListener('pointerdown', (e) => {
  if (busy() || finger || e.button !== 0) return
  canvas.setPointerCapture(e.pointerId)
  route = []; arrive = null
  finger = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, at: performance.now(), drag: false }
})
canvas.addEventListener('pointermove', (e) => {
  if (finger?.id !== e.pointerId) return
  finger.x = e.clientX; finger.y = e.clientY
  if (Math.hypot(finger.x - finger.sx, finger.y - finger.sy) > 12) finger.drag = true
})
canvas.addEventListener('pointerup', (e) => {
  if (finger?.id !== e.pointerId) return
  const quick = !finger.drag && performance.now() - finger.at < 250
  finger = null
  if (!quick || busy()) return
  const point = toWorld(e.clientX, e.clientY)
  const hit = tapped(point.x, point.y)
  arrive = hit?.use ?? null
  route = findPath(player, hit ?? point)
  if (!route.length && arrive) { use(arrive); arrive = null }
})
canvas.addEventListener('pointercancel', () => { finger = null })
canvas.addEventListener('contextmenu', (e) => e.preventDefault())
addEventListener('resize', resize)
resize()

// Bucle
const free = (x: number, y: number) => [-0.28, 0.28].every((dx) => [-0.3, 0].every((dy) => !solid(Math.floor(x + dx), Math.floor(y + dy))))
let last = performance.now()
let slow = 0
function frame(t: number) {
  const dt = Math.min(0.05, (t - last) / 1000)
  last = t
  const blocked = busy()
  if (blocked) stop()
  let dx = Number(held.has('right')) - Number(held.has('left'))
  let dy = Number(held.has('down')) - Number(held.has('up'))
  let far = Infinity
  if (dx || dy) { route = []; arrive = null }
  else if (finger && (finger.drag || t - finger.at >= 250)) {
    const to = toWorld(finger.x, finger.y)
    // El centro del cuerpo queda algo por encima de los pies.
    dx = to.x - player.x; dy = to.y - (player.y - 0.5)
    if (Math.hypot(dx, dy) < 0.35) dx = dy = 0
  } else if (route.length) {
    dx = route[0].x - player.x; dy = route[0].y - player.y
    far = Math.hypot(dx, dy)
  }
  const was = player.moving
  player.moving = !!(dx || dy)
  if (player.moving) {
    player.dir = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'
    const length = Math.hypot(dx, dy), step = Math.min(3.6 * dt, far) / length
    // En los caminos calculados las casillas ya son libres; con teclado o dedo se resbala por los bordes.
    if (route.length) { player.x += dx * step; player.y += dy * step }
    else {
      if (free(player.x + dx * step, player.y)) player.x += dx * step
      if (free(player.x, player.y + dy * step)) player.y += dy * step
    }
    if (far <= 3.6 * dt) {
      route.shift()
      if (!route.length && arrive) { const target = arrive; arrive = null; save(); use(target) }
    }
  } else if (was) save()
  const now = Date.now()
  if (t - slow > 500) { slow = t; tick(s, now); paintHud() }
  const target = blocked ? null : targetAt(player.x, player.y)
  prompt.hidden = !target
  if (target) {
    const text = target.kind === 'plot' ? (s.plots[target.index] ? 'Revisar cultivo' : 'Plantar')
      : target.kind === 'npc' ? `Hablar con ${NAMES[target.id]}` : `Entrar: ${BUILDINGS.find((b) => b.id === target.id)!.es}`
    if (prompt.textContent !== text) prompt.textContent = text
  }
  draw(ctx, view, player, s, now, talkFocus())
  const cam = camera(view, player, talkFocus()), k = innerWidth / view.w * view.scale
  placeBubbles(player, (x, y) => ({ x: (x * TILE - cam.x) * k, y: (y * TILE - cam.y) * k }))
  requestAnimationFrame(frame)
}

addEventListener('pagehide', save)
document.addEventListener('visibilitychange', () => { stop(); if (document.hidden) save() })
addEventListener('blur', stop)

await loadAssets()
tick(s, Date.now())
paintHud()
requestAnimationFrame(frame)
if (!s.lessons.length) {
  open('欢迎！ Bienvenida y bienvenido', [
    h('p', {}, 'Este es tu pueblo. Aprende mandarín para comprar semillas, conversar y cosechar.'),
    h('p', {}, 'Toca a donde quieras ir, o desliza el dedo para guiar a Wāwa. Toca un vecino, un local o una parcela para usarlo.'),
    h('p', {}, h('b', {}, 'Primer paso: '), 'abre el menú ☰, entra en «Lecciones» y aprende «Números y compras».'),
    h('button', { class: 'primary', onclick: close }, 'Entrar al mundo'),
    modelButton(),
  ])
}
// Desde la segunda apertura, el service worker aísla la página y la IA puede usar varios núcleos.
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')
