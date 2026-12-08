// Conversación dentro del mundo: una nube sobre el vecino, otra bajo Wāwa y una barra pequeña para contestar.
import { h } from './dom.ts'

type Point = { x: number; y: number }
type Child = Node | string | false | null | undefined
let scene: { at: Point; npc: HTMLElement; me: HTMLElement; dock: HTMLElement; onEnd?: () => void } | null = null

export const talking = () => !!scene
export const talkFocus = () => scene?.at ?? null
export function endTalk() {
  const s = scene
  scene = null
  if (!s) return
  s.npc.remove(); s.me.remove(); s.dock.remove()
  s.onEnd?.()
}

/** `at` es la posición del vecino en casillas (centro, a la altura de los pies). */
export function startTalk(at: Point, name: string, onEnd?: () => void) {
  endTalk()
  const s = {
    at, onEnd,
    npc: h('div', { class: 'bubble', 'aria-live': 'polite' }),
    me: h('div', { class: 'bubble me hanzi' }),
    dock: h('div', { id: 'dock' }),
  }
  s.npc.hidden = s.me.hidden = true
  document.body.append(s.npc, s.me, s.dock)
  scene = s
  const fill = (el: HTMLElement, children: Child[]) => { el.replaceChildren(...children.filter((c): c is Node | string => !!c)); el.hidden = false }
  const alive = () => scene === s
  return {
    alive,
    npc: (...children: Child[]) => { if (alive()) fill(s.npc, [h('b', { class: 'who' }, name), ...children]) },
    me: (text: string) => { if (alive()) fill(s.me, [text]) },
    dock: (...children: Child[]) => { if (alive()) fill(s.dock, [...children, h('button', { class: 'ghost end', onclick: endTalk }, 'Terminar')]) },
  }
}

/** Se llama en cada fotograma: `project` convierte casillas a píxeles CSS. */
export function placeBubbles(player: Point, project: (x: number, y: number) => Point) {
  if (!scene) return
  const put = (el: HTMLElement, p: Point, above: boolean) => {
    if (el.hidden) return
    const w = el.offsetWidth, hh = el.offsetHeight
    const left = Math.max(8, Math.min(innerWidth - w - 8, p.x - w / 2))
    const top = Math.max(60, Math.min(innerHeight - scene!.dock.offsetHeight - hh - 8, above ? p.y - hh : p.y))
    el.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`
    el.style.setProperty('--tail', `${Math.max(14, Math.min(w - 14, p.x - left))}px`)
  }
  put(scene.npc, project(scene.at.x, scene.at.y - 1.6), true)
  put(scene.me, project(player.x, player.y + 0.35), false)
}
