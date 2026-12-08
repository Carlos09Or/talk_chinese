import HanziWriter from 'hanzi-writer'
import { REWARD } from '../content/economy.ts'
import { LESSONS, WORDS, byHanzi, byN, type Lesson, type Word } from '../content/lessons.ts'
import { READINGS, TALKS, type Line, type Reading, type Talk } from '../content/dialogues.ts'
import { once, reward } from '../logic/economy.ts'
import { dueWords, review } from '../logic/srs.ts'
import type { Save } from '../logic/state.ts'
import { speakerAt, type Place } from '../world/map.ts'
import { endTalk, startTalk } from './bubbles.ts'
import { close, h, open, speak, toast } from './dom.ts'

export type Ctx = { s: Save; save: () => void }

const clip = (w: Word, kind: 'w' | 's' = 'w') => `./audio/${kind}${String(w.n).padStart(3, '0')}.mp3`
const listen = (w: Word) => h('button', { class: 'ghost', onclick: () => speak(clip(w), w.hanzi) }, '🔊 Oír')
const shuffle = <T>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1])

/** Pregunta de significado. Errar no quita nada: se puede reintentar. `done(true)` = acertó al primer intento. */
function quiz(title: string, w: Word, done: (first: boolean) => void) {
  const others = shuffle(WORDS.filter((x) => x.es !== w.es)).slice(0, 2)
  let first = true
  const hint = h('p', { class: 'hint' })
  open(title, [
    h('div', { class: 'hanzi big' }, w.hanzi), listen(w),
    h('p', {}, '¿Qué significa?'),
    ...shuffle([w, ...others]).map((x) => h('button', { class: 'option', onclick: (e: Event) => {
      if (x === w) return done(first)
      first = false
      ;(e.currentTarget as HTMLButtonElement).disabled = true
      hint.textContent = `Casi. Se pronuncia «${w.pinyin}». Inténtalo otra vez.`
    } }, x.es)),
    hint,
  ])
}

export function lessonList(c: Ctx) {
  const due = dueWords(c.s.cards, Date.now())
  open('Lecciones y repaso', [
    h('button', { class: 'primary', disabled: !due.length, onclick: () => runReview(c, due.slice(0, 8)) }, due.length ? `Repasar ${due.length} palabra(s) pendiente(s)` : 'No hay repasos pendientes'),
    ...LESSONS.map((l) => h('button', { class: 'row', onclick: () => runLesson(c, l) },
      h('b', {}, (c.s.lessons.includes(l.id) ? '✓ ' : '') + l.title), h('small', {}, `Desbloquea: ${l.unlocks}`))),
  ])
}

export function runLesson(c: Ctx, l: Lesson) {
  const words = l.words.map(byHanzi)
  const total = words.length * 2 + 1
  const intro = (i: number) => {
    if (i === words.length) return test(0, new Set())
    const w = words[i]
    open(`${l.title} · ${i + 1}/${total}`, [
      h('div', { class: 'hanzi big' }, w.hanzi), h('p', { class: 'py' }, w.pinyin), h('p', {}, w.es), listen(w),
      h('p', { class: 'example', onclick: () => speak(clip(w, 's'), w.example.hanzi) }, h('span', { class: 'hanzi' }, w.example.hanzi), h('br'), `${w.example.pinyin} — ${w.example.es}`),
      h('button', { class: 'primary', onclick: () => intro(i + 1) }, 'Siguiente'),
    ])
  }
  const test = (i: number, missed: Set<number>) => {
    if (i === words.length) return trace(missed)
    const w = words[i]
    quiz(`${l.title} · ${words.length + i + 1}/${total}`, w, (first) => {
      if (!first) missed.add(w.n)
      test(i + 1, missed)
    })
  }
  const trace = (missed: Set<number>) => {
    const target = h('div', { class: 'writer' })
    const finish = () => {
      const now = Date.now()
      const first = !c.s.lessons.includes(l.id)
      // Repetir una lección ya hecha no paga ni adelanta el calendario de repaso.
      for (const w of words) if (!c.s.cards[w.n]) c.s.cards[w.n] = review(undefined, !missed.has(w.n), now)
      if (first) { c.s.lessons.push(l.id); reward(c.s, REWARD.firstLesson); c.s.daily.studied += 3 }
      c.save()
      open('¡Lección completada!', [
        h('p', {}, first ? `+${REWARD.firstLesson.coins} monedas · +${REWARD.firstLesson.xp} XP` : 'Práctica extra. La próxima recompensa llega con los repasos pendientes.'),
        first && h('p', {}, `Nuevo en el pueblo: ${l.unlocks}.`),
        h('button', { class: 'primary', onclick: close }, 'Volver al pueblo'),
      ])
    }
    let writer: HanziWriter | null = null
    open(`${l.title} · escribe ${l.trace}`, [
      h('p', {}, 'Traza el carácter, trazo por trazo.'), target,
      h('button', { class: 'ghost', onclick: () => writer?.animateCharacter({ onComplete: () => writer?.quiz({ onComplete: finish }) }) }, 'Ver cómo se escribe'),
      h('button', { class: 'ghost', onclick: finish }, 'Saltar escritura'),
    ], () => writer?.cancelQuiz())
    writer = HanziWriter.create(target, l.trace, {
      width: 220, height: 220, padding: 10, showCharacter: false, showHintAfterMisses: 2,
      charDataLoader: (ch, ok, fail) => { fetch(`./hanzi/${encodeURIComponent(ch)}.json`).then((r) => r.json()).then(ok, fail) },
    })
    writer.quiz({ onComplete: () => setTimeout(finish, 600) })
  }
  intro(0)
}

