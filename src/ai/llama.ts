// Adaptador para llama-server (llama.cpp) en el mismo equipo. Para otro runtime (MNN, JNI en Android) basta otro LlmProvider.
import type { LlmProvider } from './types.ts'

export function llamaServer(base: string): LlmProvider {
  const provider: LlmProvider = {
    id: 'llama-server',
    kind: 'real',
    async available(signal) {
      try {
        const res = await fetch(`${base}/v1/models`, { signal: signal ?? AbortSignal.timeout(1500) })
        const model = res.ok ? (await res.json()).data?.[0]?.id : null
        if (model) provider.id = String(model).split('/').pop()!.replace(/\.gguf$/, '')
        return !!model
      } catch { return false }
    },
    async generate(messages, { maxTokens, signal }) {
      const res = await fetch(`${base}/v1/chat/completions`, {
        method: 'POST', signal, headers: { 'Content-Type': 'application/json' },
        // cache_prompt:false: no se reutiliza la caché KV de la petición anterior (puede ser de otro NPC).
        body: JSON.stringify({ messages, max_tokens: maxTokens, temperature: 0.4, cache_prompt: false, chat_template_kwargs: { enable_thinking: false } }),
      })
      if (!res.ok) throw new Error(`llama-server ${res.status}`)
      return (await res.json()).choices[0].message.content ?? ''
    },
  }
  return provider
}
