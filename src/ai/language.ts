// Componente educativo: nivel, glosa y vocabulario practicado. Separado de la identidad de los NPC.
import raw from './hsk1.json' with { type: 'json' }

const GLOSS = new Map(raw as [string, string][])
const KNOWN = new Set([...GLOSS.keys()].join(''))
/** Nombres propios del juego, que no cuentan contra el nivel. */
const NAMES = /鹰鹰|懒懒|嘴嘴|蛙蛙|巴拿马|咖啡/g

/** Proporción de caracteres chinos que están en el vocabulario HSK1. */
export function coverage(text: string): number {
  const chars = text.replace(NAMES, '').match(/\p{Script=Han}/gu) ?? []
  return chars.length ? chars.filter((c) => KNOWN.has(c)).length / chars.length : 1
}

/** Palabra más larga primero. */
function words(text: string): string[] {
  const out: string[] = []
  for (let i = 0; i < text.length; ) {
    const len = [4, 3, 2, 1].find((n) => GLOSS.has(text.slice(i, i + n)))
    if (len) { out.push(text.slice(i, i + len)); i += len }
    else { if (/\p{Script=Han}/u.test(text[i])) out.push(text[i]); i += 1 }
  }
  return out
}
export const gloss = (text: string) => words(text).map((w) => `${w}: ${GLOSS.get(w)?.split(' / ')[0] ?? '(fuera de HSK1)'}`).join(' · ')
export const practised = (text: string) => [...new Set(words(text).filter((w) => GLOSS.has(w)))]
