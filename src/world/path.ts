import { COLS, ROWS, solid } from './map.ts'

type P = { x: number; y: number }

/** Camino por casillas (búsqueda en anchura). Si el destino es sólido o inaccesible, llega a lo más cercano. */
export function findPath(from: P, to: P): P[] {
  const id = (x: number, y: number) => y * COLS + x
  const start = { x: Math.floor(from.x), y: Math.floor(from.y) }
  const prev = new Map<number, number>([[id(start.x, start.y), -1]])
  const queue = [start]
  let best = start
  const dist = (p: P) => Math.hypot(p.x + 0.5 - to.x, p.y + 0.5 - to.y)
  for (let i = 0; i < queue.length; i++) {
    const c = queue[i]
    if (dist(c) < dist(best)) best = c
    for (const [x, y] of [[c.x + 1, c.y], [c.x - 1, c.y], [c.x, c.y + 1], [c.x, c.y - 1]]) {
      if (x < 0 || y < 0 || x >= COLS || y >= ROWS || solid(x, y) || prev.has(id(x, y))) continue
      prev.set(id(x, y), id(c.x, c.y))
      queue.push({ x, y })
    }
  }
  const path: P[] = []
  for (let n = id(best.x, best.y); n !== -1; n = prev.get(n)!) path.unshift({ x: (n % COLS) + 0.5, y: Math.floor(n / COLS) + 0.6 })
  return path.slice(1)
}
