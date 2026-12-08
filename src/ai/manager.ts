// NPC Conversation Manager: un solo proveedor de inferencia para todos los personajes.
import { recall, remember, type Store } from './memory.ts'
import { PROFILES } from './profiles.ts'
import { buildMessages } from './prompt.ts'
import { route } from './router.ts'
import type { LlmProvider, NpcAnswer, Reply, WorldView } from './types.ts'
import { validate } from './validator.ts'

export type Mode = 'hybrid' | 'rules' | 'generative'
export type Metric = { npc: string; source: string; ms: number; rejected?: string }
export type ManagerOptions = { provider: LlmProvider | null; store: Store; world: WorldView; mode?: Mode; timeoutMs?: number; now?: () => number }

export class ConversationManager {
  private opts: ManagerOptions
  private current: AbortController | null = null
  private failures = 0
  readonly metrics: Metric[] = []

  constructor(opts: ManagerOptions) { this.opts = opts }

  /** Cancela la generación en curso (salir de la conversación o mandar otro mensaje). */
  cancel() { this.current?.abort(); this.current = null }

  /** Devuelve null si se canceló: no se muestra ni se recuerda nada. */
  async send(npcId: string, text: string): Promise<NpcAnswer | null> {
    this.cancel()
    const profile = PROFILES[npcId]
    if (!profile) throw new Error(`NPC sin perfil: ${npcId}`)
    const message = text.trim().slice(0, 80)
    if (!message) return null
    const { provider, store, world, mode = 'hybrid', timeoutMs = 20_000, now = Date.now } = this.opts
    const control = (this.current = new AbortController())
    const start = performance.now()
    const memory = recall(store, npcId)

    let answer: Omit<NpcAnswer, 'ms'> | null = null
    const routed = mode === 'generative' ? null : route(message, profile, memory.facts, world)
    if (routed) answer = { zh: routed.zh, es: routed.es, action: routed.action, source: 'rules', provider: null }

    let rejected: string | undefined
    if (!answer && mode !== 'rules' && provider) {
      const timer = setTimeout(() => control.abort('timeout'), timeoutMs)
      try {
        const raw = await provider.generate(buildMessages(profile, memory, world, message), { maxTokens: 48, signal: control.signal })
        const checked = validate(raw, profile)
        if (checked.ok) answer = { zh: checked.zh, source: 'llm', provider: provider.id }
        else rejected = checked.reason
      } catch {
        rejected = control.signal.reason === 'timeout' ? 'tiempo agotado' : 'error del modelo'
      } finally { clearTimeout(timer) }
    } else if (!answer) rejected = 'sin modelo'
    if (this.current !== control) return null
    this.current = null

    if (!answer) {
      const safe: Reply = profile.lines.fallback[this.failures++ % profile.lines.fallback.length]
      answer = { ...safe, source: 'fallback', provider: null, rejected }
    }
    const ms = Math.round(performance.now() - start)
    this.metrics.push({ npc: npcId, source: answer.source, ms, rejected: answer.rejected })
    this.metrics.splice(0, this.metrics.length - 100)
    const day = new Date(now()).toDateString()
    // Las respuestas de relleno no entran al historial que verá el modelo.
    remember(store, npcId, { who: 'player', zh: message }, { who: 'npc', zh: answer.zh, es: answer.es, source: answer.source }, day)
    return { ...answer, ms }
  }
}
