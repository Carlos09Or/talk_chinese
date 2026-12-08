import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buySeed, claim, harvest, once, plant, sell, tick } from '../src/logic/economy.ts'
import { KEY, load, newSave, persist } from '../src/logic/state.ts'
import { dueWords, review } from '../src/logic/srs.ts'
import { CROPS, ENERGY_MS, MAX_ENERGY } from '../src/content/economy.ts'
import { LESSONS, byHanzi } from '../src/content/lessons.ts'
import { BUILDINGS, NPCS, PLOTS, door, solid, tapped, targetAt } from '../src/world/map.ts'
import { findPath } from '../src/world/path.ts'

const store = () => { const m = new Map<string, string>(); return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) } }

test('comprar, plantar, cerrar, volver, cosechar y vender', () => {
  const db = store(), s = newSave(0)
  assert.equal(buySeed(s, 'maiz'), false)
  s.coins = 10
  assert.ok(buySeed(s, 'maiz') && plant(s, 0, 'maiz', 1000))
  assert.equal(harvest(s, 0, 1001), null)
  persist(db, s)
  const back = load(db, 1000 + CROPS.maiz.growMs)
  assert.equal(harvest(back, 0, 1000 + CROPS.maiz.growMs), 'maiz')
  assert.ok(sell(back, 'maiz'))
  assert.equal(back.coins, 10 - CROPS.maiz.seedPrice + CROPS.maiz.sellPrice)
})
test('la energía se recupera con el tiempo y un reloj atrasado no quita nada', () => {
  const s = newSave(10_000)
  s.energy = 0
  tick(s, 10_000 + ENERGY_MS * 3)
  assert.equal(s.energy, 3)
  tick(s, 0)
  assert.equal(s.energy, 3)
  tick(s, ENERGY_MS * 999)
  assert.equal(s.energy, MAX_ENERGY)
})
test('las recompensas no se repiten', () => {
  const s = newSave(0)
  assert.ok(once(s, 'x', { coins: 1, xp: 1 }))
  assert.equal(once(s, 'x', { coins: 1, xp: 1 }), false)
  assert.equal(claim(s, 'harvest'), false)
  s.daily.harvested = 1
  assert.ok(claim(s, 'harvest'))
  assert.equal(claim(s, 'harvest'), false)
})
test('una partida dañada se aparta en vez de perderse', () => {
  const db = store()
  db.setItem(KEY, '{roto')
  assert.equal(load(db, 0).coins, 0)
  assert.equal(db.m.get(KEY + '.broken'), '{roto')
})
test('repaso espaciado: no vence de inmediato, sí más tarde', () => {
  const cards = { 1: review(undefined, true, 0) }
  assert.deepEqual(dueWords(cards, 1), [])
  assert.deepEqual(dueWords(cards, 365 * 86_400_000), [1])
})
test('el contenido y el mapa son coherentes', () => {
  for (const l of LESSONS) for (const h of l.words) assert.ok(byHanzi(h), h)
  for (const b of BUILDINGS) assert.equal(targetAt(door(b).x + 0.5, door(b).y + 1.4)?.kind, 'building', b.id)
  for (const p of PLOTS) assert.equal(solid(p.x, p.y), false)
  // Desde el punto de partida se llega a todo.
  const seen = new Set(['6,8']), queue = [[6, 8]]
  while (queue.length) {
    const [x, y] = queue.pop()!
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (!solid(a, b) && !seen.has(`${a},${b}`)) { seen.add(`${a},${b}`); queue.push([a, b]) }
  }
  for (const b of BUILDINGS) assert.ok(seen.has(`${door(b).x},${door(b).y + 1}`), b.id)
  for (const n of NPCS) assert.ok(seen.has(`${n.x},${n.y + 1}`), n.id)
})

test('tocar un local o vecino lleva hasta donde se puede usar', () => {
  const spots = [...BUILDINGS.map((b) => [b.x + 0.5, b.y + 0.5]), ...NPCS.map((n) => [n.x + 0.5, n.y + 0.5]), ...PLOTS.map((p) => [p.x + 0.5, p.y + 0.5])]
  for (const [x, y] of spots) {
    const hit = tapped(x, y)!
    const path = findPath({ x: 6, y: 8 }, hit)
    for (const p of path) assert.equal(solid(Math.floor(p.x), Math.floor(p.y)), false)
    const end = path.at(-1)!
    assert.deepEqual(targetAt(end.x, end.y), hit.use)
  }
})
