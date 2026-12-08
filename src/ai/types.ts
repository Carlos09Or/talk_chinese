// Contratos del framework conversacional. Nada en src/ai (salvo speech.ts) depende del navegador ni del motor gráfico.
export type NpcProfile = {
  id: string
  name: string
  nameZh: string
  species: string
  /** Una frase en chino: quién es y a qué se dedica. */
  identity: string
  personality: string
  interests: string
  /** Lo que sabe del pueblo. Corto: el modelo es pequeño. */
  knowledge: string
  backstory: string
  voice: { rate: number; pitch: number }
  allowedActions: ActionName[]
  /** Respuestas programadas propias de este personaje. */
  lines: { greet: Reply; self: Reply; likes: Reply; doing: Reply; fallback: Reply[] }
}

export type Reply = { zh: string; es?: string }
export type ActionName = 'open_shop'
export type Source = 'rules' | 'llm' | 'fallback'
export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

export type LlmProvider = {
  id: string
  /** 'mock' solo en pruebas; la interfaz lo distingue de la inferencia real. */
  kind: 'real' | 'mock'
  available(signal?: AbortSignal): Promise<boolean>
  generate(messages: ChatMessage[], opts: { maxTokens: number; signal: AbortSignal }): Promise<string>
}

/** Lecturas autorizadas del juego. El framework no recibe la partida ni puede escribir en ella. */
export type WorldView = {
  place(npcId: string): string
  hour(): number
  coins(): number
  inventory(): string
  crops(): string
  missions(): string
  can(action: ActionName): boolean
}

export type NpcAnswer = Reply & { source: Source; provider: string | null; ms: number; action?: ActionName; rejected?: string }

export type SpeechToTextProvider = { id: string; available(): boolean; unavailableReason: string; listen(signal: AbortSignal): Promise<string> }
export type TextToSpeechProvider = { id: string; available(): boolean; speak(text: string, voice: NpcProfile['voice']): void; stop(): void }
