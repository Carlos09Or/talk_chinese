import { MAX_ENERGY, PLOT_COUNT, type CropId } from '../content/economy.ts'
import type { CardState } from './srs.ts'

export type Plot = { crop: CropId; plantedAt: number; readyAt: number } | null
export type Daily = { day: string; talked: string[]; studied: number; harvested: number; claimed: string[] }
export type Save = {
  v: 1
  coins: number
  xp: number
  energy: number
  energyAt: number
  seeds: Partial<Record<CropId, number>>
  goods: Partial<Record<CropId, number>>
  materials: number
  plots: Plot[]
  lessons: string[]
  /** Actividades de una sola recompensa (lecturas, conversaciones). */
  done: string[]
  cards: Record<number, CardState>
  daily: Daily
  pos: { x: number; y: number }
}

export const dayKey = (now: number) => {
  const d = new Date(now)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}
export const freshDaily = (now: number): Daily => ({ day: dayKey(now), talked: [], studied: 0, harvested: 0, claimed: [] })

export const newSave = (now: number): Save => ({
  v: 1, coins: 0, xp: 0, energy: MAX_ENERGY, energyAt: now, seeds: {}, goods: {}, materials: 0,
  plots: Array<Plot>(PLOT_COUNT).fill(null), lessons: [], done: [], cards: {}, daily: freshDaily(now),
  pos: { x: 6, y: 8 },
})

export const KEY = 'chinese_app.save.v1'

/** Lee una partida; ante datos rotos devuelve una nueva sin borrar el original (queda en KEY.broken). */
export function load(storage: Pick<Storage, 'getItem' | 'setItem'>, now: number): Save {
  const text = storage.getItem(KEY)
  if (!text) return newSave(now)
  try {
    const raw = JSON.parse(text)
    if (raw?.v !== 1 || !Array.isArray(raw.plots)) throw new Error('formato')
    return { ...newSave(now), ...raw }
  } catch {
    storage.setItem(KEY + '.broken', text)
    return newSave(now)
  }
}
export const persist = (storage: Pick<Storage, 'setItem'>, s: Save) => storage.setItem(KEY, JSON.stringify(s))
