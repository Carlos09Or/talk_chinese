import { MODEL_MB, downloaded, prepare, ready } from '../ai/wllama.ts'
import { h } from './dom.ts'

/** Botón para instalar o cargar la IA, con progreso. */
export function modelButton(done: () => void = () => {}) {
  const idle = ready() ? 'IA lista en este dispositivo ✓' : downloaded() ? 'Activar la IA' : `Descargar la IA de los vecinos (${MODEL_MB} MB, una vez, mejor con wifi)`
  const button = h('button', { class: 'primary', disabled: ready() }, idle)
  const start = () => {
    button.disabled = true
    button.textContent = 'Preparando…'
    prepare((p) => { button.textContent = p < 100 ? `Descargando… ${p} %` : 'Cargando en memoria…' }).then(
      () => { button.textContent = 'IA lista en este dispositivo ✓'; done() },
      (e) => { console.warn(e); button.disabled = false; button.textContent = 'No se pudo preparar la IA. Toca para reintentar.' })
  }
  button.addEventListener('click', start)
  return button
}
