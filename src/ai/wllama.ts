// El modelo corre DENTRO del navegador (llama.cpp en WebAssembly). Se descarga una vez y queda en el dispositivo.
import type { LlmProvider } from './types.ts'

const REPO = 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/'
export const MODEL_URL = REPO + 'qwen2.5-0.5b-instruct-q4_k_m.gguf'
export const MODEL_MB = 491
const FLAG = 'chinese_app.model'

type Engine = import('@wllama/wllama').Wllama
let engine: Engine | null = null
let loading: Promise<void> | null = null

export const downloaded = () => localStorage.getItem(FLAG) === '1'
export const ready = () => !!engine

/** Descarga (la primera vez) y carga. Una sola instancia para todos los NPC. */
export function prepare(onProgress: (percent: number) => void = () => {}): Promise<void> {
  loading ??= (async () => {
    const [{ Wllama }, main, compat] = await Promise.all([
      import('@wllama/wllama'),
      import('@wllama/wllama/esm/wasm/wllama.wasm?url'),
      import('@wllama/wllama-compat/wasm/wllama.wasm?url'),
    ])
    await navigator.storage?.persist?.()
    const next = new Wllama({ default: main.default })
    next.setCompat({ wasm: compat.default })
    // La dirección alternativa permite probar con una copia local del modelo.
    await next.loadModelFromUrl(localStorage.getItem(FLAG + '_url') ?? MODEL_URL, {
      n_ctx: 1024, n_gpu_layers: 0, useCache: true,
      progressCallback: ({ loaded, total }) => onProgress(Math.floor((loaded / total) * 100)),
    })
    engine = next
    localStorage.setItem(FLAG, '1')
  })().catch((e) => { loading = null; throw e })
  return loading
}

export const inBrowser: LlmProvider = {
  id: 'Qwen2.5-0.5B en este dispositivo',
  kind: 'real',
  available: async () => ready(),
  async generate(messages, { maxTokens, signal }) {
    if (!engine) throw new Error('modelo sin cargar')
    const res = await engine.createChatCompletion({ messages, max_tokens: maxTokens, temperature: 0.4, cache_prompt: false, abortSignal: signal, stream: false })
    return res.choices[0].message.content ?? ''
  },
}
