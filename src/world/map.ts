export const TILE = 48
export const COLS = 24
export const ROWS = 20

export type Place = 'casa' | 'fonda' | 'minisuper' | 'escuela' | 'quiosco'
export type Building = { id: Place; asset: string; x: number; y: number; w: number; h: number; zh: string; es: string }
export const BUILDINGS: Building[] = [
  { id: 'casa', asset: 'building.house', x: 2, y: 3, w: 4, h: 3, zh: '家', es: 'Tu casa' },
  { id: 'escuela', asset: 'building.school', x: 9, y: 2, w: 6, h: 4, zh: '学校', es: 'Escuela' },
  { id: 'fonda', asset: 'building.fonda', x: 18, y: 3, w: 4, h: 3, zh: '饭馆', es: 'Fonda' },
  { id: 'minisuper', asset: 'building.minisuper', x: 17, y: 13, w: 5, h: 3, zh: '超市', es: 'Minisúper' },
  { id: 'quiosco', asset: 'building.kiosk', x: 10, y: 14, w: 2, h: 2, zh: '报刊亭', es: 'Quiosco' },
]
export const FIELD = { x: 2, y: 12 }
export const PLOTS = Array.from({ length: 6 }, (_, i) => ({ x: FIELD.x + (i % 3) * 2, y: FIELD.y + Math.floor(i / 3) * 2 }))
export const PLAZA = { x: 8, y: 7, w: 8, h: 5 }
export const TREES: [number, number][] = [[1, 1], [7, 2], [16, 2], [22, 1], [1, 9], [22, 9], [9, 8], [14, 8], [1, 18], [8, 17], [15, 17], [22, 18], [12, 18], [4, 18]]
export const NPCS = [
  { id: 'escuela', who: 'harpia', x: 13, y: 7 },
  { id: 'fonda', who: 'sloth', x: 19, y: 7 },
  { id: 'minisuper', who: 'tucan', x: 18, y: 17 },
] as const

export const door = (b: Building) => ({ x: b.x + Math.floor(b.w / 2), y: b.y + b.h - 1 })

export function solid(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return true
  if (BUILDINGS.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h)) return true
  return TREES.some(([a, b]) => a === x && b === y) || NPCS.some((n) => n.x === x && n.y === y)
}

export type Target = { kind: 'building'; id: Place } | { kind: 'npc'; id: Place } | { kind: 'plot'; index: number }

/** Con qué puede interactuar el jugador desde (x, y) en unidades de casilla. */
export function targetAt(x: number, y: number): Target | null {
  const near = (a: number, b: number, r: number) => Math.hypot(x - a - 0.5, y - b - 0.5) <= r
  const npc = NPCS.find((n) => near(n.x, n.y, 1.25))
  if (npc) return { kind: 'npc', id: npc.id }
  const index = PLOTS.findIndex((p) => near(p.x, p.y, 0.95))
  if (index >= 0) return { kind: 'plot', index }
  const b = BUILDINGS.find((b) => near(door(b).x, door(b).y + 1, 1.1))
  return b ? { kind: 'building', id: b.id } : null
}

/** Qué se tocó (en casillas) y a dónde hay que caminar para usarlo. */
export function tapped(x: number, y: number): { x: number; y: number; use: Target } | null {
  const inside = (ax: number, ay: number, w: number, h: number) => x >= ax && x < ax + w && y >= ay && y < ay + h
  const npc = NPCS.find((n) => inside(n.x - 0.2, n.y - 0.6, 1.4, 1.7))
  if (npc) return { x: npc.x - 0.5, y: npc.y + 0.6, use: { kind: 'npc', id: npc.id } }
  const index = PLOTS.findIndex((p) => inside(p.x - 0.2, p.y - 0.2, 1.4, 1.4))
  if (index >= 0) return { x: PLOTS[index].x + 0.5, y: PLOTS[index].y + 0.6, use: { kind: 'plot', index } }
  const b = BUILDINGS.find((b) => inside(b.x, b.y - 0.8, b.w, b.h + 0.8))
  return b ? { x: door(b).x + 0.5, y: door(b).y + 1.5, use: { kind: 'building', id: b.id } } : null
}

/** Dónde está quien habla: el vecino o, si no hay (la casa), la puerta. */
export function speakerAt(id: Place) {
  const n = NPCS.find((n) => n.id === id)
  if (n) return { x: n.x + 0.5, y: n.y + 1 }
  const d = door(BUILDINGS.find((b) => b.id === id)!)
  return { x: d.x + 0.5, y: d.y + 0.8 }
}
