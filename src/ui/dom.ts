type Child = Node | string | false | null | undefined
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, unknown> = {}, ...children: Child[]) {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v as EventListener)
    else if (v !== false && v != null) el.setAttribute(k, String(v))
  }
  el.append(...children.filter((c): c is Node | string => !!c))
  return el
}

const modal = () => document.getElementById('modal')!
const sheet = () => document.getElementById('sheet')!
let cleanup: (() => void) | null = null
export const isOpen = () => !modal().hidden
export function close() { cleanup?.(); cleanup = null; modal().hidden = true }
/** Abrir una ventana termina cualquier conversación en nubes. */
let beforeOpen = () => {}
export const onOpen = (fn: () => void) => { beforeOpen = fn }
export function open(title: string, body: Child[], onClose?: () => void) {
  beforeOpen()
  cleanup?.()
  cleanup = onClose ?? null
  sheet().replaceChildren(h('div', { class: 'title' }, h('h2', {}, title), h('button', { class: 'x', 'aria-label': 'Cerrar', onclick: close }, '×')), ...body.filter((c): c is Node | string => !!c))
  modal().hidden = false
  sheet().scrollTop = 0
}

let timer = 0
export function toast(text: string) {
  const t = document.getElementById('toast')!
  t.textContent = text
  t.classList.add('show')
  clearTimeout(timer)
  timer = window.setTimeout(() => t.classList.remove('show'), 2600)
}

let player: HTMLAudioElement | null = null
export function speak(file: string | null, text: string) {
  player?.pause()
  const fallback = () => {
    if (!('speechSynthesis' in window)) return
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-CN'
    u.rate = 0.8
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  }
  if (!file) return fallback()
  player = new Audio(file)
  player.play().catch(fallback)
}
