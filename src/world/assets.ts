// El juego pide recursos por identificador; el manifiesto decide qué archivo los cubre.
type Entry = { file: string; status: 'placeholder' | 'temporal' | 'final'; size: [number, number]; frames: number }
let manifest: Record<string, Entry> = {}
const images = new Map<string, HTMLImageElement>()

export async function loadAssets() {
  manifest = await (await fetch('./assets/manifest.json')).json()
  await Promise.all(Object.entries(manifest).filter(([, e]) => e.status !== 'placeholder').map(([id, e]) =>
    new Promise<void>((done) => {
      const img = new Image()
      img.onload = () => { images.set(id, img); done() }
      img.onerror = () => done()
      img.src = './assets/' + e.file
    })))
}
export const image = (id: string) => images.get(id)
export const url = (id: string) => './assets/' + manifest[id].file
export const frameCount = (id: string) => manifest[id]?.frames ?? 1
