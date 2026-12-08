export type CropId = 'maiz' | 'arroz' | 'platano' | 'cafe'
export type Crop = { id: CropId; es: string; hanzi: string; pinyin: string; seedPrice: number; sellPrice: number; yield: number; growMs: number }

const MIN = 60_000
export const CROPS: Record<CropId, Crop> = {
  maiz: { id: 'maiz', es: 'Maíz', hanzi: '玉米', pinyin: 'yùmǐ', seedPrice: 5, sellPrice: 4, yield: 2, growMs: 1 * MIN },
  arroz: { id: 'arroz', es: 'Arroz', hanzi: '大米', pinyin: 'dàmǐ', seedPrice: 8, sellPrice: 5, yield: 3, growMs: 15 * MIN },
  platano: { id: 'platano', es: 'Plátano', hanzi: '大蕉', pinyin: 'dàjiāo', seedPrice: 14, sellPrice: 9, yield: 3, growMs: 60 * MIN },
  cafe: { id: 'cafe', es: 'Café', hanzi: '咖啡', pinyin: 'kāfēi', seedPrice: 20, sellPrice: 12, yield: 4, growMs: 240 * MIN },
}
export const PLOT_COUNT = 6
export const MAX_ENERGY = 20
export const ENERGY_MS = 3 * MIN
export const REWARD = {
  firstLesson: { coins: 30, xp: 20 },
  review: { coins: 2, xp: 3 },
  reading: { coins: 6, xp: 8 },
  dialogue: { coins: 4, xp: 6 },
  mission: { coins: 10, xp: 5 },
}
