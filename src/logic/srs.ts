// Mismo planificador que Mandarin Journey (FSRS con ts-fsrs), con las fechas en milisegundos.
import { createEmptyCard, fsrs, Rating, type Card } from 'ts-fsrs'

export type CardState = Omit<Card, 'due' | 'last_review'> & { due: number; last_review?: number }
const f = fsrs({ request_retention: 0.9 })

export function review(c: CardState | undefined, good: boolean, now: number): CardState {
  const card: Card = c
    ? { ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined }
    : createEmptyCard(new Date(now))
  const next = f.next(card, new Date(now), good ? Rating.Good : Rating.Again).card
  return { ...next, due: next.due.getTime(), last_review: next.last_review?.getTime() }
}

export const dueWords = (cards: Record<number, CardState>, now: number) =>
  Object.keys(cards).map(Number).filter((n) => cards[n].due <= now).sort((a, b) => cards[a].due - cards[b].due)
