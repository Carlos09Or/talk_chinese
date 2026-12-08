import { pinyin } from 'pinyin-pro'
import { llamaServer } from '../ai/llama.ts'
import { gloss, practised } from '../ai/language.ts'
import { ConversationManager } from '../ai/manager.ts'
import { recall, type Turn } from '../ai/memory.ts'
import { PROFILES } from '../ai/profiles.ts'
import { deviceTts, noStt } from '../ai/speech.ts'
import { downloaded, inBrowser, prepare, ready } from '../ai/wllama.ts'
import type { LlmProvider, NpcAnswer, WorldView } from '../ai/types.ts'
import { CROPS, type CropId } from '../content/economy.ts'
import { MISSIONS } from '../logic/economy.ts'
import { BUILDINGS, speakerAt, type Place } from '../world/map.ts'
import { startTalk } from './bubbles.ts'
import { h } from './dom.ts'
import type { Ctx } from './learn.ts'
import { modelButton } from './model.ts'
import { shop } from './panels.ts'

// En la computadora de desarrollo puede haber un llama-server; si no, el modelo corre en el navegador.
const server = llamaServer('./llm')
let active: LlmProvider = inBrowser
const provider: LlmProvider = {
  get id() { return active.id },
  kind: 'real',
  async available() {
    active = (await server.available()) ? server : inBrowser
    return active.available()
  },
  generate: (messages, opts) => active.generate(messages, opts),
}
let manager: ConversationManager | null = null

function worldView(c: Ctx): WorldView {
  const list = (o: Partial<Record<CropId, number>>) => Object.entries(o).filter(([, n]) => n).map(([id, n]) => `${CROPS[id as CropId].es} × ${n}`).join(', ') || 'nada'
  return {
    place: (id) => BUILDINGS.find((b) => b.id === id)?.zh ?? '村子',
    hour: () => new Date().getHours(),
    coins: () => c.s.coins,
    inventory: () => `Semillas: ${list(c.s.seeds)}. Productos: ${list(c.s.goods)}.`,
    crops: () => c.s.plots.map((p, i) => (p ? `${i + 1}: ${CROPS[p.crop].es} ${p.readyAt <= Date.now() ? 'listo' : 'creciendo'}` : '')).filter(Boolean).join(' · ') || 'No tienes nada sembrado.',
    missions: () => MISSIONS.map((m) => `${m.text} (${Math.min(m.goal, m.count(c.s))}/${m.goal})`).join(' · '),
    can: (action) => action === 'open_shop' && c.s.lessons.includes('compras'),
  }
}

const SOURCE = { rules: 'programada', llm: 'modelo local', fallback: 'respaldo' }

function reply(t: Turn, npcId: string) {
  const py = h('div', { class: 'py' }, pinyin(t.zh))
  const es = h('div', {}, t.es ?? `Palabra por palabra: ${gloss(t.zh)}`)
  py.hidden = es.hidden = true
  const toggle = (el: HTMLElement) => () => { el.hidden = !el.hidden }
  return [h('div', { class: 'hanzi say' }, t.zh), py, es,
    h('div', { class: 'tools' },
      h('button', { class: 'ghost', onclick: toggle(py) }, 'Pinyin'),
      h('button', { class: 'ghost', onclick: toggle(es) }, 'Español'),
      h('button', { class: 'ghost', disabled: !deviceTts.available(), onclick: () => deviceTts.speak(t.zh, PROFILES[npcId].voice) }, '🔊'),
      h('small', { class: 'source' }, SOURCE[(t.source ?? 'rules') as keyof typeof SOURCE]))]
}

export function chat(c: Ctx, npcId: Place) {
  manager ??= new ConversationManager({ provider, store: localStorage, world: worldView(c), timeoutMs: 90_000 })
  const m = manager
  const p = PROFILES[npcId]
  const say = startTalk(speakerAt(npcId), `${p.nameZh} ${p.name}`, () => { m.cancel(); deviceTts.stop() })
  const status = h('small', { class: 'status' }, 'Buscando el modelo local…')
  const action = h('div', {})
  const input = h('input', { class: 'hanzi', maxlength: 80, placeholder: '写中文…', 'aria-label': 'Escribe en chino', enterkeyhint: 'send', autocomplete: 'off' })

  const send = async (e: Event) => {
    e.preventDefault()
    const text = input.value.trim()
    if (!text) return
    input.value = ''
    action.replaceChildren()
    deviceTts.stop()
    say.me(text)
    say.npc(h('div', { class: 'thinking' }, '…'))
    const answer: NpcAnswer | null = await m.send(npcId, text)
    if (!answer || !say.alive()) return
    // El texto aparece primero; la voz no lo retrasa.
    say.npc(...reply({ who: 'npc', zh: answer.zh, es: answer.es, source: answer.source }, npcId))
    deviceTts.speak(answer.zh, p.voice)
    const learned = practised(text)
    status.textContent = learned.length ? `Practicaste: ${learned.join('、')}` : ''
    if (answer.action === 'open_shop') action.replaceChildren(h('button', { class: 'primary', onclick: () => shop(c) }, 'Abrir la tienda'))
  }

  // Se retoma con lo último que dijo; el resto del historial queda en su memoria.
  const last = recall(localStorage, npcId).turns.filter((t) => t.who === 'npc').at(-1)
  say.npc(...reply(last ?? { who: 'npc', ...p.lines.greet }, npcId))
  say.dock(action, status,
    h('form', { class: 'composer', onsubmit: send },
      h('button', { type: 'button', disabled: !noStt.available(), title: noStt.unavailableReason, 'aria-label': 'Hablar (aún no disponible)' }, '🎤'),
      input, h('button', { class: 'primary' }, 'Enviar')))
  const showReady = () => { status.textContent = `Modelo local: ${provider.id}` }
  provider.available().then((ok) => {
    if (ok) return showReady()
    status.textContent = 'Sin IA todavía: solo respuestas programadas.'
    action.replaceChildren(modelButton(() => { action.replaceChildren(); showReady() }))
    // Si ya está descargada, se carga sola.
    if (downloaded() && !ready()) prepare().then(() => { action.replaceChildren(); showReady() }).catch(() => {})
  })
}
