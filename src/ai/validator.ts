import { coverage } from './language.ts'
import { PROFILES } from './profiles.ts'
import type { NpcProfile } from './types.ts'

export const MIN_COVERAGE = 0.75
export const MAX_CHARS = 40

/** Recorta y filtra la salida del modelo. No comprueba que lo dicho sea verdad ni gramatical. */
export function validate(raw: string, p: NpcProfile): { ok: true; zh: string } | { ok: false; reason: string } {
  const text = raw.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/^[\s"“]*(懒懒|鹰鹰|嘴嘴)\s*[:：]/, '').replace(/["“”*\s]/g, '')
  const sentences = text.match(/[^。！？!?]+[。！？!?]/g) ?? []
  let zh = ''
  for (const s of sentences.slice(0, 2)) if ((zh + s).length <= MAX_CHARS) zh += s
  if (!zh && text.length <= MAX_CHARS && !sentences.length) zh = text
  if (!zh) return { ok: false, reason: sentences.length ? 'demasiado larga' : 'vacía o sin terminar' }
  if (/[A-Za-z]{3,}/.test(zh) || !/\p{Script=Han}/u.test(zh)) return { ok: false, reason: 'no es chino' }
  if (/(玩家|对方|user|assistant)[:：]/i.test(zh)) return { ok: false, reason: 'habla por el jugador' }
  const other = Object.values(PROFILES).some((o) => o.id !== p.id && new RegExp(`我(是|叫)${o.nameZh}`).test(zh))
  if (other) return { ok: false, reason: 'se hace pasar por otro personaje' }
  // Los modelos pequeños tienden a recitar su ficha en vez de contestar.
  const card = p.knowledge + p.personality
  if ([...zh].some((_, i) => i + 7 <= zh.length && card.includes(zh.slice(i, i + 7)))) return { ok: false, reason: 'recita su ficha' }
  if (/\d+(块|元)/.test(zh)) return { ok: false, reason: 'inventa precios' }
  if (coverage(zh) < MIN_COVERAGE) return { ok: false, reason: 'sobre el nivel HSK1' }
  return { ok: true, zh }
}
