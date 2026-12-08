// Reglas puras: reciben la hora, no hay temporizadores. Lo que pasa con la app cerrada se calcula al volver.
import { CROPS, ENERGY_MS, MAX_ENERGY, REWARD, type CropId } from '../content/economy.ts'
import { dayKey, freshDaily, type Save } from './state.ts'

export function tick(s: Save, now: number) {
  if (s.daily.day !== dayKey(now)) s.daily = freshDaily(now)
  // Si el reloj retrocede, se reinicia la cuenta sin quitar nada.
  if (now < s.energyAt || s.energy >= MAX_ENERGY) { s.energyAt = now; return }
  const gained = Math.floor((now - s.energyAt) / ENERGY_MS)
  if (gained) {
    s.energy = Math.min(MAX_ENERGY, s.energy + gained)
    s.energyAt = s.energy === MAX_ENERGY ? now : s.energyAt + gained * ENERGY_MS
  }
}

export const reward = (s: Save, r: { coins: number; xp: number }) => { s.coins += r.coins; s.xp += r.xp }

export function buySeed(s: Save, crop: CropId): boolean {
  const price = CROPS[crop].seedPrice
  if (s.coins < price) return false
  s.coins -= price
  s.seeds[crop] = (s.seeds[crop] ?? 0) + 1
  return true
}

export function plant(s: Save, i: number, crop: CropId, now: number): boolean {
  if (s.plots[i] !== null || !s.seeds[crop] || s.energy < 1) return false
  s.seeds[crop]! -= 1
  s.energy -= 1
  s.plots[i] = { crop, plantedAt: now, readyAt: now + CROPS[crop].growMs }
  return true
}

/** 0 a 1. */
export function growth(s: Save, i: number, now: number): number {
  const p = s.plots[i]
  if (!p) return 0
  return Math.max(0, Math.min(1, (now - p.plantedAt) / (p.readyAt - p.plantedAt)))
}

export function harvest(s: Save, i: number, now: number): CropId | null {
  const p = s.plots[i]
  if (!p || now < p.readyAt) return null
  s.goods[p.crop] = (s.goods[p.crop] ?? 0) + CROPS[p.crop].yield
  s.materials += 1
  s.plots[i] = null
  s.daily.harvested += 1
  return p.crop
}

export function sell(s: Save, crop: CropId): boolean {
  if (!s.goods[crop]) return false
  s.goods[crop]! -= 1
  s.coins += CROPS[crop].sellPrice
  return true
}

export const MISSIONS = [
  { id: 'study', text: 'Completa una lección o repasa 3 palabras', goal: 3, count: (s: Save) => s.daily.studied },
  { id: 'talk', text: 'Conversa con 2 vecinos', goal: 2, count: (s: Save) => s.daily.talked.length },
  { id: 'harvest', text: 'Cosecha una parcela', goal: 1, count: (s: Save) => s.daily.harvested },
]

export function claim(s: Save, id: string): boolean {
  const m = MISSIONS.find((x) => x.id === id)
  if (!m || s.daily.claimed.includes(id) || m.count(s) < m.goal) return false
  s.daily.claimed.push(id)
  reward(s, REWARD.mission)
  return true
}

/** Recompensa de una sola vez. */
export function once(s: Save, id: string, r: { coins: number; xp: number }): boolean {
  if (s.done.includes(id)) return false
  s.done.push(id)
  reward(s, r)
  return true
}
