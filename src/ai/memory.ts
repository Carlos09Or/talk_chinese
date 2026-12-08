// Memoria separada por NPC: una clave de almacenamiento por personaje. La identidad vive en el perfil.
export type Fact = { key: 'player_name' | 'likes' | 'dislikes'; value: string; source: 'player_conversation' }
export type Turn = { who: 'player' | 'npc'; zh: string; es?: string; source?: string }
export type NpcMemory = { v: 1; friendship: number; interactions: number; lastDay: string; facts: Fact[]; turns: Turn[] }
export type Store = Pick<Storage, 'getItem' | 'setItem'>

export const MAX_TURNS = 20
export const MAX_FACTS = 12
const key = (npc: string) => `chinese_app.npc.${npc}.v1`
const empty = (): NpcMemory => ({ v: 1, friendship: 0, interactions: 0, lastDay: '', facts: [], turns: [] })

export function recall(store: Store, npc: string): NpcMemory {
  try {
    const raw = JSON.parse(store.getItem(key(npc)) ?? 'null')
    return raw?.v === 1 ? raw : empty()
  } catch { return empty() }
}

/** Hechos que el jugador dice de sí mismo, con patrones fijos (el modelo no escribe memoria). */
export function extractFacts(text: string): Fact[] {
  const out: Fact[] = []
  const add = (k: Fact['key'], v?: string) => { if (v && !/[吗呢什么谁哪]/.test(v)) out.push({ key: k, value: v, source: 'player_conversation' }) }
  for (const part of text.split(/[。！？!?，,.]/)) {
    add('player_name', part.match(/^\s*我(?:叫|的名字是)\s*([\p{L}]{1,12})\s*$/u)?.[1])
    add('dislikes', part.match(/^\s*我不喜欢(.{1,8})$/)?.[1]?.trim())
    add('likes', part.match(/^\s*我(?:很|也)?喜欢(.{1,8})$/)?.[1]?.trim())
  }
  return out
}

export function remember(store: Store, npc: string, player: Turn, answer: Turn, day: string) {
  const m = recall(store, npc)
  for (const f of extractFacts(player.zh)) {
    // Nombre: uno solo. Gustos: lo último dicho sobre algo reemplaza a lo anterior.
    m.facts = m.facts.filter((x) => (f.key === 'player_name' ? x.key !== f.key : x.value !== f.value))
    m.facts.push(f)
  }
  m.facts = m.facts.slice(-MAX_FACTS)
  m.turns = [...m.turns, player, answer].slice(-MAX_TURNS)
  m.interactions += 1
  // La amistad sube como máximo una vez al día: no se gana repitiendo mensajes.
  if (m.lastDay !== day) { m.friendship += 1; m.lastDay = day }
  store.setItem(key(npc), JSON.stringify(m))
}