function runReview(c: Ctx, due: number[], i = 0) {
  if (i === due.length) return open('Repaso terminado', [h('p', {}, `Repasaste ${due.length} palabra(s).`), h('button', { class: 'primary', onclick: close }, 'Volver')])
  quiz(`Repaso ${i + 1}/${due.length}`, byN(due[i]), (first) => {
    c.s.cards[due[i]] = review(c.s.cards[due[i]], first, Date.now())
    reward(c.s, REWARD.review)
    c.s.daily.studied += 1
    c.save()
    runReview(c, due, i + 1)
  })
}

function lineView(line: Line) {
  const help = h('div', { class: 'help' }, h('div', { class: 'py' }, line.py), h('div', {}, line.es), line.note ? h('small', {}, line.note) : null)
  help.hidden = true
  return h('div', {}, h('p', { class: 'hanzi say' }, line.zh),
    h('button', { class: 'ghost', onclick: () => speak(null, line.zh) }, '🔊 Oír'),
    h('button', { class: 'ghost', onclick: () => { help.hidden = !help.hidden } }, 'Pinyin y traducción'),
    help)
}

/** Conversación guiada en nubes; exige la lección correspondiente, pero siempre ofrece ir a estudiarla. */
export function talk(c: Ctx, id: Place, name: string, extra: HTMLElement[] = []) {
  const t: Talk = TALKS[id]
  const lesson = LESSONS.find((l) => l.id === t.lesson)
  const say = startTalk(speakerAt(id), name)
  if (lesson && !c.s.lessons.includes(lesson.id)) {
    say.npc(h('div', { class: 'hanzi say' }, '你好！'), h('div', {}, `Para conversar aquí, primero aprende «${lesson.title}».`))
    return say.dock(h('button', { class: 'primary', onclick: () => runLesson(c, lesson) }, 'Aprender ahora'), ...extra)
  }
  const turn = (i: number) => {
    if (i === t.turns.length) {
      const paid = once(c.s, `talk.${id}`, REWARD.dialogue)
      if (!c.s.daily.talked.includes(id)) c.s.daily.talked.push(id)
      c.save()
      say.npc(h('div', { class: 'hanzi say' }, '再见！'), h('small', {}, paid ? `Primera conversación: +${REWARD.dialogue.coins} monedas · +${REWARD.dialogue.xp} XP` : 'Buena práctica.'))
      return say.dock(...extra, h('button', { class: 'primary', onclick: endTalk }, 'Despedirse'))
    }
    const q = t.turns[i]
    const hint = h('small', { class: 'hint' })
    say.npc(lineView(q))
    say.dock(...shuffle(q.options).map((a) => h('button', { class: 'option', onclick: () => {
      say.me(a.zh)
      if (a.ok) turn(i + 1)
      else hint.textContent = `«${a.zh}» significa «${a.es}». Prueba otra respuesta.`
    } }, h('span', { class: 'hanzi' }, a.zh), h('small', {}, a.py))), hint, ...extra)
  }
  turn(0)
}

export function kiosk(c: Ctx) {
  const read = (r: Reading) => {
    const hint = h('p', { class: 'hint' })
    open(r.title, [...r.lines.map(lineView), h('p', {}, h('b', {}, r.question)), ...r.options.map((o, i) => h('button', { class: 'option', onclick: () => {
      if (i !== r.answer) { hint.textContent = 'Revisa la traducción y las notas, y prueba otra vez.'; return }
      const paid = once(c.s, `read.${r.id}`, REWARD.reading)
      c.save()
      toast(paid ? `¡Correcto! +${REWARD.reading.coins} monedas` : '¡Correcto!')
      close()
    } }, o)), hint])
  }
  open('报刊亭 · Quiosco', READINGS.map((r) => h('button', { class: 'row', onclick: () => read(r) }, h('b', {}, (c.s.done.includes(`read.${r.id}`) ? '✓ ' : '') + r.title))))
}
