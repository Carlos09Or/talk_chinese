import { CROPS, type CropId } from '../content/economy.ts'
import { MISSIONS, buySeed, claim, harvest, plant, sell } from '../logic/economy.ts'
import { close, h, open, toast } from './dom.ts'
import type { Ctx } from './learn.ts'

const IDS = Object.keys(CROPS) as CropId[]
const left = (ms: number) => (ms <= 0 ? '¡listo!' : ms < 3_600_000 ? `${Math.floor(Math.ceil(ms / 1000) / 60)}:${String(Math.ceil(ms / 1000) % 60).padStart(2, '0')}` : `${Math.ceil(ms / 60_000)} min`)

export function shop(c: Ctx) {
  open('超市 · Comprar y vender', [
    h('p', {}, `Tienes ${c.s.coins} monedas.`),
    ...IDS.map((id) => {
      const k = CROPS[id]
      return h('div', { class: 'row' }, h('b', {}, `${k.es} · ${k.hanzi} (${k.pinyin})`), h('small', {}, `Crece en ${k.growMs / 60_000} min · tienes ${c.s.seeds[id] ?? 0} semilla(s), ${c.s.goods[id] ?? 0} cosechado(s)`),
        h('button', { class: 'primary', disabled: c.s.coins < k.seedPrice, onclick: () => { buySeed(c.s, id); c.save(); shop(c) } }, `买 Semilla ${k.seedPrice}`),
        h('button', { class: 'ghost', disabled: !c.s.goods[id], onclick: () => { sell(c.s, id); c.save(); shop(c) } }, `卖 Vender +${k.sellPrice}`))
    }),
  ])
}

export function plotAction(c: Ctx, i: number) {
  const p = c.s.plots[i]
  if (p) {
    const got = harvest(c.s, i, Date.now())
    if (got) { c.save(); return toast(`Cosechaste ${CROPS[got].yield} de ${CROPS[got].es} (+1 material)`) }
    return toast(`${CROPS[p.crop].es}: faltan ${left(p.readyAt - Date.now())}`)
  }
  const have = IDS.filter((id) => c.s.seeds[id])
  if (!have.length) return toast('No tienes semillas. Cómpralas en el minisúper.')
  if (c.s.energy < 1) return toast('Sin energía. Se recupera sola con el tiempo.')
  open('Plantar', have.map((id) => h('button', { class: 'row', onclick: () => { plant(c.s, i, id, Date.now()); c.save(); close() } },
    h('b', {}, `${CROPS[id].es} ${CROPS[id].hanzi}`), h('small', {}, `${c.s.seeds[id]} semilla(s) · usa 1 de energía`))))
}

export function bag(c: Ctx) {
  const list = (o: Partial<Record<CropId, number>>) => IDS.filter((id) => o[id]).map((id) => `${CROPS[id].es} × ${o[id]}`).join(', ') || 'nada todavía'
  open('Mochila', [h('p', {}, `Semillas: ${list(c.s.seeds)}`), h('p', {}, `Productos: ${list(c.s.goods)}`), h('p', {}, `Materiales: ${c.s.materials}`),
    h('p', {}, h('small', {}, 'Los materiales se guardan para futuros talleres.'))])
}

export function missions(c: Ctx) {
  open('Misiones de hoy', MISSIONS.map((m) => {
    const n = Math.min(m.goal, m.count(c.s)), claimed = c.s.daily.claimed.includes(m.id)
    return h('div', { class: 'row' }, h('b', {}, m.text), h('small', {}, `${n}/${m.goal}`),
      h('button', { class: 'primary', disabled: claimed || n < m.goal, onclick: () => { claim(c.s, m.id); c.save(); missions(c) } }, claimed ? 'Cobrada' : 'Cobrar +10'))
  }))
}

export function crops(c: Ctx) {
  open('Estado de los cultivos', c.s.plots.map((p, i) => h('div', { class: 'row' }, h('b', {}, `Parcela ${i + 1}`),
    h('small', {}, p ? `${CROPS[p.crop].es}: ${left(p.readyAt - Date.now())}` : 'vacía'))))
}
